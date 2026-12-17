"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { assertRole, logAdmin } from "@/lib/auth";
import { partnershipUpdateSchema, volunteerUpdateSchema } from "@/lib/validations";
import type { ActionState } from "@/actions/types";
import { errorState, formValues, requireDb, validationError } from "./helpers";

export async function updateVolunteer(_prev: ActionState, formData: FormData): Promise<ActionState> {
  let user;
  try {
    user = await assertRole("EDITOR");
  } catch (e) {
    return errorState(e, "Akses ditolak.");
  }
  const dbError = requireDb();
  if (dbError) return dbError;

  const parsed = volunteerUpdateSchema.safeParse(formValues(formData));
  if (!parsed.success) return validationError(parsed.error);
  try {
    await prisma.volunteer.update({
      where: { id: parsed.data.id },
      data: { status: parsed.data.status, adminNotes: parsed.data.adminNotes ?? null },
    });
    await logAdmin(user.id, "UPDATE_STATUS", "Volunteer", parsed.data.id, { status: parsed.data.status });
  } catch (error) {
    return errorState(error, "Gagal memperbarui data relawan.");
  }
  revalidatePath("/admin/volunteers");
  revalidatePath("/admin/dashboard");
  return { ok: true, message: "Status relawan berhasil diperbarui." };
}

export async function updatePartnership(_prev: ActionState, formData: FormData): Promise<ActionState> {
  let user;
  try {
    user = await assertRole("EDITOR");
  } catch (e) {
    return errorState(e, "Akses ditolak.");
  }
  const dbError = requireDb();
  if (dbError) return dbError;

  const parsed = partnershipUpdateSchema.safeParse(formValues(formData));
  if (!parsed.success) return validationError(parsed.error);
  try {
    await prisma.partnership.update({
      where: { id: parsed.data.id },
      data: { status: parsed.data.status, adminNotes: parsed.data.adminNotes ?? null },
    });
    await logAdmin(user.id, "UPDATE_STATUS", "Partnership", parsed.data.id, {
      status: parsed.data.status,
    });
  } catch (error) {
    return errorState(error, "Gagal memperbarui data kemitraan.");
  }
  revalidatePath("/admin/partnerships");
  revalidatePath("/admin/dashboard");
  return { ok: true, message: "Status kemitraan berhasil diperbarui." };
}
