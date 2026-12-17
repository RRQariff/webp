import { prisma, hasDatabase } from "./prisma";
import { demoSettings } from "./demo-data";
import type { SiteSettings } from "./types";

export const settingsKeys = ["organization", "seo", "hero", "about"] as const;
export type SettingsKey = (typeof settingsKeys)[number];

function mergeSection<K extends keyof SiteSettings>(key: K, value: unknown): SiteSettings[K] {
  const base = demoSettings[key];
  if (!value || typeof value !== "object" || Array.isArray(value)) return base;
  return { ...(base as object), ...(value as object) } as SiteSettings[K];
}

export async function getSiteSettings(): Promise<SiteSettings> {
  if (!hasDatabase()) return demoSettings;
  try {
    const rows = await prisma.siteSetting.findMany({
      where: { key: { in: [...settingsKeys] } },
    });
    const map = new Map(rows.map((r) => [r.key, r.value]));
    return {
      organization: mergeSection("organization", map.get("organization")),
      seo: mergeSection("seo", map.get("seo")),
      hero: mergeSection("hero", map.get("hero")),
      about: mergeSection("about", map.get("about")),
    };
  } catch (error) {
    console.error("Failed to load settings", error);
    return demoSettings;
  }
}

export async function getRawSetting<T = unknown>(key: string): Promise<T | null> {
  if (!hasDatabase()) return null;
  const row = await prisma.siteSetting.findUnique({ where: { key } });
  return (row?.value as T) ?? null;
}
