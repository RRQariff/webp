"use client";

import { useActionState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { submitPartnership } from "@/actions/public";
import { emptyPublicFormState } from "@/actions/types";
import { Field, FormAlert, Input, Select, Textarea } from "@/components/ui/fields";
import { Button } from "@/components/ui/button";

const inquiryTypes = ["Kolaborasi Program", "Sponsorship", "Media & Publikasi", "Lainnya"];

export function PartnershipForm() {
  const [state, formAction, pending] = useActionState(submitPartnership, emptyPublicFormState);
  const err = state.errors ?? {};

  if (state.ok) {
    return (
      <div className="border border-emerald-700/20 bg-white p-8">
        <span className="inline-flex h-12 w-12 items-center justify-center bg-emerald-50 text-emerald-700">
          <CheckCircle2 className="h-7 w-7" aria-hidden />
        </span>
        <h3 className="mt-5 text-xl font-extrabold tracking-tight">Pesan terkirim</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">{state.message}</p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-5 border border-line bg-white p-6 sm:p-8" noValidate>
      {state.message ? <FormAlert tone="error">{state.message}</FormAlert> : null}
      <div className="hidden" aria-hidden>
        <label htmlFor="company-website">Website</label>
        <input id="company-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Nama organisasi / instansi" htmlFor="organizationName" required error={err.organizationName}>
          <Input id="organizationName" name="organizationName" required placeholder="Nama lembaga atau komunitas" />
        </Field>
        <Field label="Nama kontak" htmlFor="contactName" required error={err.contactName}>
          <Input id="contactName" name="contactName" required autoComplete="name" placeholder="Nama penanggung jawab" />
        </Field>
        <Field label="Email" htmlFor="contactEmail" required error={err.email}>
          <Input id="contactEmail" name="email" type="email" required autoComplete="email" placeholder="nama@organisasi.org" />
        </Field>
        <Field label="Nomor telepon / WhatsApp" htmlFor="phone" error={err.phone} hint="Opsional.">
          <Input id="phone" name="phone" type="tel" placeholder="08xxxxxxxxxx" />
        </Field>
      </div>

      <Field label="Jenis kolaborasi" htmlFor="inquiryType" required error={err.inquiryType}>
        <Select id="inquiryType" name="inquiryType" required defaultValue="">
          <option value="" disabled>
            Pilih jenis kolaborasi
          </option>
          {inquiryTypes.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Pesan / rencana kolaborasi" htmlFor="message" required error={err.message} hint="Jelaskan singkat gagasan, waktu, dan bentuk kolaborasi yang diharapkan.">
        <Textarea id="message" name="message" required rows={5} placeholder="Kami ingin berkolaborasi dalam…" />
      </Field>

      <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto">
        {pending ? "Mengirim…" : "Kirim Pesan"}
        <Send className="h-4 w-4" aria-hidden />
      </Button>
    </form>
  );
}
