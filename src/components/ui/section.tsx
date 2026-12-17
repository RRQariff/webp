import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  action,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: string;
  align?: "left" | "center";
  action?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-6",
        align === "center" ? "items-center text-center" : "md:flex-row md:items-end md:justify-between",
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow ? (
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-brand">
            {align === "left" ? <span className="inline-block h-px w-7 bg-brand" aria-hidden /> : null}
            {eyebrow}
          </p>
        ) : null}
        <h2 className="mt-4 text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-4xl lg:text-[2.75rem]">
          {title}
        </h2>
        {description ? <p className="mt-4 text-base leading-relaxed text-muted">{description}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <section className="border-b border-line bg-cream">
      <div className="mx-auto max-w-7xl px-5 pb-14 pt-14 lg:px-8 lg:pb-20 lg:pt-20">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-brand">
          <span className="inline-block h-px w-7 bg-brand" aria-hidden />
          {eyebrow}
        </p>
        <h1 className="mt-5 max-w-4xl text-4xl font-black leading-[1.02] tracking-tight sm:text-5xl lg:text-6xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">{description}</p>
        ) : null}
        {children ? <div className="mt-8">{children}</div> : null}
      </div>
    </section>
  );
}

export function Pagination({
  basePath,
  page,
  totalPages,
  params = {},
}: {
  basePath: string;
  page: number;
  totalPages: number;
  params?: Record<string, string | undefined>;
}) {
  if (totalPages <= 1) return null;

  const hrefFor = (target: number) => {
    const sp = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v) sp.set(k, v);
    });
    if (target > 1) sp.set("page", String(target));
    const qs = sp.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1,
  );

  return (
    <nav className="mt-12 flex items-center justify-center gap-1.5" aria-label="Paginasi">
      {page > 1 ? (
        <Link
          href={hrefFor(page - 1)}
          className="inline-flex h-10 w-10 items-center justify-center border border-line bg-white text-ink transition-colors hover:border-ink"
          aria-label="Halaman sebelumnya"
        >
          <ChevronLeft className="h-4 w-4" />
        </Link>
      ) : null}
      {pages.map((p, idx) => {
        const prev = pages[idx - 1];
        return (
          <span key={p} className="flex items-center gap-1.5">
            {prev && p - prev > 1 ? <span className="px-1 text-muted">…</span> : null}
            <Link
              href={hrefFor(p)}
              aria-current={p === page ? "page" : undefined}
              className={cn(
                "inline-flex h-10 min-w-10 items-center justify-center border px-3 text-sm font-semibold transition-colors",
                p === page
                  ? "border-ink bg-ink text-white"
                  : "border-line bg-white text-ink hover:border-ink",
              )}
            >
              {p}
            </Link>
          </span>
        );
      })}
      {page < totalPages ? (
        <Link
          href={hrefFor(page + 1)}
          className="inline-flex h-10 w-10 items-center justify-center border border-line bg-white text-ink transition-colors hover:border-ink"
          aria-label="Halaman berikutnya"
        >
          <ChevronRight className="h-4 w-4" />
        </Link>
      ) : null}
    </nav>
  );
}
