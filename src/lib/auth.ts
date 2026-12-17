import "server-only";
import { cache } from "react";
import type { Role, User } from "@prisma/client";
import { redirect } from "next/navigation";
import { prisma, hasDatabase } from "./prisma";
import { createSupabaseServerClient } from "./supabase/server";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: Role;
  isActive: boolean;
  supabaseId: string | null;
};

export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  if (!hasDatabase()) return null;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();
  if (!authUser?.email) return null;

  let appUser = await prisma.user.findFirst({
    where: {
      OR: [{ supabaseId: authUser.id }, { email: authUser.email.toLowerCase() }],
    },
  });

  if (!appUser) return null;
  if (!appUser.isActive) return null;

  if (appUser.supabaseId !== authUser.id) {
    appUser = await prisma.user.update({
      where: { id: appUser.id },
      data: { supabaseId: authUser.id },
    });
  }

  return {
    id: appUser.id,
    email: appUser.email,
    name: appUser.name,
    role: appUser.role,
    isActive: appUser.isActive,
    supabaseId: appUser.supabaseId,
  };
});

export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  return user;
}

export const ROLE_RANK: Record<Role, number> = { VIEWER: 1, EDITOR: 2, ADMIN: 3 };

export async function requireRole(minimum: Role): Promise<SessionUser> {
  const user = await requireUser();
  if (ROLE_RANK[user.role] < ROLE_RANK[minimum]) {
    throw new Error("Akses ditolak: peran Anda tidak memiliki izin untuk aksi ini.");
  }
  return user;
}

export async function assertRole(minimum: Role): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Sesi tidak valid. Silakan masuk kembali.");
  if (ROLE_RANK[user.role] < ROLE_RANK[minimum]) {
    throw new Error("Akses ditolak: peran Anda tidak memiliki izin untuk aksi ini.");
  }
  return user;
}

export async function logAdmin(
  userId: string | null,
  action: string,
  entity: string,
  entityId?: string | null,
  detail?: Record<string, unknown>,
) {
  if (!hasDatabase()) return;
  try {
    await prisma.adminLog.create({
      data: {
        userId,
        action,
        entity,
        entityId: entityId ?? null,
        detail: detail ? (detail as object) : undefined,
      },
    });
  } catch (error) {
    console.error("Failed to write admin log", error);
  }
}

export function toSessionUser(user: User): SessionUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    isActive: user.isActive,
    supabaseId: user.supabaseId,
  };
}
