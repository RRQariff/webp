import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/fields";
import { ArticleCard } from "@/components/articles/article-card";
import { sanitizeRichText } from "@/lib/sanitize";
import { getArticleBySlug, getRelatedArticles } from "@/lib/data";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) return { title: "Cerita tidak ditemukan" };
  return {
    title: article.seoTitle || article.title,
    description: article.seoDescription || article.excerpt,
    openGraph: {
      type: "article",
      title: article.seoTitle || article.title,
      description: article.seoDescription || article.excerpt,
      publishedTime: article.publishedAt ?? undefined,
      images: article.coverImage ? [article.coverImage] : undefined,
    },
  };
}

export default async function ArticleDetailPage({ params }: Props) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) notFound();

  const related = await getRelatedArticles(article.slug, article.category?.slug);
  const html = sanitizeRichText(article.content);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    datePublished: article.publishedAt,
    image: article.coverImage ? [article.coverImage] : undefined,
    author: { "@type": "Organization", name: article.author?.name ?? "TurunTangan Pontianak" },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <article>
        <div className="bg-cream">
          <div className="mx-auto max-w-4xl px-5 pt-8 lg:px-8">
            <Link
              href="/cerita"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition-colors hover:text-ink"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden />
              Semua cerita
            </Link>
          </div>
          <header className="mx-auto max-w-4xl px-5 pb-10 pt-8 lg:px-8">
            <div className="flex flex-wrap items-center gap-2">
              {article.category ? <Badge tone="brand">{article.category.name}</Badge> : null}
              {article.featured ? <Badge tone="dark">Pilihan</Badge> : null}
            </div>
            <h1 className="mt-5 text-4xl font-black leading-[1.04] tracking-tight sm:text-5xl lg:text-[3.4rem]">
              {article.title}
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-muted">{article.excerpt}</p>
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-5 text-sm text-muted">
              <span className="inline-flex items-center gap-1.5">
                <UserRound className="h-4 w-4 text-brand" aria-hidden />
                {article.author?.name ?? "Tim TurunTangan Pontianak"}
              </span>
              <span>{formatDate(article.publishedAt)}</span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-brand" aria-hidden />
                {article.readingTime} menit baca
              </span>
            </div>
          </header>
        </div>

        {article.coverImage ? (
          <div className="mx-auto max-w-6xl px-5 lg:px-8">
            <div className="relative -mt-2 aspect-[16/9] overflow-hidden bg-ink">
              <Image
                src={article.coverImage}
                alt={article.title}
                fill
                priority
                sizes="(max-width: 1152px) 100vw, 1152px"
                className="object-cover"
              />
            </div>
          </div>
        ) : null}

        <div className="mx-auto max-w-3xl px-5 py-14 lg:px-8 lg:py-20">
          <div className="rich-text" dangerouslySetInnerHTML={{ __html: html }} />

          <div className="mt-14 border-t border-line pt-8">
            <p className="text-sm text-muted">
              Tertarik terlibat dalam kegiatan seperti ini?{" "}
              <Link href="/gabung" className="font-bold text-ink underline decoration-brand decoration-2 underline-offset-4">
                Daftar menjadi relawan
              </Link>
              .
            </p>
          </div>
        </div>
      </article>

      {related.length > 0 ? (
        <section className="border-t border-line bg-white">
          <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-20">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Cerita lainnya</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {related.map((a) => (
                <ArticleCard key={a.id} article={a} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
