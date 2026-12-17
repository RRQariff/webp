import type { Prisma } from "@prisma/client";
import { prisma, hasDatabase } from "./prisma";
import {
  demoActivities,
  demoArticles,
  demoGallery,
  demoProgramCategories,
  demoPrograms,
  demoTeam,
} from "./demo-data";
import { calcReadingTime, slugify } from "./utils";
import type {
  ActivityItem,
  ArticleItem,
  GalleryItem,
  ImpactStats,
  ProgramItem,
  TeamItem,
} from "./types";

export type Paginated<T> = {
  items: T[];
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
};

export const PAGE_SIZE = 9;

const programInclude = {
  category: { select: { name: true, slug: true } },
} satisfies Prisma.ProgramInclude;

const activityInclude = {
  program: { select: { title: true, slug: true } },
} satisfies Prisma.ActivityInclude;

const articleInclude = {
  category: { select: { name: true, slug: true } },
  author: { select: { name: true } },
} satisfies Prisma.ArticleInclude;

type ProgramRow = Prisma.ProgramGetPayload<{ include: typeof programInclude }>;
type ActivityRow = Prisma.ActivityGetPayload<{ include: typeof activityInclude }>;
type ArticleRow = Prisma.ArticleGetPayload<{ include: typeof articleInclude }>;

function mapProgram(p: ProgramRow): ProgramItem {
  return {
    id: p.id,
    title: p.title,
    slug: p.slug,
    summary: p.summary,
    description: p.description,
    objectives: p.objectives,
    coverImage: p.coverImage,
    location: p.location,
    startDate: p.startDate?.toISOString() ?? null,
    endDate: p.endDate?.toISOString() ?? null,
    status: p.status,
    featured: p.featured,
    category: p.category,
  };
}

function mapActivity(a: ActivityRow): ActivityItem {
  return {
    id: a.id,
    title: a.title,
    slug: a.slug,
    description: a.description,
    coverImage: a.coverImage,
    location: a.location,
    eventDate: a.eventDate.toISOString(),
    endDate: a.endDate?.toISOString() ?? null,
    status: a.status,
    program: a.program,
  };
}

function mapArticle(a: ArticleRow): ArticleItem {
  return {
    id: a.id,
    title: a.title,
    slug: a.slug,
    excerpt: a.excerpt,
    content: a.content,
    coverImage: a.coverImage,
    featured: a.featured,
    seoTitle: a.seoTitle,
    seoDescription: a.seoDescription,
    publishedAt: (a.publishedAt ?? a.createdAt).toISOString(),
    readingTime: calcReadingTime(a.content),
    category: a.category,
    author: a.author,
  };
}

function paginate<T>(items: T[], page: number, perPage: number): Paginated<T> {
  const safePage = Math.max(1, page);
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const start = (safePage - 1) * perPage;
  return {
    items: items.slice(start, start + perPage),
    total,
    page: safePage,
    perPage,
    totalPages,
  };
}

export async function getProgramCategories() {
  if (!hasDatabase()) return demoProgramCategories;
  const rows = await prisma.programCategory.findMany({ orderBy: { name: "asc" } });
  return rows.map((r) => ({ name: r.name, slug: r.slug }));
}

export async function getPrograms(opts: {
  search?: string;
  category?: string;
  page?: number;
  perPage?: number;
  featured?: boolean;
  status?: string;
} = {}): Promise<Paginated<ProgramItem>> {
  const { search = "", category = "", page = 1, perPage = PAGE_SIZE, featured, status } = opts;
  const q = search.trim().toLowerCase();
  const cat = category.trim().toLowerCase();

  if (!hasDatabase()) {
    let items = [...demoPrograms];
    if (featured !== undefined) items = items.filter((p) => p.featured === featured);
    if (status) items = items.filter((p) => p.status === status);
    if (cat) items = items.filter((p) => p.category?.slug === cat);
    if (q) {
      items = items.filter((p) =>
        [p.title, p.summary, p.description, p.location ?? ""].join(" ").toLowerCase().includes(q),
      );
    }
    return paginate(items, page, perPage);
  }

  const where: Prisma.ProgramWhereInput = {
    deletedAt: null,
    published: "PUBLISHED",
    ...(featured !== undefined ? { featured } : {}),
    ...(status ? { status: status as Prisma.ProgramWhereInput["status"] } : {}),
    ...(cat ? { category: { slug: cat } } : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { summary: { contains: q, mode: "insensitive" } },
            { description: { contains: q, mode: "insensitive" } },
            { location: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };
  const [total, rows] = await Promise.all([
    prisma.program.count({ where }),
    prisma.program.findMany({
      where,
      include: programInclude,
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      skip: (Math.max(1, page) - 1) * perPage,
      take: perPage,
    }),
  ]);
  return {
    items: rows.map(mapProgram),
    total,
    page: Math.max(1, page),
    perPage,
    totalPages: Math.max(1, Math.ceil(total / perPage)),
  };
}

export async function getProgramBySlug(slug: string): Promise<ProgramItem | null> {
  if (!hasDatabase()) return demoPrograms.find((p) => p.slug === slug) ?? null;
  const row = await prisma.program.findFirst({
    where: { slug, deletedAt: null, published: "PUBLISHED" },
    include: programInclude,
  });
  return row ? mapProgram(row) : null;
}

export async function getRelatedPrograms(slug: string, categorySlug?: string | null) {
  if (!hasDatabase()) {
    return demoPrograms.filter((p) => p.slug !== slug).slice(0, 3);
  }
  const rows = await prisma.program.findMany({
    where: {
      deletedAt: null,
      published: "PUBLISHED",
      slug: { not: slug },
      ...(categorySlug ? { category: { slug: categorySlug } } : {}),
    },
    include: programInclude,
    orderBy: { createdAt: "desc" },
    take: 3,
  });
  return rows.map(mapProgram);
}

export async function getActivities(opts: {
  search?: string;
  status?: string;
  page?: number;
  perPage?: number;
  programId?: string;
} = {}): Promise<Paginated<ActivityItem>> {
  const { search = "", status = "", page = 1, perPage = PAGE_SIZE, programId } = opts;
  const q = search.trim().toLowerCase();

  if (!hasDatabase()) {
    let items = [...demoActivities].sort(
      (a, b) => new Date(b.eventDate).getTime() - new Date(a.eventDate).getTime(),
    );
    if (status) items = items.filter((a) => a.status === status);
    if (q) {
      items = items.filter((a) =>
        [a.title, a.description, a.location].join(" ").toLowerCase().includes(q),
      );
    }
    return paginate(items, page, perPage);
  }

  const where: Prisma.ActivityWhereInput = {
    deletedAt: null,
    published: "PUBLISHED",
    ...(status ? { status: status as Prisma.ActivityWhereInput["status"] } : {}),
    ...(programId ? { programId } : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { description: { contains: q, mode: "insensitive" } },
            { location: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };
  const [total, rows] = await Promise.all([
    prisma.activity.count({ where }),
    prisma.activity.findMany({
      where,
      include: activityInclude,
      orderBy: { eventDate: "desc" },
      skip: (Math.max(1, page) - 1) * perPage,
      take: perPage,
    }),
  ]);
  return {
    items: rows.map(mapActivity),
    total,
    page: Math.max(1, page),
    perPage,
    totalPages: Math.max(1, Math.ceil(total / perPage)),
  };
}

export async function getActivityBySlug(slug: string): Promise<ActivityItem | null> {
  if (!hasDatabase()) return demoActivities.find((a) => a.slug === slug) ?? null;
  const row = await prisma.activity.findFirst({
    where: { slug, deletedAt: null, published: "PUBLISHED" },
    include: activityInclude,
  });
  return row ? mapActivity(row) : null;
}

export async function getArticleCategories() {
  if (!hasDatabase()) {
    return Array.from(
      new Map(demoArticles.map((a) => [a.category?.slug ?? "", a.category])).values(),
    ).filter((c): c is { name: string; slug: string } => Boolean(c?.slug));
  }
  const rows = await prisma.articleCategory.findMany({ orderBy: { name: "asc" } });
  return rows.map((r) => ({ name: r.name, slug: r.slug }));
}

export async function getArticles(opts: {
  search?: string;
  category?: string;
  page?: number;
  perPage?: number;
  featured?: boolean;
} = {}): Promise<Paginated<ArticleItem>> {
  const { search = "", category = "", page = 1, perPage = PAGE_SIZE, featured } = opts;
  const q = search.trim().toLowerCase();
  const cat = category.trim().toLowerCase();

  if (!hasDatabase()) {
    let items = [...demoArticles];
    if (featured !== undefined) items = items.filter((a) => a.featured === featured);
    if (cat) items = items.filter((a) => a.category?.slug === cat);
    if (q) {
      items = items.filter((a) =>
        [a.title, a.excerpt].join(" ").toLowerCase().includes(q),
      );
    }
    return paginate(items, page, perPage);
  }

  const where: Prisma.ArticleWhereInput = {
    deletedAt: null,
    status: "PUBLISHED",
    ...(featured !== undefined ? { featured } : {}),
    ...(cat ? { category: { slug: cat } } : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { excerpt: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };
  const [total, rows] = await Promise.all([
    prisma.article.count({ where }),
    prisma.article.findMany({
      where,
      include: articleInclude,
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      skip: (Math.max(1, page) - 1) * perPage,
      take: perPage,
    }),
  ]);
  return {
    items: rows.map(mapArticle),
    total,
    page: Math.max(1, page),
    perPage,
    totalPages: Math.max(1, Math.ceil(total / perPage)),
  };
}

export async function getArticleBySlug(slug: string): Promise<ArticleItem | null> {
  if (!hasDatabase()) return demoArticles.find((a) => a.slug === slug) ?? null;
  const row = await prisma.article.findFirst({
    where: { slug, deletedAt: null, status: "PUBLISHED" },
    include: articleInclude,
  });
  return row ? mapArticle(row) : null;
}

export async function getRelatedArticles(slug: string, categorySlug?: string | null) {
  if (!hasDatabase()) {
    return demoArticles.filter((a) => a.slug !== slug).slice(0, 3);
  }
  const rows = await prisma.article.findMany({
    where: {
      deletedAt: null,
      status: "PUBLISHED",
      slug: { not: slug },
      ...(categorySlug ? { category: { slug: categorySlug } } : {}),
    },
    include: articleInclude,
    orderBy: { publishedAt: "desc" },
    take: 3,
  });
  return rows.map(mapArticle);
}

export async function getGallery(): Promise<GalleryItem[]> {
  if (!hasDatabase()) return demoGallery;
  const rows = await prisma.gallery.findMany({
    where: { deletedAt: null },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
  return rows.map((g) => ({ id: g.id, title: g.title, imageUrl: g.imageUrl, category: g.category }));
}

export async function getGalleryByProgram(programId: string): Promise<GalleryItem[]> {
  if (!hasDatabase()) return demoGallery.slice(0, 6);
  const rows = await prisma.gallery.findMany({
    where: { deletedAt: null, programId },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    take: 12,
  });
  return rows.map((g) => ({ id: g.id, title: g.title, imageUrl: g.imageUrl, category: g.category }));
}

export async function getTeam(): Promise<TeamItem[]> {
  if (!hasDatabase()) return demoTeam;
  const rows = await prisma.teamMember.findMany({
    where: { isActive: true },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
  });
  return rows.map((t) => ({
    id: t.id,
    name: t.name,
    position: t.position,
    photoUrl: t.photoUrl,
    bio: t.bio,
    socialUrl: t.socialUrl,
  }));
}

export async function getImpactStats(): Promise<ImpactStats> {
  if (!hasDatabase()) {
    return {
      volunteers: 0,
      programs: demoPrograms.length,
      activities: demoActivities.length,
      partnerships: 0,
      isDemo: true,
    };
  }
  const [volunteers, programs, activities, partnerships] = await Promise.all([
    prisma.volunteer.count(),
    prisma.program.count({ where: { deletedAt: null, published: "PUBLISHED" } }),
    prisma.activity.count({ where: { deletedAt: null, published: "PUBLISHED" } }),
    prisma.partnership.count(),
  ]);
  return { volunteers, programs, activities, partnerships, isDemo: false };
}

export function slugFromTitle(title: string, fallback = "item") {
  return slugify(title) || `${fallback}-${Date.now()}`;
}
