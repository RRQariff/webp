"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  ExternalLink,
  FolderKanban,
  Handshake,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  Newspaper,
  Settings,
  Tags,
  UserCog,
  Users,
  UsersRound,
  X,
} from "lucide-react";
import { logoutAction } from "@/actions/auth";
import { cn, ROLE_LABEL } from "@/lib/utils";

const nav = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/programs", label: "Program", icon: FolderKanban },
  { href: "/admin/activities", label: "Kegiatan", icon: CalendarDays },
  { href: "/admin/articles", label: "Artikel", icon: Newspaper },
  { href: "/admin/categories", label: "Kategori", icon: Tags },
  { href: "/admin/gallery", label: "Galeri", icon: Images },
  { href: "/admin/volunteers", label: "Relawan", icon: UsersRound },
  { href: "/admin/partnerships", label: "Kemitraan", icon: Handshake },
  { href: "/admin/team", label: "Tim", icon: Users },
  { href: "/admin/users", label: "Pengguna", icon: UserCog, adminOnly: true },
  { href: "/admin/settings", label: "Pengaturan", icon: Settings, adminOnly: true },
];

export function AdminShell({
  user,
  children,
}: {
  user: { name: string; email: string; role: "ADMIN" | "EDITOR" | "VIEWER" };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const items = nav.filter((n) => !n.adminOnly || user.role === "ADMIN");

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  const sidebar = (
    <div className="flex h-full flex-col bg-ink text-white">
      <div className="flex h-16 items-center gap-2 border-b border-white/10 px-5">
        <span className="inline-block h-5 w-1.5 bg-brand" aria-hidden />
        <Link href="/admin/dashboard" className="text-sm font-black tracking-tight">
          TurunTangan<span className="text-brand"> Admin</span>
        </Link>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto p-3" aria-label="Navigasi admin">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive(item.href) ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-colors",
              isActive(item.href) ? "bg-brand text-white" : "text-white/65 hover:bg-white/5 hover:text-white",
            )}
          >
            <item.icon className="h-4 w-4 shrink-0" aria-hidden />
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="border-t border-white/10 p-4">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-2 text-xs font-semibold text-white/60 hover:text-white"
        >
          <ExternalLink className="h-3.5 w-3.5" aria-hidden />
          Lihat situs publik
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-cream">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">{sidebar}</aside>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/50"
            aria-label="Tutup sidebar"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-64">
            {sidebar}
            <button
              type="button"
              className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center text-white/70 hover:text-white"
              onClick={() => setOpen(false)}
              aria-label="Tutup menu"
            >
              <X className="h-5 w-5" />
            </button>
          </aside>
        </div>
      ) : null}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-line bg-white/95 px-4 backdrop-blur sm:px-6">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex h-10 w-10 items-center justify-center border border-line text-ink lg:hidden"
            aria-label="Buka menu admin"
          >
            <Menu className="h-5 w-5" />
          </button>
          <p className="hidden text-sm font-semibold text-muted sm:block">Panel Pengurus</p>
          <div className="ml-auto flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-bold leading-tight">{user.name}</p>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand">
                {ROLE_LABEL[user.role] ?? user.role}
              </p>
            </div>
            <span className="flex h-9 w-9 items-center justify-center bg-ink text-sm font-bold text-white" aria-hidden>
              {user.name.trim().charAt(0).toUpperCase() || "A"}
            </span>
            <form action={logoutAction}>
              <button
                type="submit"
                className="inline-flex h-9 items-center gap-1.5 border border-line px-3 text-xs font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden />
                Keluar
              </button>
            </form>
          </div>
        </header>
        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
