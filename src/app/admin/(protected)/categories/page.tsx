import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { deleteCategory, saveCategory } from "@/actions/admin/categories";
import { ActionForm } from "@/components/admin/action-form";
import { ConfirmForm } from "@/components/admin/confirm-form";
import { Field, Input } from "@/components/ui/fields";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const user = await requireUser();
  const canEdit = user.role !== "VIEWER";
  const [programCategories, articleCategories] = await Promise.all([
    prisma.programCategory.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { programs: true } } },
    }),
    prisma.articleCategory.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { articles: true } } },
    }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Taksonomi</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight">Kategori</h1>
        <p className="mt-1 text-sm text-muted">Kelola kategori untuk program dan artikel.</p>
      </div>

      <div className="grid gap-8 xl:grid-cols-2">
        <section className="space-y-5">
          <h2 className="text-xl font-extrabold tracking-tight">Kategori Program</h2>
          {canEdit ? (
            <div className="border border-line bg-white p-5">
              <ActionForm action={saveCategory} submitLabel="Tambah kategori program">
                <input type="hidden" name="type" value="program" />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Nama kategori" htmlFor="cat-program-name" required>
                    <Input id="cat-program-name" name="name" required placeholder="Pendidikan" />
                  </Field>
                  <Field label="Deskripsi" htmlFor="cat-program-desc">
                    <Input id="cat-program-desc" name="description" placeholder="Opsional" />
                  </Field>
                </div>
              </ActionForm>
            </div>
          ) : null}
          <div className="border border-line bg-white">
            {programCategories.length === 0 ? (
              <p className="px-5 py-8 text-sm text-muted">Belum ada kategori program.</p>
            ) : (
              <ul className="divide-y divide-line">
                {programCategories.map((c) => (
                  <li key={c.id} className="flex items-center justify-between gap-4 px-5 py-4">
                    <div className="min-w-0">
                      <p className="font-bold">{c.name}</p>
                      <p className="text-xs text-muted">
                        /{c.slug} · {c._count.programs} program
                      </p>
                      {c.description ? <p className="mt-1 text-xs text-muted">{c.description}</p> : null}
                    </div>
                    {canEdit ? (
                      <ConfirmForm action={deleteCategory} message={`Hapus kategori "${c.name}"? Program terkait akan menjadi tanpa kategori.`}>
                        <input type="hidden" name="id" value={c.id} />
                        <input type="hidden" name="type" value="program" />
                        <button type="submit" className="h-8 shrink-0 border border-brand/40 px-2.5 text-xs font-semibold text-brand hover:bg-brand hover:text-white">
                          Hapus
                        </button>
                      </ConfirmForm>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section className="space-y-5">
          <h2 className="text-xl font-extrabold tracking-tight">Kategori Artikel</h2>
          {canEdit ? (
            <div className="border border-line bg-white p-5">
              <ActionForm action={saveCategory} submitLabel="Tambah kategori artikel">
                <input type="hidden" name="type" value="article" />
                <Field label="Nama kategori" htmlFor="cat-article-name" required>
                  <Input id="cat-article-name" name="name" required placeholder="Refleksi" />
                </Field>
              </ActionForm>
            </div>
          ) : null}
          <div className="border border-line bg-white">
            {articleCategories.length === 0 ? (
              <p className="px-5 py-8 text-sm text-muted">Belum ada kategori artikel.</p>
            ) : (
              <ul className="divide-y divide-line">
                {articleCategories.map((c) => (
                  <li key={c.id} className="flex items-center justify-between gap-4 px-5 py-4">
                    <div className="min-w-0">
                      <p className="font-bold">{c.name}</p>
                      <p className="text-xs text-muted">
                        /{c.slug} · {c._count.articles} artikel
                      </p>
                    </div>
                    {canEdit ? (
                      <ConfirmForm action={deleteCategory} message={`Hapus kategori "${c.name}"? Artikel terkait akan menjadi tanpa kategori.`}>
                        <input type="hidden" name="id" value={c.id} />
                        <input type="hidden" name="type" value="article" />
                        <button type="submit" className="h-8 shrink-0 border border-brand/40 px-2.5 text-xs font-semibold text-brand hover:bg-brand hover:text-white">
                          Hapus
                        </button>
                      </ConfirmForm>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
