import { PageHeader } from "@/components/ui/section";
import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { getGallery } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Galeri",
  description: "Dokumentasi visual kegiatan dan program TurunTangan Pontianak.",
};

export default async function GalleryPage() {
  const items = await getGallery();
  return (
    <>
      <PageHeader
        eyebrow="Galeri"
        title={
          <>
            Momen yang berbicara <span className="text-brand">lebih dari kata.</span>
          </>
        }
        description="Kumpulan dokumentasi dari aksi lapangan, lokakarya, dan kebersamaan relawan. Pilih kategori atau klik gambar untuk memperbesar."
      />
      <section className="bg-cream">
        <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8 lg:py-16">
          <GalleryGrid items={items} />
        </div>
      </section>
    </>
  );
}
