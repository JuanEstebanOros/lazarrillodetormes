import type { CSSProperties } from "react";
import Image from "next/image";
import SectionHeading from "./SectionHeading";
import { gallery as defaultGallery } from "@/lib/site-data";
import { prisma } from "@/lib/prisma";

type GalleryPhoto = { id: string; caption: string; src: string };

async function getPhotos(): Promise<GalleryPhoto[]> {
  try {
    const momentos = await prisma.momentoLazarillo.findMany({ orderBy: { order: "asc" } });
    if (momentos.length === 0) return defaultGallery.slice(0, 20);

    return momentos.map((momento) => ({
      id: momento.id,
      caption: momento.caption,
      src: momento.imagenUrl,
    }));
  } catch (error) {
    console.error("[Gallery] No se pudo leer MomentoLazarillo desde Prisma:", error);
    return defaultGallery.slice(0, 20);
  }
}

export default async function Gallery() {
  const photos = await getPhotos();

  return (
    <section id="momentos-lazarillo" className="bg-white py-16 sm:py-[88px] px-5 sm:px-8">
      <div className="max-w-[1160px] mx-auto">
        <SectionHeading eyebrow="Momentos Lazarillo" title="Momentos que construyen comunidad" />

        {/* From Uiverse.io by ashwin_5681 - https://uiverse.io/ashwin_5681/tough-baboon-50
            MIT License, Copyright (c) ashwin_5681 (Ashwin A) — estilos en app/rediseno.css */}
        <div
          className="lz-slider"
          style={{ "--quantity": photos.length } as CSSProperties}
          role="region"
          aria-label="Momentos Lazarillo"
          data-reveal
        >
          <div className="lz-slider__list">
            {photos.map((foto, i) => (
              <div key={foto.id} className="lz-slider__item" style={{ "--position": i + 1 } as CSSProperties}>
                <figure className="lz-slider__card">
                  <Image
                    src={foto.src}
                    alt={foto.caption}
                    fill
                    sizes="(max-width: 600px) 230px, 320px"
                    unoptimized={foto.src.startsWith("/uploads/")}
                  />
                  <figcaption>{foto.caption}</figcaption>
                </figure>
              </div>
            ))}
          </div>
        </div>
        <p className="lz-slider__hint">Pasa el cursor para detener las fotos</p>
      </div>
    </section>
  );
}
