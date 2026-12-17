import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import type { SiteSettings } from "@/lib/types";

const navLinks = [
  { href: "/tentang-kami", label: "Tentang Kami" },
  { href: "/program", label: "Program" },
  { href: "/kegiatan", label: "Kegiatan" },
  { href: "/cerita", label: "Cerita" },
  { href: "/galeri", label: "Galeri" },
];

const involvedLinks = [
  { href: "/gabung", label: "Gabung Jadi Relawan" },
  { href: "/kontak", label: "Ajukan Kolaborasi" },
  { href: "/kontak", label: "Hubungi Kami" },
];

export function Footer({ settings }: { settings: SiteSettings }) {
  const org = settings.organization;
  const socials = [
    { label: "Instagram", href: org.instagram },
    { label: "Facebook", href: org.facebook },
    { label: "YouTube", href: org.youtube },
    { label: "TikTok", href: org.tiktok },
    { label: "LinkedIn", href: org.linkedin },
  ].filter((s) => s.href);
  const year = new Date().getFullYear();

  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-white/50">{org.name}</p>
            <p className="mt-4 max-w-md text-3xl font-extrabold leading-tight tracking-tight lg:text-4xl">
              Turun tangan, <span className="text-brand">tinggalkan jejak.</span>
            </p>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-white/65">{org.description}</p>
            {socials.length > 0 ? (
              <div className="mt-7 flex flex-wrap gap-2">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 border border-white/20 px-3.5 py-2 text-xs font-semibold text-white/80 transition-colors hover:border-brand hover:text-white"
                  >
                    {s.label}
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                  </a>
                ))}
              </div>
            ) : null}
          </div>

          <div className="lg:col-span-2">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/45">Jelajahi</p>
            <ul className="mt-5 space-y-3 text-sm">
              {navLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-white/75 transition-colors hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/45">Terlibat</p>
            <ul className="mt-5 space-y-3 text-sm">
              {involvedLinks.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="text-white/75 transition-colors hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/45">Kontak</p>
            <ul className="mt-5 space-y-4 text-sm text-white/75">
              {org.address ? (
                <li className="flex gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden />
                  <span>{org.address}</span>
                </li>
              ) : null}
              {org.email ? (
                <li className="flex gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden />
                  <a href={`mailto:${org.email}`} className="break-all hover:text-white">
                    {org.email}
                  </a>
                </li>
              ) : null}
              {org.phone ? (
                <li className="flex gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden />
                  <a href={`tel:${org.phone.replace(/\s/g, "")}`} className="hover:text-white">
                    {org.phone}
                  </a>
                </li>
              ) : null}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {org.name}. Seluruh hak cipta dilindungi.
          </p>
          <div className="flex items-center gap-5">
            <Link href="/admin/login" className="transition-colors hover:text-white/80">
              Masuk Pengurus
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
