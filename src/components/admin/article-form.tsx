import { ActionForm } from "@/components/admin/action-form";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import { Field, Input, Select, Textarea } from "@/components/ui/fields";
import { saveArticle } from "@/actions/admin/articles";

export type ArticleFormValues = {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  categoryId: string;
  status: "DRAFT" | "PUBLISHED";
  featured: boolean;
  seoTitle: string;
  seoDescription: string;
  publishedAt: string;
};

const empty: ArticleFormValues = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  coverImage: "",
  categoryId: "",
  status: "DRAFT",
  featured: false,
  seoTitle: "",
  seoDescription: "",
  publishedAt: "",
};

export function ArticleForm({
  categories,
  initial,
  cancelHref = "/admin/articles",
}: {
  categories: { id: string; name: string }[];
  initial?: Partial<ArticleFormValues>;
  cancelHref?: string;
}) {
  const v = { ...empty, ...initial };
  return (
    <ActionForm action={saveArticle} submitLabel={v.id ? "Simpan perubahan" : "Simpan artikel"} cancelHref={cancelHref} className="max-w-5xl">
      {v.id ? <input type="hidden" name="id" value={v.id} /> : null}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Judul artikel" htmlFor="title" required>
          <Input id="title" name="title" defaultValue={v.title} required maxLength={200} />
        </Field>
        <Field label="Slug URL" htmlFor="slug" hint="Opsional, dibuat otomatis dari judul.">
          <Input id="slug" name="slug" defaultValue={v.slug} placeholder="judul-artikel" />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Kategori" htmlFor="categoryId">
          <Select id="categoryId" name="categoryId" defaultValue={v.categoryId}>
            <option value="">Tanpa kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Status" htmlFor="status" required>
          <Select id="status" name="status" defaultValue={v.status} required>
            <option value="DRAFT">Draf</option>
            <option value="PUBLISHED">Terbit</option>
          </Select>
        </Field>
        <Field label="Tanggal terbit" htmlFor="publishedAt" hint="Opsional, default saat diterbitkan.">
          <Input id="publishedAt" name="publishedAt" type="datetime-local" defaultValue={v.publishedAt} />
        </Field>
        <div className="flex items-end pb-2">
          <label className="flex items-center gap-2.5 text-sm font-semibold">
            <input type="checkbox" name="featured" defaultChecked={v.featured} className="h-4 w-4 accent-[#d92332]" />
            Artikel pilihan (featured)
          </label>
        </div>
      </div>

      <Field label="Ringkasan" htmlFor="excerpt" required hint="Tampil di kartu artikel dan meta description default.">
        <Textarea id="excerpt" name="excerpt" defaultValue={v.excerpt} required rows={2} maxLength={400} />
      </Field>

      <div className="space-y-2">
        <p className="block text-xs font-bold uppercase tracking-[0.12em] text-ink/70">
          Konten artikel <span className="ml-1 text-brand">*</span>
        </p>
        <RichTextEditor initialHtml={v.content} />
        <p className="text-xs text-muted">Gunakan toolbar untuk memformat teks. HTML akan disanitasi otomatis di server.</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Unggah gambar sampul" htmlFor="coverFile" hint="JPG/PNG/WebP, maksimal 5 MB.">
          <input id="coverFile" name="coverFile" type="file" accept="image/*" className="block w-full text-sm file:mr-3 file:border-0 file:bg-ink file:px-4 file:py-2.5 file:text-xs file:font-bold file:text-white" />
        </Field>
        <Field label="Atau URL gambar sampul" htmlFor="existingCoverImage">
          <Input id="existingCoverImage" name="existingCoverImage" defaultValue={v.coverImage} placeholder="https://…" />
        </Field>
      </div>

      <div className="grid gap-5 border-t border-line pt-6 sm:grid-cols-2">
        <Field label="Judul SEO" htmlFor="seoTitle" hint="Opsional. Kosongkan untuk memakai judul artikel.">
          <Input id="seoTitle" name="seoTitle" defaultValue={v.seoTitle} maxLength={200} />
        </Field>
        <Field label="Deskripsi SEO" htmlFor="seoDescription" hint="Opsional. Kosongkan untuk memakai ringkasan.">
          <Textarea id="seoDescription" name="seoDescription" defaultValue={v.seoDescription} rows={2} maxLength={320} />
        </Field>
      </div>
    </ActionForm>
  );
}
