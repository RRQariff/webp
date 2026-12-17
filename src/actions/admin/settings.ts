"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { assertRole, logAdmin } from "@/lib/auth";
import { getSiteSettings } from "@/lib/settings";
import { resolveImageInput } from "@/lib/storage";
import type { SiteSettings } from "@/lib/types";
import type { ActionState } from "@/actions/types";
import { errorState, formValues, requireDb } from "./helpers";

async function saveSetting(key: keyof SiteSettings, value: unknown, actorId: string) {
  await prisma.siteSetting.upsert({
    where: { key },
    create: { key, value: value as object },
    update: { value: value as object },
  });
  await logAdmin(actorId, "UPDATE", "SiteSetting", key);
  revalidatePath("/");
  revalidatePath("/tentang-kami");
  revalidatePath("/kontak");
  revalidatePath("/admin/settings");
}

export async function saveOrganization(_prev: ActionState, formData: FormData): Promise<ActionState> {
  let actor;
  try {
    actor = await assertRole("ADMIN");
  } catch (e) {
    return errorState(e, "Akses ditolak.");
  }
  const dbError = requireDb();
  if (dbError) return dbError;

  const v = formValues(formData);
  const name = v.name?.trim();
  if (!name || name.length < 3) return { ok: false, message: "Nama organisasi minimal 3 karakter." };
  const email = v.email?.trim() || "";
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, message: "Format email organisasi tidak valid." };
  }

  try {
    const current = await getSiteSettings();
    const logoUrl = await resolveImageInput(formData, "existingLogoUrl", "logoFile", "settings");
    const organization = {
      ...current.organization,
      name,
      tagline: v.tagline?.trim() || "",
      description: v.description?.trim() || "",
      logoUrl: logoUrl ?? "",
      email,
      phone: v.phone?.trim() || "",
      whatsapp: v.whatsapp?.trim() || "",
      address: v.address?.trim() || "",
      mapsEmbedUrl: v.mapsEmbedUrl?.trim() || "",
      instagram: v.instagram?.trim() || "",
      facebook: v.facebook?.trim() || "",
      youtube: v.youtube?.trim() || "",
      tiktok: v.tiktok?.trim() || "",
      linkedin: v.linkedin?.trim() || "",
    };
    await saveSetting("organization", organization, actor.id);
  } catch (error) {
    return errorState(error, "Gagal menyimpan pengaturan organisasi.");
  }
  return { ok: true, message: "Pengaturan organisasi berhasil disimpan." };
}

export async function saveSeo(_prev: ActionState, formData: FormData): Promise<ActionState> {
  let actor;
  try {
    actor = await assertRole("ADMIN");
  } catch (e) {
    return errorState(e, "Akses ditolak.");
  }
  const dbError = requireDb();
  if (dbError) return dbError;
  const v = formValues(formData);
  const title = v.title?.trim() || "";
  const description = v.description?.trim() || "";
  if (title.length < 5) return { ok: false, message: "Judul SEO minimal 5 karakter." };
  if (description.length < 20) return { ok: false, message: "Deskripsi SEO minimal 20 karakter." };
  try {
    await saveSetting("seo", { title, description }, actor.id);
  } catch (error) {
    return errorState(error, "Gagal menyimpan pengaturan SEO.");
  }
  return { ok: true, message: "Pengaturan SEO berhasil disimpan." };
}

export async function saveHero(_prev: ActionState, formData: FormData): Promise<ActionState> {
  let actor;
  try {
    actor = await assertRole("ADMIN");
  } catch (e) {
    return errorState(e, "Akses ditolak.");
  }
  const dbError = requireDb();
  if (dbError) return dbError;
  const v = formValues(formData);
  if ((v.headline?.trim().length ?? 0) < 5) return { ok: false, message: "Headline hero minimal 5 karakter." };
  try {
    const current = await getSiteSettings();
    const imageUrl = await resolveImageInput(formData, "existingHeroImage", "heroFile", "settings");
    await saveSetting(
      "hero",
      {
        headline: v.headline.trim(),
        highlight: v.highlight?.trim() || "",
        subheadline: v.subheadline?.trim() || "",
        imageUrl: imageUrl ?? current.hero.imageUrl,
      },
      actor.id,
    );
  } catch (error) {
    return errorState(error, "Gagal menyimpan pengaturan hero.");
  }
  return { ok: true, message: "Pengaturan hero berhasil disimpan." };
}

export async function saveAbout(_prev: ActionState, formData: FormData): Promise<ActionState> {
  let actor;
  try {
    actor = await assertRole("ADMIN");
  } catch (e) {
    return errorState(e, "Akses ditolak.");
  }
  const dbError = requireDb();
  if (dbError) return dbError;
  const v = formValues(formData);
  if ((v.intro?.trim().length ?? 0) < 20) return { ok: false, message: "Pengantar minimal 20 karakter." };
  const mission = (v.mission || "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
  const values = (v.values || "")
    .split("\n")
    .map((line) => {
      const [title, ...rest] = line.split("|");
      return { title: (title || "").trim(), description: rest.join("|").trim() };
    })
    .filter((x) => x.title && x.description);
  try {
    const current = await getSiteSettings();
    await saveSetting(
      "about",
      {
        ...current.about,
        intro: v.intro.trim(),
        history: v.history?.trim() || "",
        vision: v.vision?.trim() || "",
        mission,
        values,
      },
      actor.id,
    );
  } catch (error) {
    return errorState(error, "Gagal menyimpan pengaturan tentang kami.");
  }
  return { ok: true, message: "Pengaturan tentang kami berhasil disimpan." };
}
