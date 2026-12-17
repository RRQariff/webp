import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { ArticleForm } from "@/components/admin/article-form";

export const dynamic = "force-dynamic";

export default async function NewArticlePage() {
  const user = await requireUser();
  if (user.role === "VIEWER") redirect("/admin/articles");
  const categories = await prisma.articleCategory.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/articles" className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-ink">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          Kembali ke daftar artikel
        </Link>
        <h1 className="mt-3 text-3xl font-black tracking-tight">Tulis artikel</h1>
        <p className="mt-1 text-sm text-muted">Simpan sebagai draf atau terbitkan langsung.</p>
      </div>
      <ArticleForm categories={categories} />
    </div>
  );
}
