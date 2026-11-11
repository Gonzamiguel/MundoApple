import { illustrativeImage } from "@/features/catalog/map-listing";
import { colorHexFor } from "@/features/catalog/color";
import { cashArsCentsFromUsd, decimalStringToCents } from "@/lib/money";
import { slugify } from "@/lib/text";
import type { ListingFormValues } from "@/lib/validation/listing";
import type { FinancingInstallment, Listing, TechSpecs } from "@/types/domain";

function cents(value: string) {
  return decimalStringToCents(value.trim().replace(",", "."));
}

function specsFromForm(values: ListingFormValues, previous: TechSpecs | null): TechSpecs {
  return {
    display: values.display,
    processor: values.processor,
    cameras: values.cameras,
    storageNote: values.storageNote,
    connectivity: values.connectivity,
    port: values.port,
    os: values.os,
    extras: values.extras
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean),
    sourceUrl: values.sourceUrl,
    sourceNote: values.sourceNote || previous?.sourceNote || "",
  };
}

export function emptyListingForm(): ListingFormValues {
  return {
    id: "",
    modelName: "",
    family: "",
    line: "standard",
    storageGb: 128,
    colorName: "",
    colorPending: false,
    condition: "usado",
    batteryPercent: "",
    aestheticCondition: "Bueno",
    observations: "",
    title: "",
    slug: "",
    shortDescription: "",
    description: "",
    display: "",
    processor: "",
    cameras: "",
    storageNote: "",
    connectivity: "",
    port: "",
    os: "",
    extras: "",
    sourceUrl: "",
    sourceNote: "",
    seoTitle: "",
    seoDescription: "",
    priceUsd: "0",
    cashArs: "0",
    listArs: "0",
    costUsd: "",
    priceMode: "automatico",
    cuota3: "0",
    cuota6: "0",
    cuota9: "0",
    cuota12: "0",
    cuota3Enabled: true,
    cuota6Enabled: true,
    cuota9Enabled: true,
    cuota12Enabled: true,
    quantity: 1,
    stockStatus: "disponible",
    published: true,
    featured: false,
    featureOrder: 0,
    priority: 0,
    confirmSimilar: false,
  };
}

export function listingToFormValues(listing: Listing): ListingFormValues {
  const plan = (count: 3 | 6 | 9 | 12) => listing.financing.find((item) => item.count === count);
  const money = (centsValue: number) => {
    const absolute = Math.abs(centsValue);
    const whole = Math.floor(absolute / 100);
    const fraction = absolute % 100;
    if (fraction === 0) return String(whole);
    return `${whole},${String(fraction).padStart(2, "0")}`;
  };
  return {
    id: listing.id,
    modelName: listing.modelName,
    family: listing.family,
    line: listing.line,
    storageGb: listing.storageGb,
    colorName: listing.colorName ?? "",
    colorPending: listing.colorPending,
    condition: listing.condition,
    batteryPercent: listing.batteryPercent == null ? "" : String(listing.batteryPercent),
    aestheticCondition: listing.aestheticCondition,
    observations: listing.observations,
    title: listing.title,
    slug: listing.slug,
    shortDescription: listing.shortDescription,
    description: listing.description,
    display: listing.specs.display,
    processor: listing.specs.processor,
    cameras: listing.specs.cameras,
    storageNote: listing.specs.storageNote,
    connectivity: listing.specs.connectivity,
    port: listing.specs.port,
    os: listing.specs.os,
    extras: listing.specs.extras.join("\n"),
    sourceUrl: listing.specs.sourceUrl,
    sourceNote: listing.specs.sourceNote,
    seoTitle: listing.seoTitle,
    seoDescription: listing.seoDescription,
    priceUsd: money(listing.priceUsdCents),
    cashArs: money(listing.cashArsCents),
    listArs: money(listing.listArsCents),
    costUsd: listing.costUsdCents == null ? "" : money(listing.costUsdCents),
    priceMode: listing.priceMode,
    cuota3: money(plan(3)?.amountCents ?? 0),
    cuota6: money(plan(6)?.amountCents ?? 0),
    cuota9: money(plan(9)?.amountCents ?? 0),
    cuota12: money(plan(12)?.amountCents ?? 0),
    cuota3Enabled: plan(3)?.enabled ?? true,
    cuota6Enabled: plan(6)?.enabled ?? true,
    cuota9Enabled: plan(9)?.enabled ?? true,
    cuota12Enabled: plan(12)?.enabled ?? true,
    quantity: listing.quantity,
    stockStatus: listing.stockStatus,
    published: listing.published,
    featured: listing.featured,
    featureOrder: listing.featureOrder,
    priority: listing.priority,
    confirmSimilar: false,
  };
}

export function formValuesToListing(
  values: ListingFormValues,
  previous: Listing | null,
  now: string,
  usdRateScaled: number,
): Listing {
  const colorName = values.colorPending || !values.colorName.trim() ? null : values.colorName.trim();
  const battery =
    values.condition === "usado" && values.batteryPercent.trim() ? Number(values.batteryPercent) : null;
  const financing: FinancingInstallment[] = [
    { count: 3, enabled: values.cuota3Enabled, amountCents: cents(values.cuota3), mode: "manual" },
    { count: 6, enabled: values.cuota6Enabled, amountCents: cents(values.cuota6), mode: "manual" },
    { count: 9, enabled: values.cuota9Enabled, amountCents: cents(values.cuota9), mode: "manual" },
    { count: 12, enabled: values.cuota12Enabled, amountCents: cents(values.cuota12), mode: "manual" },
  ];
  const baseImage = illustrativeImage({ id: values.id, modelName: values.modelName, colorName });
  const images = previous?.images.length ? previous.images : [baseImage];
  const modelId = slugify(values.modelName);
  const variantId = `${modelId}-${values.storageGb}-${colorName ? slugify(colorName) : "color-a-confirmar"}`;

  return {
    id: values.id.trim(),
    internalCode: values.id.trim(),
    modelId,
    variantId,
    slug: values.slug,
    title: values.title.trim(),
    modelName: values.modelName.trim(),
    family: values.family.trim(),
    line: values.line,
    brand: "Apple",
    storageGb: values.storageGb,
    colorName,
    colorPending: values.colorPending || !colorName,
    colorHex: colorHexFor(values.modelName, colorName),
    condition: values.condition,
    batteryPercent: battery,
    aestheticCondition: values.aestheticCondition.trim(),
    observations: values.observations.trim(),
    shortDescription: values.shortDescription.trim(),
    description: values.description.trim(),
    specs: specsFromForm(values, previous?.specs ?? null),
    seoTitle: values.seoTitle.trim(),
    seoDescription: values.seoDescription.trim(),
    priceUsdCents: cents(values.priceUsd),
    cashArsCents: cents(values.cashArs),
    listArsCents: cents(values.listArs),
    costUsdCents: values.costUsd.trim() ? cents(values.costUsd) : null,
    costArsCents: values.costUsd.trim() ? cashArsCentsFromUsd(cents(values.costUsd), usdRateScaled) : null,
    priceMode: values.priceMode,
    financing,
    quantity: values.stockStatus === "vendido" ? 0 : values.quantity,
    stockStatus: values.stockStatus,
    published: values.published,
    featured: values.featured,
    featureOrder: values.featureOrder,
    priority: values.priority,
    images,
    stockValidated: previous?.stockValidated ?? false,
    archived: previous?.archived ?? false,
    soldAt: values.stockStatus === "vendido" ? previous?.soldAt ?? now : null,
    importSource: previous?.importSource ?? null,
    importedAt: previous?.importedAt ?? null,
    createdAt: previous?.createdAt ?? now,
    updatedAt: now,
  };
}
