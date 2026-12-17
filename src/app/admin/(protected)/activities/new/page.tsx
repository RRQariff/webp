import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { ActivityForm } from "@/components/admin/activity-form";

export const dynamic = "force-dynamic";

export default async function NewActivityPage() {
  const user = await requireUser();
  if (user.role === "VIEWER") redirect("/admin/activities");
  const programs = await prisma.program.findMany({
    where: { deletedAt: null },
    orderBy: { title: "asc" },
    select: { id: true, title: true },
  });

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/activities" className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-ink">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          Kembali ke daftar kegiatan
        </Link>
        <h1 className="mt-3 text-3xl font-black tracking-tight">Tambah kegiatan</h1>
        <p className="mt-1 text-sm text-muted">Atur jadwal, lokasi, dan status kegiatan.</p>
      </div>
      <ActivityForm programs={programs} />
    </div>
  );
}
