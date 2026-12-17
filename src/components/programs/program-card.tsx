import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/fields";
import { formatDate, PROGRAM_STATUS_LABEL } from "@/lib/utils";
import type { ProgramItem } from "@/lib/types";

function Cover({ src, alt }: { src: string | null; alt: string }) {
  if (!src) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-ink">
        <span className="px-6 text-center text-xs font-bold uppercase tracking-[0.25em] text-white/40">
          {alt}
        </span>
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
    />
  );
}

export function ProgramCard({ program, priority = false }: { program: ProgramItem; priority?: boolean }) {
  const statusTone = program.status === "ONGOING" ? "brand" : program.status === "PLANNED" ? "warning" : "muted";
  return (
    <article className="group flex h-full flex-col border border-line bg-white transition-shadow duration-300 hover:shadow-[0_18px_40px_-24px_rgba(23,23,23,0.35)]">
      <Link href={`/program/${program.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-ink">
        <Cover src={program.coverImage} alt={program.title} />
        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
          {program.category ? <Badge tone="dark">{program.category.name}</Badge> : null}
          <Badge tone={statusTone}>{PROGRAM_STATUS_LABEL[program.status]}</Badge>
        </div>
        {priority ? <span className="sr-only">Program unggulan</span> : null}
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center gap-3 text-xs text-muted">
          {program.location ? (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" aria-hidden />
              {program.location}
            </span>
          ) : null}
          {program.startDate ? <span>{formatDate(program.startDate, { day: undefined, month: "short", year: "numeric" })}</span> : null}
        </div>
        <h3 className="mt-3 text-xl font-bold leading-snug tracking-tight">
          <Link href={`/program/${program.slug}`} className="transition-colors hover:text-brand-dark">
            {program.title}
          </Link>
        </h3>
        <p className="mt-2.5 line-clamp-3 flex-1 text-sm leading-relaxed text-muted">{program.summary}</p>
        <Link
          href={`/program/${program.slug}`}
          className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-ink transition-colors group-hover:text-brand"
        >
          Lihat program
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
        </Link>
      </div>
    </article>
  );
}
