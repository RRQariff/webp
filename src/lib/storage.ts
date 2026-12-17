import { createSupabaseAdminClient } from "./supabase/admin";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];

export function validateImageFile(file: File) {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return "Format gambar tidak didukung. Gunakan JPG, PNG, WebP, GIF, atau AVIF.";
  }
  if (file.size > MAX_BYTES) {
    return "Ukuran gambar maksimal 5 MB.";
  }
  return null;
}

export function getStorageBucket() {
  return process.env.SUPABASE_STORAGE_BUCKET || "media";
}

export async function uploadImage(file: File, folder: string): Promise<string> {
  const validationError = validateImageFile(file);
  if (validationError) throw new Error(validationError);

  const admin = createSupabaseAdminClient();
  if (!admin) {
    throw new Error(
      "Supabase Storage belum dikonfigurasi. Isi NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY.",
    );
  }

  const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error } = await admin.storage.from(getStorageBucket()).upload(path, buffer, {
    contentType: file.type,
    upsert: false,
  });
  if (error) throw new Error(`Gagal mengunggah gambar: ${error.message}`);

  const { data } = admin.storage.from(getStorageBucket()).getPublicUrl(path);
  return data.publicUrl;
}

export async function resolveImageInput(
  formData: FormData,
  urlField: string,
  fileField: string,
  folder: string,
): Promise<string | null> {
  const file = formData.get(fileField);
  if (file instanceof File && file.size > 0) {
    return uploadImage(file, folder);
  }
  const url = formData.get(urlField);
  if (typeof url === "string" && url.trim()) return url.trim();
  return null;
}
