import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { ArticleForm } from "@/components/admin/article-form";

export const dynamic = "force-dynamic";

function toLocalInput(d: Date | null) {
  if (!d) return "";
  const offset = d.getTimezoneOffset();
  return new Date(d.getTime() - offset * 60000).toISOString().slice(0, 16);
}

export default async function EditArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (user.role === "VIEWER") redirect("/admin/articles");
  const { id } = await params;

  const [article, categories] = await Promise.all([
    prisma.article.findFirst({ where: { id, deletedAt: null } }),
    prisma.articleCategory.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!article) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/articles" className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-ink">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          Kembali ke daftar artikel
        </Link>
        <h1 className="mt-3 text-3xl font-black tracking-tight">Ubah artikel</h1>
        <p className="mt-1 text-sm text-muted">Perbarui konten, metadata SEO, dan status publikasi.</p>
      </div>
      <ArticleForm
        categories={categories}
        initial={{
          id: article.id,
          title: article.title,
          slug: article.slug,
          excerpt: article.excerpt,
          content: article.content,
          coverImage: article.coverImage ?? "",
          categoryId: article.categoryId ?? "",
          status: article.status,
          featured: article.featured,
          seoTitle: article.seoTitle ?? "",
          seoDescription: article.seoDescription ?? "",
          publishedAt: toLocalInput(article.publishedAt),
        }}
      />
    </div>
  );
}
