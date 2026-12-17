import Link from "next/link";
import { Download, Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { Pagination } from "@/components/ui/section";
import { Badge, EmptyState, Input, Select } from "@/components/ui/fields";
import { buttonVariants } from "@/components/ui/button";
import { VOLUNTEER_STATUS_LABEL, cn, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const PER_PAGE = 15;

export default async function AdminVolunteersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  await requireUser();
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const status = sp.status?.trim() ?? "";
  const page = Math.max(1, Number(sp.page) || 1);

  const where = {
    ...(status ? { status: status as "PENDING" | "REVIEWING" | "ACCEPTED" | "REJECTED" } : {}),
    ...(q
      ? {
          OR: [
            { fullName: { contains: q, mode: "insensitive" as const } },
            { email: { contains: q, mode: "insensitive" as const } },
            { whatsapp: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [total, volunteers] = await Promise.all([
    prisma.volunteer.count({ where }),
    prisma.volunteer.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
    }),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));

  const exportParams = new URLSearchParams();
  if (q) exportParams.set("q", q);
  if (status) exportParams.set("status", status);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Pendaftaran</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight">Relawan</h1>
          <p className="mt-1 text-sm text-muted">Tinjau pendaftar, ubah status, dan tambahkan catatan internal.</p>
        </div>
        <a
          href={`/api/admin/volunteers/export${exportParams.toString() ? `?${exportParams.toString()}` : ""}`}
          className={buttonVariants({ variant: "outline" })}
        >
          <Download className="h-4 w-4" aria-hidden />
          Ekspor CSV
        </a>
      </div>

      <form action="/admin/volunteers" className="flex flex-col gap-3 sm:flex-row sm:items-center" role="search">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
          <Input name="q" defaultValue={q} placeholder="Cari nama, email, atau WhatsApp…" className="pl-10" aria-label="Cari relawan" />
        </div>
        <Select name="status" defaultValue={status} aria-label="Filter status" className="sm:w-44">
          <option value="">Semua status</option>
          {Object.entries(VOLUNTEER_STATUS_LABEL).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </Select>
        <button type="submit" className={cn(buttonVariants({ variant: "dark" }), "shrink-0")}>
          Terapkan
        </button>
        {q || status ? (
          <Link href="/admin/volunteers" className="text-xs font-semibold text-brand hover:underline">
            Reset
          </Link>
        ) : null}
      </form>

      <p className="text-sm text-muted" role="status">
        {total} pendaftar ditemukan
      </p>

      {volunteers.length === 0 ? (
        <EmptyState title="Belum ada pendaftar" description="Pendaftaran relawan dari halaman Gabung akan tampil di sini." />
      ) : (
        <div className="overflow-x-auto border border-line bg-white">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-cream/60 text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                <th className="px-4 py-3">Nama</th>
                <th className="px-4 py-3">Kontak</th>
                <th className="px-4 py-3">Pekerjaan / Institusi</th>
                <th className="px-4 py-3">Terdaftar</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {volunteers.map((v) => (
                <tr key={v.id}>
                  <td className="px-4 py-3 font-bold">{v.fullName}</td>
                  <td className="px-4 py-3 text-xs text-muted">
                    <p>{v.email}</p>
                    <p>{v.whatsapp}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted">
                    <p>{v.occupation}</p>
                    <p>{v.institution ?? "—"}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted">{formatDate(v.createdAt)}</td>
                  <td className="px-4 py-3">
                    <Badge
                      tone={
                        v.status === "PENDING"
                          ? "warning"
                          : v.status === "ACCEPTED"
                            ? "success"
                            : v.status === "REJECTED"
                              ? "muted"
                              : "neutral"
                      }
                    >
                      {VOLUNTEER_STATUS_LABEL[v.status]}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/admin/volunteers/${v.id}`} className="text-xs font-bold text-brand hover:underline">
                      Lihat detail
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination
        basePath="/admin/volunteers"
        page={page}
        totalPages={totalPages}
        params={{ q: q || undefined, status: status || undefined }}
      />
    </div>
  );
}
