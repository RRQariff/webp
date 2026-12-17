import Link from "next/link";
import { Search } from "lucide-react";
import { PageHeader, Pagination } from "@/components/ui/section";
import { Reveal } from "@/components/motion/reveal";
import { ArticleCard } from "@/components/articles/article-card";
import { EmptyState, Input } from "@/components/ui/fields";
import { buttonVariants } from "@/components/ui/button";
import { getArticleCategories, getArticles } from "@/lib/data";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Cerita",
  description: "Cerita, refleksi, dan kabar terbaru dari relawan TurunTangan Pontianak.",
};

type SearchParams = Promise<{ q?: string; kategori?: string; page?: string }>;

export default async function StoriesPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const kategori = sp.kategori?.trim() ?? "";
  const page = Math.max(1, Number(sp.page) || 1);

  const [categories, result, featuredRes] = await Promise.all([
    getArticleCategories(),
    getArticles({ search: q, category: kategori, page }),
    getArticles({ featured: true, perPage: 1 }),
  ]);
  const showFeatured = !q && !kategori && page === 1 && featuredRes.items.length > 0;

  const chipHref = (slug: string) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (slug) p.set("kategori", slug);
    const qs = p.toString();
    return qs ? `/cerita?${qs}` : "/cerita";
  };

  return (
    <>
      <PageHeader
        eyebrow="Cerita"
        title={
          <>
            Catatan, refleksi, dan <span className="text-brand">kabar dari lapangan.</span>
          </>
        }
        description="Kami percaya cerita adalah cara paling jujur untuk merawat ingatan dan mengajak lebih banyak orang terlibat."
      />

      <section className="bg-cream">
        <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8 lg:py-16">
          <div className="flex flex-col gap-6 border-b border-line pb-8 lg:flex-row lg:items-center lg:justify-between">
            <form action="/cerita" className="flex w-full max-w-md items-center" role="search">
              {kategori ? <input type="hidden" name="kategori" value={kategori} /> : null}
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
                <Input
                  type="search"
                  name="q"
                  defaultValue={q}
                  placeholder="Cari cerita…"
                  aria-label="Cari cerita"
                  className="pl-10"
                />
              </div>
              <button type="submit" className={cn(buttonVariants({ variant: "dark" }), "h-11 shrink-0")}>
                Cari
              </button>
            </form>
            <p className="text-sm text-muted" role="status">
              {result.total} cerita ditemukan
            </p>
          </div>

          <div className="mt-7 flex flex-wrap gap-2">
            <Link
              href={chipHref("")}
              className={cn(
                "border px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] transition-colors",
                !kategori ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-ink",
              )}
            >
              Semua
            </Link>
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={chipHref(c.slug)}
                className={cn(
                  "border px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] transition-colors",
                  kategori === c.slug
                    ? "border-ink bg-ink text-white"
                    : "border-line bg-white text-ink hover:border-ink",
                )}
              >
                {c.name}
              </Link>
            ))}
          </div>

          {showFeatured ? (
            <div className="mt-12 border-b border-line pb-14">
              <Reveal>
                <ArticleCard article={featuredRes.items[0]} variant="wide" />
              </Reveal>
            </div>
          ) : null}

          <div className="mt-10">
            {result.items.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {result.items.map((a, idx) => (
                  <Reveal key={a.id} delay={idx * 0.04}>
                    <ArticleCard article={a} />
                  </Reveal>
                ))}
              </div>
            ) : (
              <EmptyState
                title="Cerita tidak ditemukan"
                description="Coba kata kunci lain atau pilih kategori berbeda."
                action={
                  <Link href="/cerita" className={buttonVariants({ variant: "outline" })}>
                    Reset filter
                  </Link>
                }
              />
            )}
          </div>

          <Pagination
            basePath="/cerita"
            page={result.page}
            totalPages={result.totalPages}
            params={{ q: q || undefined, kategori: kategori || undefined }}
          />
        </div>
      </section>
    </>
  );
}
