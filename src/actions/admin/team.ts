"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { assertRole, logAdmin } from "@/lib/auth";
import { resolveImageInput } from "@/lib/storage";
import { teamSchema } from "@/lib/validations";
import type { ActionState } from "@/actions/types";
import { checkbox, errorState, formValues, requireDb, validationError } from "./helpers";

export async function saveTeamMember(_prev: ActionState, formData: FormData): Promise<ActionState> {
  let user;
  try {
    user = await assertRole("EDITOR");
  } catch (e) {
    return errorState(e, "Akses ditolak.");
  }
  const dbError = requireDb();
  if (dbError) return dbError;

  const parsed = teamSchema.safeParse({
    ...formValues(formData),
    isActive: checkbox(formData, "isActive"),
  });
  if (!parsed.success) return validationError(parsed.error);
  const data = parsed.data;

  try {
    const photoUrl = await resolveImageInput(formData, "existingPhotoUrl", "photoFile", "team");
    const payload = {
      name: data.name,
      position: data.position,
      photoUrl,
      bio: data.bio ?? null,
      socialUrl: data.socialUrl ?? null,
      order: data.order ?? 0,
      isActive: Boolean(data.isActive),
    };
    if (data.id) {
      await prisma.teamMember.update({ where: { id: data.id }, data: payload });
      await logAdmin(user.id, "UPDATE", "TeamMember", data.id, { name: data.name });
    } else {
      const created = await prisma.teamMember.create({ data: payload });
      await logAdmin(user.id, "CREATE", "TeamMember", created.id, { name: data.name });
    }
  } catch (error) {
    return errorState(error, "Gagal menyimpan anggota tim.");
  }
  revalidatePath("/tentang-kami");
  revalidatePath("/admin/team");
  return { ok: true, message: "Anggota tim berhasil disimpan." };
}

export async function deleteTeamMember(formData: FormData) {
  const user = await assertRole("EDITOR");
  const id = String(formData.get("id") || "");
  if (!id) return;
  await prisma.teamMember.delete({ where: { id } });
  await logAdmin(user.id, "DELETE", "TeamMember", id);
  revalidatePath("/tentang-kami");
  revalidatePath("/admin/team");
}
