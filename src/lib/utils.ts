import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

export function formatDate(value: string | Date | null | undefined, opts?: Intl.DateTimeFormatOptions) {
  if (!value) return "-";
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    ...opts,
  }).format(d);
}

export function formatDateShort(value: string | Date | null | undefined) {
  return formatDate(value, { day: "2-digit", month: "short", year: "numeric" });
}

export function formatDateTime(value: string | Date | null | undefined) {
  return formatDate(value, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function stripHtml(html: string) {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

export function calcReadingTime(html: string) {
  const words = stripHtml(html).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function excerptOf(text: string, length = 160) {
  const clean = stripHtml(text);
  if (clean.length <= length) return clean;
  return `${clean.slice(0, length).trimEnd()}…`;
}

export function toDate(value: string | null | undefined) {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

export const PROGRAM_STATUS_LABEL: Record<string, string> = {
  PLANNED: "Direncanakan",
  ONGOING: "Berjalan",
  COMPLETED: "Selesai",
};

export const ACTIVITY_STATUS_LABEL: Record<string, string> = {
  UPCOMING: "Akan Datang",
  ONGOING: "Berlangsung",
  COMPLETED: "Selesai",
  CANCELLED: "Dibatalkan",
};

export const PUBLISH_STATUS_LABEL: Record<string, string> = {
  DRAFT: "Draf",
  PUBLISHED: "Terbit",
};

export const VOLUNTEER_STATUS_LABEL: Record<string, string> = {
  PENDING: "Menunggu",
  REVIEWING: "Ditinjau",
  ACCEPTED: "Diterima",
  REJECTED: "Ditolak",
};

export const PARTNERSHIP_STATUS_LABEL: Record<string, string> = {
  NEW: "Baru",
  IN_REVIEW: "Ditinjau",
  FOLLOWED_UP: "Ditindaklanjuti",
  CLOSED: "Ditutup",
};

export const ROLE_LABEL: Record<string, string> = {
  ADMIN: "Administrator",
  EDITOR: "Editor",
  VIEWER: "Viewer",
};
