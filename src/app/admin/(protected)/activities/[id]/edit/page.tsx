import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { ActivityForm } from "@/components/admin/activity-form";

export const dynamic = "force-dynamic";

function toLocalInput(d: Date | null) {
  if (!d) return "";
  const offset = d.getTimezoneOffset();
  return new Date(d.getTime() - offset * 60000).toISOString().slice(0, 16);
}

export default async function EditActivityPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (user.role === "VIEWER") redirect("/admin/activities");
  const { id } = await params;

  const [activity, programs] = await Promise.all([
    prisma.activity.findFirst({ where: { id, deletedAt: null } }),
    prisma.program.findMany({
      where: { deletedAt: null },
      orderBy: { title: "asc" },
      select: { id: true, title: true },
    }),
  ]);
  if (!activity) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/activities" className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-ink">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          Kembali ke daftar kegiatan
        </Link>
        <h1 className="mt-3 text-3xl font-black tracking-tight">Ubah kegiatan</h1>
        <p className="mt-1 text-sm text-muted">Perbarui informasi kegiatan lalu simpan perubahan.</p>
      </div>
      <ActivityForm
        programs={programs}
        initial={{
          id: activity.id,
          title: activity.title,
          slug: activity.slug,
          description: activity.description,
          coverImage: activity.coverImage ?? "",
          location: activity.location,
          eventDate: toLocalInput(activity.eventDate),
          endDate: toLocalInput(activity.endDate),
          status: activity.status,
          published: activity.published,
          programId: activity.programId ?? "",
        }}
      />
    </div>
  );
}
