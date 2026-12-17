import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Clock } from "lucide-react";
import { Badge } from "@/components/ui/fields";
import { formatDate } from "@/lib/utils";
import type { ArticleItem } from "@/lib/types";

export function ArticleCard({
  article,
  variant = "default",
}: {
  article: ArticleItem;
  variant?: "default" | "wide" | "compact";
}) {
  if (variant === "wide") {
    return (
      <article className="group grid gap-6 md:grid-cols-12 md:items-center">
        <Link
          href={`/cerita/${article.slug}`}
          className="relative block aspect-[16/10] overflow-hidden bg-ink md:col-span-7"
        >
          {article.coverImage ? (
            <Image
              src={article.coverImage}
              alt={article.title}
              fill
              sizes="(max-width: 768px) 100vw, 58vw"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center text-xs font-bold uppercase tracking-[0.25em] text-white/40">
              Cerita
            </span>
          )}
        </Link>
        <div className="md:col-span-5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
            {article.category ? <Badge tone="brand">{article.category.name}</Badge> : null}
            <span>{formatDate(article.publishedAt)}</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" aria-hidden />
              {article.readingTime} menit baca
            </span>
          </div>
          <h3 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">
            <Link href={`/cerita/${article.slug}`} className="transition-colors hover:text-brand-dark">
              {article.title}
            </Link>
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">{article.excerpt}</p>
          <Link
            href={`/cerita/${article.slug}`}
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-ink transition-colors hover:text-brand"
          >
            Baca cerita
            <ArrowUpRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </article>
    );
  }

  if (variant === "compact") {
    return (
      <article className="group border-b border-line pb-5">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">
          {article.category?.name ?? "Cerita"}
        </p>
        <h3 className="mt-2 text-lg font-bold leading-snug tracking-tight">
          <Link href={`/cerita/${article.slug}`} className="transition-colors hover:text-brand-dark">
            {article.title}
          </Link>
        </h3>
        <p className="mt-1.5 text-xs text-muted">
          {formatDate(article.publishedAt)} · {article.readingTime} menit baca
        </p>
      </article>
    );
  }

  return (
    <article className="group flex h-full flex-col border border-line bg-white transition-shadow duration-300 hover:shadow-[0_18px_40px_-24px_rgba(23,23,23,0.35)]">
      <Link href={`/cerita/${article.slug}`} className="relative block aspect-[16/10] overflow-hidden bg-ink">
        {article.coverImage ? (
          <Image
            src={article.coverImage}
            alt={article.title}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center text-xs font-bold uppercase tracking-[0.25em] text-white/40">
            Cerita
          </span>
        )}
        {article.category ? (
          <span className="absolute left-4 top-4">
            <Badge tone="brand">{article.category.name}</Badge>
          </span>
        ) : null}
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <p className="text-xs text-muted">
          {formatDate(article.publishedAt)} · {article.readingTime} menit baca
        </p>
        <h3 className="mt-2.5 text-xl font-bold leading-snug tracking-tight">
          <Link href={`/cerita/${article.slug}`} className="transition-colors hover:text-brand-dark">
            {article.title}
          </Link>
        </h3>
        <p className="mt-2.5 line-clamp-3 flex-1 text-sm leading-relaxed text-muted">{article.excerpt}</p>
        <Link
          href={`/cerita/${article.slug}`}
          className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-ink transition-colors group-hover:text-brand"
        >
          Baca cerita
          <ArrowUpRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    </article>
  );
}
