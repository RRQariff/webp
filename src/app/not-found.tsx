import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-5 py-20 text-center">
      <div className="max-w-lg">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-brand">404 — Tidak ditemukan</p>
        <h1 className="mt-4 text-5xl font-black leading-none tracking-tight sm:text-7xl">Halaman ini belum turun tangan.</h1>
        <p className="mt-5 text-base leading-relaxed text-muted">
          Alamat yang Anda buka tidak tersedia, sudah dipindahkan, atau belum dipublikasikan.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="inline-flex h-11 items-center bg-brand px-6 text-sm font-semibold text-white hover:bg-brand-dark">
            Kembali ke beranda
          </Link>
          <Link href="/program" className="inline-flex h-11 items-center border border-ink px-6 text-sm font-semibold hover:bg-ink hover:text-white">
            Lihat program
          </Link>
        </div>
      </div>
    </div>
  );
}
