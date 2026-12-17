import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { updateVolunteer } from "@/actions/admin/registrations";
import { ActionForm } from "@/components/admin/action-form";
import { Field, Select, Textarea } from "@/components/ui/fields";
import { VOLUNTEER_STATUS_LABEL, formatDate, formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminVolunteerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const canEdit = user.role !== "VIEWER";
  const { id } = await params;
  const v = await prisma.volunteer.findUnique({ where: { id } });
  if (!v) notFound();

  const fields: { label: string; value: string }[] = [
    { label: "Nama lengkap", value: v.fullName },
    { label: "Email", value: v.email },
    { label: "WhatsApp", value: v.whatsapp },
    { label: "Tanggal lahir", value: formatDate(v.birthDate) },
    { label: "Alamat", value: v.address },
    { label: "Pekerjaan", value: v.occupation },
    { label: "Institusi / kampus", value: v.institution ?? "—" },
    { label: "Keahlian", value: v.skills },
    { label: "Minat", value: v.interests },
    { label: "Ketersediaan", value: v.availability },
    { label: "Motivasi", value: v.motivation },
    { label: "Terdaftar", value: formatDateTime(v.createdAt) },
  ];

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/volunteers" className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-ink">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          Kembali ke daftar relawan
        </Link>
        <h1 className="mt-3 text-3xl font-black tracking-tight">{v.fullName}</h1>
        <p className="mt-1 text-sm text-muted">Detail pendaftaran relawan</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        <section className="border border-line bg-white p-5 sm:p-6 xl:col-span-8">
          <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
            {fields.map((f) => (
              <div key={f.label} className={f.label === "Motivasi" ? "sm:col-span-2" : ""}>
                <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">{f.label}</dt>
                <dd className="mt-1 whitespace-pre-line text-sm leading-relaxed text-ink">{f.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <aside className="xl:col-span-4">
          <div className="border border-line bg-white p-5 sm:p-6">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Tindak lanjut</h2>
            {canEdit ? (
              <div className="mt-4">
                <ActionForm action={updateVolunteer} submitLabel="Simpan status">
                  <input type="hidden" name="id" value={v.id} />
                  <Field label="Status pendaftaran" htmlFor="status" required>
                    <Select id="status" name="status" defaultValue={v.status} required>
                      {Object.entries(VOLUNTEER_STATUS_LABEL).map(([k, label]) => (
                        <option key={k} value={k}>
                          {label}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Catatan internal" htmlFor="adminNotes" hint="Hanya terlihat oleh pengurus.">
                    <Textarea id="adminNotes" name="adminNotes" defaultValue={v.adminNotes ?? ""} rows={5} placeholder="Hasil wawancara, penempatan, dsb." />
                  </Field>
                </ActionForm>
              </div>
            ) : (
              <div className="mt-4 space-y-2 text-sm">
                <p>
                  <span className="text-muted">Status:</span> {VOLUNTEER_STATUS_LABEL[v.status]}
                </p>
                <p className="whitespace-pre-line text-muted">{v.adminNotes ?? "Belum ada catatan."}</p>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
