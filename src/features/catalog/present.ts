import { buildInquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { formatArsFromCents, formatInstallment, formatUsdFromCents, financingTotals } from "@/lib/money";
import { publicAvailability } from "@/lib/stock";
import type { BusinessSettings, Listing, ListingImage, TechSpecs } from "@/types/domain";

export interface ProductCardModel {
  id: string;
  slug: string;
  title: string;
  storageLabel: string;
  colorName: string | null;
  colorHex: string;
  modelName: string;
  conditionLabel: string;
  batteryLabel: string | null;
  aesthetic: string;
  priceArs: string;
  priceUsd: string | null;
  availabilityLabel: string;
  availabilityTone: "available" | "pending" | "unavailable";
  consultHref: string;
  consultLabel: string;
  illustrative: boolean;
  imageUrl: string | null;
  imageAlt: string;
  internalCode: string;
}

export function coverOf(listing: Pick<Listing, "images">): ListingImage | null {
  const images = [...listing.images].sort((a, b) => a.order - b.order);
  return images.find((image) => image.isCover) ?? images[0] ?? null;
}

export function consultTarget(listing: Pick<Listing, "modelName" | "storageGb" | "colorName" | "condition" | "batteryPercent" | "internalCode" | "stockStatus">, business: Pick<BusinessSettings, "whatsappPhone" | "instagramUrl">) {
  const message = buildInquiryMessage(listing);
  const whatsapp = buildWhatsAppUrl(business.whatsappPhone, message);
  if (whatsapp) {
    return {
      href: whatsapp,
      label: listing.stockStatus === "proximo_ingreso" ? "Consultar ingreso" : "Consultar",
      channel: "whatsapp" as const,
    };
  }
  return {
    href: business.instagramUrl,
    label: "Consultar por Instagram",
    channel: "instagram" as const,
  };
}

export function toProductCard(listing: Listing, business: BusinessSettings): ProductCardModel {
  const cover = coverOf(listing);
  const availability = publicAvailability(listing);
  const consult = consultTarget(listing, business);
  return {
    id: listing.id,
    slug: listing.slug,
    title: listing.modelName,
    storageLabel: `${listing.storageGb} GB`,
    colorName: listing.colorName,
    colorHex: listing.colorHex,
    modelName: listing.modelName,
    conditionLabel: listing.condition === "nuevo" ? "Nuevo" : "Usado",
    batteryLabel:
      listing.condition === "usado" && listing.batteryPercent != null ? `Batería ${listing.batteryPercent}%` : null,
    aesthetic: listing.aestheticCondition,
    priceArs: formatArsFromCents(listing.cashArsCents),
    priceUsd: listing.priceUsdCents > 0 ? formatUsdFromCents(listing.priceUsdCents) : null,
    availabilityLabel: availability.label,
    availabilityTone: availability.tone,
    consultHref: consult.href,
    consultLabel: consult.label,
    illustrative: !cover?.url || cover.kind === "illustrative",
    imageUrl: cover?.kind === "actual" ? cover.url : null,
    imageAlt: cover?.alt ?? listing.modelName,
    internalCode: listing.internalCode,
  };
}

export function specEntries(specs: TechSpecs) {
  return [
    ["Pantalla", specs.display],
    ["Procesador", specs.processor],
    ["Cámaras", specs.cameras],
    ["Almacenamiento", specs.storageNote],
    ["Conectividad", specs.connectivity],
    ["Puerto de carga", specs.port],
    ["Sistema operativo compatible", specs.os],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]?.trim()));
}

export function visibleFinancing(listing: Listing) {
  return listing.financing
    .filter((plan) => plan.enabled && plan.amountCents > 0)
    .map((plan) => {
      const totals = financingTotals(plan.amountCents, plan.count, listing.cashArsCents);
      return {
        ...plan,
        label: formatInstallment(plan.count, plan.amountCents),
        totalLabel: formatArsFromCents(totals.totalCents),
        differenceLabel: formatArsFromCents(Math.abs(totals.differenceCents)),
        differenceCents: totals.differenceCents,
      };
    });
}

export function schemaAvailability(listing: Listing) {
  if (listing.stockStatus === "vendido" || listing.quantity <= 0 && listing.stockStatus === "disponible") {
    return "https://schema.org/OutOfStock";
  }
  if (listing.stockStatus === "proximo_ingreso") return "https://schema.org/PreOrder";
  if (listing.stockStatus === "disponible" && listing.quantity > 0) return "https://schema.org/InStock";
  return "https://schema.org/LimitedAvailability";
}
