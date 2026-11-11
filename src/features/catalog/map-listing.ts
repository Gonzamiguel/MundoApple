import { FEATURED_CODES, IMPORT_SOURCE } from "@/data/initial-inventory";
import { specsForModel } from "@/data/model-specs";
import { colorHexFor } from "@/features/catalog/color";
import type { InventoryRow } from "@/lib/csv";
import {
  DEFAULT_SURCHARGE_BPS,
  DEFAULT_USD_RATE_SCALED,
  pricesMatchFormula,
} from "@/lib/money";
import { listingSlug, parseModelIdentity, slugify } from "@/lib/text";
import type { DeviceModel, FinancingInstallment, Listing, ListingImage, Variant } from "@/types/domain";

export function illustrativeImage(input: {
  id: string;
  modelName: string;
  colorName: string | null;
}): ListingImage {
  const colorLabel = input.colorName ?? "color a confirmar";
  return {
    id: `${input.id}-ilustracion`,
    url: null,
    alt: `Ilustración de ${input.modelName} en ${colorLabel}. No es una fotografía del equipo.`,
    kind: "illustrative",
    isCover: true,
    order: 0,
    storagePath: null,
    source:
      "Ilustración original del sitio de Mundo Apple, generada para orientar el modelo y el color. No es una fotografía del equipo publicado ni material comercial de Apple.",
    pendingReplacement: true,
  };
}

export function descriptionFor(row: InventoryRow) {
  const color = row.color ? `en color ${row.color}` : "con el color pendiente de confirmar";
  const state =
    row.condition === "nuevo"
      ? "equipo nuevo"
      : `equipo usado, batería informada al ${row.batteryPercent ?? "—"}% y condición ${row.aesthetic.toLocaleLowerCase("es-AR")}`;
  return `${row.model} de ${row.storageGb} GB, ${color}, ${state}. Consultá disponibilidad y medios de pago con Mundo Apple, en San Juan.`;
}

export function rowToListing(
  row: InventoryRow,
  index: number,
  now: string,
  source: string = IMPORT_SOURCE,
): Listing {
  const identity = parseModelIdentity(row.model);
  const modelId = slugify(row.model);
  const colorSlug = row.color ? slugify(row.color) : "color-a-confirmar";
  const variantId = `${modelId}-${row.storageGb}-${colorSlug}`;
  const featuredIndex = source === IMPORT_SOURCE ? FEATURED_CODES.indexOf(row.id) : -1;
  const automatic = pricesMatchFormula(
    row.usdCents,
    row.cashArsCents,
    row.listArsCents,
    DEFAULT_USD_RATE_SCALED,
    DEFAULT_SURCHARGE_BPS,
  );
  const financing: FinancingInstallment[] = ([3, 6, 9, 12] as const).map((count) => ({
    count,
    enabled: true,
    amountCents: row.installments[count],
    mode: "manual" as const,
  }));
  const quantity = row.condition === "usado" ? 1 : 0;
  const title = row.model;

  return {
    id: row.id,
    internalCode: row.id,
    modelId,
    variantId,
    slug: listingSlug(row.model, row.storageGb, row.color, row.id),
    title,
    modelName: row.model,
    family: identity.family,
    line: identity.line,
    brand: "Apple",
    storageGb: row.storageGb,
    colorName: row.color,
    colorPending: !row.color,
    colorHex: colorHexFor(row.model, row.color),
    condition: row.condition,
    batteryPercent: row.condition === "usado" ? row.batteryPercent : null,
    aestheticCondition: row.aesthetic,
    observations: "",
    shortDescription: descriptionFor(row),
    description: descriptionFor(row),
    specs: specsForModel(row.model),
    seoTitle: `${row.model} ${row.storageGb} GB${row.color ? ` ${row.color}` : ""} en San Juan`,
    seoDescription: descriptionFor(row),
    priceUsdCents: row.usdCents,
    cashArsCents: row.cashArsCents,
    listArsCents: row.listArsCents,
    costUsdCents: null,
    costArsCents: null,
    priceMode: automatic ? "automatico" : "manual",
    financing,
    quantity,
    stockStatus: row.stockStatus,
    published: true,
    featured: featuredIndex >= 0,
    featureOrder: featuredIndex >= 0 ? featuredIndex + 1 : 0,
    priority: index,
    images: [illustrativeImage({ id: row.id, modelName: row.model, colorName: row.color })],
    stockValidated: false,
    archived: false,
    soldAt: null,
    importSource: source,
    importedAt: now,
    createdAt: now,
    updatedAt: now,
  };
}

export function modelFromListing(listing: Listing, now: string): DeviceModel {
  return {
    id: listing.modelId,
    name: listing.modelName,
    family: listing.family,
    line: listing.line,
    brand: "Apple",
    slug: listing.modelId,
    shortDescription: `${listing.modelName}. Ficha técnica compartida por el modelo.`,
    description: listing.specs.sourceNote,
    specs: listing.specs,
    published: true,
    updatedAt: now,
  };
}

export function mergeImportedListing(current: Listing, row: InventoryRow, now: string): Listing {
  const fresh = rowToListing(row, current.priority, current.createdAt, current.importSource ?? IMPORT_SOURCE);
  return {
    ...fresh,
    slug: current.slug,
    observations: current.observations,
    images: current.images.length ? current.images : fresh.images,
    stockValidated: current.stockValidated,
    quantity:
      fresh.stockStatus === "vendido" ? 0 : current.stockValidated ? current.quantity : fresh.quantity,
    featured: current.featured,
    featureOrder: current.featureOrder,
    published: current.published,
    archived: current.archived,
    seoTitle: current.seoTitle,
    seoDescription: current.seoDescription,
    description: current.description,
    shortDescription: current.shortDescription,
    specs: current.specs,
    createdAt: current.createdAt,
    costUsdCents: current.costUsdCents ?? null,
    costArsCents: current.costArsCents ?? null,
    soldAt: fresh.stockStatus === "vendido" ? current.soldAt ?? now : null,
    updatedAt: now,
    importSource: current.importSource,
    importedAt: current.importedAt,
  };
}

export function variantFromListing(listing: Listing, now: string): Variant {
  return {
    id: listing.variantId,
    modelId: listing.modelId,
    storageGb: listing.storageGb,
    colorName: listing.colorName,
    colorPending: listing.colorPending,
    colorHex: listing.colorHex,
    updatedAt: now,
  };
}
