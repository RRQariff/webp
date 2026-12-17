import { existsSync } from "node:fs";
import { lookup } from "node:dns/promises";
import net from "node:net";
import { PrismaClient } from "@prisma/client";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
if (existsSync(".env")) process.loadEnvFile(".env");

type Target = { host: string; port: number; query: string };

function parseTarget(raw: string | undefined): Target | null {
  if (!raw) return null;
  try {
    const url = new URL(raw);
    return {
      host: url.hostname,
      port: Number(url.port || 5432),
      query: url.search || "(none)",
    };
  } catch {
    return null;
  }
}

function tcpCheck(host: string, port: number, timeoutMs = 8000): Promise<{ ok: boolean; address?: string; error?: string }> {
  return new Promise((resolve) => {
    const socket = net.connect({ host, port });
    let done = false;
    const finish = (result: { ok: boolean; address?: string; error?: string }) => {
      if (done) return;
      done = true;
      socket.destroy();
      resolve(result);
    };
    socket.setTimeout(timeoutMs);
    socket.once("connect", () => finish({ ok: true, address: socket.remoteAddress ?? undefined }));
    socket.once("timeout", () => finish({ ok: false, error: "TCP timeout" }));
    socket.once("error", (err: NodeJS.ErrnoException) => finish({ ok: false, error: err.code || err.message }));
  });
}

function classify(message: string): string {
  if (/P1000/.test(message)) return "Autentikasi database gagal (periksa password/user di connection string).";
  if (/P1002/.test(message)) return "Koneksi database timeout (jaringan lambat atau pooler tidak merespons).";
  if (/P1001|Can't reach database server/i.test(message)) {
    return "Database tidak dapat dijangkau: cek koneksi internet, DNS, status project Supabase, dan host/port pooler.";
  }
  if (/P2024|Timed out fetching a new connection/i.test(message)) {
    return "Connection pool habis/timeout: cek connection_limit dan koneksi yang menggantung.";
  }
  if (/P1003|database .* does not exist/i.test(message)) return "Database tidak ditemukan: periksa nama database di connection string.";
  if (/P1017|Server has closed the connection/i.test(message)) return "Koneksi ditutup server/pooler: coba ulangi atau periksa status Supabase.";
  if (/ENOTFOUND|EAI_AGAIN/.test(message)) return "Hostname pooler tidak dapat di-resolve (DNS).";
  if (/ECONNREFUSED|ETIMEDOUT/.test(message)) return "Koneksi TCP ditolak/timeout (firewall/jaringan/host atau port salah).";
  return "Penyebab tidak dikenal; lihat detail error di atas.";
}

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  const directUrl = process.env.DIRECT_URL;
  const target = parseTarget(databaseUrl);
  const directTarget = parseTarget(directUrl);

  console.log("== Konfigurasi ==");
  if (!databaseUrl) {
    console.log("DATABASE_URL: TIDAK ADA");
    process.exitCode = 1;
    return;
  }
  console.log(`DATABASE_URL host=${target?.host} port=${target?.port} query=${target?.query}`);
  console.log(`DIRECT_URL   host=${directTarget?.host ?? "-"} port=${directTarget?.port ?? "-"}`);

  console.log("\n== DNS ==");
  let addresses: { address: string; family: number }[] = [];
  try {
    addresses = await lookup(target!.host, { all: true });
    addresses.forEach((a) => console.log(`  ${a.address} (IPv${a.family})`));
  } catch (error) {
    console.log(`  DNS gagal: ${(error as NodeJS.ErrnoException).code || (error as Error).message}`);
  }

  console.log("\n== TCP ==");
  for (const address of addresses) {
    const result = await tcpCheck(address.address, target!.port);
    console.log(`  ${address.address}:${target!.port} => ${result.ok ? "OK" : `GAGAL (${result.error})`}`);
  }
  if (addresses.length === 0) {
    const result = await tcpCheck(target!.host, target!.port);
    console.log(`  ${target!.host}:${target!.port} => ${result.ok ? `OK (${result.address})` : `GAGAL (${result.error})`}`);
  }

  console.log("\n== Prisma ==");
  const prisma = new PrismaClient({ log: ["error"] });
  try {
    const rows = await prisma.$queryRaw<Array<{ db: string; usr: string }>>`
      SELECT current_database() AS db, current_user AS usr
    `;
    const row = rows[0];
    console.log(`  SELECT 1 => OK (database=${row?.db}, user=${row?.usr})`);

    const [settings, programs, users] = await Promise.all([
      prisma.siteSetting.count(),
      prisma.program.count(),
      prisma.user.count(),
    ]);
    console.log(`  Data => siteSetting=${settings}, program=${programs}, user=${users}`);
    console.log("\nHASIL: KONEKSI DATABASE SEHAT");
  } catch (error) {
    const err = error as Error & { code?: string };
    const detail = err.message || String(error);
    console.error(`  GAGAL: ${err.name}${err.code ? ` (${err.code})` : ""}`);
    console.error(`  ${detail.split("\n")[0]}`);
    console.log(`\nHASIL: ${classify(`${err.code ?? ""} ${detail}`)}`);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("GAGAL menjalankan pemeriksaan:", (error as Error).message);
  process.exitCode = 1;
});
