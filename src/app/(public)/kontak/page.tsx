import { Mail, MapPin, MessageCircle, Phone, ArrowUpRight } from "lucide-react";
import { PageHeader } from "@/components/ui/section";
import { PartnershipForm } from "@/components/forms/partnership-form";
import { getSiteSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Kontak & Kolaborasi",
  description:
    "Hubungi TurunTangan Pontianak untuk pertanyaan, kolaborasi program, sponsorship, atau liputan media.",
};

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const org = settings.organization;
  const socials = [
    { label: "Instagram", href: org.instagram },
    { label: "Facebook", href: org.facebook },
    { label: "YouTube", href: org.youtube },
    { label: "TikTok", href: org.tiktok },
    { label: "LinkedIn", href: org.linkedin },
  ].filter((s) => s.href);

  return (
    <>
      <PageHeader
        eyebrow="Kontak"
        title={
          <>
            Mari berkolaborasi untuk <span className="text-brand">dampak yang lebih luas.</span>
          </>
        }
        description="Kami terbuka untuk kolaborasi dengan komunitas, sekolah, kampus, perusahaan, media, dan pemerintah daerah."
      />

      <section className="bg-cream">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-14 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="space-y-8 lg:col-span-5">
            <div className="border border-line bg-white p-6 sm:p-8">
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Informasi kontak</h2>
              <ul className="mt-6 space-y-5 text-sm">
                {org.address ? (
                  <li className="flex gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-cream text-brand">
                      <MapPin className="h-4 w-4" aria-hidden />
                    </span>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">Alamat</p>
                      <p className="mt-0.5 leading-relaxed text-ink">{org.address}</p>
                    </div>
                  </li>
                ) : null}
                {org.email ? (
                  <li className="flex gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-cream text-brand">
                      <Mail className="h-4 w-4" aria-hidden />
                    </span>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">Email</p>
                      <a href={`mailto:${org.email}`} className="mt-0.5 block break-all font-semibold hover:text-brand">
                        {org.email}
                      </a>
                    </div>
                  </li>
                ) : null}
                {org.phone ? (
                  <li className="flex gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-cream text-brand">
                      <Phone className="h-4 w-4" aria-hidden />
                    </span>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">Telepon</p>
                      <a href={`tel:${org.phone.replace(/\s/g, "")}`} className="mt-0.5 block font-semibold hover:text-brand">
                        {org.phone}
                      </a>
                    </div>
                  </li>
                ) : null}
                {org.whatsapp ? (
                  <li className="flex gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-cream text-brand">
                      <MessageCircle className="h-4 w-4" aria-hidden />
                    </span>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">WhatsApp</p>
                      <a
                        href={`https://wa.me/${org.whatsapp.replace(/[^0-9]/g, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-0.5 block font-semibold hover:text-brand"
                      >
                        {org.whatsapp}
                      </a>
                    </div>
                  </li>
                ) : null}
              </ul>

              {socials.length > 0 ? (
                <div className="mt-7 border-t border-line pt-6">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">Media sosial</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {socials.map((s) => (
                      <a
                        key={s.label}
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 border border-line px-3 py-1.5 text-xs font-semibold hover:border-ink"
                      >
                        {s.label}
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                      </a>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            {org.mapsEmbedUrl ? (
              <div className="overflow-hidden border border-line bg-white">
                <iframe
                  src={org.mapsEmbedUrl}
                  title={`Lokasi ${org.name}`}
                  className="h-72 w-full"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            ) : (
              <p className="text-xs leading-relaxed text-muted">
                Peta lokasi akan ditampilkan setelah alamat resmi dan tautan Google Maps embed diisi melalui
                pengaturan admin.
              </p>
            )}
          </div>

          <div className="lg:col-span-7">
            <h2 className="text-2xl font-extrabold tracking-tight">Kirim pengajuan kolaborasi</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Isi formulir berikut dan tim kami akan meninjau pesan Anda. Untuk keperluan mendesak, silakan
              hubungi kontak yang tersedia.
            </p>
            <div className="mt-6">
              <PartnershipForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
