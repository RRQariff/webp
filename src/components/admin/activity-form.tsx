import { ActionForm } from "@/components/admin/action-form";
import { Field, Input, Select, Textarea } from "@/components/ui/fields";
import { saveActivity } from "@/actions/admin/activities";

export type ActivityFormValues = {
  id?: string;
  title: string;
  slug: string;
  description: string;
  coverImage: string;
  location: string;
  eventDate: string;
  endDate: string;
  status: "UPCOMING" | "ONGOING" | "COMPLETED" | "CANCELLED";
  published: "DRAFT" | "PUBLISHED";
  programId: string;
};

const empty: ActivityFormValues = {
  title: "",
  slug: "",
  description: "",
  coverImage: "",
  location: "",
  eventDate: "",
  endDate: "",
  status: "UPCOMING",
  published: "DRAFT",
  programId: "",
};

export function ActivityForm({
  programs,
  initial,
  cancelHref = "/admin/activities",
}: {
  programs: { id: string; title: string }[];
  initial?: Partial<ActivityFormValues>;
  cancelHref?: string;
}) {
  const v = { ...empty, ...initial };
  return (
    <ActionForm action={saveActivity} submitLabel={v.id ? "Simpan perubahan" : "Buat kegiatan"} cancelHref={cancelHref} className="max-w-4xl">
      {v.id ? <input type="hidden" name="id" value={v.id} /> : null}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Judul kegiatan" htmlFor="title" required>
          <Input id="title" name="title" defaultValue={v.title} required maxLength={200} />
        </Field>
        <Field label="Slug URL" htmlFor="slug" hint="Opsional, dibuat otomatis dari judul.">
          <Input id="slug" name="slug" defaultValue={v.slug} placeholder="contoh-aksi-bersih" />
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Status kegiatan" htmlFor="status" required>
          <Select id="status" name="status" defaultValue={v.status} required>
            <option value="UPCOMING">Akan Datang</option>
            <option value="ONGOING">Berlangsung</option>
            <option value="COMPLETED">Selesai</option>
            <option value="CANCELLED">Dibatalkan</option>
          </Select>
        </Field>
        <Field label="Publikasi" htmlFor="published" required>
          <Select id="published" name="published" defaultValue={v.published} required>
            <option value="DRAFT">Draf</option>
            <option value="PUBLISHED">Terbit</option>
          </Select>
        </Field>
        <Field label="Lokasi" htmlFor="location" required>
          <Input id="location" name="location" defaultValue={v.location} required placeholder="Pontianak" />
        </Field>
        <Field label="Terkait program" htmlFor="programId">
          <Select id="programId" name="programId" defaultValue={v.programId}>
            <option value="">Tidak terkait program</option>
            {programs.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Tanggal & waktu mulai" htmlFor="eventDate" required>
          <Input id="eventDate" name="eventDate" type="datetime-local" defaultValue={v.eventDate} required />
        </Field>
        <Field label="Tanggal & waktu selesai" htmlFor="endDate" hint="Opsional.">
          <Input id="endDate" name="endDate" type="datetime-local" defaultValue={v.endDate} />
        </Field>
      </div>

      <Field label="Deskripsi kegiatan" htmlFor="description" required>
        <Textarea id="description" name="description" defaultValue={v.description} required rows={7} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Unggah gambar sampul" htmlFor="coverFile" hint="JPG/PNG/WebP, maksimal 5 MB.">
          <input id="coverFile" name="coverFile" type="file" accept="image/*" className="block w-full text-sm file:mr-3 file:border-0 file:bg-ink file:px-4 file:py-2.5 file:text-xs file:font-bold file:text-white" />
        </Field>
        <Field label="Atau URL gambar" htmlFor="existingCoverImage">
          <Input id="existingCoverImage" name="existingCoverImage" defaultValue={v.coverImage} placeholder="https://…" />
        </Field>
      </div>
    </ActionForm>
  );
}
