import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, HeartHandshake, Sparkles, Users } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/ui/section";
import { ProgramCard } from "@/components/programs/program-card";
import { ActivityCard } from "@/components/activities/activity-card";
import { ArticleCard } from "@/components/articles/article-card";
import { buttonVariants } from "@/components/ui/button";
import {
  getActivities,
  getArticles,
  getImpactStats,
  getPrograms,
} from "@/lib/data";
import { getSiteSettings } from "@/lib/settings";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, stats, featuredRes, allPrograms, activitiesRes, articlesRes] = await Promise.all([
    getSiteSettings(),
    getImpactStats(),
    getPrograms({ featured: true, perPage: 3 }),
    getPrograms({ perPage: 3 }),
    getActivities({ perPage: 4 }),
    getArticles({ perPage: 4 }),
  ]);

  const hero = settings.hero;
  const about = settings.about;
  const featuredPrograms = featuredRes.items.length > 0 ? featuredRes.items : allPrograms.items;
  const latestArticles = articlesRes.items;
  const [leadArticle, ...otherArticles] = latestArticles;

  const statItems = [
    { label: "Relawan terdaftar", value: stats.volunteers, icon: Users },
    { label: "Program berjalan", value: stats.programs, icon: Sparkles },
    { label: "Kegiatan terlaksana", value: stats.activities, icon: HeartHandshake },
    { label: "Kolaborasi masuk", value: stats.partnerships, icon: ArrowUpRight },
  ];

  return (
    <>
      <section className="relative overflow-hidden bg-cream">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 pb-16 pt-12 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:pb-24 lg:pt-16">
          <div className="flex flex-col justify-center lg:col-span-7 lg:pr-8">
            <Reveal>
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-brand">
                <span className="inline-block h-px w-8 bg-brand" aria-hidden />
                Gerakan Relawan · Pontianak
              </p>
              <h1 className="mt-6 text-[2.75rem] font-black leading-[0.98] tracking-[-0.04em] sm:text-6xl lg:text-[4.6rem]">
                {hero.headline}{" "}
                <span className="relative inline-block text-brand">
                  {hero.highlight}
                  <svg
                    className="absolute -bottom-2 left-0 h-3 w-full text-brand/30"
                    viewBox="0 0 300 12"
                    preserveAspectRatio="none"
                    aria-hidden
                  >
                    <path d="M2 9 C 60 2, 150 2, 298 7" stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round" />
                  </svg>
                </span>
              </h1>
              <p className="mt-7 max-w-xl text-base leading-relaxed text-muted sm:text-lg">{hero.subheadline}</p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link href="/gabung" className={cn(buttonVariants({ size: "lg" }), "h-13")}>
                  Bergabung Jadi Relawan
                  <ArrowUpRight className="h-5 w-5" aria-hidden />
                </Link>
                <Link href="/program" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-13")}>
                  Jelajahi Gerakan
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            </Reveal>
            <Reveal delay={0.15}>
              <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-line pt-6">
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted">Fokus</dt>
                  <dd className="mt-1 text-sm font-semibold">Pendidikan & Lingkungan</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted">Berbasis</dt>
                  <dd className="mt-1 text-sm font-semibold">Komunitas Lokal</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted">Semangat</dt>
                  <dd className="mt-1 text-sm font-semibold">Gotong Royong</dd>
                </div>
              </dl>
            </Reveal>
          </div>

          <div className="relative lg:col-span-5">
            <Reveal delay={0.1} className="relative">
              <div className="relative aspect-[4/5] overflow-hidden bg-ink">
                {hero.imageUrl ? (
                  <Image
                    src={hero.imageUrl}
                    alt="Relawan TurunTangan Pontianak beraksi bersama masyarakat"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center p-10 text-center text-sm font-bold uppercase tracking-[0.25em] text-white/40">
                    Foto kegiatan relawan
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" aria-hidden />
              </div>
              <div className="absolute -bottom-6 -left-4 hidden max-w-[15rem] bg-brand p-5 text-white sm:block lg:-left-10">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/75">Aksi nyata</p>
                <p className="mt-2 text-lg font-extrabold leading-snug tracking-tight">
                  Turun langsung ke masyarakat, bukan sekadar wacana.
                </p>
              </div>
              <div className="absolute -right-2 top-6 hidden h-24 w-24 border-4 border-brand lg:block" aria-hidden />
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 lg:grid-cols-12 lg:px-8 lg:py-28">
          <div className="lg:col-span-5">
            <Reveal>
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-brand">
                <span className="inline-block h-px w-8 bg-brand" aria-hidden />
                Siapa kami
              </p>
              <h2 className="mt-5 text-3xl font-extrabold leading-[1.06] tracking-tight sm:text-4xl lg:text-[2.75rem]">
                Kami percaya perubahan lahir dari mereka yang mau <span className="text-brand">turun tangan.</span>
              </h2>
            </Reveal>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <Reveal delay={0.1}>
              <p className="text-lg leading-relaxed text-ink/80">{about.intro}</p>
              <div className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-2">
                {about.values.slice(0, 4).map((v) => (
                  <div key={v.title} className="bg-white p-5">
                    <p className="text-sm font-bold tracking-tight">{v.title}</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">{v.description}</p>
                  </div>
                ))}
              </div>
              <Link
                href="/tentang-kami"
                className="mt-8 inline-flex items-center gap-1.5 text-sm font-bold text-ink underline decoration-brand decoration-2 underline-offset-4 hover:text-brand"
              >
                Kenali TurunTangan Pontianak
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-ink text-white">
        <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-20">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand">Dampak kolektif</p>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
                Angka yang tumbuh dari kebersamaan.
              </h2>
            </div>
            {stats.isDemo ? (
              <p className="max-w-sm text-xs leading-relaxed text-white/50">
                Mode demo: statistik akan terisi otomatis dari data basis data setelah terhubung.
              </p>
            ) : null}
          </div>
          <dl className="mt-10 grid grid-cols-2 gap-px border border-white/10 bg-white/10 lg:grid-cols-4">
            {statItems.map((s) => (
              <div key={s.label} className="bg-ink p-6 lg:p-8">
                <s.icon className="h-5 w-5 text-brand" aria-hidden />
                <dd className="mt-5 text-4xl font-black tracking-tight sm:text-5xl">
                  {s.value > 0 ? new Intl.NumberFormat("id-ID").format(s.value) : "—"}
                </dd>
                <dt className="mt-2 text-xs font-bold uppercase tracking-[0.16em] text-white/55">{s.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="bg-cream">
        <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
          <SectionHeading
            eyebrow="Program unggulan"
            title={<>Gerakan yang sedang dan akan berjalan.</>}
            description="Setiap program dirancang bersama masyarakat, dijalankan oleh relawan, dan dievaluasi untuk dampak jangka panjang."
            action={
              <Link href="/program" className={cn(buttonVariants({ variant: "outline" }), "shrink-0")}>
                Semua program
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            }
          />
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredPrograms.map((p, idx) => (
              <Reveal key={p.id} delay={idx * 0.06}>
                <ProgramCard program={p} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
          <SectionHeading
            eyebrow="Kegiatan terbaru"
            title={<>Aksi terdekat dan yang baru saja terjadi.</>}
            action={
              <Link href="/kegiatan" className={cn(buttonVariants({ variant: "outline" }), "shrink-0")}>
                Semua kegiatan
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            }
          />
          <div className="mt-12 grid gap-x-12 gap-y-8 lg:grid-cols-2">
            {activitiesRes.items.length > 0 ? (
              activitiesRes.items.map((a, idx) => (
                <Reveal key={a.id} delay={idx * 0.05}>
                  <ActivityCard activity={a} />
                </Reveal>
              ))
            ) : (
              <p className="text-sm text-muted">Belum ada kegiatan yang dipublikasikan.</p>
            )}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-brand text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-white/70">Rekrutmen relawan</p>
            <h2 className="mt-4 text-4xl font-black leading-[1.02] tracking-tight sm:text-5xl lg:text-6xl">
              Punya waktu, tenaga, atau keahlian? <span className="text-ink">Turun tangan bersama kami.</span>
            </h2>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-white/85">
              Isi formulir pendaftaran relawan, pilih ketersediaan dan minat Anda. Tim kami akan menghubungi
              Anda untuk sesi perkenalan dan penempatan program yang sesuai.
            </p>
            <Link
              href="/gabung"
              className="mt-9 inline-flex h-13 items-center gap-2 bg-ink px-8 text-base font-semibold text-white transition-colors hover:bg-black"
            >
              Daftar Jadi Relawan
              <ArrowUpRight className="h-5 w-5" aria-hidden />
            </Link>
          </div>
          <div className="grid content-end gap-4 text-sm lg:col-span-4 lg:col-start-9">
            {[
              { n: "01", t: "Isi formulir", d: "Ceritakan diri, keahlian, dan minat Anda." },
              { n: "02", t: "Sesi perkenalan", d: "Kami menghubungi via WhatsApp atau email." },
              { n: "03", t: "Turun aksi", d: "Terlibat dalam kegiatan sesuai ketersediaan." },
            ].map((s) => (
              <div key={s.n} className="flex gap-4 border-t border-white/25 pt-4">
                <span className="text-xs font-black tracking-widest text-white/60">{s.n}</span>
                <div>
                  <p className="font-bold">{s.t}</p>
                  <p className="mt-0.5 text-white/75">{s.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
          <SectionHeading
            eyebrow="Cerita terbaru"
            title={<>Catatan dari lapangan.</>}
            description="Refleksi relawan, kabar program, dan pelajaran yang kami bawa kembali ke komunitas."
            action={
              <Link href="/cerita" className={cn(buttonVariants({ variant: "outline" }), "shrink-0")}>
                Semua cerita
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            }
          />
          {leadArticle ? (
            <div className="mt-12">
              <Reveal>
                <ArticleCard article={leadArticle} variant="wide" />
              </Reveal>
              {otherArticles.length > 0 ? (
                <div className="mt-14 grid gap-8 border-t border-line pt-12 md:grid-cols-3">
                  {otherArticles.slice(0, 3).map((a, idx) => (
                    <Reveal key={a.id} delay={idx * 0.06}>
                      <ArticleCard article={a} />
                    </Reveal>
                  ))}
                </div>
              ) : null}
            </div>
          ) : (
            <p className="mt-10 text-sm text-muted">Belum ada cerita yang dipublikasikan.</p>
          )}
        </div>
      </section>
    </>
  );
}
