import { revalidatePath } from "next/cache";
import { hasDatabase } from "@/lib/prisma";
import { fieldErrors } from "@/lib/validations";
import type { ZodError } from "zod";
import type { ActionState } from "@/actions/types";

export function formValues(formData: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string") out[key] = value;
  }
  return out;
}

export function checkbox(formData: FormData, key: string) {
  const v = formData.get(key);
  return v === "on" || v === "true" || v === "1";
}

export function requireDb(): ActionState | null {
  if (!hasDatabase()) {
    return {
      ok: false,
      message:
        "Database belum dikonfigurasi. Isi DATABASE_URL (dan DIRECT_URL) pada environment lalu jalankan migrasi.",
    };
  }
  return null;
}

export function validationError(error: ZodError, message = "Periksa kembali isian formulir."): ActionState {
  return { ok: false, message, errors: fieldErrors(error) };
}

export function errorState(error: unknown, fallback: string): ActionState {
  console.error(fallback, error);
  const msg = error instanceof Error ? error.message : "";
  if (msg.includes("Unique constraint")) {
    return { ok: false, message: "Data dengan nilai unik tersebut sudah ada (misalnya slug atau email)." };
  }
  return { ok: false, message: fallback };
}

export function revalidateContent(slug?: string | null) {
  revalidatePath("/");
  revalidatePath("/tentang-kami");
  revalidatePath("/program");
  revalidatePath("/kegiatan");
  revalidatePath("/cerita");
  revalidatePath("/galeri");
  if (slug) {
    revalidatePath(`/program/${slug}`);
    revalidatePath(`/kegiatan/${slug}`);
    revalidatePath(`/cerita/${slug}`);
  }
}
