"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { assertRole, logAdmin } from "@/lib/auth";
import { resolveImageInput } from "@/lib/storage";
import { activitySchema } from "@/lib/validations";
import { slugify, toDate } from "@/lib/utils";
import type { ActionState } from "@/actions/types";
import { errorState, formValues, requireDb, revalidateContent, validationError } from "./helpers";

async function uniqueActivitySlug(base: string, excludeId?: string) {
  const clean = slugify(base) || `kegiatan-${Date.now()}`;
  let slug = clean;
  let i = 1;
  while (
    await prisma.activity.findFirst({
      where: { slug, ...(excludeId ? { id: { not: excludeId } } : {}) },
      select: { id: true },
    })
  ) {
    slug = `${clean}-${++i}`;
  }
  return slug;
}

export async function saveActivity(_prev: ActionState, formData: FormData): Promise<ActionState> {
  let user;
  try {
    user = await assertRole("EDITOR");
  } catch (e) {
    return errorState(e, "Akses ditolak.");
  }
  const dbError = requireDb();
  if (dbError) return dbError;

  const values = formValues(formData);
  const parsed = activitySchema.safeParse(values);
  if (!parsed.success) return validationError(parsed.error);
  const data = parsed.data;

  const eventDate = toDate(data.eventDate);
  if (!eventDate) return { ok: false, message: "Tanggal kegiatan tidak valid." };

  try {
    const coverImage = await resolveImageInput(formData, "existingCoverImage", "coverFile", "activities");
    const payload = {
      title: data.title,
      description: data.description,
      coverImage,
      location: data.location,
      eventDate,
      endDate: toDate(data.endDate),
      status: data.status,
      published: data.published,
      programId: data.programId ?? null,
    };
    if (data.id) {
      const slug = await uniqueActivitySlug(data.slug || data.title, data.id);
      await prisma.activity.update({ where: { id: data.id }, data: { ...payload, slug } });
      await logAdmin(user.id, "UPDATE", "Activity", data.id, { title: data.title });
      revalidateContent(slug);
    } else {
      const slug = await uniqueActivitySlug(data.slug || data.title);
      const created = await prisma.activity.create({ data: { ...payload, slug } });
      await logAdmin(user.id, "CREATE", "Activity", created.id, { title: data.title });
      revalidateContent(slug);
    }
  } catch (error) {
    return errorState(error, "Gagal menyimpan kegiatan.");
  }

  revalidatePath("/admin/activities");
  revalidatePath("/admin/dashboard");
  redirect("/admin/activities?saved=1");
}

export async function deleteActivity(formData: FormData) {
  const user = await assertRole("EDITOR");
  const id = String(formData.get("id") || "");
  if (!id) return;
  await prisma.activity.update({ where: { id }, data: { deletedAt: new Date() } });
  await logAdmin(user.id, "DELETE", "Activity", id);
  revalidateContent();
  revalidatePath("/admin/activities");
}

export async function toggleActivityPublish(formData: FormData) {
  const user = await assertRole("EDITOR");
  const id = String(formData.get("id") || "");
  const next = String(formData.get("next") || "");
  if (!id || !["DRAFT", "PUBLISHED"].includes(next)) return;
  await prisma.activity.update({
    where: { id },
    data: { published: next as "DRAFT" | "PUBLISHED" },
  });
  await logAdmin(user.id, "PUBLISH", "Activity", id, { published: next });
  revalidateContent();
  revalidatePath("/admin/activities");
}
