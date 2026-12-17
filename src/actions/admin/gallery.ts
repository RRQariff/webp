"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { assertRole, logAdmin } from "@/lib/auth";
import { resolveImageInput, uploadImage, validateImageFile } from "@/lib/storage";
import { gallerySchema } from "@/lib/validations";
import type { ActionState } from "@/actions/types";
import { errorState, formValues, requireDb, validationError } from "./helpers";

export async function saveGalleryItem(_prev: ActionState, formData: FormData): Promise<ActionState> {
  let user;
  try {
    user = await assertRole("EDITOR");
  } catch (e) {
    return errorState(e, "Akses ditolak.");
  }
  const dbError = requireDb();
  if (dbError) return dbError;

  const parsed = gallerySchema.safeParse(formValues(formData));
  if (!parsed.success) return validationError(parsed.error);
  const data = parsed.data;

  try {
    const imageUrl = await resolveImageInput(formData, "existingImageUrl", "imageFile", "gallery");
    if (!imageUrl) return { ok: false, message: "Unggah gambar atau isi URL gambar." };
    const payload = {
      title: data.title,
      imageUrl,
      category: data.category,
      sortOrder: data.sortOrder ?? 0,
      programId: data.programId ?? null,
      activityId: data.activityId ?? null,
    };
    if (data.id) {
      await prisma.gallery.update({ where: { id: data.id }, data: payload });
      await logAdmin(user.id, "UPDATE", "Gallery", data.id, { title: data.title });
    } else {
      const created = await prisma.gallery.create({ data: payload });
      await logAdmin(user.id, "CREATE", "Gallery", created.id, { title: data.title });
    }
  } catch (error) {
    return errorState(error, "Gagal menyimpan gambar galeri.");
  }
  revalidatePath("/galeri");
  revalidatePath("/admin/gallery");
  return { ok: true, message: "Gambar galeri berhasil disimpan." };
}

export async function uploadGalleryImages(_prev: ActionState, formData: FormData): Promise<ActionState> {
  let user;
  try {
    user = await assertRole("EDITOR");
  } catch (e) {
    return errorState(e, "Akses ditolak.");
  }
  const dbError = requireDb();
  if (dbError) return dbError;

  const category = String(formData.get("category") || "Kegiatan").trim() || "Kegiatan";
  const programId = String(formData.get("programId") || "") || null;
  const activityId = String(formData.get("activityId") || "") || null;
  const caption = String(formData.get("caption") || "").trim();
  const files = formData.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length === 0) return { ok: false, message: "Pilih minimal satu gambar untuk diunggah." };
  if (files.length > 12) return { ok: false, message: "Maksimal 12 gambar per unggahan." };

  let uploaded = 0;
  const failures: string[] = [];
  for (const file of files) {
    const invalid = validateImageFile(file);
    if (invalid) {
      failures.push(`${file.name}: ${invalid}`);
      continue;
    }
    try {
      const imageUrl = await uploadImage(file, "gallery");
      const title = caption || file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
      await prisma.gallery.create({
        data: { title: title.slice(0, 200), imageUrl, category, programId, activityId },
      });
      uploaded++;
    } catch (error) {
      failures.push(`${file.name}: ${error instanceof Error ? error.message : "gagal diunggah"}`);
    }
  }
  if (uploaded > 0) {
    await logAdmin(user.id, "UPLOAD", "Gallery", null, { uploaded });
    revalidatePath("/galeri");
    revalidatePath("/admin/gallery");
  }
  if (uploaded === 0) {
    return { ok: false, message: failures[0] ?? "Tidak ada gambar yang berhasil diunggah." };
  }
  return {
    ok: true,
    message: `${uploaded} gambar berhasil diunggah.${failures.length ? ` ${failures.length} gagal: ${failures[0]}` : ""}`,
  };
}

export async function deleteGalleryItem(formData: FormData) {
  const user = await assertRole("EDITOR");
  const id = String(formData.get("id") || "");
  if (!id) return;
  await prisma.gallery.update({ where: { id }, data: { deletedAt: new Date() } });
  await logAdmin(user.id, "DELETE", "Gallery", id);
  revalidatePath("/galeri");
  revalidatePath("/admin/gallery");
}
