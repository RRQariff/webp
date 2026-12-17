import type { Metadata } from "next";
import { Toaster } from "sonner";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { getSiteSettings } from "@/lib/settings";
import { hasDatabase } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: settings.seo.title,
      template: `%s — ${settings.organization.name}`,
    },
    description: settings.seo.description,
    openGraph: {
      type: "website",
      locale: "id_ID",
      siteName: settings.organization.name,
      title: settings.seo.title,
      description: settings.seo.description,
      images: settings.hero.imageUrl ? [settings.hero.imageUrl] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: settings.seo.title,
      description: settings.seo.description,
    },
    robots: { index: true, follow: true },
  };
}

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();
  const demo = !hasDatabase();

  return (
    <div className="flex min-h-screen flex-col">
      {demo ? (
        <div className="bg-ink px-4 py-2 text-center text-[11px] font-semibold uppercase tracking-[0.14em] text-white/80">
          Mode demo — konten contoh. Hubungkan database untuk menampilkan data resmi.
        </div>
      ) : null}
      <Navbar name={settings.organization.name} logoUrl={settings.organization.logoUrl || undefined} />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} />
      <Toaster position="top-center" richColors />
    </div>
  );
}
