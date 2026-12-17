import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/fields";
import { ACTIVITY_STATUS_LABEL, formatDate } from "@/lib/utils";
import type { ActivityItem } from "@/lib/types";

export function ActivityCard({ activity }: { activity: ActivityItem }) {
  const date = new Date(activity.eventDate);
  const day = new Intl.DateTimeFormat("id-ID", { day: "2-digit" }).format(date);
  const month = new Intl.DateTimeFormat("id-ID", { month: "short" }).format(date).replace(".", "");
  const tone =
    activity.status === "UPCOMING"
      ? "brand"
      : activity.status === "ONGOING"
        ? "success"
        : activity.status === "CANCELLED"
          ? "muted"
          : "neutral";

  return (
    <article className="group grid grid-cols-[auto_1fr] gap-5 border-b border-line pb-7 sm:grid-cols-[auto_1fr_auto]">
      <div className="flex h-20 w-20 flex-col items-center justify-center border border-line bg-white">
        <span className="text-3xl font-black leading-none tracking-tight text-brand">{day}</span>
        <span className="mt-1 text-[11px] font-bold uppercase tracking-[0.18em] text-muted">{month}</span>
      </div>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={tone}>{ACTIVITY_STATUS_LABEL[activity.status]}</Badge>
          {activity.program ? (
            <Link href={`/program/${activity.program.slug}`} className="text-xs font-semibold text-muted hover:text-brand">
              {activity.program.title}
            </Link>
          ) : null}
        </div>
        <h3 className="mt-2 text-lg font-bold leading-snug tracking-tight sm:text-xl">
          <Link href={`/kegiatan/${activity.slug}`} className="transition-colors hover:text-brand-dark">
            {activity.title}
          </Link>
        </h3>
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted">
          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
          <span className="truncate">{activity.location}</span>
          <span aria-hidden>·</span>
          <span>{formatDate(activity.eventDate, { day: "numeric", month: "long", year: "numeric" })}</span>
        </p>
      </div>
      <div className="col-span-2 hidden sm:col-span-1 sm:block">
        <Link
          href={`/kegiatan/${activity.slug}`}
          className="relative block aspect-[4/3] w-40 overflow-hidden bg-ink lg:w-48"
          aria-label={`Lihat detail ${activity.title}`}
        >
          {activity.coverImage ? (
            <Image
              src={activity.coverImage}
              alt={activity.title}
              fill
              sizes="192px"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center text-xs font-bold uppercase tracking-[0.2em] text-white/40">
              Dokumentasi
            </span>
          )}
        </Link>
      </div>
      <div className="col-span-2 -mt-2 flex items-center sm:hidden">
        <Link
          href={`/kegiatan/${activity.slug}`}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-ink group-hover:text-brand"
        >
          Detail kegiatan
          <ArrowUpRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    </article>
  );
}
