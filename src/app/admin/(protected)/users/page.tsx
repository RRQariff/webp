import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ROLE_RANK, requireUser } from "@/lib/auth";
import { saveUser, toggleUserActive } from "@/actions/admin/users";
import { ActionForm } from "@/components/admin/action-form";
import { Badge, Field, Input, Select } from "@/components/ui/fields";
import { ROLE_LABEL, formatDate, ROLE_LABEL as ROLE } from "@/lib/utils";

export const dynamic = "force-dynamic";

const roles = ["ADMIN", "EDITOR", "VIEWER"] as const;

export default async function AdminUsersPage() {
  const actor = await requireUser();
  if (ROLE_RANK[actor.role] < ROLE_RANK.ADMIN) redirect("/admin/dashboard");
  const users = await prisma.user.findMany({ orderBy: { createdAt: "asc" } });

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Akses</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight">Pengguna Admin</h1>
        <p className="mt-1 text-sm text-muted">
          Kelola akun pengurus dan perannya. Administrator dapat mengelola pengguna & pengaturan; Editor mengelola konten;
          Viewer hanya melihat data.
        </p>
      </div>

      <section className="border border-line bg-white p-5 sm:p-6">
        <h2 className="text-lg font-extrabold tracking-tight">Tambah pengguna</h2>
        <p className="mt-1 text-xs text-muted">
          Membuat pengguna baru memerlukan <code>SUPABASE_SERVICE_ROLE_KEY</code> agar akun Supabase Auth ikut dibuat.
        </p>
        <div className="mt-5">
          <ActionForm action={saveUser} submitLabel="Tambah pengguna">
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <Field label="Nama" htmlFor="new-user-name" required>
                <Input id="new-user-name" name="name" required placeholder="Nama pengurus" />
              </Field>
              <Field label="Email" htmlFor="new-user-email" required>
                <Input id="new-user-email" name="email" type="email" required placeholder="nama@organisasi.org" />
              </Field>
              <Field label="Password awal" htmlFor="new-user-password" required hint="Minimal 8 karakter.">
                <Input id="new-user-password" name="password" type="password" required minLength={8} placeholder="••••••••" />
              </Field>
              <Field label="Peran" htmlFor="new-user-role" required>
                <Select id="new-user-role" name="role" defaultValue="EDITOR" required>
                  {roles.map((r) => (
                    <option key={r} value={r}>
                      {ROLE_LABEL[r]}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <label className="flex items-center gap-2.5 text-sm font-semibold">
              <input type="checkbox" name="isActive" defaultChecked className="h-4 w-4 accent-[#d92332]" />
              Akun aktif
            </label>
          </ActionForm>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-extrabold tracking-tight">Daftar pengguna ({users.length})</h2>
        <div className="mt-4 space-y-4">
          {users.map((u) => {
            const isSelf = u.id === actor.id;
            return (
              <article key={u.id} className="border border-line bg-white">
                <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:px-5">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-ink text-sm font-bold text-white" aria-hidden>
                      {u.name.charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-bold">
                        {u.name} {isSelf ? <span className="text-xs font-semibold text-muted">(Anda)</span> : null}
                      </p>
                      <p className="truncate text-xs text-muted">
                        {u.email} · bergabung {formatDate(u.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={ROLE[u.role] === "Administrator" ? "brand" : "neutral"}>{ROLE[u.role] ?? u.role}</Badge>
                    <Badge tone={u.isActive ? "success" : "muted"}>{u.isActive ? "Aktif" : "Nonaktif"}</Badge>
                    {!isSelf ? (
                      <form action={toggleUserActive}>
                        <input type="hidden" name="id" value={u.id} />
                        <input type="hidden" name="next" value={u.isActive ? "0" : "1"} />
                        <button type="submit" className="h-8 border border-line px-2.5 text-xs font-semibold hover:border-ink">
                          {u.isActive ? "Nonaktifkan" : "Aktifkan"}
                        </button>
                      </form>
                    ) : null}
                  </div>
                </div>
                <details className="border-t border-line px-4 py-3 sm:px-5">
                  <summary className="cursor-pointer text-xs font-bold text-brand">Ubah data pengguna</summary>
                  <div className="mt-4">
                    <ActionForm action={saveUser} submitLabel="Simpan perubahan">
                      <input type="hidden" name="id" value={u.id} />
                      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        <Field label="Nama" htmlFor={`name-${u.id}`} required>
                          <Input id={`name-${u.id}`} name="name" defaultValue={u.name} required />
                        </Field>
                        <Field label="Email" htmlFor={`email-${u.id}`} required>
                          <Input id={`email-${u.id}`} name="email" type="email" defaultValue={u.email} required />
                        </Field>
                        <Field label="Peran" htmlFor={`role-${u.id}`} required>
                          <Select id={`role-${u.id}`} name="role" defaultValue={u.role} required>
                            {roles.map((r) => (
                              <option key={r} value={r}>
                                {ROLE_LABEL[r]}
                              </option>
                            ))}
                          </Select>
                        </Field>
                        <Field label="Password baru" htmlFor={`password-${u.id}`} hint="Kosongkan jika tidak diubah.">
                          <Input id={`password-${u.id}`} name="password" type="password" autoComplete="new-password" placeholder="Opsional, min. 8 karakter" />
                        </Field>
                      </div>
                      <label className="flex items-center gap-2.5 text-sm font-semibold">
                        <input type="checkbox" name="isActive" defaultChecked={u.isActive} disabled={isSelf} className="h-4 w-4 accent-[#d92332]" />
                        Akun aktif
                        {isSelf ? <span className="text-xs font-normal text-muted">(tidak dapat menonaktifkan diri sendiri)</span> : null}
                      </label>
                      {isSelf ? <input type="hidden" name="isActive" value="on" /> : null}
                    </ActionForm>
                  </div>
                </details>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
