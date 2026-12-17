"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { assertRole, logAdmin } from "@/lib/auth";
import { resolveImageInput } from "@/lib/storage";
import { programSchema } from "@/lib/validations";
import { slugify, toDate } from "@/lib/utils";
import type { ActionState } from "@/actions/types";
import {
  checkbox,
  errorState,
  formValues,
  requireDb,
  revalidateContent,
  validationError,
} from "./helpers";

async function uniqueProgramSlug(base: string, excludeId?: string) {
  let slug = slugify(base) || `program-${Date.now()}`;
  let i = 1;
  while (
    await prisma.program.findFirst({
      where: { slug, ...(excludeId ? { id: { not: excludeId } } : {}) },
      select: { id: true },
    })
  ) {
    slug = `${slugify(base)}-${++i}`;
  }
  return slug;
}

export async function saveProgram(_prev: ActionState, formData: FormData): Promise<ActionState> {
  let user;
  try {
    user = await assertRole("EDITOR");
  } catch (e) {
    return errorState(e, "Akses ditolak.");
  }
  const dbError = requireDb();
  if (dbError) return dbError;

  const values = formValues(formData);
  const parsed = programSchema.safeParse({
    ...values,
    featured: checkbox(formData, "featured"),
  });
  if (!parsed.success) return validationError(parsed.error);
  const data = parsed.data;

  try {
    const coverImage = await resolveImageInput(formData, "existingCoverImage", "coverFile", "programs");
    const payload = {
      title: data.title,
      summary: data.summary,
      description: data.description,
      objectives: (data.objectives ?? "")
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      coverImage,
      location: data.location ?? null,
      startDate: toDate(data.startDate),
      endDate: toDate(data.endDate),
      status: data.status,
      published: data.published,
      featured: Boolean(data.featured),
      categoryId: data.categoryId ?? null,
    };

    if (data.id) {
      const slug = data.slug
        ? await uniqueProgramSlug(data.slug, data.id)
        : await uniqueProgramSlug(data.title, data.id);
      await prisma.program.update({ where: { id: data.id }, data: { ...payload, slug } });
      await logAdmin(user.id, "UPDATE", "Program", data.id, { title: data.title });
      revalidateContent(slug);
    } else {
      const slug = await uniqueProgramSlug(data.slug || data.title);
      const created = await prisma.program.create({ data: { ...payload, slug } });
      await logAdmin(user.id, "CREATE", "Program", created.id, { title: data.title });
      revalidateContent(slug);
    }
  } catch (error) {
    return errorState(error, "Gagal menyimpan program.");
  }

  revalidatePath("/admin/programs");
  revalidatePath("/admin/dashboard");
  redirect("/admin/programs?saved=1");
}

export async function deleteProgram(formData: FormData) {
  const user = await assertRole("EDITOR");
  const id = String(formData.get("id") || "");
  if (!id) return;
  await prisma.program.update({ where: { id }, data: { deletedAt: new Date() } });
  await logAdmin(user.id, "DELETE", "Program", id);
  revalidateContent();
  revalidatePath("/admin/programs");
}

export async function toggleProgramPublish(formData: FormData) {
  const user = await assertRole("EDITOR");
  const id = String(formData.get("id") || "");
  const next = String(formData.get("next") || "");
  if (!id || !["DRAFT", "PUBLISHED"].includes(next)) return;
  await prisma.program.update({
    where: { id },
    data: { published: next as "DRAFT" | "PUBLISHED" },
  });
  await logAdmin(user.id, "PUBLISH", "Program", id, { published: next });
  revalidateContent();
  revalidatePath("/admin/programs");
}
