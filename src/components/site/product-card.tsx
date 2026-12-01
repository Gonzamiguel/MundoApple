import Image from "next/image";
import Link from "next/link";

import { ConsultLink } from "@/components/consult-link";
import { DeviceArt } from "@/components/device-art";
import { buttonClass } from "@/components/button-styles";
import type { ProductCardModel } from "@/features/catalog/present";

export function ProductCard({ item }: { item: ProductCardModel }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white md:rounded-[28px]">
      <Link href={`/producto/${item.slug}`} className="relative block aspect-square bg-mist md:aspect-[4/5]">
        {item.imageUrl ? (
          <Image src={item.imageUrl} alt={item.imageAlt} fill className="object-contain p-3 md:p-8" sizes="(min-width: 768px) 30vw, 50vw" />
        ) : (
          <DeviceArt modelName={item.modelName} colorHex={item.colorHex} />
        )}
        <span className="absolute bottom-2 left-2 rounded-full bg-white px-2 py-0.5 text-[10px] md:bottom-4 md:left-4 md:px-3 md:py-1 md:text-[11px]">
          {item.illustrative ? "Ilustrativa" : "Foto"}
          <span className="hidden md:inline">{item.illustrative ? " de referencia" : " del equipo"}</span>
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-3 md:p-5">
        <p className="text-[10px] uppercase tracking-[0.14em] text-muted md:text-[11px] md:tracking-[0.16em]">{item.conditionLabel}</p>
        <h3 className="mt-1 text-base font-semibold tracking-tight md:mt-2 md:text-xl">
          <Link href={`/producto/${item.slug}`}>{item.title}</Link>
        </h3>
        <p className="mt-1 text-xs text-muted md:text-sm">
          {item.storageLabel}
          {item.colorName ? ` · ${item.colorName}` : " · Color a confirmar"}
        </p>
        {item.batteryLabel ? <p className="mt-1 text-xs md:mt-2 md:text-sm">{item.batteryLabel}</p> : null}
        {item.conditionLabel === "Usado" ? <p className="hidden text-sm text-muted md:block">{item.aesthetic}</p> : null}
        <div className="mt-auto pt-3 md:pt-5">
          <p className="text-lg font-semibold tracking-tight md:text-2xl">{item.priceArs}</p>
          {item.priceUsd ? <p className="text-xs text-muted md:text-sm">{item.priceUsd}</p> : null}
          <p className="mt-1 text-xs md:mt-2 md:text-sm">{item.availabilityLabel}</p>
          <div className="mt-4 hidden gap-2 md:grid md:grid-cols-2">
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
