import Link from "next/link";
import Image from "next/image";
import { Plus, Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { deleteArticle, toggleArticlePublish } from "@/actions/admin/articles";
import { ConfirmForm } from "@/components/admin/confirm-form";
import { Badge, EmptyState, FormAlert, Input } from "@/components/ui/fields";
import { buttonVariants } from "@/components/ui/button";
import { PUBLISH_STATUS_LABEL, cn, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminArticlesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; saved?: string }>;
}) {
  const user = await requireUser();
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const canEdit = user.role !== "VIEWER";

  const articles = await prisma.article.findMany({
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
    include: { category: { select: { name: true } }, author: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Konten</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight">Artikel & Cerita</h1>
          <p className="mt-1 text-sm text-muted">Tulis, sunting, dan publikasikan cerita dari lapangan.</p>
        </div>
        {canEdit ? (
          <Link href="/admin/articles/new" className={buttonVariants()}>
            <Plus className="h-4 w-4" aria-hidden />
            Tulis artikel
          </Link>
        ) : null}
      </div>

      {sp.saved ? <FormAlert tone="success">Artikel berhasil disimpan.</FormAlert> : null}

      <form action="/admin/articles" className="flex max-w-md items-center" role="search">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
          <Input name="q" defaultValue={q} placeholder="Cari judul atau slug…" className="pl-10" aria-label="Cari artikel" />
        </div>
        <button type="submit" className={cn(buttonVariants({ variant: "dark" }), "h-11 shrink-0")}>
          Cari
        </button>
      </form>

      {articles.length === 0 ? (
        <EmptyState
          title={q ? "Artikel tidak ditemukan" : "Belum ada artikel"}
          description={q ? "Coba kata kunci lain." : "Mulai tulis cerita pertama Anda."}
        />
      ) : (
        <div className="overflow-x-auto border border-line bg-white">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-cream/60 text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                <th className="px-4 py-3">Artikel</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {articles.map((a) => (
                <tr key={a.id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative h-12 w-16 shrink-0 overflow-hidden bg-ink">
                        {a.coverImage ? <Image src={a.coverImage} alt="" fill sizes="64px" className="object-cover" /> : null}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-bold">{a.title}</p>
                        <p className="truncate text-xs text-muted">
                          /{a.slug}
                          {a.featured ? " · Pilihan" : ""}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted">{a.category?.name ?? "—"}</td>
                  <td className="px-4 py-3">
                    <Badge tone={a.status === "PUBLISHED" ? "dark" : "muted"}>{PUBLISH_STATUS_LABEL[a.status]}</Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted">
                    {formatDate(a.publishedAt ?? a.createdAt)}
                    <br />
                    <span className="text-[11px]">{a.author?.name ?? "—"}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      {canEdit ? (
                        <>
                          <form action={toggleArticlePublish}>
                            <input type="hidden" name="id" value={a.id} />
                            <input type="hidden" name="next" value={a.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED"} />
                            <button type="submit" className="h-8 border border-line px-2.5 text-xs font-semibold hover:border-ink">
                              {a.status === "PUBLISHED" ? "Jadikan draf" : "Terbitkan"}
                            </button>
                          </form>
                          <Link href={`/admin/articles/${a.id}/edit`} className="inline-flex h-8 items-center border border-line px-2.5 text-xs font-semibold hover:border-ink">
                            Ubah
                          </Link>
                          <ConfirmForm action={deleteArticle} message={`Hapus artikel "${a.title}"?`}>
                            <input type="hidden" name="id" value={a.id} />
                            <button type="submit" className="h-8 border border-brand/40 px-2.5 text-xs font-semibold text-brand hover:bg-brand hover:text-white">
                              Hapus
                            </button>
                          </ConfirmForm>
                        </>
                      ) : (
                        <Link href={`/admin/articles/${a.id}/edit`} className="text-xs font-semibold text-brand hover:underline">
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
