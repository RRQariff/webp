import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CalendarDays, Clock, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/fields";
import { buttonVariants } from "@/components/ui/button";
import { getActivityBySlug } from "@/lib/data";
import { ACTIVITY_STATUS_LABEL, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const activity = await getActivityBySlug(slug);
  if (!activity) return { title: "Kegiatan tidak ditemukan" };
  return {
    title: activity.title,
    description: activity.description.slice(0, 200),
    openGraph: {
      title: activity.title,
      description: activity.description.slice(0, 200),
      images: activity.coverImage ? [activity.coverImage] : undefined,
    },
  };
}

export default async function ActivityDetailPage({ params }: Props) {
  const { slug } = await params;
  const activity = await getActivityBySlug(slug);
  if (!activity) notFound();

  const tone =
    activity.status === "UPCOMING"
      ? "brand"
      : activity.status === "ONGOING"
        ? "success"
        : activity.status === "CANCELLED"
          ? "muted"
          : "neutral";
  const date = new Date(activity.eventDate);
  const day = new Intl.DateTimeFormat("id-ID", { day: "2-digit" }).format(date);
  const month = new Intl.DateTimeFormat("id-ID", { month: "short" }).format(date).replace(".", "");

  return (
    <>
      <div className="bg-cream">
        <div className="mx-auto max-w-7xl px-5 pt-8 lg:px-8">
          <Link
            href="/kegiatan"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Semua kegiatan
          </Link>
        </div>
        <div className="mx-auto grid max-w-7xl gap-10 px-5 pb-14 pt-8 lg:grid-cols-12 lg:px-8 lg:pb-20">
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={tone}>{ACTIVITY_STATUS_LABEL[activity.status]}</Badge>
              {activity.program ? (
                <Link href={`/program/${activity.program.slug}`}>
                  <Badge tone="neutral">{activity.program.title}</Badge>
                </Link>
              ) : null}
            </div>
            <h1 className="mt-5 text-4xl font-black leading-[1.02] tracking-tight sm:text-5xl">{activity.title}</h1>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-4 w-4 text-brand" aria-hidden />
                {formatDate(activity.eventDate, {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-brand" aria-hidden />
                {activity.location}
              </span>
              {activity.endDate ? (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-brand" aria-hidden />
                  Berakhir {formatDate(activity.endDate)}
                </span>
              ) : null}
            </div>
            <p className="mt-6 whitespace-pre-line text-base leading-relaxed text-ink/80 sm:text-lg">
              {activity.description}
            </p>
            {activity.status === "UPCOMING" || activity.status === "ONGOING" ? (
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/gabung" className={buttonVariants({ size: "lg" })}>
                  Ikut Berpartisipasi
                  <ArrowUpRight className="h-5 w-5" aria-hidden />
                </Link>
                <Link href="/kontak" className={buttonVariants({ variant: "outline", size: "lg" })}>
                  Tanya Detail
                </Link>
              </div>
            ) : null}
          </div>
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/3] overflow-hidden bg-ink">
              {activity.coverImage ? (
                <Image
                  src={activity.coverImage}
                  alt={activity.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
              ) : (
                <span className="absolute inset-0 flex items-center justify-center text-xs font-bold uppercase tracking-[0.25em] text-white/40">
                  Dokumentasi kegiatan
                </span>
              )}
              <div className="absolute left-4 top-4 flex h-20 w-20 flex-col items-center justify-center bg-white">
                <span className="text-3xl font-black leading-none text-brand">{day}</span>
                <span className="mt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-muted">{month}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 py-14 sm:flex-row sm:items-center lg:px-8">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight">Ikuti kegiatan berikutnya</h2>
            <p className="mt-2 text-sm text-muted">Daftar sebagai relawan agar tidak ketinggalan informasi aksi terbaru.</p>
          </div>
          <Link href="/gabung" className={buttonVariants({ size: "lg" })}>
            Gabung Jadi Relawan
          </Link>
        </div>
      </section>
    </>
  );
}
