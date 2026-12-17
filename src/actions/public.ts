"use server";

import { headers } from "next/headers";
import { prisma, hasDatabase } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { fieldErrors, partnershipSchema, volunteerSchema } from "@/lib/validations";
import type { PublicFormState } from "@/actions/types";

async function clientKey(prefix: string) {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
  return `${prefix}:${ip}`;
}

export async function submitVolunteer(
  _prev: PublicFormState,
  formData: FormData,
): Promise<PublicFormState> {
  if (String(formData.get("website") || "").trim()) {
    return { ok: false, message: "Permintaan tidak valid." };
  }

  const limit = checkRateLimit(await clientKey("volunteer"), 5, 10 * 60 * 1000);
  if (!limit.ok) {
    return {
      ok: false,
      message: `Terlalu banyak percobaan pendaftaran. Coba lagi dalam ${limit.retryAfterSeconds} detik.`,
    };
  }

  const raw = {
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    whatsapp: formData.get("whatsapp"),
    birthDate: formData.get("birthDate"),
    address: formData.get("address"),
    occupation: formData.get("occupation"),
    institution: formData.get("institution") ?? "",
    skills: formData.get("skills"),
    interests: formData.get("interests"),
    motivation: formData.get("motivation"),
    availability: formData.get("availability"),
    consent: formData.get("consent"),
  };

  const parsed = volunteerSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Periksa kembali data yang Anda isi.",
      errors: fieldErrors(parsed.error),
    };
  }

  if (!hasDatabase()) {
    return {
      ok: false,
      message:
        "Sistem pendaftaran belum terhubung ke database. Silakan hubungi pengurus atau coba lagi nanti.",
    };
  }

  const data = parsed.data;
  try {
    const existing = await prisma.volunteer.findUnique({ where: { email: data.email } });
    if (existing) {
      return {
        ok: false,
        message: "Email ini sudah terdaftar sebagai relawan. Gunakan email lain atau hubungi pengurus.",
        errors: { email: "Email sudah terdaftar" },
      };
    }

    const created = await prisma.volunteer.create({
      data: {
        fullName: data.fullName,
        email: data.email,
        whatsapp: data.whatsapp,
        birthDate: new Date(data.birthDate),
        address: data.address,
        occupation: data.occupation,
        institution: data.institution ?? null,
        skills: data.skills,
        interests: data.interests,
        motivation: data.motivation,
        availability: data.availability,
      },
      select: { id: true },
    });

    return {
      ok: true,
      message: "Pendaftaran Anda berhasil dikirim. Tim kami akan menghubungi Anda melalui WhatsApp atau email.",
      reference: created.id,
    };
  } catch (error) {
    console.error("submitVolunteer failed", error);
    return { ok: false, message: "Terjadi kesalahan saat menyimpan data. Silakan coba lagi." };
  }
}

export async function submitPartnership(
  _prev: PublicFormState,
  formData: FormData,
): Promise<PublicFormState> {
  if (String(formData.get("website") || "").trim()) {
    return { ok: false, message: "Permintaan tidak valid." };
  }

  const limit = checkRateLimit(await clientKey("partnership"), 5, 10 * 60 * 1000);
  if (!limit.ok) {
    return {
      ok: false,
      message: `Terlalu banyak percobaan pengiriman. Coba lagi dalam ${limit.retryAfterSeconds} detik.`,
    };
  }

  const raw = {
    organizationName: formData.get("organizationName"),
    contactName: formData.get("contactName"),
    email: formData.get("email"),
    phone: formData.get("phone") ?? "",
    inquiryType: formData.get("inquiryType"),
    message: formData.get("message"),
  };

  const parsed = partnershipSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Periksa kembali data yang Anda isi.",
      errors: fieldErrors(parsed.error),
    };
  }

  if (!hasDatabase()) {
    return {
      ok: false,
      message:
        "Sistem pesan belum terhubung ke database. Silakan hubungi kami melalui kontak yang tertera di halaman ini.",
    };
  }

  try {
    const created = await prisma.partnership.create({
      data: {
        organizationName: parsed.data.organizationName,
        contactName: parsed.data.contactName,
        email: parsed.data.email,
        phone: parsed.data.phone ?? null,
        inquiryType: parsed.data.inquiryType,
        message: parsed.data.message,
      },
      select: { id: true },
    });
    return {
      ok: true,
      message: "Terima kasih! Pesan kolaborasi Anda sudah kami terima. Tim kami akan segera menghubungi Anda.",
      reference: created.id,
    };
  } catch (error) {
    console.error("submitPartnership failed", error);
    return { ok: false, message: "Terjadi kesalahan saat menyimpan pesan. Silakan coba lagi." };
  }
}

