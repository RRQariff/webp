"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Beranda" },
  { href: "/tentang-kami", label: "Tentang Kami" },
  { href: "/program", label: "Program" },
  { href: "/kegiatan", label: "Kegiatan" },
  { href: "/cerita", label: "Cerita" },
  { href: "/galeri", label: "Galeri" },
  { href: "/kontak", label: "Kontak" },
];

export function Navbar({ name, logoUrl }: { name: string; logoUrl?: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-cream/95 backdrop-blur">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 lg:px-8">
        <Link href="/" className="group flex items-center gap-3" aria-label={`${name} — Beranda`}>
          {logoUrl ? (
            <Image
              src={logoUrl}
              alt={name}
              width={140}
              height={40}
              className="h-9 w-auto object-contain"
              unoptimized={logoUrl.endsWith(".svg")}
            />
          ) : (
            <span className="flex items-center gap-2 text-lg font-black tracking-tight">
              <span className="inline-block h-7 w-1.5 bg-brand transition-transform group-hover:scale-y-75" aria-hidden />
              <span>
                TurunTangan<span className="ml-1 text-brand">Pontianak</span>
              </span>
            </span>
          )}
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Navigasi utama">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href) ? "page" : undefined}
              className={cn(
                "relative py-1 text-[13px] font-semibold tracking-wide transition-colors",
                isActive(l.href) ? "text-ink" : "text-muted hover:text-ink",
                isActive(l.href) &&
                  "after:absolute after:-bottom-0.5 after:left-0 after:h-0.5 after:w-full after:bg-brand",
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/gabung"
            className="hidden h-10 items-center gap-1.5 bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark sm:inline-flex"
          >
            Bergabung
            <ArrowUpRight className="h-4 w-4" aria-hidden />
          </Link>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center border border-ink/15 text-ink lg:hidden"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <div id="mobile-menu" className="fixed inset-x-0 top-18 bottom-0 z-50 overflow-y-auto bg-cream px-5 pb-10 pt-6 lg:hidden">
          <nav className="flex flex-col" aria-label="Navigasi seluler">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  "flex items-center justify-between border-b border-line py-4 text-2xl font-bold tracking-tight",
                  isActive(l.href) ? "text-brand" : "text-ink",
                )}
              >
                {l.label}
                <ArrowUpRight className="h-5 w-5 opacity-40" aria-hidden />
              </Link>
            ))}
          </nav>
          <Link
            href="/gabung"
            className="mt-8 flex h-13 items-center justify-center gap-2 bg-brand text-base font-semibold text-white"
          >
            Bergabung Jadi Relawan
            <ArrowUpRight className="h-5 w-5" aria-hidden />
          </Link>
        </div>
      ) : null}
    </header>
  );
}
