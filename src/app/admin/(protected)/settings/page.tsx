import { redirect } from "next/navigation";
import Image from "next/image";
import { ROLE_RANK, requireUser } from "@/lib/auth";
import { getSiteSettings } from "@/lib/settings";
import { saveAbout, saveHero, saveOrganization, saveSeo } from "@/actions/admin/settings";
import { ActionForm } from "@/components/admin/action-form";
import { Field, Input, Textarea } from "@/components/ui/fields";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const user = await requireUser();
  if (ROLE_RANK[user.role] < ROLE_RANK.ADMIN) redirect("/admin/dashboard");
  const settings = await getSiteSettings();
  const org = settings.organization;
  const about = settings.about;
  const hero = settings.hero;
  const seo = settings.seo;
  const hasStorage = Boolean(process.env.SUPABASE_STORAGE_BUCKET || process.env.SUPABASE_SERVICE_ROLE_KEY);

  return (
    <div className="space-y-10">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Konfigurasi</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight">Pengaturan Situs</h1>
        <p className="mt-1 text-sm text-muted">
          Kelola identitas organisasi, konten beranda, halaman Tentang Kami, dan SEO default.
        </p>
        {!hasStorage ? (
          <p className="mt-3 border border-line bg-white px-4 py-3 text-xs leading-relaxed text-muted">
            Unggah logo/gambar memerlukan <code>NEXT_PUBLIC_SUPABASE_URL</code> dan <code>SUPABASE_SERVICE_ROLE_KEY</code>.
            Anda tetap dapat menggunakan URL gambar langsung.
          </p>
        ) : null}
      </div>

      <section className="border border-line bg-white p-5 sm:p-6">
        <h2 className="text-xl font-extrabold tracking-tight">Identitas & kontak organisasi</h2>
        <p className="mt-1 text-xs text-muted">Tampil di navbar, footer, dan halaman Kontak.</p>
        <div className="mt-5">
          <ActionForm action={saveOrganization} submitLabel="Simpan identitas">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Nama organisasi" htmlFor="org-name" required>
                <Input id="org-name" name="name" defaultValue={org.name} required />
              </Field>
              <Field label="Tagline" htmlFor="org-tagline">
                <Input id="org-tagline" name="tagline" defaultValue={org.tagline} />
              </Field>
            </div>
            <Field label="Deskripsi singkat" htmlFor="org-description" hint="Tampil di footer dan meta default.">
              <Textarea id="org-description" name="description" defaultValue={org.description} rows={3} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Email" htmlFor="org-email">
                <Input id="org-email" name="email" type="email" defaultValue={org.email} />
              </Field>
              <Field label="Telepon" htmlFor="org-phone">
                <Input id="org-phone" name="phone" defaultValue={org.phone} />
              </Field>
              <Field label="WhatsApp" htmlFor="org-whatsapp">
                <Input id="org-whatsapp" name="whatsapp" defaultValue={org.whatsapp} placeholder="+62 812…" />
              </Field>
              <Field label="Alamat" htmlFor="org-address">
                <Input id="org-address" name="address" defaultValue={org.address} />
              </Field>
            </div>
            <Field label="URL Google Maps embed" htmlFor="org-maps" hint="Opsional. Tempel URL src iframe embed Google Maps (https://www.google.com/maps/embed?...). Peta hanya tampil jika diisi.">
              <Input id="org-maps" name="mapsEmbedUrl" defaultValue={org.mapsEmbedUrl} placeholder="https://www.google.com/maps/embed?pb=…" />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <Field label="Instagram" htmlFor="org-ig">
                <Input id="org-ig" name="instagram" type="url" defaultValue={org.instagram} placeholder="https://instagram.com/…" />
              </Field>
              <Field label="Facebook" htmlFor="org-fb">
                <Input id="org-fb" name="facebook" type="url" defaultValue={org.facebook} placeholder="https://facebook.com/…" />
              </Field>
              <Field label="YouTube" htmlFor="org-yt">
                <Input id="org-yt" name="youtube" type="url" defaultValue={org.youtube} placeholder="https://youtube.com/…" />
              </Field>
              <Field label="TikTok" htmlFor="org-tt">
                <Input id="org-tt" name="tiktok" type="url" defaultValue={org.tiktok} placeholder="https://tiktok.com/@…" />
              </Field>
              <Field label="LinkedIn" htmlFor="org-li">
                <Input id="org-li" name="linkedin" type="url" defaultValue={org.linkedin} placeholder="https://linkedin.com/…" />
              </Field>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Unggah logo" htmlFor="org-logoFile" hint="PNG/SVG/WebP. Maks. 5 MB.">
                <input id="org-logoFile" name="logoFile" type="file" accept="image/*" className="block w-full text-sm file:mr-3 file:border-0 file:bg-ink file:px-4 file:py-2.5 file:text-xs file:font-bold file:text-white" />
              </Field>
              <Field label="Atau URL logo" htmlFor="existingLogoUrl" hint="Kosongkan untuk memakai wordmark teks.">
                <Input id="existingLogoUrl" name="existingLogoUrl" defaultValue={org.logoUrl} placeholder="https://…" />
              </Field>
            </div>
            {org.logoUrl ? (
              <div className="border border-line bg-cream p-4">
                <Image src={org.logoUrl} alt="Logo saat ini" width={180} height={60} className="h-12 w-auto object-contain" unoptimized={org.logoUrl.endsWith(".svg")} />
              </div>
            ) : null}
          </ActionForm>
        </div>
      </section>

      <section className="border border-line bg-white p-5 sm:p-6">
        <h2 className="text-xl font-extrabold tracking-tight">Hero beranda</h2>
        <p className="mt-1 text-xs text-muted">Bagian pembuka utama di halaman depan.</p>
        <div className="mt-5">
          <ActionForm action={saveHero} submitLabel="Simpan hero">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Headline" htmlFor="hero-headline" required>
                <Input id="hero-headline" name="headline" defaultValue={hero.headline} required />
              </Field>
              <Field label="Kata kunci (warna merah)" htmlFor="hero-highlight">
                <Input id="hero-highlight" name="highlight" defaultValue={hero.highlight} />
              </Field>
            </div>
            <Field label="Sub-headline" htmlFor="hero-sub">
              <Textarea id="hero-sub" name="subheadline" defaultValue={hero.subheadline} rows={3} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Ganti gambar hero" htmlFor="heroFile">
                <input id="heroFile" name="heroFile" type="file" accept="image/*" className="block w-full text-sm file:mr-3 file:border-0 file:bg-ink file:px-4 file:py-2.5 file:text-xs file:font-bold file:text-white" />
              </Field>
              <Field label="Atau URL gambar hero" htmlFor="existingHeroImage">
                <Input id="existingHeroImage" name="existingHeroImage" defaultValue={hero.imageUrl} />
              </Field>
            </div>
            {hero.imageUrl ? (
              <Image src={hero.imageUrl} alt="Pratinjau hero" width={480} height={320} className="h-44 w-auto border border-line object-cover" />
            ) : null}
          </ActionForm>
        </div>
      </section>

      <section className="border border-line bg-white p-5 sm:p-6">
        <h2 className="text-xl font-extrabold tracking-tight">Tentang Kami</h2>
        <p className="mt-1 text-xs text-muted">Konten halaman Tentang Kami.</p>
        <div className="mt-5">
          <ActionForm action={saveAbout} submitLabel="Simpan konten">
            <Field label="Pengantar" htmlFor="about-intro" required>
              <Textarea id="about-intro" name="intro" defaultValue={about.intro} rows={3} required />
            </Field>
            <Field label="Sejarah" htmlFor="about-history">
              <Textarea id="about-history" name="history" defaultValue={about.history} rows={4} />
            </Field>
            <Field label="Visi" htmlFor="about-vision">
              <Textarea id="about-vision" name="vision" defaultValue={about.vision} rows={2} />
            </Field>
            <Field label="Misi" htmlFor="about-mission" hint="Satu misi per baris.">
              <Textarea id="about-mission" name="mission" defaultValue={about.mission.join("\n")} rows={4} />
            </Field>
            <Field label="Nilai inti" htmlFor="about-values" hint="Satu nilai per baris dengan format: Judul | Deskripsi">
              <Textarea
                id="about-values"
                name="values"
                defaultValue={about.values.map((v) => `${v.title} | ${v.description}`).join("\n")}
                rows={5}
              />
            </Field>
          </ActionForm>
        </div>
      </section>

      <section className="border border-line bg-white p-5 sm:p-6">
        <h2 className="text-xl font-extrabold tracking-tight">SEO default</h2>
        <p className="mt-1 text-xs text-muted">Digunakan untuk judul & deskripsi default situs serta pratinjau media sosial.</p>
        <div className="mt-5">
          <ActionForm action={saveSeo} submitLabel="Simpan SEO">
            <Field label="Judul default" htmlFor="seo-title" required>
              <Input id="seo-title" name="title" defaultValue={seo.title} required />
            </Field>
            <Field label="Deskripsi default" htmlFor="seo-description" required>
              <Textarea id="seo-description" name="description" defaultValue={seo.description} rows={3} required />
            </Field>
          </ActionForm>
        </div>
      </section>
    </div>
  );
}
