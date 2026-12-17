# TurunTangan Pontianak — Website Resmi (Full-Stack)

Website organisasi gerakan sosial **TurunTangan Pontianak**: situs publik editorial + dashboard admin untuk mengelola program, kegiatan, cerita, galeri, tim, pendaftaran relawan, dan pengajuan kemitraan.

> **Penting:** Semua konten yang tampil tanpa database (mode demo) dan seluruh data hasil seed adalah **DATA CONTOH** yang ditandai jelas. Ganti dengan informasi resmi organisasi melalui dashboard admin. Jangan menganggap statistik, kontak, alamat, atau foto demo sebagai data resmi.

## Fitur

### Situs Publik
- **Beranda** — hero editorial, pengantar, statistik dampak (dihitung dari database), program unggulan, kegiatan terbaru, CTA relawan, cerita terbaru.
- **Tentang Kami** — pengantar, sejarah, visi, misi, nilai inti, pengurus (foto + bio), dokumentasi.
- **Program** — pencarian, filter kategori, pagination, halaman detail (tujuan, info, galeri terkait, program lain).
- **Kegiatan** — pencarian, filter status, pagination, halaman detail.
- **Cerita** — pencarian, filter kategori, artikel pilihan, reading time, detail artikel dengan SEO/Open Graph/JSON-LD, artikel terkait.
- **Galeri** — grid responsif, filter kategori, lightbox (keyboard: ← → Esc).
- **Gabung Relawan** — formulir lengkap dengan validasi client + server (Zod), anti-duplikat email, rate limiting, honeypot, konfirmasi + nomor referensi.
- **Kontak** — info kontak, sosial media, formulir pengajuan kolaborasi, Google Maps hanya jika URL embed diisi di pengaturan.
- SEO: metadata dinamis, Open Graph, sitemap.xml, robots.txt, semantic HTML, `next/image`.
- Tanpa database: situs publik berjalan dalam **mode demo** dengan banner dan data contoh.

### Dashboard Admin (`/admin`)
- **Autentikasi** Supabase Auth + sesi cookie (`@supabase/ssr`), middleware refresh sesi, proteksi rute berlapis (middleware + server layout + pengecekan peran di setiap Server Action).
- **RBAC**: `ADMIN` (semua, termasuk pengguna & pengaturan), `EDITOR` (CRUD konten, relawan, kemitraan, galeri, tim, kategori), `VIEWER` (hanya baca).
- **Dashboard**: kartu ringkasan, grafik pendaftar relawan 6 bulan (Recharts), pendaftar terbaru, kegiatan terbaru, kemitraan terbaru, log aktivitas admin, quick actions.
- **Program / Kegiatan / Artikel**: CRUD, draf/terbit, soft delete, slug otomatis unik, unggah gambar sampul (Supabase Storage) atau URL, editor teks kaya untuk artikel (HTML disanitasi dengan `sanitize-html`), metadata SEO, publish/unpublish cepat.
- **Kategori**: kategori program & artikel.
- **Galeri**: unggah banyak gambar (maks. 12 × 5 MB), tambah via URL, edit caption/kategori/urutan, kaitkan dengan program/kegiatan, hapus (soft delete).
- **Relawan**: daftar dengan pencarian/filter status/pagination, detail, ubah status, catatan internal, **ekspor CSV** (aman dari formula injection).
- **Kemitraan**: daftar dengan pencarian/filter, detail, ubah status, catatan internal.
- **Tim**: tambah/edit/hapus pengurus, urutan tampil, aktif/nonaktif, foto.
- **Pengguna** (ADMIN): tambah pengguna (membuat akun Supabase Auth via service role), ubah nama/email/peran/status, reset password, toggling aktif (tidak bisa menonaktifkan diri sendiri).
- **Pengaturan** (ADMIN): identitas & kontak, sosial media, logo, hero beranda, konten Tentang Kami, SEO default.
- **AdminLog**: mencatat aksi administratif penting.

## Arsitektur & Struktur Proyek

```
prisma/
  schema.prisma                 # 13 model + enum + index + relasi
  seed.ts                       # seed DATA DEMO (idempoten)
  migrations/
    20261217000000_init/
      migration.sql             # SQL migrasi awal (siap `prisma migrate deploy`)
    migration_lock.toml
src/
  app/
    (public)/                   # situs publik (layout: navbar, footer, demo banner)
      page.tsx
      tentang-kami/
      program/ + program/[slug]/
      kegiatan/ + kegiatan/[slug]/
      cerita/ + cerita/[slug]/
      galeri/
      gabung/
      kontak/
    admin/
      login/                    # halaman login (tanpa shell admin)
      (protected)/              # dilindungi: layout memanggil requireUser()
        layout.tsx, page.tsx, dashboard/, programs/, activities/,
        articles/, categories/, gallery/, volunteers/, partnerships/,
        team/, users/, settings/
    api/admin/volunteers/export/route.ts   # ekspor CSV (cek sesi)
    layout.tsx, globals.css, error.tsx, not-found.tsx, sitemap.ts, robots.ts
  actions/
    public.ts                   # submitVolunteer, submitPartnership
    auth.ts                     # loginAction, logoutAction
    admin/                      # Server Actions CRUD per entitas + helpers
  components/
    ui/                         # Button, Field/Input/Select/Textarea, Badge, SectionHeading, Pagination, dll.
    layout/                     # Navbar (mobile menu), Footer
    home/, programs/, activities/, articles/, gallery/, forms/, motion/
    admin/                      # AdminShell, ActionForm, ConfirmForm, RichTextEditor, form-form, dashboard-charts
  lib/
    prisma.ts, auth.ts, data.ts, settings.ts, demo-data.ts, types.ts,
    validations/ (Zod), storage.ts (Supabase Storage), sanitize.ts,
    rate-limit.ts, utils.ts, supabase/{server,admin,middleware}.ts
  middleware.ts                 # refresh sesi Supabase + redirect /admin/* tanpa sesi
```

### Alur data
- Server Components memanggil `src/lib/data.ts` / `src/lib/settings.ts` (Prisma).
- Bila `DATABASE_URL` **tidak ada**, `data.ts` & `settings.ts` memakai `src/lib/demo-data.ts` (ditandai mode demo di UI).
- Bila `DATABASE_URL` ada, data selalu dari database. Error koneksi akan dilaporkan (bukan diganti data demo diam-diam).
- Mutasi hanya lewat Server Actions yang memvalidasi sesi + peran (`assertRole`) dan input (Zod), lalu `revalidatePath`.
- File unggahan divalidasi (MIME `image/jpeg|png|webp|gif|avif`, maks. 5 MB) sebelum dikirim ke bucket Supabase Storage.

## Ringkasan Skema Database (13 entitas)

1. **User** — akun pengurus (UUID, email unik, `supabaseId` unik, nama, `role` enum, `isActive`).
2. **Profile** — profil 1-1 pengguna (avatar, bio, telepon).
3. **ProgramCategory** — kategori program (nama, slug unik, deskripsi).
4. **Program** — judul, slug unik, ringkasan, deskripsi, `objectives[]`, sampul, lokasi, periode, `status` (PLANNED/ONGOING/COMPLETED), `published`, `featured`, soft delete, relasi kategori.
5. **Activity** — judul, slug unik, deskripsi, sampul, lokasi, `eventDate`, `endDate`, `status` (UPCOMING/ONGOING/COMPLETED/CANCELLED), `published`, relasi opsional ke Program, soft delete.
6. **ArticleCategory** — kategori artikel.
7. **Article** — judul, slug unik, excerpt, konten HTML, sampul, `status` DRAFT/PUBLISHED, `featured`, SEO title/description, `publishedAt`, `author`, soft delete.
8. **Gallery** — judul, URL gambar, kategori, urutan, relasi opsional ke Program/Activity, soft delete.
9. **Volunteer** — data pendaftar (email unik), status (PENDING/REVIEWING/ACCEPTED/REJECTED), catatan admin.
10. **Partnership** — pengajuan kolaborasi, status (NEW/IN_REVIEW/FOLLOWED_UP/CLOSED), catatan admin.
11. **TeamMember** — nama, jabatan, foto, bio, tautan, urutan, aktif.
12. **SiteSetting** — key-value JSON (`organization`, `seo`, `hero`, `about`).
13. **AdminLog** — audit aksi admin (aksi, entitas, entitasId, detail, waktu).

Semua tabel memakai UUID, `createdAt`/`updatedAt`, foreign key dengan `onDelete` yang sesuai, index pada kolom filter umum, dan constraint unik (email, slug).

## Variabel Environment

Salin `.env.example` → `.env` dan isi. Gunakan **satu file `.env` saja** (Next.js, Prisma CLI, dan script seed semuanya membaca `.env`); jangan membuat `.env.local` duplikat karena nilainya akan menimpa `.env` dan mudah menimbulkan konflik.

| Variabel | Wajib | Keterangan |
|---|---|---|
| `DATABASE_URL` | Ya* | Postgres pooler Supabase port **6543** + `?pgbouncer=true&connection_limit=1` |
| `DIRECT_URL` | Ya* | Postgres session pooler port **5432** (untuk migrasi Prisma) |
| `NEXT_PUBLIC_SUPABASE_URL` | Ya* | `https://<ref>.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Ya* | Anon key (aman untuk browser) |
| `SUPABASE_SERVICE_ROLE_KEY` | Disarankan | **Rahasia server**. Untuk unggah gambar (Storage) & kelola pengguna (Auth Admin) |
| `SUPABASE_STORAGE_BUCKET` | Opsional | Default `media` — buat bucket **publik** dengan nama ini |
| `NEXT_PUBLIC_SITE_URL` | Disarankan | URL publik situs untuk canonical/OG/sitemap |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_NAME` | Opsional | Admin awal saat `db:seed` |

\* Tanpa kredensial DB/Supabase, situs publik tetap berjalan dalam **mode demo** dan login admin tidak berfungsi sampai dikonfigurasi. Tidak ada kredensial yang di-hardcode.

## Menjalankan Lokal

Prasyarat: Node.js 20+ (diuji pada Node 24), npm. Di Windows PowerShell jika `npm` diblokir execution policy, gunakan `npm.cmd`.

```bash
npm install
cp .env.example .env   # lalu isi kredensial (opsional; tanpa DB = mode demo)
npm run db:generate          # generate Prisma Client
npm run db:check             # diagnosa koneksi DB (DNS, TCP, query Prisma)
npm run dev                  # http://localhost:3000
```

Perintah lain:
```bash
npm run typecheck   # tsc --noEmit
npm run lint        # eslint
npm run build       # build produksi
npm run start       # jalankan build produksi
```

## Menyiapkan Supabase & Database (wajib untuk fitur penuh)

1. Buat project di [supabase.com](https://supabase.com).
2. **Project Settings → Database → Connection string**: ambil connection string *Transaction pooler* (port 6543 → `DATABASE_URL`) dan *Session pooler* (port 5432 → `DIRECT_URL`), ganti password.
3. **Project Settings → API**: salin Project URL, anon key, dan service_role key ke `.env`.
4. **Storage**: buat bucket bernama `media` dan tandai **Public** (atau ganti `SUPABASE_STORAGE_BUCKET`).
5. Jalankan migrasi + seed:
   ```bash
   npm run db:generate
   npm run db:migrate        # prisma migrate deploy (memakai migration SQL di prisma/migrations)
   npm run db:seed           # isi kategori, program, kegiatan, artikel, galeri, tim, settings (DATA DEMO) + admin awal
   ```
   Alternatif cepat untuk pengembangan (tanpa file migrasi): `npm run db:push`.
   Untuk mengubah skema saat pengembangan: `npm run db:migrate:dev -- --name nama_perubahan`.
6. **Buat akun admin Supabase Auth**: di Supabase Dashboard → Authentication → Users → *Add user* (email + password, aktifkan *Auto Confirm*). Gunakan email yang sama dengan `SEED_ADMIN_EMAIL` (default `admin@turuntanganpontianak.example`) atau ubah `SEED_ADMIN_EMAIL` sebelum seed. Saat login pertama, `supabaseId` akan tertaut otomatis ke baris `User` di database.
7. Login di `/admin/login`.

### Catatan Supabase Auth & Keamanan
- Password tidak pernah disimpan di database aplikasi (hanya Supabase Auth).
- `SUPABASE_SERVICE_ROLE_KEY` hanya dipakai di server (`src/lib/supabase/admin.ts`) dan tidak pernah dikirim ke browser.
- Jika memakai Supabase langsung dari client (tidak dilakukan di proyek ini), aktifkan RLS. Saat ini semua akses DB berjalan di server via Prisma dengan koneksi Postgres; pastikan kredensial DB tidak bocor.
- Rate limiting form publik (`src/lib/rate-limit.ts`) bersifat in-memory per instance server; untuk skala besar/produksi multi-instance, ganti dengan penyimpanan bersama (mis. Upstash Redis).
- Middleware hanya memeriksa keberadaan sesi Supabase; otorisasi sebenarnya (peran & status aktif) selalu dicek di server (`getCurrentUser`/`assertRole`) pada layout dan setiap Server Action.

## Deployment (Vercel)

1. Push repo ke GitHub (`RRQariff/webp`), lalu di Vercel → **Add New Project** → import repo.
2. Tambahkan semua environment variable dari `.env.example` di **Project Settings → Environment Variables** (Production & Preview). Set `NEXT_PUBLIC_SITE_URL` ke domain final.
3. Build command default `npm run build` (Prisma Client perlu di-generate — tambahkan `postinstall` atau pastikan `prisma generate` berjalan; Vercel otomatis menjalankan `prisma generate` jika `prisma` ada di devDependencies dan `@prisma/client` sebagai dependency. Jika tidak, set Build Command: `prisma generate && next build`).
4. Jalankan migrasi ke database produksi dari mesin lokal/CI: `DATABASE_URL=... DIRECT_URL=... npm run db:migrate` lalu `npm run db:seed` bila perlu.
5. Deploy. Uji `/admin/login`, CRUD, unggah galeri, dan formulir publik.

## Yang Masih Memerlukan Kredensial / Data Resmi

**Kredensial eksternal (belum tersedia saat pengembangan ini):**
- `DATABASE_URL` + `DIRECT_URL` — tanpa ini database belum bisa dimigrasi/di-seed dan seluruh fitur tulis belum dapat diuji end-to-end di lingkungan nyata.
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` — login admin belum dapat diuji.
- `SUPABASE_SERVICE_ROLE_KEY` + bucket `media` — unggah gambar (program, kegiatan, artikel, galeri, tim, logo/hero) dan manajemen pengguna/password di dashboard belum dapat diuji.
- `NEXT_PUBLIC_SITE_URL` — domain produksi untuk canonical/OG/sitemap.

**Data resmi organisasi (semua konten saat ini contoh/demo):**
- Profil resmi: nama badan/legalitas, sejarah, visi, misi, nilai, struktur pengurus, foto & bio tim.
- Kontak resmi: email, telepon, WhatsApp, alamat, Google Maps embed, tautan media sosial.
- Program & kegiatan resmi (judul, deskripsi, tujuan, tanggal, lokasi, foto).
- Artikel/cerita resmi dan dokumentasi galeri.
- Statistik dampak resmi (otomatis dihitung dari database: jumlah relawan, program terbit, kegiatan terbit, kemitraan).

## Troubleshooting Koneksi Database (`P1001: Can't reach database server`)

Jika muncul error Prisma `P1001` saat membuka halaman (mis. `src/lib/settings.ts`), jalankan:

```bash
npm run db:check
```

Script ini memeriksa tanpa membocorkan password: host/port/parameter URL, resolusi DNS, koneksi TCP ke semua IP pooler, query `SELECT 1` lewat Prisma, dan jumlah baris data. Output `HASIL: KONEKSI DATABASE SEHAT` berarti konfigurasi dan jaringan dari mesin ini baik.

Konfigurasi yang dipakai:
- `DATABASE_URL`: Supabase **Transaction pooler** `aws-1-ap-southeast-1.pooler.supabase.com:6543` dengan `?pgbouncer=true&connection_limit=1&connect_timeout=15&pool_timeout=15` (kompatibel dengan transaction pooling; prepared statements dinonaktifkan lewat `pgbouncer=true`).
- `DIRECT_URL`: **Session pooler** `aws-1-ap-southeast-1.pooler.supabase.com:5432` untuk migrasi (`prisma migrate deploy`). Host direct `db.<ref>.supabase.co` hanya punya record IPv6 di jaringan ini, sehingga session pooler IPv4 dipakai.
- Hanya ada satu file env (`.env`); `.env.local` duplikat dihapus agar tidak saling menimpa.

Penyebab umum dan tindakan:
1. **Gangguan jaringan/ISP sementara** — `db:check` menunjukkan TCP gagal. Coba koneksi internet lain, nonaktifkan VPN/proxy, lalu ulangi.
2. **Project Supabase paused / maintenance** — cek dashboard Supabase; jika paused klik Restore. Pastikan status project `ACTIVE_HEALTHY`.
3. **DNS** — `db:check` menunjukkan DNS gagal; ganti DNS ke `1.1.1.1`/`8.8.8.8` atau flush DNS (`ipconfig /flushdns`).
4. **Kredensial salah** — Prisma memberi `P1000` (bukan P1001). Reset password database di Supabase Dashboard lalu perbarui `.env` (jangan pernah commit `.env`).
5. **Server dev memegang env lama** — hentikan dan jalankan ulang `npm run dev` setelah mengubah `.env`.
6. **Pooler sibuk/timeout** — parameter `connect_timeout=15&pool_timeout=15` membuat Prisma gagal cepat dengan pesan jelas; ulangi permintaan atau cek dashboard Supabase.

Catatan: `getSiteSettings()` sengaja menampilkan data demo sementara bila query gagal, tetapi error aslinya tetap dicatat di log server (`Failed to load settings`). Perbaiki koneksi agar data database tampil.

## Sudah Diverifikasi
- `npm run typecheck` — lulus tanpa error.
- `npm run lint` — lulus tanpa error/warning.
- `npm run build` — berhasil (semua rute publik & admin terkompilasi).
- Uji HTTP mode demo: semua halaman publik 200, `/admin/login` 200, `/sitemap.xml` & `/robots.txt` 200, slug tidak dikenal 404.
- Uji dengan Supabase nyata (project `turuntangan-pontianak`, region Singapore):
  - `npm run db:migrate` dan `npm run db:seed` berhasil; konten publik terbaca dari database dan banner DEMO tidak lagi tampil.
  - Login admin berhasil (redirect ke `/admin/dashboard`), halaman admin (`/admin/dashboard`, `/admin/volunteers`, `/admin/programs`, `/admin/settings`, `/admin/categories`) mengembalikan 200; akses tanpa sesi diarahkan ke `/admin/login`.
  - Server Action admin `saveCategory` berhasil menulis ke database (data uji sudah dibersihkan).
  - Formulir publik `/gabung` dan `/kontak` berhasil menyimpan `Volunteer` & `Partnership` ke database; email relawan duplikat ditolak; data uji sudah dibersihkan.
  - Ekspor CSV `/api/admin/volunteers/export` mengembalikan `text/csv` dengan header yang benar.
  - Unggah/ambil/hapus objek uji di bucket publik `media` berhasil.
- Catatan: unggah gambar dari form admin, CRUD lengkap seluruh entitas, dan pengelolaan pengguna belum diuji satu per satu lewat browser; alur inti (DB, auth, Server Action, Storage, form publik) sudah terverifikasi.
