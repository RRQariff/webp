import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { ProgramForm } from "@/components/admin/program-form";

export const dynamic = "force-dynamic";

export default async function EditProgramPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (user.role === "VIEWER") redirect("/admin/programs");
  const { id } = await params;

  const [program, categories] = await Promise.all([
    prisma.program.findFirst({ where: { id, deletedAt: null } }),
    prisma.programCategory.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!program) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/programs" className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-ink">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          Kembali ke daftar program
        </Link>
        <h1 className="mt-3 text-3xl font-black tracking-tight">Ubah program</h1>
        <p className="mt-1 text-sm text-muted">Perbarui informasi program lalu simpan perubahan.</p>
      </div>
      <ProgramForm
        categories={categories}
        initial={{
          id: program.id,
          title: program.title,
          slug: program.slug,
          summary: program.summary,
          description: program.description,
          objectives: program.objectives.join("\n"),
          coverImage: program.coverImage ?? "",
          location: program.location ?? "",
          startDate: program.startDate?.toISOString().slice(0, 10) ?? "",
          endDate: program.endDate?.toISOString().slice(0, 10) ?? "",
          status: program.status,
          published: program.published,
          featured: program.featured,
          categoryId: program.categoryId ?? "",
        }}
      />
    </div>
  );
}
