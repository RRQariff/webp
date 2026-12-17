import Link from "next/link";
import Image from "next/image";
import { Plus, Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { deleteProgram, toggleProgramPublish } from "@/actions/admin/programs";
import { ConfirmForm } from "@/components/admin/confirm-form";
import { Badge, EmptyState, FormAlert, Input } from "@/components/ui/fields";
import { buttonVariants } from "@/components/ui/button";
import { PROGRAM_STATUS_LABEL, PUBLISH_STATUS_LABEL, cn, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminProgramsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; saved?: string }>;
}) {
  const user = await requireUser();
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const canEdit = user.role !== "VIEWER";

  const programs = await prisma.program.findMany({
    where: {
      deletedAt: null,
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { slug: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: { category: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Konten</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight">Program</h1>
          <p className="mt-1 text-sm text-muted">Kelola program dan status publikasinya.</p>
        </div>
        {canEdit ? (
          <Link href="/admin/programs/new" className={buttonVariants()}>
            <Plus className="h-4 w-4" aria-hidden />
            Tambah program
          </Link>
        ) : null}
      </div>

      {sp.saved ? <FormAlert tone="success">Program berhasil disimpan.</FormAlert> : null}

      <form action="/admin/programs" className="flex max-w-md items-center" role="search">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
          <Input name="q" defaultValue={q} placeholder="Cari judul atau slug…" className="pl-10" aria-label="Cari program" />
        </div>
        <button type="submit" className={cn(buttonVariants({ variant: "dark" }), "h-11 shrink-0")}>
          Cari
        </button>
      </form>

      {programs.length === 0 ? (
        <EmptyState
          title={q ? "Program tidak ditemukan" : "Belum ada program"}
          description={q ? "Coba kata kunci lain." : "Mulai dengan menambahkan program pertama Anda."}
        />
      ) : (
        <div className="overflow-x-auto border border-line bg-white">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-cream/60 text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                <th className="px-4 py-3">Program</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Publikasi</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {programs.map((p) => (
                <tr key={p.id} className="align-middle">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative h-12 w-16 shrink-0 overflow-hidden bg-ink">
                        {p.coverImage ? (
                          <Image src={p.coverImage} alt="" fill sizes="64px" className="object-cover" />
                        ) : null}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-bold">{p.title}</p>
                        <p className="truncate text-xs text-muted">/{p.slug} · {formatDate(p.createdAt)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted">
                    {p.category?.name ?? "—"}
                    {p.featured ? <Badge tone="brand" className="ml-2">Unggulan</Badge> : null}
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={p.status === "ONGOING" ? "success" : p.status === "PLANNED" ? "warning" : "neutral"}>
                      {PROGRAM_STATUS_LABEL[p.status]}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={p.published === "PUBLISHED" ? "dark" : "muted"}>
                      {PUBLISH_STATUS_LABEL[p.published]}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      {canEdit ? (
                        <>
                          <form action={toggleProgramPublish}>
                            <input type="hidden" name="id" value={p.id} />
                            <input type="hidden" name="next" value={p.published === "PUBLISHED" ? "DRAFT" : "PUBLISHED"} />
                            <button type="submit" className="h-8 border border-line px-2.5 text-xs font-semibold hover:border-ink">
                              {p.published === "PUBLISHED" ? "Jadikan draf" : "Terbitkan"}
                            </button>
                          </form>
                          <Link href={`/admin/programs/${p.id}/edit`} className="inline-flex h-8 items-center border border-line px-2.5 text-xs font-semibold hover:border-ink">
                            Ubah
                          </Link>
                          <ConfirmForm action={deleteProgram} message={`Hapus program "${p.title}"? Program akan disembunyikan dari situs.`}>
                            <input type="hidden" name="id" value={p.id} />
                            <button type="submit" className="h-8 border border-brand/40 px-2.5 text-xs font-semibold text-brand hover:bg-brand hover:text-white">
                              Hapus
                            </button>
                          </ConfirmForm>
                        </>
                      ) : (
                        <Link href={`/admin/programs/${p.id}/edit`} className="text-xs font-semibold text-brand hover:underline">
                          Lihat
                        </Link>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
