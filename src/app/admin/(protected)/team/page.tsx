import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { deleteTeamMember, saveTeamMember } from "@/actions/admin/team";
import { ActionForm } from "@/components/admin/action-form";
import { ConfirmForm } from "@/components/admin/confirm-form";
import { Badge, Field, Input, Textarea } from "@/components/ui/fields";

export const dynamic = "force-dynamic";

export default async function AdminTeamPage() {
  const user = await requireUser();
  const canEdit = user.role !== "VIEWER";
  const members = await prisma.teamMember.findMany({ orderBy: [{ order: "asc" }, { createdAt: "asc" }] });

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Organisasi</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight">Tim & Pengurus</h1>
        <p className="mt-1 text-sm text-muted">Kelola profil pengurus yang tampil di halaman Tentang Kami.</p>
      </div>

      {canEdit ? (
        <section className="border border-line bg-white p-5 sm:p-6">
          <h2 className="text-lg font-extrabold tracking-tight">Tambah anggota tim</h2>
          <div className="mt-5">
            <ActionForm action={saveTeamMember} submitLabel="Tambah anggota">
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <Field label="Nama" htmlFor="new-name" required>
                  <Input id="new-name" name="name" required placeholder="Nama lengkap" />
                </Field>
                <Field label="Jabatan" htmlFor="new-position" required>
                  <Input id="new-position" name="position" required placeholder="Koordinator Program" />
                </Field>
                <Field label="Urutan tampil" htmlFor="new-order">
                  <Input id="new-order" name="order" type="number" min={0} defaultValue={members.length + 1} />
                </Field>
              </div>
              <Field label="Bio singkat" htmlFor="new-bio">
                <Textarea id="new-bio" name="bio" rows={2} placeholder="Opsional" />
              </Field>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Unggah foto profil" htmlFor="new-photoFile" hint="JPG/PNG/WebP maks. 5 MB (butuh Supabase Storage).">
                  <input id="new-photoFile" name="photoFile" type="file" accept="image/*" className="block w-full text-sm file:mr-3 file:border-0 file:bg-ink file:px-4 file:py-2.5 file:text-xs file:font-bold file:text-white" />
                </Field>
                <Field label="Atau URL foto" htmlFor="new-existingPhotoUrl">
                  <Input id="new-existingPhotoUrl" name="existingPhotoUrl" placeholder="https://…" />
                </Field>
              </div>
              <Field label="Tautan profil / sosial media" htmlFor="new-socialUrl">
                <Input id="new-socialUrl" name="socialUrl" placeholder="https://instagram.com/…" />
              </Field>
              <input type="hidden" name="photoUrl" value="" />
              <label className="flex items-center gap-2.5 text-sm font-semibold">
                <input type="checkbox" name="isActive" defaultChecked className="h-4 w-4 accent-[#d92332]" />
                Tampilkan di halaman publik
              </label>
            </ActionForm>
          </div>
        </section>
      ) : null}

      <section>
        <h2 className="text-lg font-extrabold tracking-tight">Anggota tim ({members.length})</h2>
        {members.length === 0 ? (
          <p className="mt-4 border border-dashed border-line bg-white px-5 py-10 text-sm text-muted">Belum ada anggota tim.</p>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {members.map((m) => (
              <article key={m.id} className="border border-line bg-white">
                <div className="relative aspect-[4/3] bg-ink">
                  {m.photoUrl ? (
                    <Image src={m.photoUrl} alt={m.name} fill sizes="(max-width: 640px) 100vw, 33vw" className="object-cover" />
                  ) : (
                    <span className="absolute inset-0 flex items-center justify-center text-xs font-bold uppercase tracking-[0.2em] text-white/40">
                      Tanpa foto
                    </span>
                  )}
                </div>
                <div className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-bold">{m.name}</p>
                      <p className="truncate text-xs text-muted">{m.position} · urutan {m.order}</p>
                    </div>
                    <Badge tone={m.isActive ? "success" : "muted"}>{m.isActive ? "Aktif" : "Nonaktif"}</Badge>
                  </div>
                  {canEdit ? (
                    <>
                      <details className="border-t border-line pt-3">
                        <summary className="cursor-pointer text-xs font-bold text-brand">Ubah profil</summary>
                        <div className="mt-3">
                          <ActionForm action={saveTeamMember} submitLabel="Simpan">
                            <input type="hidden" name="id" value={m.id} />
                            <input type="hidden" name="photoUrl" value="" />
                            <Field label="Nama" htmlFor={`name-${m.id}`} required>
                              <Input id={`name-${m.id}`} name="name" defaultValue={m.name} required />
                            </Field>
                            <Field label="Jabatan" htmlFor={`position-${m.id}`} required>
                              <Input id={`position-${m.id}`} name="position" defaultValue={m.position} required />
                            </Field>
                            <Field label="Bio" htmlFor={`bio-${m.id}`}>
                              <Textarea id={`bio-${m.id}`} name="bio" defaultValue={m.bio ?? ""} rows={2} />
                            </Field>
                            <div className="grid gap-3 sm:grid-cols-2">
                              <Field label="Ganti foto (file)" htmlFor={`photoFile-${m.id}`}>
                                <input id={`photoFile-${m.id}`} name="photoFile" type="file" accept="image/*" className="block w-full text-xs file:mr-2 file:border-0 file:bg-ink file:px-3 file:py-2 file:text-[11px] file:font-bold file:text-white" />
                              </Field>
                              <Field label="Atau URL foto" htmlFor={`existingPhotoUrl-${m.id}`}>
                                <Input id={`existingPhotoUrl-${m.id}`} name="existingPhotoUrl" defaultValue={m.photoUrl ?? ""} />
                              </Field>
                            </div>
                            <Field label="Tautan sosial" htmlFor={`socialUrl-${m.id}`}>
                              <Input id={`socialUrl-${m.id}`} name="socialUrl" defaultValue={m.socialUrl ?? ""} />
                            </Field>
                            <Field label="Urutan" htmlFor={`order-${m.id}`}>
                              <Input id={`order-${m.id}`} name="order" type="number" min={0} defaultValue={m.order} />
                            </Field>
                            <label className="flex items-center gap-2 text-sm font-semibold">
                              <input type="checkbox" name="isActive" defaultChecked={m.isActive} className="h-4 w-4 accent-[#d92332]" />
                              Aktif (tampil di publik)
                            </label>
                          </ActionForm>
                        </div>
                      </details>
                      <ConfirmForm action={deleteTeamMember} message={`Hapus "${m.name}" dari daftar tim?`}>
                        <input type="hidden" name="id" value={m.id} />
                        <button type="submit" className="h-8 border border-brand/40 px-2.5 text-xs font-semibold text-brand hover:bg-brand hover:text-white">
                          Hapus anggota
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
