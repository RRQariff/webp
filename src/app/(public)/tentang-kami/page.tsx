import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, CheckCircle2, Compass, Eye, Quote } from "lucide-react";
import { PageHeader, SectionHeading } from "@/components/ui/section";
import { Reveal } from "@/components/motion/reveal";
import { buttonVariants } from "@/components/ui/button";
import { getGallery, getTeam } from "@/lib/data";
import { getSiteSettings } from "@/lib/settings";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Tentang Kami",
  description:
    "Kenali TurunTangan Pontianak: sejarah, visi, misi, nilai, struktur pengurus, dan dokumentasi gerakan relawan di Kalimantan Barat.",
};

export default async function AboutPage() {
  const [settings, team, gallery] = await Promise.all([getSiteSettings(), getTeam(), getGallery()]);
  const about = settings.about;
  const docs = gallery.slice(0, 6);

  return (
    <>
      <PageHeader
        eyebrow="Tentang Kami"
        title={
          <>
            Gerakan kecil yang tumbuh dari <span className="text-brand">kepedulian bersama.</span>
          </>
        }
        description={settings.organization.tagline}
      />

      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 lg:grid-cols-12 lg:px-8 lg:py-28">
          <div className="lg:col-span-5">
            <Reveal>
              <Quote className="h-10 w-10 text-brand" aria-hidden />
              <p className="mt-6 text-2xl font-extrabold leading-snug tracking-tight sm:text-3xl">
                {about.intro}
              </p>
            </Reveal>
          </div>
          <div className="space-y-10 lg:col-span-6 lg:col-start-7">
            <Reveal delay={0.08}>
              <div className="border-l-2 border-brand pl-6">
                <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-brand">
                  <Compass className="h-4 w-4" aria-hidden />
                  Sejarah singkat
                </h2>
                <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-ink/80">{about.history}</p>
              </div>
            </Reveal>
            <Reveal delay={0.14}>
              <div className="border-l-2 border-ink pl-6">
                <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-ink">
                  <Eye className="h-4 w-4" aria-hidden />
                  Visi
                </h2>
                <p className="mt-4 text-base leading-relaxed text-ink/80">{about.vision}</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-ink text-white">
        <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand">Misi kami</p>
              <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                Langkah nyata menuju masyarakat yang berdaya.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-white/60">
                Empat misi ini menjadi kompas kami dalam merancang setiap program dan kegiatan.
              </p>
            </div>
            <ol className="grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2 lg:col-span-8">
              {about.mission.map((m, idx) => (
                <li key={idx} className="bg-ink p-6 lg:p-7">
                  <div className="flex items-start gap-4">
                    <span className="text-3xl font-black leading-none tracking-tight text-brand">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <p className="pt-1 text-sm leading-relaxed text-white/85">{m}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="bg-cream">
        <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
          <SectionHeading
            eyebrow="Nilai inti"
            title={
              <>
                Prinsip yang kami <span className="text-brand">pegang bersama.</span>
              </>
            }
            description="Nilai-nilai ini bukan sekadar tulisan di dinding — kami berusaha menghidupkannya di setiap rapat, aksi, dan keputusan."
          />
          <div className="mt-12 grid gap-px border border-line bg-line md:grid-cols-2 lg:grid-cols-4">
            {about.values.map((v, idx) => (
              <Reveal key={v.title} delay={idx * 0.05}>
                <div className="h-full bg-white p-7">
                  <CheckCircle2 className="h-6 w-6 text-brand" aria-hidden />
                  <h3 className="mt-6 text-xl font-extrabold tracking-tight">{v.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted">{v.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
          <SectionHeading
            eyebrow="Struktur & pengurus"
            title="Orang-orang di balik gerakan."
            description="Pengurus dan koordinator bekerja secara sukarela untuk memastikan program berjalan amanah dan berdampak."
          />
          {team.length > 0 ? (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {team.map((t, idx) => (
                <Reveal key={t.id} delay={idx * 0.05}>
                  <article className="group">
                    <div className="relative aspect-[3/4] overflow-hidden bg-ink">
                      {t.photoUrl ? (
                        <Image
                          src={t.photoUrl}
                          alt={t.name}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                          className="object-cover grayscale transition-all duration-700 group-hover:scale-[1.03] group-hover:grayscale-0"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs font-bold uppercase tracking-[0.25em] text-white/40">
                          Foto pengurus
                        </div>
                      )}
                      <span className="absolute bottom-0 left-0 h-1 w-0 bg-brand transition-all duration-500 group-hover:w-full" aria-hidden />
                    </div>
                    <h3 className="mt-4 text-lg font-bold leading-snug tracking-tight">{t.name}</h3>
                    <p className="mt-0.5 text-xs font-bold uppercase tracking-[0.16em] text-brand">{t.position}</p>
                    {t.bio ? <p className="mt-2.5 text-sm leading-relaxed text-muted">{t.bio}</p> : null}
                    {t.socialUrl ? (
                      <a
                        href={t.socialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-1 text-xs font-bold underline underline-offset-4 hover:text-brand"
                      >
                        Profil
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                      </a>
                    ) : null}
                  </article>
                </Reveal>
              ))}
            </div>
          ) : (
            <p className="mt-10 text-sm text-muted">Data pengurus belum ditambahkan.</p>
          )}
        </div>
      </section>

      {docs.length > 0 ? (
        <section className="bg-cream">
          <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-24">
            <SectionHeading
              eyebrow="Dokumentasi"
              title="Momen yang kami rawat."
              action={
                <Link href="/galeri" className={cn(buttonVariants({ variant: "outline" }), "shrink-0")}>
                  Buka galeri
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </Link>
              }
            />
            <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
              {docs.map((g) => (
                <Link
                  key={g.id}
                  href="/galeri"
                  className="group relative aspect-square overflow-hidden bg-ink"
                  title={g.title}
                >
                  <Image
                    src={g.imageUrl}
                    alt={g.title}
                    fill
                    sizes="(max-width: 768px) 50vw, 16vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 py-14 sm:flex-row sm:items-center lg:px-8">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Ingin menjadi bagian dari gerakan ini?</h2>
            <p className="mt-2 text-sm text-muted">Kami membuka pintu untuk siapa pun yang ingin berkontribusi.</p>
          </div>
          <Link href="/gabung" className={cn(buttonVariants({ size: "lg" }), "shrink-0")}>
            Bergabung Jadi Relawan
            <ArrowUpRight className="h-5 w-5" aria-hidden />
          </Link>
        </div>
      </section>
    </>
  );
}
