import Image from "next/image";
import Link from "next/link";

import { ConsultLink } from "@/components/consult-link";
import { DeviceArt } from "@/components/device-art";
import { buttonClass } from "@/components/button-styles";
import type { ProductCardModel } from "@/features/catalog/present";

export function ProductCard({ item }: { item: ProductCardModel }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-[28px] border border-line bg-white">
      <Link href={`/producto/${item.slug}`} className="relative block aspect-[4/5] bg-mist">
        {item.imageUrl ? (
          <Image src={item.imageUrl} alt={item.imageAlt} fill className="object-contain p-8" sizes="(min-width: 1024px) 30vw, 100vw" />
        ) : (
          <DeviceArt modelName={item.modelName} colorHex={item.colorHex} />
        )}
        {item.illustrative ? (
          <span className="absolute bottom-4 left-4 rounded-full bg-white px-3 py-1 text-[11px]">Imagen ilustrativa</span>
        ) : (
          <span className="absolute bottom-4 left-4 rounded-full bg-white px-3 py-1 text-[11px]">Foto del equipo</span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-[11px] uppercase tracking-[0.16em] text-muted">{item.conditionLabel}</p>
        <h3 className="mt-2 text-xl font-semibold tracking-tight">
          <Link href={`/producto/${item.slug}`}>{item.title}</Link>
        </h3>
        <p className="mt-1 text-sm text-muted">
          {item.storageLabel}
          {item.colorName ? ` · ${item.colorName}` : " · Color a confirmar"}
        </p>
        {item.batteryLabel ? <p className="mt-2 text-sm">{item.batteryLabel}</p> : null}
        {item.conditionLabel === "Usado" ? <p className="text-sm text-muted">{item.aesthetic}</p> : null}
        <div className="mt-auto pt-5">
          <p className="text-2xl font-semibold tracking-tight">{item.priceArs}</p>
          {item.priceUsd ? <p className="text-sm text-muted">{item.priceUsd}</p> : null}
          <p className="mt-2 text-sm">{item.availabilityLabel}</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <Link href={`/producto/${item.slug}`} className={buttonClass("secondary")}>
              Ver detalles
            </Link>
            <ConsultLink href={item.consultHref} listingId={item.id} channel={item.consultHref.includes("wa.me") ? "whatsapp" : "instagram"} className={buttonClass("primary")}>
              Consultar
            </ConsultLink>
          </div>
        </div>
      </div>
    </article>
  );
}
