"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { assertRole, logAdmin } from "@/lib/auth";
import { categorySchema } from "@/lib/validations";
import { slugify } from "@/lib/utils";
import type { ActionState } from "@/actions/types";
import { errorState, formValues, requireDb, revalidateContent, validationError } from "./helpers";

async function uniqueSlug(type: "program" | "article", name: string, excludeId?: string) {
  const clean = slugify(name) || `${type}-${Date.now()}`;
  let slug = clean;
  let i = 1;
  for (;;) {
    const exists =
      type === "program"
        ? await prisma.programCategory.findFirst({
            where: { slug, ...(excludeId ? { id: { not: excludeId } } : {}) },
            select: { id: true },
          })
        : await prisma.articleCategory.findFirst({
            where: { slug, ...(excludeId ? { id: { not: excludeId } } : {}) },
            select: { id: true },
          });
    if (!exists) return slug;
    slug = `${clean}-${++i}`;
  }
}

export async function saveCategory(_prev: ActionState, formData: FormData): Promise<ActionState> {
  let user;
  try {
    user = await assertRole("EDITOR");
  } catch (e) {
    return errorState(e, "Akses ditolak.");
  }
  const dbError = requireDb();
  if (dbError) return dbError;

  const parsed = categorySchema.safeParse(formValues(formData));
  if (!parsed.success) return validationError(parsed.error);
  const data = parsed.data;

  try {
    const slug = await uniqueSlug(data.type, data.name, data.id);
    if (data.type === "program") {
      if (data.id) {
        await prisma.programCategory.update({
          where: { id: data.id },
          data: { name: data.name, slug, description: data.description ?? null },
        });
      } else {
        const created = await prisma.programCategory.create({
          data: { name: data.name, slug, description: data.description ?? null },
        });
        await logAdmin(user.id, "CREATE", "ProgramCategory", created.id, { name: data.name });
      }
    } else {
      if (data.id) {
        await prisma.articleCategory.update({
          where: { id: data.id },
          data: { name: data.name, slug },
        });
      } else {
        const created = await prisma.articleCategory.create({ data: { name: data.name, slug } });
        await logAdmin(user.id, "CREATE", "ArticleCategory", created.id, { name: data.name });
      }
    }
  } catch (error) {
    return errorState(error, "Gagal menyimpan kategori.");
  }

  revalidateContent();
  revalidatePath("/admin/categories");
  return { ok: true, message: "Kategori berhasil disimpan." };
}

export async function deleteCategory(formData: FormData) {
  const user = await assertRole("EDITOR");
  const id = String(formData.get("id") || "");
  const type = String(formData.get("type") || "");
  if (!id) return;
  if (type === "program") {
    await prisma.programCategory.delete({ where: { id } });
  } else if (type === "article") {
    await prisma.articleCategory.delete({ where: { id } });
  } else {
    return;
  }
  await logAdmin(user.id, "DELETE", type === "program" ? "ProgramCategory" : "ArticleCategory", id);
  revalidateContent();
  revalidatePath("/admin/categories");
}
