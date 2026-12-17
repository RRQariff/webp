import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { BackHomeLink, LoginForm } from "@/components/admin/login-form";
import { FormAlert } from "@/components/ui/fields";
import { getCurrentUser } from "@/lib/auth";
import { hasSupabaseEnv } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Masuk Pengurus",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const current = await getCurrentUser();
  if (current) redirect("/admin/dashboard");
  const sp = await searchParams;
  const next = sp.next?.startsWith("/admin") && !sp.next.startsWith("//") ? sp.next : undefined;
  const configured = hasSupabaseEnv() && Boolean(process.env.DATABASE_URL);

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between bg-ink p-10 text-white lg:flex">
        <div className="flex items-center gap-2 text-lg font-black tracking-tight">
          <span className="inline-block h-6 w-1.5 bg-brand" aria-hidden />
          TurunTangan<span className="text-brand"> Pontianak</span>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand">Panel pengurus</p>
          <h1 className="mt-4 max-w-md text-4xl font-black leading-[1.04] tracking-tight xl:text-5xl">
            Mengelola gerakan butuh sistem yang rapi.
          </h1>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-white/60">
            Kelola program, kegiatan, artikel, galeri, pendaftaran relawan, dan kemitraan dalam satu dashboard.
          </p>
        </div>
        <BackHomeLink />
      </div>

      <div className="flex items-center justify-center bg-cream px-5 py-14">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <span className="flex items-center gap-2 text-lg font-black tracking-tight">
              <span className="inline-block h-6 w-1.5 bg-brand" aria-hidden />
              TurunTangan<span className="text-brand"> Pontianak</span>
            </span>
          </div>
          <h2 className="text-3xl font-black tracking-tight">Masuk ke dashboard</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Gunakan akun Supabase Auth yang sudah terdaftar sebagai pengurus.
          </p>
          {!configured ? (
            <div className="mt-6">
              <FormAlert tone="info">
                Konfigurasi belum lengkap: isi <code>DATABASE_URL</code>, <code>NEXT_PUBLIC_SUPABASE_URL</code>, dan{" "}
                <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> di <code>.env</code>, lalu jalankan migrasi dan seed.
              </FormAlert>
            </div>
          ) : null}
          <div className="mt-7 border border-line bg-white p-6 sm:p-8">
            <LoginForm next={next} />
          </div>
          <p className="mt-6 text-xs leading-relaxed text-muted">
            Lupa password? Minta administrator untuk mengatur ulang melalui pengaturan pengguna atau dashboard Supabase.
          </p>
        </div>
      </div>
    </div>
  );
}
