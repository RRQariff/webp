import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CalendarDays, MapPin, Target, UserPlus } from "lucide-react";
import { Badge } from "@/components/ui/fields";
import { Reveal } from "@/components/motion/reveal";
import { ProgramCard } from "@/components/programs/program-card";
import { buttonVariants } from "@/components/ui/button";
import {
  getGalleryByProgram,
  getProgramBySlug,
  getRelatedPrograms,
} from "@/lib/data";
import { PROGRAM_STATUS_LABEL, cn, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const program = await getProgramBySlug(slug);
  if (!program) return { title: "Program tidak ditemukan" };
  return {
    title: program.title,
    description: program.summary,
    openGraph: {
      title: program.title,
      description: program.summary,
      images: program.coverImage ? [program.coverImage] : undefined,
    },
  };
}

export default async function ProgramDetailPage({ params }: Props) {
  const { slug } = await params;
  const program = await getProgramBySlug(slug);
  if (!program) notFound();

  const [related, gallery] = await Promise.all([
    getRelatedPrograms(program.slug, program.category?.slug),
    getGalleryByProgram(program.id),
  ]);

  const info = [
    { label: "Status", value: PROGRAM_STATUS_LABEL[program.status] },
    { label: "Kategori", value: program.category?.name ?? "Umum" },
    { label: "Lokasi", value: program.location ?? "Pontianak" },
    {
      label: "Periode",
      value:
        program.startDate && program.endDate
          ? `${formatDate(program.startDate)} – ${formatDate(program.endDate)}`
          : program.startDate
            ? `Mulai ${formatDate(program.startDate)}`
            : "Fleksibel",
    },
  ];

  return (
    <>
      <div className="bg-cream">
        <div className="mx-auto max-w-7xl px-5 pt-8 lg:px-8">
          <Link
            href="/program"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Semua program
          </Link>
        </div>
        <div className="mx-auto grid max-w-7xl gap-10 px-5 pb-14 pt-8 lg:grid-cols-12 lg:px-8 lg:pb-20">
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              {program.category ? <Badge tone="brand">{program.category.name}</Badge> : null}
              <Badge tone="neutral">{PROGRAM_STATUS_LABEL[program.status]}</Badge>
            </div>
            <h1 className="mt-5 text-4xl font-black leading-[1.02] tracking-tight sm:text-5xl lg:text-[3.5rem]">
              {program.title}
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">{program.summary}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/gabung" className={buttonVariants({ size: "lg" })}>
                <UserPlus className="h-5 w-5" aria-hidden />
                Ikut Terlibat
              </Link>
              <Link href="/kontak" className={buttonVariants({ variant: "outline", size: "lg" })}>
                Ajukan Kolaborasi
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/3] overflow-hidden bg-ink">
              {program.coverImage ? (
                <Image
                  src={program.coverImage}
                  alt={program.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
              ) : (
                <span className="absolute inset-0 flex items-center justify-center text-xs font-bold uppercase tracking-[0.25em] text-white/40">
                  {program.title}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="lg:col-span-7">
            <h2 className="text-xs font-bold uppercase tracking-[0.22em] text-brand">Tentang program</h2>
            <div className="mt-5 whitespace-pre-line text-base leading-relaxed text-ink/80 sm:text-lg">
              {program.description}
            </div>

            {program.objectives.length > 0 ? (
              <div className="mt-12">
                <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-brand">
                  <Target className="h-4 w-4" aria-hidden />
                  Tujuan program
                </h2>
                <ul className="mt-5 space-y-4">
                  {program.objectives.map((o, idx) => (
                    <li key={idx} className="flex gap-4 border-b border-line pb-4">
                      <span className="text-sm font-black text-brand">{String(idx + 1).padStart(2, "0")}</span>
                      <span className="text-base leading-relaxed text-ink/80">{o}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          <aside className="lg:col-span-4 lg:col-start-9">
            <div className="sticky top-28 border border-line bg-cream p-6">
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Informasi program</h2>
              <dl className="mt-5 space-y-4">
                {info.map((i) => (
                  <div key={i.label} className="flex items-start gap-3 border-b border-line pb-4 last:border-0 last:pb-0">
                    {i.label === "Lokasi" ? (
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden />
                    ) : i.label === "Periode" ? (
                      <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden />
                    ) : (
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-brand" aria-hidden />
                    )}
                    <div>
                      <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">{i.label}</dt>
                      <dd className="mt-0.5 text-sm font-semibold text-ink">{i.value}</dd>
                    </div>
                  </div>
                ))}
              </dl>
              <Link href="/gabung" className={cn(buttonVariants({ variant: "primary" }), "mt-6 w-full")}>
                Daftar Jadi Relawan
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {gallery.length > 0 ? (
        <section className="bg-cream">
          <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-20">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Dokumentasi program</h2>
            <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3">
              {gallery.map((g) => (
                <Link
                  key={g.id}
                  href="/galeri"
                  className="group relative aspect-[4/3] overflow-hidden bg-ink"
                >
                  <Image
                    src={g.imageUrl}
                    alt={g.title}
                    fill
                    sizes="(max-width: 768px) 50vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 to-transparent p-3 text-xs font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100">
                    {g.title}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {related.length > 0 ? (
        <section className="bg-white">
          <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-24">
            <div className="flex items-end justify-between gap-4">
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Program lainnya</h2>
              <Link href="/program" className="text-sm font-bold underline decoration-brand decoration-2 underline-offset-4">
                Semua program
              </Link>
            </div>
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {related.map((p, idx) => (
                <Reveal key={p.id} delay={idx * 0.05}>
                  <ProgramCard program={p} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
