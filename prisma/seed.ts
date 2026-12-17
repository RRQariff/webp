/**
 * Seed data DEMO untuk TurunTangan Pontianak.
 *
 * - Semua konten di bawah ini adalah DATA CONTOH (ditandai jelas di UI sebagai mode demo / contoh)
 *   sampai diganti dengan informasi resmi melalui dashboard admin.
 * - Aman dijalankan berulang kali: kategori/program/kegiatan/artikel/settings di-upsert,
 *   sedangkan galeri & tim hanya diisi jika belum ada data.
 * - Admin awal dibuat berdasarkan SEED_ADMIN_EMAIL. Password TIDAK disimpan di database;
 *   buat pengguna dengan email yang sama di Supabase Auth agar dapat login.
 */
import { PrismaClient, type PublishStatus, type ActivityStatus, type ProgramStatus } from "@prisma/client";
import {
  demoActivities,
  demoArticles,
  demoGallery,
  demoProgramCategories,
  demoPrograms,
  demoSettings,
  demoTeam,
} from "../src/lib/demo-data";
import { existsSync } from "node:fs";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
if (existsSync(".env")) process.loadEnvFile(".env");

const prisma = new PrismaClient();

function toDate(v: string | null) {
  return v ? new Date(v) : null;
}

async function main() {
  const adminEmail = (process.env.SEED_ADMIN_EMAIL || "admin@turuntanganpontianak.example").toLowerCase();
  const adminName = process.env.SEED_ADMIN_NAME || "Administrator";

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { name: adminName, role: "ADMIN", isActive: true },
    create: { email: adminEmail, name: adminName, role: "ADMIN", isActive: true },
  });
  console.log(`✓ Admin awal siap: ${admin.email} (buat user dengan email ini di Supabase Auth)`);

  for (const key of ["organization", "seo", "hero", "about"] as const) {
    await prisma.siteSetting.upsert({
      where: { key },
      update: { value: demoSettings[key] as object },
      create: { key, value: demoSettings[key] as object },
    });
  }
  console.log("✓ Pengaturan situs (demo) siap");

  const programCategoryIds = new Map<string, string>();
  for (const c of demoProgramCategories) {
    const row = await prisma.programCategory.upsert({
      where: { slug: c.slug },
      update: { name: c.name },
      create: { name: c.name, slug: c.slug, description: "Kategori contoh — perbarui sesuai data resmi." },
    });
    programCategoryIds.set(c.slug, row.id);
  }

  let programCount = 0;
  for (const p of demoPrograms) {
    const categoryId = p.category ? programCategoryIds.get(p.category.slug) ?? null : null;
    const payload = {
      title: p.title,
      summary: p.summary,
      description: p.description,
      objectives: p.objectives,
      coverImage: p.coverImage,
      location: p.location,
      startDate: toDate(p.startDate),
      endDate: toDate(p.endDate),
      status: p.status as ProgramStatus,
      published: "PUBLISHED" as PublishStatus,
      featured: p.featured,
      categoryId,
      deletedAt: null,
    };
    await prisma.program.upsert({
      where: { slug: p.slug },
      update: payload,
      create: { ...payload, slug: p.slug },
    });
    programCount++;
  }
  console.log(`✓ ${programCount} program demo siap`);

  const articleCategoryMap = new Map<string, { name: string; slug: string }>();
  for (const a of demoArticles) {
    if (a.category) articleCategoryMap.set(a.category.slug, a.category);
  }
  const articleCategories = Array.from(articleCategoryMap.values());
  const articleCategoryIds = new Map<string, string>();
  for (const c of articleCategories) {
    const row = await prisma.articleCategory.upsert({
      where: { slug: c.slug },
      update: { name: c.name },
      create: { name: c.name, slug: c.slug },
    });
    articleCategoryIds.set(c.slug, row.id);
  }

  const programSlugs = new Map(demoPrograms.map((p) => [p.slug, p.slug]));
  let activityCount = 0;
  for (const a of demoActivities) {
    const programId = a.program && programSlugs.has(a.program.slug) ? a.program.slug : null;
    const programRow = programId ? await prisma.program.findUnique({ where: { slug: programId }, select: { id: true } }) : null;
    const payload = {
      title: a.title,
      description: a.description,
      coverImage: a.coverImage,
      location: a.location,
      eventDate: new Date(a.eventDate),
      endDate: toDate(a.endDate),
      status: a.status as ActivityStatus,
      published: "PUBLISHED" as PublishStatus,
      programId: programRow?.id ?? null,
      deletedAt: null,
    };
    await prisma.activity.upsert({
      where: { slug: a.slug },
      update: payload,
      create: { ...payload, slug: a.slug },
    });
    activityCount++;
  }
  console.log(`✓ ${activityCount} kegiatan demo siap`);

  let articleCount = 0;
  for (const a of demoArticles) {
    const categoryId = a.category ? articleCategoryIds.get(a.category.slug) ?? null : null;
    const payload = {
      title: a.title,
      excerpt: a.excerpt,
      content: a.content,
      coverImage: a.coverImage,
      categoryId,
      status: "PUBLISHED" as PublishStatus,
      featured: a.featured,
      seoTitle: a.seoTitle,
      seoDescription: a.seoDescription,
      publishedAt: toDate(a.publishedAt),
      authorId: admin.id,
      deletedAt: null,
    };
    await prisma.article.upsert({
      where: { slug: a.slug },
      update: payload,
      create: { ...payload, slug: a.slug },
    });
    articleCount++;
  }
  console.log(`✓ ${articleCount} artikel demo siap`);

  const galleryCount = await prisma.gallery.count({ where: { deletedAt: null } });
  if (galleryCount === 0) {
    await prisma.gallery.createMany({
      data: demoGallery.map((g, i) => ({
        title: g.title,
        imageUrl: g.imageUrl,
        category: g.category,
        sortOrder: i + 1,
      })),
    });
    console.log(`✓ ${demoGallery.length} gambar galeri demo siap`);
  } else {
    console.log("• Galeri sudah berisi data — seed galeri dilewati");
  }

  const teamCount = await prisma.teamMember.count();
  if (teamCount === 0) {
    await prisma.teamMember.createMany({
      data: demoTeam.map((t, i) => ({
        name: t.name,
        position: t.position,
        photoUrl: t.photoUrl,
        bio: t.bio,
        socialUrl: t.socialUrl,
        order: i + 1,
        isActive: true,
      })),
    });
    console.log(`✓ ${demoTeam.length} anggota tim demo siap`);
  } else {
    console.log("• Tim sudah berisi data — seed tim dilewati");
  }

  console.log("\nSeed selesai. Semua konten di atas adalah DATA CONTOH — ganti melalui /admin.");
}

main()
  .catch((error) => {
    console.error("Seed gagal:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
