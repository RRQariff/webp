"use client";

import { useActionState } from "react";
import Link from "next/link";
import { CheckCircle2, Send } from "lucide-react";
import { submitVolunteer } from "@/actions/public";
import { emptyPublicFormState } from "@/actions/types";
import { Badge, Field, FormAlert, Input, Select, Textarea } from "@/components/ui/fields";
import { Button } from "@/components/ui/button";

const availabilities = [
  "Akhir pekan",
  "Hari kerja",
  "Fleksibel / sesuai kebutuhan",
  "Hanya untuk kegiatan tertentu",
];

export function VolunteerForm() {
  const [state, formAction, pending] = useActionState(submitVolunteer, emptyPublicFormState);
  const err = state.errors ?? {};

  if (state.ok) {
    return (
      <div className="border border-emerald-700/20 bg-white p-8 sm:p-10">
        <span className="inline-flex h-14 w-14 items-center justify-center bg-emerald-50 text-emerald-700">
          <CheckCircle2 className="h-8 w-8" aria-hidden />
        </span>
        <h2 className="mt-6 text-2xl font-extrabold tracking-tight sm:text-3xl">Pendaftaran terkirim!</h2>
        <p className="mt-3 text-base leading-relaxed text-muted">{state.message}</p>
        {state.reference ? (
          <p className="mt-5 text-sm text-muted">
            Nomor referensi:{" "}
            <Badge tone="neutral" className="align-middle normal-case tracking-normal">
              {state.reference}
            </Badge>
          </p>
        ) : null}
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className="inline-flex h-11 items-center bg-ink px-6 text-sm font-semibold text-white hover:bg-black">
            Kembali ke beranda
          </Link>
          <Link href="/kegiatan" className="inline-flex h-11 items-center border border-ink px-6 text-sm font-semibold hover:bg-ink hover:text-white">
            Lihat kegiatan
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-6 border border-line bg-white p-6 sm:p-8" noValidate>
      {state.message ? <FormAlert tone="error">{state.message}</FormAlert> : null}

      <div className="hidden" aria-hidden>
        <label htmlFor="website">Website</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Nama lengkap" htmlFor="fullName" required error={err.fullName}>
          <Input id="fullName" name="fullName" required autoComplete="name" placeholder="Nama sesuai identitas" />
        </Field>
        <Field label="Email aktif" htmlFor="email" required error={err.email}>
          <Input id="email" name="email" type="email" required autoComplete="email" placeholder="nama@email.com" />
        </Field>
        <Field label="Nomor WhatsApp" htmlFor="whatsapp" required error={err.whatsapp} hint="Contoh: 081234567890">
          <Input id="whatsapp" name="whatsapp" type="tel" required autoComplete="tel" placeholder="08xxxxxxxxxx" />
        </Field>
        <Field label="Tanggal lahir" htmlFor="birthDate" required error={err.birthDate} hint="Relawan minimal berusia 14 tahun.">
          <Input id="birthDate" name="birthDate" type="date" required />
        </Field>
      </div>

      <Field label="Alamat domisili" htmlFor="address" required error={err.address}>
        <Input id="address" name="address" required autoComplete="street-address" placeholder="Kecamatan, kota, alamat singkat" />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Pekerjaan / status" htmlFor="occupation" required error={err.occupation} hint="Contoh: Mahasiswa, karyawan, guru, ibu rumah tangga.">
          <Input id="occupation" name="occupation" required placeholder="Pekerjaan atau status saat ini" />
        </Field>
        <Field label="Institusi / kampus" htmlFor="institution" error={err.institution} hint="Opsional.">
          <Input id="institution" name="institution" placeholder="Nama kampus, sekolah, atau perusahaan" />
        </Field>
      </div>

      <Field label="Keahlian yang dimiliki" htmlFor="skills" required error={err.skills} hint="Contoh: menulis, desain, fotografi, mengajar, public speaking, memasak.">
        <Input id="skills" name="skills" required placeholder="Tuliskan keahlian Anda" />
      </Field>

      <Field label="Minat isu / bidang" htmlFor="interests" required error={err.interests} hint="Contoh: pendidikan anak, lingkungan, literasi digital, kemanusiaan.">
        <Input id="interests" name="interests" required placeholder="Tuliskan minat Anda" />
      </Field>

      <Field label="Ketersediaan waktu" htmlFor="availability" required error={err.availability}>
        <Select id="availability" name="availability" required defaultValue="">
          <option value="" disabled>
            Pilih ketersediaan
          </option>
          {availabilities.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Motivasi menjadi relawan" htmlFor="motivation" required error={err.motivation} hint="Ceritakan alasan dan harapan Anda bergabung. Minimal 20 karakter.">
        <Textarea id="motivation" name="motivation" required rows={5} placeholder="Saya ingin bergabung karena…" />
      </Field>

      <Field label="Persetujuan" htmlFor="consent" required error={err.consent}>
        <label className="flex items-start gap-3 text-sm leading-relaxed text-ink/80">
          <input id="consent" name="consent" type="checkbox" required className="mt-1 h-4 w-4 accent-[#d92332]" />
          <span>
            Saya bersedia mengikuti kegiatan secara sukarela dan menyetujui data yang saya isi dikelola oleh pengurus untuk keperluan koordinasi kerelawanan.
          </span>
        </label>
      </Field>

      <div className="border-t border-line pt-6">
        <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto">
          {pending ? "Mengirim…" : "Kirim Pendaftaran"}
          <Send className="h-4 w-4" aria-hidden />
        </Button>
        <p className="mt-3 text-xs text-muted">
          Data Anda hanya digunakan untuk proses rekrutmen dan koordinasi relawan.
        </p>
      </div>
    </form>
  );
}
