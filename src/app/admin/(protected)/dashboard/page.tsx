import Link from "next/link";
import {
  CalendarDays,
  FolderKanban,
  Handshake,
  Images,
  Newspaper,
  Plus,
  UsersRound,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { Badge, EmptyState } from "@/components/ui/fields";
import { VolunteerBarChart } from "@/components/admin/dashboard-charts";
import {
  formatDate,
  formatDateTime,
  PARTNERSHIP_STATUS_LABEL,
  ACTIVITY_STATUS_LABEL,
  ROLE_LABEL,
  VOLUNTEER_STATUS_LABEL,
} from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const user = await requireUser();
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const [
    programCount,
    activityCount,
    articleCount,
    galleryCount,
    volunteerCount,
    pendingVolunteers,
    newPartnerships,
    recentVolunteers,
    recentActivities,
    recentPartnerships,
    recentLogs,
    volunteerDates,
  ] = await Promise.all([
    prisma.program.count({ where: { deletedAt: null } }),
    prisma.activity.count({ where: { deletedAt: null } }),
    prisma.article.count({ where: { deletedAt: null } }),
    prisma.gallery.count({ where: { deletedAt: null } }),
    prisma.volunteer.count(),
    prisma.volunteer.count({ where: { status: { in: ["PENDING", "REVIEWING"] } } }),
    prisma.partnership.count({ where: { status: { in: ["NEW", "IN_REVIEW"] } } }),
    prisma.volunteer.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.activity.findMany({
      where: { deletedAt: null },
      orderBy: { eventDate: "desc" },
      take: 5,
    }),
    prisma.partnership.findMany({ orderBy: { createdAt: "desc" }, take: 4 }),
    prisma.adminLog.findMany({
      include: { user: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    prisma.volunteer.findMany({
      where: { createdAt: { gte: sixMonthsAgo } },
      select: { createdAt: true },
    }),
  ]);

  const months: { month: string; total: number }[] = [];
  const cursor = new Date(sixMonthsAgo);
  for (let i = 0; i < 6; i++) {
    const label = new Intl.DateTimeFormat("id-ID", { month: "short" }).format(cursor).replace(".", "");
    const total = volunteerDates.filter((v) => {
      const d = v.createdAt;
      return d.getFullYear() === cursor.getFullYear() && d.getMonth() === cursor.getMonth();
    }).length;
    months.push({ month: `${label} ${String(cursor.getFullYear()).slice(2)}`, total });
    cursor.setMonth(cursor.getMonth() + 1);
  }

  const cards = [
    { label: "Total program", value: programCount, icon: FolderKanban, href: "/admin/programs" },
    { label: "Total kegiatan", value: activityCount, icon: CalendarDays, href: "/admin/activities" },
    { label: "Artikel", value: articleCount, icon: Newspaper, href: "/admin/articles" },
    { label: "Galeri", value: galleryCount, icon: Images, href: "/admin/gallery" },
    { label: "Relawan terdaftar", value: volunteerCount, icon: UsersRound, href: "/admin/volunteers", hint: `${pendingVolunteers} perlu ditinjau` },
    { label: "Kemitraan baru", value: newPartnerships, icon: Handshake, href: "/admin/partnerships" },
  ];

  const canEdit = user.role !== "VIEWER";

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Ringkasan</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight">Selamat datang, {user.name.split(" ")[0]}.</h1>
          <p className="mt-1.5 text-sm text-muted">Pantau konten dan pendaftaran terbaru dari gerakan.</p>
        </div>
        {canEdit ? (
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/programs/new" className="inline-flex h-10 items-center gap-1.5 bg-brand px-4 text-xs font-bold text-white hover:bg-brand-dark">
              <Plus className="h-4 w-4" aria-hidden />
              Program baru
            </Link>
            <Link href="/admin/articles/new" className="inline-flex h-10 items-center gap-1.5 border border-ink px-4 text-xs font-bold hover:bg-ink hover:text-white">
              <Plus className="h-4 w-4" aria-hidden />
              Artikel baru
            </Link>
            <Link href="/admin/activities/new" className="inline-flex h-10 items-center gap-1.5 border border-line bg-white px-4 text-xs font-bold hover:border-ink">
              <Plus className="h-4 w-4" aria-hidden />
              Kegiatan baru
            </Link>
          </div>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className="group border border-line bg-white p-5 transition-colors hover:border-ink"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center bg-cream text-brand">
                <c.icon className="h-5 w-5" aria-hidden />
              </span>
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted group-hover:text-brand">
                Kelola â†’
              </span>
            </div>
            <p className="mt-5 text-3xl font-black tracking-tight">{new Intl.NumberFormat("id-ID").format(c.value)}</p>
            <p className="mt-1 text-xs font-bold uppercase tracking-[0.14em] text-muted">{c.label}</p>
            {c.hint ? <p className="mt-2 text-xs font-semibold text-brand">{c.hint}</p> : null}
          </Link>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        <section className="border border-line bg-white p-5 sm:p-6 xl:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold tracking-tight">Pendaftar relawan per bulan</h2>
              <p className="text-xs text-muted">Enam bulan terakhir</p>
            </div>
          </div>
          <div className="mt-4">
            <VolunteerBarChart data={months} />
          </div>
        </section>

        <section className="border border-line bg-white p-5 sm:p-6 xl:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold tracking-tight">Pendaftaran relawan terbaru</h2>
            <Link href="/admin/volunteers" className="text-xs font-bold text-brand hover:underline">
              Semua
            </Link>
          </div>
          {recentVolunteers.length === 0 ? (
            <p className="mt-6 text-sm text-muted">Belum ada pendaftar relawan.</p>
          ) : (
            <ul className="mt-4 divide-y divide-line">
              {recentVolunteers.map((v) => (
                <li key={v.id} className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <Link href={`/admin/volunteers/${v.id}`} className="block truncate text-sm font-bold hover:text-brand">
                      {v.fullName}
                    </Link>
                    <p className="truncate text-xs text-muted">
                      {v.email} Â· {formatDate(v.createdAt)}
                    </p>
                  </div>
                  <Badge tone={v.status === "PENDING" ? "warning" : v.status === "ACCEPTED" ? "success" : v.status === "REJECTED" ? "muted" : "neutral"}>
                    {VOLUNTEER_STATUS_LABEL[v.status]}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        <section className="border border-line bg-white p-5 sm:p-6 xl:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold tracking-tight">Kegiatan terbaru</h2>
            <Link href="/admin/activities" className="text-xs font-bold text-brand hover:underline">
              Semua
            </Link>
          </div>
          {recentActivities.length === 0 ? (
            <p className="mt-6 text-sm text-muted">Belum ada kegiatan.</p>
          ) : (
            <ul className="mt-4 divide-y divide-line">
              {recentActivities.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{a.title}</p>
                    <p className="text-xs text-muted">
                      {formatDate(a.eventDate)} Â· {a.location}
                    </p>
                  </div>
                  <Badge tone="neutral">{ACTIVITY_STATUS_LABEL[a.status] ?? a.status}</Badge>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="border border-line bg-white p-5 sm:p-6 xl:col-span-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold tracking-tight">Kemitraan terbaru</h2>
            <Link href="/admin/partnerships" className="text-xs font-bold text-brand hover:underline">
              Semua
            </Link>
          </div>
          {recentPartnerships.length === 0 ? (
            <p className="mt-6 text-sm text-muted">Belum ada pengajuan kemitraan.</p>
          ) : (
            <ul className="mt-4 divide-y divide-line">
              {recentPartnerships.map((p) => (
                <li key={p.id} className="py-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link href={`/admin/partnerships/${p.id}`} className="block truncate text-sm font-bold hover:text-brand">
                        {p.organizationName}
                      </Link>
                      <p className="truncate text-xs text-muted">{p.inquiryType}</p>
                    </div>
                    <Badge tone={p.status === "NEW" ? "brand" : "neutral"}>
                      {PARTNERSHIP_STATUS_LABEL[p.status]}
                    </Badge>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="border border-line bg-white p-5 sm:p-6 xl:col-span-3">
          <h2 className="text-lg font-extrabold tracking-tight">Aktivitas admin</h2>
          {recentLogs.length === 0 ? (
            <p className="mt-6 text-sm text-muted">Belum ada catatan aktivitas.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {recentLogs.map((l) => (
                <li key={l.id} className="border-b border-line pb-3 text-xs last:border-0">
                  <p className="font-semibold text-ink">
                    {l.action} <span className="text-muted">Â· {l.entity}</span>
                  </p>
                  <p className="mt-0.5 text-muted">
                    {l.user?.name ?? "Sistem"} â€” {formatDateTime(l.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {canEdit ? (
        <section className="border border-line bg-white p-5 sm:p-6">
          <h2 className="text-lg font-extrabold tracking-tight">Akses cepat</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {[
              { href: "/admin/gallery", label: "Unggah galeri" },
              { href: "/admin/team", label: "Kelola tim" },
              { href: "/admin/categories", label: "Kelola kategori" },
              { href: "/admin/volunteers", label: "Tinjau relawan" },
              ...(user.role === "ADMIN"
                ? [
                    { href: "/admin/settings", label: "Pengaturan situs" },
                    { href: "/admin/users", label: "Kelola pengguna" },
                  ]
                : []),
            ].map((q) => (
              <Link
                key={q.href}
                href={q.href}
                className="inline-flex h-10 items-center border border-line px-4 text-xs font-bold hover:border-ink"
              >
                {q.label}
              </Link>
            ))}
          </div>
        </section>
      ) : (
        <EmptyState title={`Peran Anda: ${ROLE_LABEL[user.role]}`} description="Anda hanya dapat melihat data. Hubungi administrator untuk perubahan konten." />
      )}
    </div>
  );
}

