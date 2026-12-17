"use client";

import { useActionState } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, LockKeyhole } from "lucide-react";
import { loginAction, type LoginState } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Field, FormAlert, Input } from "@/components/ui/fields";

const initial: LoginState = {};

export function LoginForm({ next }: { next?: string }) {
  const [state, formAction, pending] = useActionState(loginAction, initial);

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="next" value={next ?? ""} />
      {state.error ? <FormAlert tone="error">{state.error}</FormAlert> : null}
      <Field label="Email" htmlFor="login-email" required>
        <Input id="login-email" name="email" type="email" required autoComplete="email" placeholder="nama@organisasi.org" />
      </Field>
      <Field label="Password" htmlFor="login-password" required>
        <Input id="login-password" name="password" type="password" required autoComplete="current-password" placeholder="••••••••" />
      </Field>
      <Button type="submit" size="lg" disabled={pending} className="w-full">
        {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <LockKeyhole className="h-4 w-4" aria-hidden />}
        {pending ? "Memeriksa…" : "Masuk ke Dashboard"}
      </Button>
    </form>
  );
}

export function BackHomeLink() {
  return (
    <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/60 transition-colors hover:text-white">
      <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
      Kembali ke situs
    </Link>
  );
}
