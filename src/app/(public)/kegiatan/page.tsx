import Link from "next/link";
import { Search } from "lucide-react";
import { PageHeader, Pagination } from "@/components/ui/section";
import { Reveal } from "@/components/motion/reveal";
import { ActivityCard } from "@/components/activities/activity-card";
import { EmptyState, Input } from "@/components/ui/fields";
import { buttonVariants } from "@/components/ui/button";
import { getActivities } from "@/lib/data";
import { ACTIVITY_STATUS_LABEL, cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Kegiatan",
  description: "Jadwal dan dokumentasi kegiatan TurunTangan Pontianak: aksi lapangan, lokakarya, dan pertemuan relawan.",
};

type SearchParams = Promise<{ q?: string; status?: string; page?: string }>;

const statuses = ["UPCOMING", "ONGOING", "COMPLETED", "CANCELLED"] as const;

export default async function ActivitiesPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const status = sp.status?.trim() ?? "";
  const page = Math.max(1, Number(sp.page) || 1);
  const result = await getActivities({ search: q, status, page });

  const chipHref = (nextStatus: string) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (nextStatus) p.set("status", nextStatus);
    const qs = p.toString();
    return qs ? `/kegiatan?${qs}` : "/kegiatan";
  };

  return (
    <>
      <PageHeader
        eyebrow="Kegiatan"
        title={
          <>
            Bertemu, bergerak, dan <span className="text-brand">bertumbuh bersama.</span>
          </>
        }
        description="Ikuti kegiatan terdekat atau lihat kembali dokumentasi aksi yang sudah berlangsung."
      />

      <section className="bg-cream">
        <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8 lg:py-16">
          <div className="flex flex-col gap-6 border-b border-line pb-8 lg:flex-row lg:items-center lg:justify-between">
            <form action="/kegiatan" className="flex w-full max-w-md items-center" role="search">
              {status ? <input type="hidden" name="status" value={status} /> : null}
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
                <Input
                  type="search"
                  name="q"
                  defaultValue={q}
                  placeholder="Cari kegiatan atau lokasi…"
                  aria-label="Cari kegiatan"
                  className="pl-10"
                />
              </div>
              <button type="submit" className={cn(buttonVariants({ variant: "dark" }), "h-11 shrink-0")}>
                Cari
              </button>
            </form>
            <p className="text-sm text-muted" role="status">
              {result.total} kegiatan ditemukan
            </p>
          </div>

          <div className="mt-7 flex flex-wrap gap-2">
            <Link
              href={chipHref("")}
              className={cn(
                "border px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] transition-colors",
                !status ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-ink",
              )}
            >
              Semua
            </Link>
            {statuses.map((s) => (
              <Link
                key={s}
                href={chipHref(s)}
                className={cn(
                  "border px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] transition-colors",
                  status === s ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-ink",
                )}
              >
                {ACTIVITY_STATUS_LABEL[s]}
              </Link>
            ))}
          </div>

          <div className="mt-10">
            {result.items.length > 0 ? (
              <div className="grid gap-x-12 gap-y-8 lg:grid-cols-2">
                {result.items.map((a, idx) => (
                  <Reveal key={a.id} delay={idx * 0.04}>
                    <ActivityCard activity={a} />
                  </Reveal>
                ))}
              </div>
            ) : (
              <EmptyState
                title="Kegiatan tidak ditemukan"
                description="Coba kata kunci lain atau ubah filter status."
                action={
                  <Link href="/kegiatan" className={buttonVariants({ variant: "outline" })}>
                    Reset filter
                  </Link>
                }
              />
            )}
          </div>

          <Pagination
            basePath="/kegiatan"
            page={result.page}
            totalPages={result.totalPages}
            params={{ q: q || undefined, status: status || undefined }}
          />
        </div>
      </section>
    </>
  );
}
