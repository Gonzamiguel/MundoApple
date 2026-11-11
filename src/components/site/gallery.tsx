"use client";

import Image from "next/image";
import { useState } from "react";

import { DeviceArt } from "@/components/device-art";
import type { ListingImage } from "@/types/domain";

export function ProductGallery({
  images,
  modelName,
  colorHex,
}: {
  images: ListingImage[];
  modelName: string;
  colorHex: string;
}) {
  const slides = images.length ? [...images].sort((a, b) => a.order - b.order) : [];
  const [index, setIndex] = useState(0);
  const current = slides[index];

  return (
    <div>
      <div className="relative aspect-[4/5] overflow-hidden rounded-[32px] bg-mist sm:aspect-square">
        {!current || current.kind === "illustrative" || !current.url ? (
          <DeviceArt modelName={modelName} colorHex={colorHex} showLegend />
        ) : (
          <Image src={current.url} alt={current.alt} fill className="object-contain p-8" sizes="(min-width: 1024px) 50vw, 100vw" priority />
        )}
        {current?.kind === "actual" ? (
          <span className="absolute bottom-4 left-4 rounded-full bg-white px-3 py-1 text-[11px]">Fotografía del equipo</span>
        ) : null}
      </div>
      {slides.length > 1 ? (
        <div className="mt-3 flex gap-2 overflow-x-auto">
          {slides.map((slide, slideIndex) => (
            <button
              key={slide.id}
              type="button"
              aria-label={`Ver imagen ${slideIndex + 1}`}
              onClick={() => setIndex(slideIndex)}
              className={`h-16 w-16 shrink-0 overflow-hidden rounded-2xl border ${slideIndex === index ? "border-ink" : "border-line"} bg-mist`}
            >
              {slide.url && slide.kind === "actual" ? (
                <Image src={slide.url} alt="" width={64} height={64} className="h-full w-full object-cover" />
              ) : (
                <span className="grid h-full place-items-center text-[10px] text-muted">Ilustración</span>
              )}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
