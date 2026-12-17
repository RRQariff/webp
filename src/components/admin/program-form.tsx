import { ActionForm } from "@/components/admin/action-form";
import { Field, Input, Select, Textarea } from "@/components/ui/fields";
import { saveProgram } from "@/actions/admin/programs";

export type ProgramFormValues = {
  id?: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  objectives: string;
  coverImage: string;
  location: string;
  startDate: string;
  endDate: string;
  status: "PLANNED" | "ONGOING" | "COMPLETED";
  published: "DRAFT" | "PUBLISHED";
  featured: boolean;
  categoryId: string;
};

const empty: ProgramFormValues = {
  title: "",
  slug: "",
  summary: "",
  description: "",
  objectives: "",
  coverImage: "",
  location: "",
  startDate: "",
  endDate: "",
  status: "PLANNED",
  published: "DRAFT",
  featured: false,
  categoryId: "",
};

export function ProgramForm({
  categories,
  initial,
  cancelHref = "/admin/programs",
}: {
  categories: { id: string; name: string }[];
  initial?: Partial<ProgramFormValues>;
  cancelHref?: string;
}) {
  const v = { ...empty, ...initial };

  return (
    <ActionForm action={saveProgram} submitLabel={v.id ? "Simpan perubahan" : "Buat program"} cancelHref={cancelHref} className="max-w-4xl">
      {v.id ? <input type="hidden" name="id" value={v.id} /> : null}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Judul program" htmlFor="title" required>
          <Input id="title" name="title" defaultValue={v.title} required maxLength={200} />
        </Field>
        <Field label="Slug URL" htmlFor="slug" hint="Opsional. Kosongkan untuk dibuat otomatis dari judul.">
          <Input id="slug" name="slug" defaultValue={v.slug} placeholder="contoh-kelas-inspirasi" />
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
        <Field label="Status program" htmlFor="status" required>
          <Select id="status" name="status" defaultValue={v.status} required>
            <option value="PLANNED">Direncanakan</option>
            <option value="ONGOING">Berjalan</option>
            <option value="COMPLETED">Selesai</option>
          </Select>
        </Field>
        <Field label="Publikasi" htmlFor="published" required>
          <Select id="published" name="published" defaultValue={v.published} required>
            <option value="DRAFT">Draf</option>
            <option value="PUBLISHED">Terbit</option>
          </Select>
        </Field>
        <div className="flex items-end pb-2">
          <label className="flex items-center gap-2.5 text-sm font-semibold">
            <input type="checkbox" name="featured" defaultChecked={v.featured} className="h-4 w-4 accent-[#d92332]" />
            Tampilkan sebagai program unggulan
          </label>
        </div>
      </div>

      <Field label="Ringkasan" htmlFor="summary" required hint="Tampil di kartu dan daftar program. Minimal 10 karakter.">
        <Textarea id="summary" name="summary" defaultValue={v.summary} required rows={2} maxLength={400} />
      </Field>

      <Field label="Deskripsi lengkap" htmlFor="description" required hint="Tampil di halaman detail program.">
        <Textarea id="description" name="description" defaultValue={v.description} required rows={7} />
      </Field>

      <Field label="Tujuan program" htmlFor="objectives" hint="Satu tujuan per baris.">
        <Textarea id="objectives" name="objectives" defaultValue={v.objectives} rows={4} placeholder={"Meningkatkan minat baca anak\nMemberdayakan pemuda setempat"} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-3">
        <Field label="Lokasi" htmlFor="location">
          <Input id="location" name="location" defaultValue={v.location} placeholder="Pontianak" />
        </Field>
        <Field label="Tanggal mulai" htmlFor="startDate">
          <Input id="startDate" name="startDate" type="date" defaultValue={v.startDate} />
        </Field>
        <Field label="Tanggal selesai" htmlFor="endDate">
          <Input id="endDate" name="endDate" type="date" defaultValue={v.endDate} />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Unggah gambar sampul" htmlFor="coverFile" hint="JPG/PNG/WebP, maksimal 5 MB. Butuh Supabase Storage.">
          <input id="coverFile" name="coverFile" type="file" accept="image/*" className="block w-full text-sm file:mr-3 file:border-0 file:bg-ink file:px-4 file:py-2.5 file:text-xs file:font-bold file:text-white" />
        </Field>
        <Field label="Atau URL gambar sampul" htmlFor="existingCoverImage" hint="Biarkan nilai lama untuk mempertahankan gambar saat ini.">
          <Input id="existingCoverImage" name="existingCoverImage" defaultValue={v.coverImage} placeholder="https://…" />
        </Field>
      </div>
      {v.coverImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={v.coverImage} alt="Pratinjau sampul" className="h-40 w-full max-w-sm border border-line object-cover" />
      ) : null}
    </ActionForm>
  );
}
