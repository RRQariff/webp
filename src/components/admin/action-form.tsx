"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import type { ActionState } from "@/actions/types";
import { emptyActionState } from "@/actions/types";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/fields";

export function ActionForm({
  action,
  children,
  submitLabel = "Simpan",
  cancelHref,
  className,
  submitVariant = "primary",
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  children: React.ReactNode;
  submitLabel?: string;
  cancelHref?: string;
  className?: string;
  submitVariant?: "primary" | "dark";
}) {
  const [state, formAction, pending] = useActionState(action, emptyActionState);
  const errors = state.errors ? Object.values(state.errors) : [];

  return (
    <form action={formAction} encType="multipart/form-data" className={className}>
      {state.message ? (
        <div className="mb-6">
          <FormAlert tone={state.ok ? "success" : "error"}>
            <p>{state.message}</p>
            {errors.length > 0 ? (
              <ul className="mt-2 list-inside list-disc space-y-0.5 text-xs">
                {errors.map((e, i) => (
                  <li key={i}>{e}</li>
                ))}
              </ul>
            ) : null}
          </FormAlert>
        </div>
      ) : null}
      <div className="space-y-6">{children}</div>
      <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-line pt-6">
        <Button type="submit" variant={submitVariant} disabled={pending}>
          {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
          {pending ? "Menyimpan…" : submitLabel}
        </Button>
        {cancelHref ? (
          <Link
            href={cancelHref}
            className="inline-flex h-11 items-center border border-line px-5 text-sm font-semibold text-ink hover:border-ink"
          >
            Batal
          </Link>
        ) : null}
      </div>
    </form>
  );
}
