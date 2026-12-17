import type {
  ActivityItem,
  ArticleItem,
  GalleryItem,
  ProgramItem,
  SiteSettings,
  TeamItem,
} from "./types";

const img = (id: string, w = 1600) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

export const DEMO_NOTICE =
  "Mode demo: konten di halaman ini adalah contoh yang dapat diganti melalui dashboard admin setelah database terhubung.";

export const demoSettings: SiteSettings = {
  organization: {
    name: "TurunTangan Pontianak",
    tagline: "Gerakan relawan untuk perubahan sosial di Kalimantan Barat.",
    description:
      "TurunTangan Pontianak adalah wadah bagi anak muda dan masyarakat untuk turun langsung memberi dampak bagi lingkungan sekitar melalui aksi kerelawanan yang berkelanjutan.",
    logoUrl: "",
    email: "halo@turuntanganpontianak.example",
    phone: "+62 561 000 0000",
    whatsapp: "+62 812 0000 0000",
    address: "Pontianak, Kalimantan Barat, Indonesia",
    mapsEmbedUrl: "",
    instagram: "https://instagram.com/",
    facebook: "https://facebook.com/",
    youtube: "https://youtube.com/",
    tiktok: "",
    linkedin: "",
  },
  seo: {
    title: "TurunTangan Pontianak — Gerakan Relawan untuk Perubahan",
    description:
      "TurunTangan Pontianak menghubungkan semangat anak muda dengan aksi nyata di masyarakat: pendidikan, lingkungan, kemanusiaan, dan pemberdayaan komunitas.",
  },
  hero: {
    headline: "Perubahan dimulai saat kita",
    highlight: "turun tangan.",
    subheadline:
      "Bersama relawan muda dan masyarakat Pontianak, kami menghadirkan aksi nyata yang berkelanjutan untuk pendidikan, lingkungan, dan kemanusiaan.",
    imageUrl: img("photo-1559027615-cd4628902d4a"),
  },
  about: {
    intro:
      "TurunTangan Pontianak lahir dari keyakinan sederhana: perubahan sosial tidak lahir dari keputusan di ruang rapat, melainkan dari keberanian untuk hadir dan bekerja bersama masyarakat.",
    history:
      "Berawal dari pertemuan sejumlah mahasiswa dan relawan yang peduli terhadap isu pendidikan dan lingkungan di Pontianak, gerakan ini tumbuh menjadi komunitas terbuka yang rutin menggagas program kolaboratif. (Contoh konten — mohon perbarui dengan sejarah resmi organisasi.)",
    vision:
      "Mewujudkan masyarakat Kalimantan Barat yang berdaya, inklusif, dan berkelanjutan melalui budaya gotong royong dan kerelawanan.",
    mission: [
      "Menghadirkan pendidikan dan literasi yang inklusif bagi anak dan remaja.",
      "Menumbuhkan kepedulian terhadap lingkungan melalui aksi nyata di komunitas.",
      "Mendorong kolaborasi lintas sektor antara pemuda, kampus, pemerintah, dan dunia usaha.",
      "Membangun kapasitas relawan agar mampu bekerja secara aman, strategis, dan berkelanjutan.",
    ],
    values: [
      {
        title: "Kemanusiaan",
        description: "Menempatkan martabat manusia dan kepentingan masyarakat di atas segalanya.",
      },
      {
        title: "Kolaborasi",
        description: "Bekerja bersama, bukan sendiri — lintas komunitas, kampus, dan sektor.",
      },
      {
        title: "Integritas",
        description: "Transparan, akuntabel, dan dapat dipercaya dalam setiap program.",
      },
      {
        title: "Keberlanjutan",
        description: "Merancang dampak jangka panjang, bukan sekadar kegiatan sesaat.",
      },
    ],
  },
};

export const demoProgramCategories = [
  { name: "Pendidikan", slug: "pendidikan" },
  { name: "Lingkungan", slug: "lingkungan" },
  { name: "Kemanusiaan", slug: "kemanusiaan" },
  { name: "Pemberdayaan", slug: "pemberdayaan" },
];

export const demoPrograms: ProgramItem[] = [
  {
    id: "demo-program-1",
    title: "Kelas Inspirasi Pontianak",
    slug: "kelas-inspirasi-pontianak",
    summary:
      "Menghadirkan relawan profesional dan mahasiswa ke sekolah untuk berbagi inspirasi karier dan keterampilan masa depan.",
    description:
      "Kelas Inspirasi adalah program kolaboratif yang mengundang relawan dari berbagai latar belakang profesi untuk mengajar sehari di sekolah dasar dan menengah. Relawan mempersiapkan materi yang menyenangkan, berbagi pengalaman, dan mendampingi siswa mengenali minat serta cita-citanya.",
    objectives: [
      "Membuka wawasan siswa tentang beragam profesi dan jalur pendidikan.",
      "Menumbuhkan rasa percaya diri dan motivasi belajar siswa.",
      "Menghubungkan dunia profesional dengan ruang kelas melalui relawan.",
    ],
    coverImage: img("photo-1509062522246-3755977927d7"),
    location: "Pontianak",
    startDate: "2026-02-10T00:00:00.000Z",
    endDate: "2026-12-12T00:00:00.000Z",
    status: "ONGOING",
    featured: true,
    category: { name: "Pendidikan", slug: "pendidikan" },
  },
  {
    id: "demo-program-2",
    title: "Bersih Sungai Kapuas",
    slug: "bersih-sungai-kapuas",
    summary:
      "Aksi kolaboratif membersihkan bantaran Sungai Kapuas sekaligus kampanye pengurangan sampah plastik.",
    description:
      "Bersih Sungai Kapuas mengajak warga, komunitas, dan pelajar untuk turun ke bantaran sungai membersihkan sampah, memilah jenis limbah, dan mencatatnya sebagai data kampanye pengurangan plastik sekali pakai.",
    objectives: [
      "Membersihkan titik-titik bantaran sungai yang menjadi sumber pencemaran.",
      "Meningkatkan kesadaran warga tentang pentingnya sungai bagi kehidupan.",
      "Mendorong kebijakan pengelolaan sampah yang lebih baik.",
    ],
    coverImage: img("photo-1621451537084-482c73073a0f"),
    location: "Bantaran Sungai Kapuas, Pontianak",
    startDate: "2026-03-01T00:00:00.000Z",
    endDate: "2026-11-30T00:00:00.000Z",
    status: "ONGOING",
    featured: true,
    category: { name: "Lingkungan", slug: "lingkungan" },
  },
  {
    id: "demo-program-3",
    title: "Pojok Baca Kampung",
    slug: "pojok-baca-kampung",
    summary:
      "Membangun dan mengelola ruang baca komunitas untuk anak-anak di kawasan pesisir Pontianak.",
    description:
      "Pojok Baca Kampung menghadirkan perpustakaan kecil yang dikelola bersama warga, dilengkapi kegiatan mendongeng, klub literasi, dan pendampingan belajar mingguan.",
    objectives: [
      "Meningkatkan minat baca anak usia sekolah.",
      "Menyediakan akses buku yang ramah anak di permukiman padat.",
      "Melibatkan orang tua dan pemuda setempat sebagai pengelola.",
    ],
    coverImage: img("photo-1524069290683-0457abfe42c3"),
    location: "Kecamatan Pontianak Utara",
    startDate: "2026-01-15T00:00:00.000Z",
    endDate: null,
    status: "ONGOING",
    featured: true,
    category: { name: "Pendidikan", slug: "pendidikan" },
  },
  {
    id: "demo-program-4",
    title: "Dapur Berbagi",
    slug: "dapur-berbagi",
    summary:
      "Menyediakan paket makanan sehat bagi warga lanjut usia dan keluarga prasejahtera.",
    description:
      "Dapur Berbagi menggerakkan relawan untuk memasak, mengemas, dan mendistribusikan makanan sehat secara rutin ke permukiman yang membutuhkan. Program ini juga mengedukasi warga tentang gizi seimbang.",
    objectives: [
      "Menyediakan bantuan pangan yang layak dan bergizi.",
      "Membangun solidaritas antarwarga melalui kerja dapur bersama.",
      "Menjangkau kelompok rentan yang belum tersentuh bantuan lain.",
    ],
    coverImage: img("photo-1544027993-37dbfe43562a"),
    location: "Pontianak Selatan",
    startDate: "2026-04-05T00:00:00.000Z",
    endDate: "2026-10-31T00:00:00.000Z",
    status: "PLANNED",
    featured: false,
    category: { name: "Kemanusiaan", slug: "kemanusiaan" },
  },
  {
    id: "demo-program-5",
    title: "Pemuda Kreatif Digital",
    slug: "pemuda-kreatif-digital",
    summary:
      "Pelatihan literasi digital dan keterampilan desain untuk pemuda agar siap berkarya dan berwirausaha.",
    description:
      "Program pelatihan berjenjang selama 8 minggu yang mencakup literasi digital, desain grafis, dan pengelolaan media sosial. Peserta didampingi mentor dan mempresentasikan karya akhir di hadapan komunitas.",
    objectives: [
      "Meningkatkan keterampilan digital pemuda usia 17–24 tahun.",
      "Membuka akses pada peluang kerja kreatif dan kewirausahaan digital.",
      "Membangun jaringan mentor lokal.",
    ],
    coverImage: img("photo-1516321318423-f06f85e504b3"),
    location: "Pontianak Tenggara",
    startDate: "2025-06-01T00:00:00.000Z",
    endDate: "2025-12-20T00:00:00.000Z",
    status: "COMPLETED",
    featured: false,
    category: { name: "Pemberdayaan", slug: "pemberdayaan" },
  },
  {
    id: "demo-program-6",
    title: "Sekolah Sampah",
    slug: "sekolah-sampah",
    summary:
      "Edukasi pemilahan sampah dan pengomposan bagi sekolah dan rumah tangga.",
    description:
      "Sekolah Sampah menghadirkan lokakarya pemilahan sampah, pembuatan komposter sederhana, dan pendampingan bank sampah skala sekolah.",
    objectives: [
      "Mengurangi timbulan sampah organik dari rumah tangga dan sekolah.",
      "Menumbuhkan kebiasaan memilah sampah sejak dini.",
      "Mendorong terbentuknya bank sampah sekolah.",
    ],
    coverImage: img("photo-1542601906990-b4d3fb778b09"),
    location: "Pontianak",
    startDate: null,
    endDate: null,
    status: "PLANNED",
    featured: false,
    category: { name: "Lingkungan", slug: "lingkungan" },
  },
];

export const demoActivities: ActivityItem[] = [
  {
    id: "demo-activity-1",
    title: "Volunteer Camp Semester Genap",
    slug: "volunteer-camp-semester-genap",
    description:
      "Pembekalan dan konsolidasi relawan untuk memulai rangkaian program semester genap: penguatan kapasitas, simulasi kegiatan, dan perencanaan aksi lapangan.",
    coverImage: img("photo-1523240795612-9a054b0db644"),
    location: "Aula Kampus, Pontianak",
    eventDate: "2026-11-14T02:00:00.000Z",
    endDate: "2026-11-15T09:00:00.000Z",
    status: "UPCOMING",
    program: null,
  },
  {
    id: "demo-activity-2",
    title: "Aksi Bersih Bantaran 1",
    slug: "aksi-bersih-bantaran-1",
    description:
      "Kerja bakti membersihkan bantaran Sungai Kapuas bersama warga dan komunitas. Tersedia sarung tangan, karung, dan perlengkapan keselamatan.",
    coverImage: img("photo-1618477388954-7852f32655ec"),
    location: "Bantaran Sungai Kapuas",
    eventDate: "2026-12-06T01:00:00.000Z",
    endDate: "2026-12-06T05:00:00.000Z",
    status: "UPCOMING",
    program: { title: "Bersih Sungai Kapuas", slug: "bersih-sungai-kapuas" },
  },
  {
    id: "demo-activity-3",
    title: "Kelas Inspirasi di SDN Pesisir",
    slug: "kelas-inspirasi-di-sdn-pesisir",
    description:
      "Relawan berbagi cerita tentang profesi dan pendidikan di ruang kelas. Didahului briefing relawan H-7.",
    coverImage: img("photo-1427504494785-3a9ca7044f45"),
    location: "Pontianak Utara",
    eventDate: "2026-10-24T01:00:00.000Z",
    endDate: "2026-10-24T04:00:00.000Z",
    status: "COMPLETED",
    program: {
      title: "Kelas Inspirasi Pontianak",
      slug: "kelas-inspirasi-pontianak",
    },
  },
  {
    id: "demo-activity-4",
    title: "Lokakarya Literasi Digital untuk Pemuda",
    slug: "lokakarya-literasi-digital-untuk-pemuda",
    description:
      "Lokakarya singkat mengenai keamanan digital, etika bermedia sosial, dan peluang belajar online.",
    coverImage: img("photo-1552664730-d307ca884978"),
    location: "Pontianak Tenggara",
    eventDate: "2026-09-20T02:00:00.000Z",
    endDate: "2026-09-20T06:00:00.000Z",
    status: "COMPLETED",
    program: { title: "Pemuda Kreatif Digital", slug: "pemuda-kreatif-digital" },
  },
  {
    id: "demo-activity-5",
    title: "Buka Puasa Bersama Warga",
    slug: "buka-puasa-bersama-warga",
    description:
      "Kegiatan berbagi paket berbuka bersama warga dan anak-anak asuh binaan komunitas.",
    coverImage: img("photo-1469571486292-0ba58a3f068b"),
    location: "Pontianak Selatan",
    eventDate: "2026-03-22T09:30:00.000Z",
    endDate: "2026-03-22T11:00:00.000Z",
    status: "COMPLETED",
    program: { title: "Dapur Berbagi", slug: "dapur-berbagi" },
  },
  {
    id: "demo-activity-6",
    title: "Malam Apresiasi Relawan",
    slug: "malam-apresiasi-relawan",
    description:
      "Malam penghargaan sederhana untuk merayakan kontribusi relawan sepanjang tahun. Terbuka untuk seluruh relawan terdaftar.",
    coverImage: img("photo-1529156069898-49953e39b3ac"),
    location: "Pontianak",
    eventDate: "2026-12-19T11:00:00.000Z",
    endDate: "2026-12-19T14:00:00.000Z",
    status: "UPCOMING",
    program: null,
  },
];

const articleContent = (paragraphs: string[]) =>
  paragraphs.map((p) => `<p>${p}</p>`).join("") +
  "<h2>Bagaimana Anda bisa terlibat?</h2><p>Setiap perubahan dimulai dari langkah pertama. Anda dapat bergabung sebagai relawan, berbagi keahlian, atau mengajak komunitas Anda berkolaborasi dalam program berikutnya.</p><ul><li>Daftar melalui halaman Gabung.</li><li>Ikuti kegiatan terdekat di halaman Kegiatan.</li><li>Ajak komunitas Anda berkolaborasi lewat halaman Kontak.</li></ul>";

export const demoArticles: ArticleItem[] = [
  {
    id: "demo-article-1",
    title: "Belajar Kepemimpinan dari Sebuah Aksi Bersih Sungai",
    slug: "belajar-kepemimpinan-dari-aksi-bersih-sungai",
    excerpt:
      "Tiga hal yang kami pelajari saat mengoordinasi puluhan relawan dalam aksi membersihkan bantaran Sungai Kapuas.",
    content: articleContent([
      "Menggerakkan relawan bukan sekadar mengumpulkan orang. Ada kesepakatan, kepercayaan, dan kerja-kerja kecil yang membuat aksi besar mungkin terjadi. (Contoh artikel demo.)",
      "Dalam aksi bersih bantaran sungai, kami belajar bahwa pembagian peran yang jelas dan komunikasi yang hangat jauh lebih penting daripada perencanaan yang rumit. Relawan yang merasa aman dan dihargai akan bekerja dengan sepenuh hati.",
      "Kepemimpinan dalam gerakan sosial adalah tentang melayani: memastikan setiap orang punya informasi, perlengkapan, dan kesempatan untuk berkontribusi.",
    ]),
    coverImage: img("photo-1618477388954-7852f32655ec"),
    featured: true,
    seoTitle: null,
    seoDescription: null,
    publishedAt: "2026-10-28T03:00:00.000Z",
    readingTime: 3,
    category: { name: "Refleksi", slug: "refleksi" },
    author: { name: "Tim Konten Demo" },
  },
  {
    id: "demo-article-2",
    title: "Mengapa Literasi Digital Penting bagi Pemuda Pontianak",
    slug: "mengapa-literasi-digital-penting-bagi-pemuda-pontianak",
    excerpt:
      "Peluang ekonomi digital tumbuh cepat. Tanpa literasi digital, pemuda berisiko hanya menjadi penonton.",
    content: articleContent([
      "Akses internet yang meluas membawa peluang besar sekaligus tantangan baru. (Contoh artikel demo.)",
      "Literasi digital bukan hanya soal kemampuan menggunakan aplikasi, melainkan juga kemampuan menilai informasi, menjaga keamanan diri, dan menciptakan karya yang bermanfaat.",
      "Melalui program Pemuda Kreatif Digital, peserta belajar dari mentor lokal dan membangun portofolio nyata. Kami percaya keterampilan ini dapat menjadi pintu masuk ekonomi kreatif di Kalimantan Barat.",
    ]),
    coverImage: img("photo-1516321318423-f06f85e504b3"),
    featured: false,
    seoTitle: null,
    seoDescription: null,
    publishedAt: "2026-10-12T03:00:00.000Z",
    readingTime: 3,
    category: { name: "Pemberdayaan", slug: "pemberdayaan" },
    author: { name: "Tim Konten Demo" },
  },
  {
    id: "demo-article-3",
    title: "Cerita dari Ruang Kelas: Sehari Menjadi Guru Relawan",
    slug: "cerita-dari-ruang-kelas-sehari-menjadi-guru-relawan",
    excerpt:
      "Serunya berbagi profesi dan mendengar cita-cita anak-anak di sekolah pesisir Pontianak.",
    content: articleContent([
      "Pagi itu halaman sekolah ramai oleh anak-anak yang penasaran melihat relawan berdatangan. (Contoh artikel demo.)",
      "Setiap relawan membawa cerita tentang pekerjaannya: perawat, desainer, penulis, hingga teknisi. Anak-anak mendengarkan dengan mata berbinar dan bertanya tanpa henti.",
      "Kami pulang dengan perasaan penuh. Ternyata yang paling banyak belajar hari itu adalah kami sendiri.",
    ]),
    coverImage: img("photo-1509062522246-3755977927d7"),
    featured: false,
    seoTitle: null,
    seoDescription: null,
    publishedAt: "2026-09-30T03:00:00.000Z",
    readingTime: 3,
    category: { name: "Kisah Relawan", slug: "kisah-relawan" },
    author: { name: "Tim Konten Demo" },
  },
  {
    id: "demo-article-4",
    title: "Kolaborasi Lintas Komunitas: Kunci Dampak Berkelanjutan",
    slug: "kolaborasi-lintas-komunitas-kunci-dampak-berkelanjutan",
    excerpt:
      "Tidak ada organisasi yang bisa menyelesaikan masalah sosial sendirian. Begini cara kami membangun kemitraan.",
    content: articleContent([
      "Kolaborasi bukan sekadar menandatangani nota kesepahaman. Ia dimulai dari saling memahami tujuan dan membagi peran secara adil. (Contoh artikel demo.)",
      "Kami belajar bahwa kemitraan yang sehat memiliki komunikasi rutin, indikator keberhasilan bersama, dan ruang untuk saling mengevaluasi.",
      "Ke depan, kami ingin memperluas kemitraan dengan sekolah, kampus, dunia usaha, dan pemerintah daerah.",
    ]),
    coverImage: img("photo-1521737604893-d14cc237f11d"),
    featured: true,
    seoTitle: null,
    seoDescription: null,
    publishedAt: "2026-09-05T03:00:00.000Z",
    readingTime: 3,
    category: { name: "Kolaborasi", slug: "kolaborasi" },
    author: { name: "Tim Konten Demo" },
  },
  {
    id: "demo-article-5",
    title: "Merawat Semangat Relawan: Catatan tentang Kelelahan dan Istirahat",
    slug: "merawat-semangat-relawan",
    excerpt:
      "Gerakan yang sehat adalah gerakan yang merawat orang-orang di dalamnya.",
    content: articleContent([
      "Semangat relawan adalah bahan bakar utama gerakan sosial. Namun semangat yang terus dipaksa menyala bisa habis. (Contoh artikel demo.)",
      "Kami mulai membiasakan refleksi rutin, pembagian beban kerja yang realistis, dan apresiasi sederhana untuk setiap kontribusi.",
      "Merawat relawan bukan kemewahan, melainkan investasi bagi keberlanjutan gerakan.",
    ]),
    coverImage: img("photo-1559027615-cd4628902d4a"),
    featured: false,
    seoTitle: null,
    seoDescription: null,
    publishedAt: "2026-08-18T03:00:00.000Z",
    readingTime: 3,
    category: { name: "Refleksi", slug: "refleksi" },
    author: { name: "Tim Konten Demo" },
  },
];

export const demoGallery: GalleryItem[] = [
  { id: "demo-g-1", title: "Aksi bersih bantaran sungai", imageUrl: img("photo-1618477388954-7852f32655ec", 1200), category: "Kegiatan" },
  { id: "demo-g-2", title: "Kelas inspirasi di sekolah", imageUrl: img("photo-1509062522246-3755977927d7", 1200), category: "Pendidikan" },
  { id: "demo-g-3", title: "Kebersamaan relawan", imageUrl: img("photo-1523240795612-9a054b0db644", 1200), category: "Kegiatan" },
  { id: "demo-g-4", title: "Kegiatan literasi anak", imageUrl: img("photo-1524069290683-0457abfe42c3", 1200), category: "Pendidikan" },
  { id: "demo-g-5", title: "Menanam pohon bersama", imageUrl: img("photo-1542601906990-b4d3fb778b09", 1200), category: "Lingkungan" },
  { id: "demo-g-6", title: "Berbagi paket makanan", imageUrl: img("photo-1544027993-37dbfe43562a", 1200), category: "Kemanusiaan" },
  { id: "demo-g-7", title: "Lokakarya pemuda", imageUrl: img("photo-1552664730-d307ca884978", 1200), category: "Pemberdayaan" },
  { id: "demo-g-8", title: "Diskusi kelompok relawan", imageUrl: img("photo-1521737604893-d14cc237f11d", 1200), category: "Kegiatan" },
  { id: "demo-g-9", title: "Senyum anak-anak binaan", imageUrl: img("photo-1488521787991-ed7bbaae773c", 1200), category: "Kemanusiaan" },
  { id: "demo-g-10", title: "Menjaga ekosistem pesisir", imageUrl: img("photo-1542601906990-b4d3fb778b09", 1200), category: "Lingkungan" },
  { id: "demo-g-11", title: "Belajar bersama di kelas", imageUrl: img("photo-1427504494785-3a9ca7044f45", 1200), category: "Pendidikan" },
  { id: "demo-g-12", title: "Apresiasi relawan", imageUrl: img("photo-1529156069898-49953e39b3ac", 1200), category: "Kegiatan" },
];

export const demoTeam: TeamItem[] = [
  {
    id: "demo-team-1",
    name: "Koordinator Umum (Contoh)",
    position: "Koordinator Umum",
    photoUrl: img("photo-1517486808906-6ca8b3f04846", 600),
    bio: "Contoh data pengurus — ganti dengan profil resmi melalui dashboard admin.",
    socialUrl: null,
  },
  {
    id: "demo-team-2",
    name: "Koordinator Program (Contoh)",
    position: "Koordinator Program",
    photoUrl: img("photo-1521737604893-d14cc237f11d", 600),
    bio: "Contoh data pengurus — ganti dengan profil resmi melalui dashboard admin.",
    socialUrl: null,
  },
  {
    id: "demo-team-3",
    name: "Koordinator Relawan (Contoh)",
    position: "Koordinator Relawan",
    photoUrl: img("photo-1559027615-cd4628902d4a", 600),
    bio: "Contoh data pengurus — ganti dengan profil resmi melalui dashboard admin.",
    socialUrl: null,
  },
  {
    id: "demo-team-4",
    name: "Koordinator Media (Contoh)",
    position: "Koordinator Media & Komunikasi",
    photoUrl: img("photo-1522202176988-66273c2fd55f", 600),
    bio: "Contoh data pengurus — ganti dengan profil resmi melalui dashboard admin.",
    socialUrl: null,
  },
];
