import Link from "next/link";
import { Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { Pagination } from "@/components/ui/section";
import { Badge, EmptyState, Input, Select } from "@/components/ui/fields";
import { buttonVariants } from "@/components/ui/button";
import { PARTNERSHIP_STATUS_LABEL, cn, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const PER_PAGE = 15;

export default async function AdminPartnershipsPage({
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
    ...(status ? { status: status as "NEW" | "IN_REVIEW" | "FOLLOWED_UP" | "CLOSED" } : {}),
    ...(q
      ? {
          OR: [
            { organizationName: { contains: q, mode: "insensitive" as const } },
            { contactName: { contains: q, mode: "insensitive" as const } },
            { email: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [total, items] = await Promise.all([
    prisma.partnership.count({ where }),
    prisma.partnership.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Pendaftaran</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight">Kemitraan</h1>
        <p className="mt-1 text-sm text-muted">Tinjau pengajuan kolaborasi dari halaman kontak.</p>
      </div>

      <form action="/admin/partnerships" className="flex flex-col gap-3 sm:flex-row sm:items-center" role="search">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
          <Input name="q" defaultValue={q} placeholder="Cari organisasi, kontak, atau email…" className="pl-10" aria-label="Cari pengajuan" />
        </div>
        <Select name="status" defaultValue={status} aria-label="Filter status" className="sm:w-48">
          <option value="">Semua status</option>
          {Object.entries(PARTNERSHIP_STATUS_LABEL).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </Select>
        <button type="submit" className={cn(buttonVariants({ variant: "dark" }), "shrink-0")}>
          Terapkan
        </button>
        {q || status ? (
          <Link href="/admin/partnerships" className="text-xs font-semibold text-brand hover:underline">
            Reset
          </Link>
        ) : null}
      </form>

      <p className="text-sm text-muted" role="status">
        {total} pengajuan ditemukan
      </p>

      {items.length === 0 ? (
        <EmptyState title="Belum ada pengajuan" description="Pesan kolaborasi dari halaman Kontak akan tampil di sini." />
      ) : (
        <div className="overflow-x-auto border border-line bg-white">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-cream/60 text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                <th className="px-4 py-3">Organisasi</th>
                <th className="px-4 py-3">Kontak</th>
                <th className="px-4 py-3">Jenis</th>
                <th className="px-4 py-3">Masuk</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {items.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-bold">{p.organizationName}</td>
                  <td className="px-4 py-3 text-xs text-muted">
                    <p>{p.contactName}</p>
                    <p>{p.email}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted">{p.inquiryType}</td>
                  <td className="px-4 py-3 text-xs text-muted">{formatDate(p.createdAt)}</td>
                  <td className="px-4 py-3">
                    <Badge tone={p.status === "NEW" ? "brand" : p.status === "CLOSED" ? "muted" : "neutral"}>
                      {PARTNERSHIP_STATUS_LABEL[p.status]}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/admin/partnerships/${p.id}`} className="text-xs font-bold text-brand hover:underline">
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
        basePath="/admin/partnerships"
        page={page}
        totalPages={Math.max(1, Math.ceil(total / PER_PAGE))}
        params={{ q: q || undefined, status: status || undefined }}
      />
    </div>
  );
}
