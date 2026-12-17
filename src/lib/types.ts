export type ProgramStatusValue = "PLANNED" | "ONGOING" | "COMPLETED";
export type ActivityStatusValue = "UPCOMING" | "ONGOING" | "COMPLETED" | "CANCELLED";
export type PublishStatusValue = "DRAFT" | "PUBLISHED";

export type ProgramItem = {
  id: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  objectives: string[];
  coverImage: string | null;
  location: string | null;
  startDate: string | null;
  endDate: string | null;
  status: ProgramStatusValue;
  featured: boolean;
  category: { name: string; slug: string } | null;
};

export type ActivityItem = {
  id: string;
  title: string;
  slug: string;
  description: string;
  coverImage: string | null;
  location: string;
  eventDate: string;
  endDate: string | null;
  status: ActivityStatusValue;
  program: { title: string; slug: string } | null;
};

export type ArticleItem = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string | null;
  featured: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  publishedAt: string | null;
  readingTime: number;
  category: { name: string; slug: string } | null;
  author: { name: string } | null;
};

export type GalleryItem = {
  id: string;
  title: string;
  imageUrl: string;
  category: string;
};

export type TeamItem = {
  id: string;
  name: string;
  position: string;
  photoUrl: string | null;
  bio: string | null;
  socialUrl: string | null;
};

export type OrganizationSettings = {
  name: string;
  tagline: string;
  description: string;
  logoUrl: string;
  email: string;
  phone: string;
  whatsapp: string;
  address: string;
  mapsEmbedUrl: string;
  instagram: string;
  facebook: string;
  youtube: string;
  tiktok: string;
  linkedin: string;
};

export type SeoSettings = {
  title: string;
  description: string;
};

export type HeroSettings = {
  headline: string;
  highlight: string;
  subheadline: string;
  imageUrl: string;
};

export type AboutSettings = {
  intro: string;
  history: string;
  vision: string;
  mission: string[];
  values: { title: string; description: string }[];
};

export type SiteSettings = {
  organization: OrganizationSettings;
  seo: SeoSettings;
  hero: HeroSettings;
  about: AboutSettings;
};

export type ImpactStats = {
  volunteers: number;
  programs: number;
  activities: number;
  partnerships: number;
  isDemo: boolean;
};
