import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { deleteActivity, toggleActivityPublish } from "@/actions/admin/activities";
import { ConfirmForm } from "@/components/admin/confirm-form";
import { Badge, EmptyState, FormAlert, Input } from "@/components/ui/fields";
import { buttonVariants } from "@/components/ui/button";
import { ACTIVITY_STATUS_LABEL, PUBLISH_STATUS_LABEL, cn, formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminActivitiesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; saved?: string }>;
}) {
  const user = await requireUser();
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const canEdit = user.role !== "VIEWER";

  const activities = await prisma.activity.findMany({
    where: {
      deletedAt: null,
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { location: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: { program: { select: { title: true } } },
    orderBy: { eventDate: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Konten</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight">Kegiatan</h1>
          <p className="mt-1 text-sm text-muted">Jadwalkan kegiatan dan kelola dokumentasinya.</p>
        </div>
        {canEdit ? (
          <Link href="/admin/activities/new" className={buttonVariants()}>
            <Plus className="h-4 w-4" aria-hidden />
            Tambah kegiatan
          </Link>
        ) : null}
      </div>

      {sp.saved ? <FormAlert tone="success">Kegiatan berhasil disimpan.</FormAlert> : null}

      <form action="/admin/activities" className="flex max-w-md items-center" role="search">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
          <Input name="q" defaultValue={q} placeholder="Cari kegiatan atau lokasi…" className="pl-10" aria-label="Cari kegiatan" />
        </div>
        <button type="submit" className={cn(buttonVariants({ variant: "dark" }), "h-11 shrink-0")}>
          Cari
        </button>
      </form>

      {activities.length === 0 ? (
        <EmptyState
          title={q ? "Kegiatan tidak ditemukan" : "Belum ada kegiatan"}
          description={q ? "Coba kata kunci lain." : "Tambahkan kegiatan pertama untuk ditampilkan di situs."}
        />
      ) : (
        <div className="overflow-x-auto border border-line bg-white">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-cream/60 text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                <th className="px-4 py-3">Kegiatan</th>
                <th className="px-4 py-3">Jadwal</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Publikasi</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {activities.map((a) => (
                <tr key={a.id}>
                  <td className="px-4 py-3">
                    <p className="font-bold">{a.title}</p>
                    <p className="text-xs text-muted">
                      {a.location}
                      {a.program ? ` · ${a.program.title}` : ""}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted">{formatDateTime(a.eventDate)}</td>
                  <td className="px-4 py-3">
                    <Badge tone={a.status === "UPCOMING" ? "brand" : a.status === "ONGOING" ? "success" : "neutral"}>
                      {ACTIVITY_STATUS_LABEL[a.status]}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={a.published === "PUBLISHED" ? "dark" : "muted"}>{PUBLISH_STATUS_LABEL[a.published]}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      {canEdit ? (
                        <>
                          <form action={toggleActivityPublish}>
                            <input type="hidden" name="id" value={a.id} />
                            <input type="hidden" name="next" value={a.published === "PUBLISHED" ? "DRAFT" : "PUBLISHED"} />
                            <button type="submit" className="h-8 border border-line px-2.5 text-xs font-semibold hover:border-ink">
                              {a.published === "PUBLISHED" ? "Jadikan draf" : "Terbitkan"}
                            </button>
                          </form>
                          <Link href={`/admin/activities/${a.id}/edit`} className="inline-flex h-8 items-center border border-line px-2.5 text-xs font-semibold hover:border-ink">
                            Ubah
                          </Link>
                          <ConfirmForm action={deleteActivity} message={`Hapus kegiatan "${a.title}"?`}>
                            <input type="hidden" name="id" value={a.id} />
                            <button type="submit" className="h-8 border border-brand/40 px-2.5 text-xs font-semibold text-brand hover:bg-brand hover:text-white">
                              Hapus
                            </button>
                          </ConfirmForm>
                        </>
                      ) : (
                        <Link href={`/admin/activities/${a.id}/edit`} className="text-xs font-semibold text-brand hover:underline">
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
