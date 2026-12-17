import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { updatePartnership } from "@/actions/admin/registrations";
import { ActionForm } from "@/components/admin/action-form";
import { Field, Select, Textarea } from "@/components/ui/fields";
import { PARTNERSHIP_STATUS_LABEL, formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminPartnershipDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const canEdit = user.role !== "VIEWER";
  const { id } = await params;
  const p = await prisma.partnership.findUnique({ where: { id } });
  if (!p) notFound();

  const fields: { label: string; value: string }[] = [
    { label: "Organisasi / instansi", value: p.organizationName },
    { label: "Nama kontak", value: p.contactName },
    { label: "Email", value: p.email },
    { label: "Telepon / WhatsApp", value: p.phone ?? "—" },
    { label: "Jenis kolaborasi", value: p.inquiryType },
    { label: "Waktu masuk", value: formatDateTime(p.createdAt) },
    { label: "Pesan", value: p.message },
  ];

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/partnerships" className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-ink">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          Kembali ke daftar kemitraan
        </Link>
        <h1 className="mt-3 text-3xl font-black tracking-tight">{p.organizationName}</h1>
        <p className="mt-1 text-sm text-muted">Detail pengajuan kolaborasi</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        <section className="border border-line bg-white p-5 sm:p-6 xl:col-span-8">
          <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
            {fields.map((f) => (
              <div key={f.label} className={f.label === "Pesan" ? "sm:col-span-2" : ""}>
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
                <ActionForm action={updatePartnership} submitLabel="Simpan status">
                  <input type="hidden" name="id" value={p.id} />
                  <Field label="Status pengajuan" htmlFor="status" required>
                    <Select id="status" name="status" defaultValue={p.status} required>
                      {Object.entries(PARTNERSHIP_STATUS_LABEL).map(([k, label]) => (
                        <option key={k} value={k}>
                          {label}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Catatan internal" htmlFor="adminNotes" hint="Hanya terlihat oleh pengurus.">
                    <Textarea id="adminNotes" name="adminNotes" defaultValue={p.adminNotes ?? ""} rows={5} placeholder="Tindak lanjut, PIC, jadwal rapat, dsb." />
                  </Field>
                </ActionForm>
              </div>
            ) : (
              <div className="mt-4 space-y-2 text-sm">
                <p>
                  <span className="text-muted">Status:</span> {PARTNERSHIP_STATUS_LABEL[p.status]}
                </p>
                <p className="whitespace-pre-line text-muted">{p.adminNotes ?? "Belum ada catatan."}</p>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
