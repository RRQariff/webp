"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { GalleryItem } from "@/lib/types";

export function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const categories = useMemo(
    () => ["Semua", ...Array.from(new Set(items.map((i) => i.category)))],
    [items],
  );
  const [category, setCategory] = useState("Semua");
  const filtered = useMemo(
    () => (category === "Semua" ? items : items.filter((i) => i.category === category)),
    [items, category],
  );
  const [activeId, setActiveId] = useState<string | null>(null);
  const activeIndex = filtered.findIndex((i) => i.id === activeId);
  const active = activeIndex >= 0 ? filtered[activeIndex] : null;

  const step = (dir: 1 | -1) => {
    if (activeIndex < 0) return;
    const next = (activeIndex + dir + filtered.length) % filtered.length;
    setActiveId(filtered[next].id);
  };

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            aria-pressed={category === c}
            className={cn(
              "border px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] transition-colors",
              category === c ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-ink",
            )}
          >
            {c}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="mt-10 border border-dashed border-line bg-white px-6 py-16 text-center text-sm text-muted">
          Belum ada dokumentasi pada kategori ini.
        </p>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveId(item.id)}
              aria-label={`Perbesar gambar: ${item.title}`}
              className="group relative aspect-[4/3] overflow-hidden bg-ink text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <Image
                src={item.imageUrl}
                alt={item.title}
                fill
                sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" aria-hidden />
              <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <span>
                  <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-white/70">{item.category}</span>
                  <span className="mt-0.5 line-clamp-2 block text-sm font-bold text-white">{item.title}</span>
                </span>
                <Expand className="h-4 w-4 shrink-0 text-white" aria-hidden />
              </span>
            </button>
          ))}
        </div>
      )}

      <Dialog.Root open={Boolean(active)} onOpenChange={(open) => !open && setActiveId(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[70] bg-black/90 backdrop-blur-sm" />
          <Dialog.Content
            className="fixed inset-0 z-[71] flex flex-col items-center justify-center p-4 focus:outline-none"
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") step(1);
              if (e.key === "ArrowLeft") step(-1);
            }}
            aria-describedby={undefined}
          >
            <Dialog.Title className="sr-only">{active?.title ?? "Galeri"}</Dialog.Title>
            {active ? (
              <>
                <div className="relative h-[70vh] w-full max-w-5xl">
                  <Image
                    src={active.imageUrl}
                    alt={active.title}
                    fill
                    sizes="90vw"
                    className="object-contain"
                  />
                </div>
                <div className="mt-4 flex w-full max-w-5xl items-center justify-between gap-4 text-white">
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/60">{active.category}</p>
                    <p className="mt-0.5 truncate text-sm font-semibold">{active.title}</p>
                  </div>
                  {filtered.length > 1 ? (
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => step(-1)}
                        className="inline-flex h-10 w-10 items-center justify-center border border-white/30 transition-colors hover:bg-white hover:text-ink"
                        aria-label="Gambar sebelumnya"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => step(1)}
                        className="inline-flex h-10 w-10 items-center justify-center border border-white/30 transition-colors hover:bg-white hover:text-ink"
                        aria-label="Gambar berikutnya"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                    </div>
                  ) : null}
                </div>
                <Dialog.Close
                  className="fixed right-4 top-4 inline-flex h-11 w-11 items-center justify-center border border-white/30 text-white transition-colors hover:bg-white hover:text-ink"
                  aria-label="Tutup galeri"
                >
                  <X className="h-5 w-5" />
                </Dialog.Close>
              </>
            ) : null}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
