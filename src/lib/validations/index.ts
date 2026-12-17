import { z } from "zod";

const phoneRegex = /^(\+62|62|0)[0-9\s-]{8,16}$/;

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Maksimal ${max} karakter`)
    .optional()
    .transform((v) => (v ? v : undefined));

export const volunteerSchema = z.object({
  fullName: z.string().trim().min(3, "Nama lengkap minimal 3 karakter").max(120),
  email: z.string().trim().toLowerCase().email("Format email tidak valid").max(160),
  whatsapp: z
    .string()
    .trim()
    .regex(phoneRegex, "Nomor WhatsApp tidak valid (contoh: 0812xxxx atau +62812xxxx)"),
  birthDate: z
    .string()
    .min(1, "Tanggal lahir wajib diisi")
    .refine((v) => {
      const d = new Date(v);
      if (Number.isNaN(d.getTime())) return false;
      const age = (Date.now() - d.getTime()) / (365.25 * 24 * 3600 * 1000);
      return age >= 14 && age <= 100;
    }, "Usia relawan minimal 14 tahun dan tanggal lahir harus valid"),
  address: z.string().trim().min(5, "Alamat minimal 5 karakter").max(300),
  occupation: z.string().trim().min(2, "Pekerjaan wajib diisi").max(120),
  institution: optionalText(160),
  skills: z.string().trim().min(2, "Tuliskan minimal satu keahlian").max(400),
  interests: z.string().trim().min(2, "Tuliskan minimal satu minat").max(400),
  motivation: z.string().trim().min(20, "Motivasi minimal 20 karakter").max(1500),
  availability: z.string().trim().min(1, "Ketersediaan wajib dipilih").max(120),
  consent: z.literal("on", { message: "Anda harus menyetujui pernyataan persetujuan data" }),
});

export const partnershipSchema = z.object({
  organizationName: z.string().trim().min(2, "Nama organisasi/instansi minimal 2 karakter").max(160),
  contactName: z.string().trim().min(3, "Nama kontak minimal 3 karakter").max(120),
  email: z.string().trim().toLowerCase().email("Format email tidak valid").max(160),
  phone: optionalText(30),
  inquiryType: z.enum(["Kolaborasi Program", "Sponsorship", "Media & Publikasi", "Lainnya"]),
  message: z.string().trim().min(20, "Pesan minimal 20 karakter").max(2000),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Format email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter"),
});

const titleField = z.string().trim().min(3, "Judul minimal 3 karakter").max(200);
const slugField = optionalText(120);
const imageField = optionalText(600);

export const programSchema = z.object({
  id: z.string().optional(),
  title: titleField,
  slug: slugField,
  summary: z.string().trim().min(10, "Ringkasan minimal 10 karakter").max(400),
  description: z.string().trim().min(20, "Deskripsi minimal 20 karakter").max(8000),
  objectives: optionalText(4000),
  coverImage: imageField,
  location: optionalText(200),
  startDate: optionalText(40),
  endDate: optionalText(40),
  status: z.enum(["PLANNED", "ONGOING", "COMPLETED"]),
  published: z.enum(["DRAFT", "PUBLISHED"]),
  featured: z.coerce.boolean().optional(),
  categoryId: optionalText(60),
});

export const activitySchema = z.object({
  id: z.string().optional(),
  title: titleField,
  slug: slugField,
  description: z.string().trim().min(20, "Deskripsi minimal 20 karakter").max(8000),
  coverImage: imageField,
  location: z.string().trim().min(2, "Lokasi wajib diisi").max(200),
  eventDate: z.string().min(1, "Tanggal kegiatan wajib diisi"),
  endDate: optionalText(40),
  status: z.enum(["UPCOMING", "ONGOING", "COMPLETED", "CANCELLED"]),
  published: z.enum(["DRAFT", "PUBLISHED"]),
  programId: optionalText(60),
});

export const articleSchema = z.object({
  id: z.string().optional(),
  title: titleField,
  slug: slugField,
  excerpt: z.string().trim().min(10, "Ringkasan minimal 10 karakter").max(400),
  content: z.string().trim().min(20, "Konten artikel minimal 20 karakter").max(60000),
  coverImage: imageField,
  categoryId: optionalText(60),
  status: z.enum(["DRAFT", "PUBLISHED"]),
  featured: z.coerce.boolean().optional(),
  seoTitle: optionalText(200),
  seoDescription: optionalText(320),
  publishedAt: optionalText(40),
});

export const gallerySchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(2, "Judul minimal 2 karakter").max(200),
  imageUrl: optionalText(600),
  category: z.string().trim().min(2, "Kategori minimal 2 karakter").max(80),
  sortOrder: z.coerce.number().int().min(0).max(9999).optional(),
  programId: optionalText(60),
  activityId: optionalText(60),
});

export const teamSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(3, "Nama minimal 3 karakter").max(160),
  position: z.string().trim().min(2, "Jabatan minimal 2 karakter").max(160),
  photoUrl: imageField,
  bio: optionalText(1000),
  socialUrl: optionalText(400),
  order: z.coerce.number().int().min(0).max(9999).optional(),
  isActive: z.coerce.boolean().optional(),
});

export const categorySchema = z.object({
  id: z.string().optional(),
  type: z.enum(["program", "article"]),
  name: z.string().trim().min(2, "Nama kategori minimal 2 karakter").max(100),
  description: optionalText(300),
});

export const userSchema = z.object({
  id: z.string().optional(),
  email: z.string().trim().toLowerCase().email("Format email tidak valid"),
  name: z.string().trim().min(3, "Nama minimal 3 karakter").max(160),
  password: optionalText(100),
  role: z.enum(["ADMIN", "EDITOR", "VIEWER"]),
  isActive: z.coerce.boolean().optional(),
});

export const volunteerUpdateSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["PENDING", "REVIEWING", "ACCEPTED", "REJECTED"]),
  adminNotes: optionalText(2000),
});

export const partnershipUpdateSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["NEW", "IN_REVIEW", "FOLLOWED_UP", "CLOSED"]),
  adminNotes: optionalText(2000),
});

export function fieldErrors(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
