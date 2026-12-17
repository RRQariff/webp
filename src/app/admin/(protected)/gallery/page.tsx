import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { deleteGalleryItem, saveGalleryItem, uploadGalleryImages } from "@/actions/admin/gallery";
import { ActionForm } from "@/components/admin/action-form";
import { ConfirmForm } from "@/components/admin/confirm-form";
import { Field, Input, Select } from "@/components/ui/fields";

export const dynamic = "force-dynamic";

export default async function AdminGalleryPage() {
  const user = await requireUser();
  const canEdit = user.role !== "VIEWER";

  const [items, programs, activities] = await Promise.all([
    prisma.gallery.findMany({
      where: { deletedAt: null },
      include: { program: { select: { title: true } }, activity: { select: { title: true } } },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    }),
    prisma.program.findMany({ where: { deletedAt: null }, orderBy: { title: "asc" }, select: { id: true, title: true } }),
    prisma.activity.findMany({ where: { deletedAt: null }, orderBy: { eventDate: "desc" }, select: { id: true, title: true } }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Media</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight">Galeri</h1>
        <p className="mt-1 text-sm text-muted">Unggah dokumentasi, atur caption, kategori, dan kaitkan dengan program atau kegiatan.</p>
      </div>

      {canEdit ? (
        <div className="grid gap-6 xl:grid-cols-2">
          <section className="border border-line bg-white p-5 sm:p-6">
            <h2 className="text-lg font-extrabold tracking-tight">Unggah beberapa gambar</h2>
            <p className="mt-1 text-xs text-muted">Maksimal 12 gambar sekaligus, masing-masing maksimal 5 MB (butuh Supabase Storage).</p>
            <div className="mt-5">
              <ActionForm action={uploadGalleryImages} submitLabel="Unggah gambar">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Kategori" htmlFor="upload-category" required>
                    <Input id="upload-category" name="category" defaultValue="Kegiatan" required />
                  </Field>
                  <Field label="Caption (opsional)" htmlFor="upload-caption" hint="Kosongkan untuk memakai nama file.">
                    <Input id="upload-caption" name="caption" placeholder="Aksi bersih sungai" />
                  </Field>
                  <Field label="Kaitkan ke program" htmlFor="upload-program">
                    <Select id="upload-program" name="programId" defaultValue="">
                      <option value="">Tidak ada</option>
                      {programs.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Kaitkan ke kegiatan" htmlFor="upload-activity">
                    <Select id="upload-activity" name="activityId" defaultValue="">
                      <option value="">Tidak ada</option>
                      {activities.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.title}
                        </option>
                      ))}
                    </Select>
                  </Field>
                </div>
                <Field label="Pilih gambar" htmlFor="upload-images" required>
                  <input id="upload-images" name="images" type="file" accept="image/*" multiple required className="block w-full text-sm file:mr-3 file:border-0 file:bg-ink file:px-4 file:py-2.5 file:text-xs file:font-bold file:text-white" />
                </Field>
              </ActionForm>
            </div>
          </section>

          <section className="border border-line bg-white p-5 sm:p-6">
            <h2 className="text-lg font-extrabold tracking-tight">Tambah lewat URL gambar</h2>
            <p className="mt-1 text-xs text-muted">Gunakan jika gambar sudah tersedia di internet.</p>
            <div className="mt-5">
              <ActionForm action={saveGalleryItem} submitLabel="Tambah ke galeri">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Judul / caption" htmlFor="g-title" required>
                    <Input id="g-title" name="title" required placeholder="Kebersamaan relawan" />
                  </Field>
                  <Field label="Kategori" htmlFor="g-category" required>
                    <Input id="g-category" name="category" defaultValue="Kegiatan" required />
                  </Field>
                </div>
                <Field label="URL gambar" htmlFor="existingImageUrl" required hint="https://…">
                  <Input id="existingImageUrl" name="existingImageUrl" required placeholder="https://images.unsplash.com/…" />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Kaitkan ke program" htmlFor="g-program">
                    <Select id="g-program" name="programId" defaultValue="">
                      <option value="">Tidak ada</option>
                      {programs.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Kaitkan ke kegiatan" htmlFor="g-activity">
                    <Select id="g-activity" name="activityId" defaultValue="">
                      <option value="">Tidak ada</option>
                      {activities.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.title}
                        </option>
                      ))}
                    </Select>
                  </Field>
                </div>
                <input type="hidden" name="sortOrder" value="0" />
                <input type="hidden" name="imageUrl" value="" />
              </ActionForm>
            </div>
          </section>
        </div>
      ) : null}

      <section>
        <h2 className="text-lg font-extrabold tracking-tight">Daftar gambar ({items.length})</h2>
        {items.length === 0 ? (
          <p className="mt-4 border border-dashed border-line bg-white px-5 py-10 text-sm text-muted">Belum ada gambar di galeri.</p>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((g) => (
              <article key={g.id} className="border border-line bg-white">
                <div className="relative aspect-[4/3] bg-ink">
                  <Image src={g.imageUrl} alt={g.title} fill sizes="(max-width: 640px) 100vw, 33vw" className="object-cover" />
                </div>
                <div className="space-y-3 p-4">
                  <div>
                    <p className="font-bold leading-snug">{g.title}</p>
                    <p className="text-xs text-muted">
                      {g.category} · urutan {g.sortOrder}
                      {g.program ? ` · ${g.program.title}` : ""}
                      {g.activity ? ` · ${g.activity.title}` : ""}
                    </p>
                  </div>
                  {canEdit ? (
                    <>
                      <details className="border-t border-line pt-3">
                        <summary className="cursor-pointer text-xs font-bold text-brand">Ubah caption & kategori</summary>
                        <div className="mt-3">
                          <ActionForm action={saveGalleryItem} submitLabel="Simpan">
                            <input type="hidden" name="id" value={g.id} />
                            <input type="hidden" name="existingImageUrl" value={g.imageUrl} />
                            <input type="hidden" name="programId" value={g.programId ?? ""} />
                            <input type="hidden" name="activityId" value={g.activityId ?? ""} />
                            <Field label="Judul / caption" htmlFor={`title-${g.id}`} required>
                              <Input id={`title-${g.id}`} name="title" defaultValue={g.title} required />
                            </Field>
                            <div className="grid gap-3 sm:grid-cols-2">
                              <Field label="Kategori" htmlFor={`category-${g.id}`} required>
                                <Input id={`category-${g.id}`} name="category" defaultValue={g.category} required />
                              </Field>
                              <Field label="Urutan" htmlFor={`order-${g.id}`}>
                                <Input id={`order-${g.id}`} name="sortOrder" type="number" min={0} defaultValue={g.sortOrder} />
                              </Field>
                            </div>
                          </ActionForm>
                        </div>
                      </details>
                      <ConfirmForm action={deleteGalleryItem} message={`Hapus gambar "${g.title}" dari galeri?`}>
                        <input type="hidden" name="id" value={g.id} />
                        <button type="submit" className="h-8 border border-brand/40 px-2.5 text-xs font-semibold text-brand hover:bg-brand hover:text-white">
                          Hapus gambar
                        </button>
                      </ConfirmForm>
                    </>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
