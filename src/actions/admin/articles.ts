"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { assertRole, logAdmin } from "@/lib/auth";
import { resolveImageInput } from "@/lib/storage";
import { sanitizeRichText } from "@/lib/sanitize";
import { articleSchema } from "@/lib/validations";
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

async function uniqueArticleSlug(base: string, excludeId?: string) {
  const clean = slugify(base) || `cerita-${Date.now()}`;
  let slug = clean;
  let i = 1;
  while (
    await prisma.article.findFirst({
      where: { slug, ...(excludeId ? { id: { not: excludeId } } : {}) },
      select: { id: true },
    })
  ) {
    slug = `${clean}-${++i}`;
  }
  return slug;
}

export async function saveArticle(_prev: ActionState, formData: FormData): Promise<ActionState> {
  let user;
  try {
    user = await assertRole("EDITOR");
  } catch (e) {
    return errorState(e, "Akses ditolak.");
  }
  const dbError = requireDb();
  if (dbError) return dbError;

  const values = formValues(formData);
  const parsed = articleSchema.safeParse({
    ...values,
    featured: checkbox(formData, "featured"),
  });
  if (!parsed.success) return validationError(parsed.error);
  const data = parsed.data;

  try {
    const coverImage = await resolveImageInput(formData, "existingCoverImage", "coverFile", "articles");
    const publishedAt =
      toDate(data.publishedAt) ?? (data.status === "PUBLISHED" ? new Date() : null);
    const payload = {
      title: data.title,
      excerpt: data.excerpt,
      content: sanitizeRichText(data.content),
      coverImage,
      categoryId: data.categoryId ?? null,
      status: data.status,
      featured: Boolean(data.featured),
      seoTitle: data.seoTitle ?? null,
      seoDescription: data.seoDescription ?? null,
      publishedAt,
    };
    if (data.id) {
      const slug = await uniqueArticleSlug(data.slug || data.title, data.id);
      await prisma.article.update({ where: { id: data.id }, data: { ...payload, slug } });
      await logAdmin(user.id, "UPDATE", "Article", data.id, { title: data.title });
      revalidateContent(slug);
    } else {
      const slug = await uniqueArticleSlug(data.slug || data.title);
      const created = await prisma.article.create({
        data: { ...payload, slug, authorId: user.id },
      });
      await logAdmin(user.id, "CREATE", "Article", created.id, { title: data.title });
      revalidateContent(slug);
    }
  } catch (error) {
    return errorState(error, "Gagal menyimpan artikel.");
  }

  revalidatePath("/admin/articles");
  revalidatePath("/admin/dashboard");
  redirect("/admin/articles?saved=1");
}

export async function deleteArticle(formData: FormData) {
  const user = await assertRole("EDITOR");
  const id = String(formData.get("id") || "");
  if (!id) return;
  await prisma.article.update({ where: { id }, data: { deletedAt: new Date() } });
  await logAdmin(user.id, "DELETE", "Article", id);
  revalidateContent();
  revalidatePath("/admin/articles");
}

export async function toggleArticlePublish(formData: FormData) {
  const user = await assertRole("EDITOR");
  const id = String(formData.get("id") || "");
  const next = String(formData.get("next") || "");
  if (!id || !["DRAFT", "PUBLISHED"].includes(next)) return;
  await prisma.article.update({
    where: { id },
    data: {
      status: next as "DRAFT" | "PUBLISHED",
      ...(next === "PUBLISHED" ? { publishedAt: new Date() } : {}),
    },
  });
  await logAdmin(user.id, "PUBLISH", "Article", id, { status: next });
  revalidateContent();
  revalidatePath("/admin/articles");
}
