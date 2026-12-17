"use server";

import { redirect } from "next/navigation";
import { prisma, hasDatabase } from "@/lib/prisma";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { loginSchema } from "@/lib/validations";
import { logAdmin } from "@/lib/auth";

export type LoginState = { error?: string };

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data login tidak valid." };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      error:
        "Autentikasi belum dikonfigurasi. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY terlebih dahulu.",
    };
  }
  if (!hasDatabase()) {
    return { error: "Database belum dikonfigurasi (DATABASE_URL)." };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (error || !data.user) {
    return { error: "Email atau password salah." };
  }

  const appUser = await prisma.user.findFirst({
    where: {
      OR: [{ supabaseId: data.user.id }, { email: parsed.data.email }],
    },
  });
  if (!appUser || !appUser.isActive) {
    await supabase.auth.signOut();
    return { error: "Akun ini tidak memiliki akses aktif ke dashboard admin." };
  }
  if (appUser.supabaseId !== data.user.id) {
    await prisma.user.update({
      where: { id: appUser.id },
      data: { supabaseId: data.user.id },
    });
  }
  await logAdmin(appUser.id, "LOGIN", "User", appUser.id);

  const next = String(formData.get("next") || "");
  redirect(next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin/dashboard");
}

export async function logoutAction() {
  const supabase = await createSupabaseServerClient();
  if (supabase) await supabase.auth.signOut();
  redirect("/admin/login");
}
