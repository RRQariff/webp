import { PageHeader } from "@/components/ui/section";
import { VolunteerForm } from "@/components/forms/volunteer-form";
import { getSiteSettings } from "@/lib/settings";
import { Mail, MessageCircle, Phone } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Gabung Jadi Relawan",
  description:
    "Daftar sebagai relawan TurunTangan Pontianak. Isi formulir pendaftaran dan bergabunglah dalam aksi nyata untuk masyarakat.",
};

export default async function JoinPage() {
  const settings = await getSiteSettings();
  const org = settings.organization;

  return (
    <>
      <PageHeader
        eyebrow="Gabung Relawan"
        title={
          <>
            Waktumu berharga. <span className="text-brand">Gunakan untuk hal yang bermakna.</span>
          </>
        }
        description="Tidak perlu pengalaman khusus. Yang kami cari adalah kemauan untuk hadir, belajar, dan bekerja bersama masyarakat."
      />

      <section className="bg-cream">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-14 lg:grid-cols-12 lg:px-8 lg:py-20">
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <h2 className="text-2xl font-extrabold tracking-tight">Bagaimana alurnya?</h2>
              <ol className="mt-6 space-y-6">
                {[
                  { n: "01", t: "Isi formulir", d: "Lengkapi data diri, keahlian, minat, dan ketersediaan Anda." },
                  { n: "02", t: "Kami meninjau", d: "Pengurus meninjau pendaftaran dan menghubungi Anda via WhatsApp atau email." },
                  { n: "03", t: "Sesi perkenalan", d: "Mengenal gerakan, kode etik relawan, dan program yang tersedia." },
                  { n: "04", t: "Turun aksi", d: "Terlibat dalam kegiatan sesuai minat dan jadwal Anda." },
                ].map((s) => (
                  <li key={s.n} className="flex gap-4 border-b border-line pb-6">
                    <span className="text-sm font-black text-brand">{s.n}</span>
                    <div>
                      <p className="font-bold tracking-tight">{s.t}</p>
                      <p className="mt-1 text-sm leading-relaxed text-muted">{s.d}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="mt-8 border border-line bg-white p-5">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted">Butuh bantuan?</p>
                <ul className="mt-3 space-y-2.5 text-sm">
                  {org.whatsapp ? (
                    <li className="flex items-center gap-2">
                      <MessageCircle className="h-4 w-4 text-brand" aria-hidden />
                      <a href={`https://wa.me/${org.whatsapp.replace(/[^0-9]/g, "")}`} className="hover:text-brand">
                        {org.whatsapp}
                      </a>
                    </li>
                  ) : null}
                  {org.email ? (
                    <li className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-brand" aria-hidden />
                      <a href={`mailto:${org.email}`} className="break-all hover:text-brand">
                        {org.email}
                      </a>
                    </li>
                  ) : null}
                  {org.phone ? (
                    <li className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-brand" aria-hidden />
                      <a href={`tel:${org.phone.replace(/\s/g, "")}`} className="hover:text-brand">
                        {org.phone}
                      </a>
                    </li>
                  ) : null}
                </ul>
              </div>
            </div>
          </aside>

          <div className="lg:col-span-8">
            <VolunteerForm />
          </div>
        </div>
      </section>
    </>
  );
}
