"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { assertRole, logAdmin } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { userSchema } from "@/lib/validations";
import type { ActionState } from "@/actions/types";
import { checkbox, errorState, formValues, requireDb, validationError } from "./helpers";

export async function saveUser(_prev: ActionState, formData: FormData): Promise<ActionState> {
  let actor;
  try {
    actor = await assertRole("ADMIN");
  } catch (e) {
    return errorState(e, "Akses ditolak.");
  }
  const dbError = requireDb();
  if (dbError) return dbError;

  const parsed = userSchema.safeParse({
    ...formValues(formData),
    isActive: checkbox(formData, "isActive"),
  });
  if (!parsed.success) return validationError(parsed.error);
  const data = parsed.data;
  const admin = createSupabaseAdminClient();

  try {
    if (data.id) {
      const target = await prisma.user.findUnique({ where: { id: data.id } });
      if (!target) return { ok: false, message: "Pengguna tidak ditemukan." };
      if (target.id === actor.id && (data.role !== target.role || !data.isActive)) {
        return { ok: false, message: "Anda tidak dapat menonaktifkan atau mengubah peran akun sendiri." };
      }
      if (target.email !== data.email) {
        const duplicate = await prisma.user.findUnique({ where: { email: data.email } });
        if (duplicate) return { ok: false, message: "Email sudah digunakan pengguna lain." };
      }
      if (data.password) {
        if (data.password.length < 8) {
          return { ok: false, message: "Password minimal 8 karakter.", errors: { password: "Minimal 8 karakter" } };
        }
        if (!admin) return { ok: false, message: "SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi untuk mengubah password." };
        if (!target.supabaseId) return { ok: false, message: "Akun ini belum tertaut ke Supabase Auth." };
        const { error } = await admin.auth.admin.updateUserById(target.supabaseId, {
          password: data.password,
          email: data.email,
        });
        if (error) return { ok: false, message: `Gagal memperbarui kredensial: ${error.message}` };
      }
      await prisma.user.update({
        where: { id: data.id },
        data: { email: data.email, name: data.name, role: data.role, isActive: Boolean(data.isActive) },
      });
      await logAdmin(actor.id, "UPDATE", "User", data.id, { email: data.email, role: data.role });
    } else {
      if (!data.password || data.password.length < 8) {
        return { ok: false, message: "Password minimal 8 karakter untuk pengguna baru.", errors: { password: "Minimal 8 karakter" } };
      }
      if (!admin) {
        return {
          ok: false,
          message:
            "SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi. Pengguna baru harus dibuat melalui Supabase Auth terlebih dahulu.",
        };
      }
      const { data: createdAuth, error } = await admin.auth.admin.createUser({
        email: data.email,
        password: data.password,
        email_confirm: true,
      });
      if (error || !createdAuth.user) {
        return { ok: false, message: `Gagal membuat akun auth: ${error?.message ?? "kesalahan tidak diketahui"}` };
      }
      try {
        const created = await prisma.user.create({
          data: {
            email: data.email,
            name: data.name,
            role: data.role,
            isActive: Boolean(data.isActive),
            supabaseId: createdAuth.user.id,
          },
        });
        await logAdmin(actor.id, "CREATE", "User", created.id, { email: data.email, role: data.role });
      } catch (dbErr) {
        await admin.auth.admin.deleteUser(createdAuth.user.id).catch(() => undefined);
        throw dbErr;
      }
    }
  } catch (error) {
    return errorState(error, "Gagal menyimpan pengguna.");
  }

  revalidatePath("/admin/users");
  return { ok: true, message: "Pengguna berhasil disimpan." };
}

export async function toggleUserActive(formData: FormData) {
  const actor = await assertRole("ADMIN");
  const id = String(formData.get("id") || "");
  const next = String(formData.get("next") || "") === "1";
  if (!id || id === actor.id) return;
  await prisma.user.update({ where: { id }, data: { isActive: next } });
  await logAdmin(actor.id, "TOGGLE_ACTIVE", "User", id, { isActive: next });
  revalidatePath("/admin/users");
}
