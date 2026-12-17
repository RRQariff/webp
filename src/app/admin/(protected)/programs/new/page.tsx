import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { ProgramForm } from "@/components/admin/program-form";

export const dynamic = "force-dynamic";

export default async function NewProgramPage() {
  const user = await requireUser();
  if (user.role === "VIEWER") redirect("/admin/programs");
  const categories = await prisma.programCategory.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/programs" className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-ink">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          Kembali ke daftar program
        </Link>
        <h1 className="mt-3 text-3xl font-black tracking-tight">Tambah program</h1>
        <p className="mt-1 text-sm text-muted">Isi informasi program. Anda dapat menyimpannya sebagai draf terlebih dahulu.</p>
      </div>
      <ProgramForm categories={categories} />
    </div>
  );
}
