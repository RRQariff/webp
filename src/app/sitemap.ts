import type { MetadataRoute } from "next";
import { hasDatabase, prisma } from "@/lib/prisma";
import { demoPrograms, demoActivities, demoArticles } from "@/lib/demo-data";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const now = new Date();
  const staticPaths = [
    "",
    "/tentang-kami",
    "/program",
    "/kegiatan",
    "/cerita",
    "/galeri",
    "/gabung",
    "/kontak",
  ];

  const entries: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: `${base}${path}`,
    lastModified: now,
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : 0.7,
  }));

  if (!hasDatabase()) {
    demoPrograms.forEach((p) =>
      entries.push({ url: `${base}/program/${p.slug}`, lastModified: now, priority: 0.6 }),
    );
    demoActivities.forEach((a) =>
      entries.push({ url: `${base}/kegiatan/${a.slug}`, lastModified: now, priority: 0.6 }),
    );
    demoArticles.forEach((a) =>
      entries.push({ url: `${base}/cerita/${a.slug}`, lastModified: now, priority: 0.6 }),
    );
    return entries;
  }

  try {
    const [programs, activities, articles] = await Promise.all([
      prisma.program.findMany({
        where: { deletedAt: null, published: "PUBLISHED" },
        select: { slug: true, updatedAt: true },
      }),
      prisma.activity.findMany({
        where: { deletedAt: null, published: "PUBLISHED" },
        select: { slug: true, updatedAt: true },
      }),
      prisma.article.findMany({
        where: { deletedAt: null, status: "PUBLISHED" },
        select: { slug: true, updatedAt: true },
      }),
    ]);
    programs.forEach((p) =>
      entries.push({ url: `${base}/program/${p.slug}`, lastModified: p.updatedAt, priority: 0.6 }),
    );
    activities.forEach((a) =>
      entries.push({ url: `${base}/kegiatan/${a.slug}`, lastModified: a.updatedAt, priority: 0.6 }),
    );
    articles.forEach((a) =>
      entries.push({ url: `${base}/cerita/${a.slug}`, lastModified: a.updatedAt, priority: 0.6 }),
    );
  } catch (error) {
    console.error("sitemap: failed to load dynamic routes", error);
  }

  return entries;
}
