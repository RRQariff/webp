"use client";

import { useEffect } from "react";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-5 py-20 text-center">
      <div className="max-w-lg">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-brand">Terjadi kesalahan</p>
        <h1 className="mt-4 text-4xl font-black leading-tight tracking-tight sm:text-5xl">
          Maaf, halaman gagal dimuat.
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-muted">
          Silakan coba muat ulang. Jika masalah berlanjut, hubungi pengurus melalui halaman kontak.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-8 inline-flex h-11 items-center bg-ink px-6 text-sm font-semibold text-white hover:bg-black"
        >
          Coba lagi
        </button>
      </div>
    </div>
  );
}
