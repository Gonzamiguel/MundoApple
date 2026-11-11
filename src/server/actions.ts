"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import { defaultBusiness } from "@/features/cms/defaults";
import { formValuesToListing } from "@/features/catalog/form-listing";
import { mergeImportedListing, rowToListing } from "@/features/catalog/map-listing";
import { isSameOrigin } from "@/lib/auth-claims";
import { classifyImport, isSameCommercialUnit, unitFingerprint } from "@/lib/duplicates";
import { isAdminConfigured } from "@/lib/firebase/admin-app";
import {
  commitSale,
  commitSaleUpdate,
  deleteStoragePath,
  getBusiness,
  getListingById,
  getPricing,
  getSaleById,
  listListings,
  saveListingDocument,
  setArchived,
  updateListingImages,
  writeCms,
  writeSettings,
} from "@/lib/firebase/store";
import { DEFAULT_SURCHARGE_BPS, DEFAULT_USD_RATE_SCALED, computeAutomaticPrices, parseLooseDecimalToCents } from "@/lib/money";
import { applySale, restoreVoidedSale } from "@/lib/sales";
import { changeQuantity, transitionStock } from "@/lib/stock";
import { businessFormSchema, contentTextSchema, listingFormSchema, pricingFormSchema } from "@/lib/validation/listing";
import { readAdminSession } from "@/server/session";
import type { AboutContent, BusinessSettings, ConditionsContent, FaqItem, HomeContent, Listing, ListingImage, PricingSettings, SaleRecord, StockStatus, Testimonial } from "@/types/domain";
import { randomUUID } from "node:crypto";

export interface ActionResult {
  ok: boolean;
  message: string;
}

async function guard(): Promise<{ email: string } | ActionResult> {
  const headerList = await headers();
  const origin = headerList.get("origin");
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
  if (origin && !isSameOrigin(origin, host)) {
    return { ok: false, message: "La solicitud no proviene de este sitio." };
  }
  if (!isAdminConfigured()) {
    return { ok: false, message: "Firebase Admin no está configurado en el servidor." };
  }
  const session = await readAdminSession();
  if (!session) return { ok: false, message: "La sesión expiró o no tiene permiso de administración." };
  return { email: session.email ?? "admin" };
}

function isFailure(value: { email: string } | ActionResult): value is ActionResult {
  return "ok" in value;
}

function refreshCatalog(slug?: string) {
  revalidatePath("/");
  revalidatePath("/catalogo");
  revalidatePath("/usados");
  revalidatePath("/nuevos");
  revalidatePath("/proximos-ingresos");
  revalidatePath("/nosotros");
  revalidatePath("/preguntas-frecuentes");
  revalidatePath("/admin");
  if (slug) revalidatePath(`/producto/${slug}`);
}

export async function saveListingAction(input: unknown): Promise<ActionResult> {
  const access = await guard();
  if (isFailure(access)) return access;
  const parsed = listingFormSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Revisá los datos del formulario." };
  }
  const values = parsed.data;
  const existingResult = await listListings("admin");
  if (existingResult.status !== "ok") return { ok: false, message: existingResult.message ?? "No se pudo leer el inventario." };
  const current = existingResult.data.find((item) => item.id === values.id.trim()) ?? null;
  const now = new Date().toISOString();
  const pricing = await getPricing();
  const usdRateScaled = pricing.status === "ok" ? pricing.data.usdRateScaled : DEFAULT_USD_RATE_SCALED;
  const surchargeBps = pricing.status === "ok" ? pricing.data.surchargeBps : DEFAULT_SURCHARGE_BPS;
  const listing = formValuesToListing(values, current, now, usdRateScaled);
  if (current && current.stockStatus !== "vendido" && listing.stockStatus === "vendido") {
    return { ok: false, message: "Anotá la venta desde Inventario para registrar el precio cobrado." };
  }
  if (listing.priceMode === "automatico") {
    const prices = computeAutomaticPrices(listing.priceUsdCents, usdRateScaled, surchargeBps);
    listing.cashArsCents = prices.cashArsCents;
    listing.listArsCents = prices.listArsCents;
  }
  const slugOwner = existingResult.data.find((item) => item.slug === listing.slug && item.id !== listing.id);
  if (slugOwner) return { ok: false, message: `El slug ya lo usa ${slugOwner.internalCode}.` };

  const candidate = {
    id: listing.id,
    model: listing.modelName,
    storageGb: listing.storageGb,
    color: listing.colorName,
    batteryPercent: listing.batteryPercent,
    condition: listing.condition,
    usdCents: listing.priceUsdCents,
    aesthetic: listing.aestheticCondition,
  };
  const similar = existingResult.data.find(
    (item) =>
      item.id !== listing.id &&
      !item.archived &&
      isSameCommercialUnit(candidate, {
        id: item.id,
        model: item.modelName,
        storageGb: item.storageGb,
        color: item.colorName,
        batteryPercent: item.batteryPercent,
        condition: item.condition,
        usdCents: item.priceUsdCents,
        aesthetic: item.aestheticCondition,
      }) &&
      unitFingerprint(candidate) ===
        unitFingerprint({
          id: item.id,
          model: item.modelName,
          storageGb: item.storageGb,
          color: item.colorName,
          batteryPercent: item.batteryPercent,
          condition: item.condition,
          usdCents: item.priceUsdCents,
          aesthetic: item.aestheticCondition,
        }),
  );
  if (similar && !values.confirmSimilar) {
    return {
      ok: false,
      message: `Ya existe una unidad muy parecida (${similar.internalCode}). Si igual es otro equipo, confirmá la carga.`,
    };
  }

  const priceChanged = current && (current.cashArsCents !== listing.cashArsCents || current.priceUsdCents !== listing.priceUsdCents);
  const stockChanged = current && (current.stockStatus !== listing.stockStatus || current.quantity !== listing.quantity);
  const summary = current
    ? priceChanged
      ? `Precio actualizado en ${listing.internalCode}.`
      : stockChanged
        ? `Stock actualizado en ${listing.internalCode}.`
        : `Se editó ${listing.internalCode}.`
    : `Se creó ${listing.internalCode}.`;

  await saveListingDocument(listing, access.email, summary);
  refreshCatalog(listing.slug);
  if (current && current.slug !== listing.slug) refreshCatalog(current.slug);
  return { ok: true, message: "La publicación quedó guardada." };
}

export async function registerSaleAction(id: string, quantity: number, salePrice: string): Promise<ActionResult> {
  const access = await guard();
  if (isFailure(access)) return access;
  const current = await getListingById(id);
  if (current.status !== "ok" || !current.data) return { ok: false, message: "No se encontró la publicación." };
  const unitSaleArsCents = parseLooseDecimalToCents(salePrice);
  if (unitSaleArsCents == null) return { ok: false, message: "El precio cobrado no es válido." };
  const now = new Date().toISOString();
  const result = applySale(current.data, { quantity, unitSaleArsCents, now });
  if ("error" in result) return { ok: false, message: result.error };
  const sale: SaleRecord = { ...result.sale, id: randomUUID(), actor: access.email };
  const summary = result.listing.stockStatus === "vendido"
    ? `Venta de ${sale.internalCode}: ${sale.quantity} unidad. El equipo salió del inventario.`
    : `Venta de ${sale.internalCode}: ${sale.quantity} unidad. Quedan ${result.listing.quantity}.`;
  await commitSale(result.listing, sale, access.email, summary);
  refreshCatalog(result.listing.slug);
  return { ok: true, message: summary };
}

export async function updateSaleCostAction(saleId: string, cost: string): Promise<ActionResult> {
  const access = await guard();
  if (isFailure(access)) return access;
  const sale = await getSaleById(saleId);
  if (!sale || sale.voided) return { ok: false, message: "No se encontró la venta." };
  const unitCostArsCents = parseLooseDecimalToCents(cost);
  if (unitCostArsCents == null || unitCostArsCents < 0) return { ok: false, message: "El costo no es válido." };
  const listingResult = await getListingById(sale.listingId);
  if (listingResult.status !== "ok" || !listingResult.data) return { ok: false, message: "No se encontró el equipo de esa venta." };
  const now = new Date().toISOString();
  const listing = { ...listingResult.data, updatedAt: now };
  await commitSaleUpdate(listing, { ...sale, unitCostArsCents }, access.email, `Costo cargado en la venta de ${sale.internalCode}.`);
  return { ok: true, message: "El costo quedó anotado en esa venta." };
}

export async function voidSaleAction(saleId: string): Promise<ActionResult> {
  const access = await guard();
  if (isFailure(access)) return access;
  const sale = await getSaleById(saleId);
  if (!sale || sale.voided) return { ok: false, message: "No se encontró la venta." };
  const listingResult = await getListingById(sale.listingId);
  if (listingResult.status !== "ok" || !listingResult.data) return { ok: false, message: "No se encontró el equipo de esa venta." };
  const now = new Date().toISOString();
  const listing = restoreVoidedSale(listingResult.data, sale, now);
  await commitSaleUpdate(listing, { ...sale, voided: true }, access.email, `Se anuló la venta de ${sale.internalCode}. Volvió al inventario.`);
  refreshCatalog(listing.slug);
  return { ok: true, message: "La venta se anuló y el equipo volvió al inventario." };
}

export async function updateStockAction(id: string, status: StockStatus): Promise<ActionResult> {
  const access = await guard();
  if (isFailure(access)) return access;
  if (status === "vendido") return { ok: false, message: "Confirmá la venta con el precio cobrado." };
  const current = await getListingById(id);
  if (current.status !== "ok" || !current.data) return { ok: false, message: "No se encontró la publicación." };
  const now = new Date().toISOString();
  const transition = transitionStock(current.data, status, now);
  if ("error" in transition) return { ok: false, message: transition.error };
  await saveListingDocument(transition.listing, access.email, transition.summary);
  refreshCatalog(transition.listing.slug);
  return { ok: true, message: transition.summary };
}

export async function updateQuantityAction(id: string, quantity: number): Promise<ActionResult> {
  const access = await guard();
  if (isFailure(access)) return access;
  const current = await getListingById(id);
  if (current.status !== "ok" || !current.data) return { ok: false, message: "No se encontró la publicación." };
  const now = new Date().toISOString();
  const next = changeQuantity(current.data, quantity, now);
  if ("error" in next) return { ok: false, message: next.error };
  await saveListingDocument(next.listing, access.email, next.summary);
  refreshCatalog(next.listing.slug);
  return { ok: true, message: next.summary };
}

export async function saveImagesAction(id: string, images: ListingImage[]): Promise<ActionResult> {
  const access = await guard();
  if (isFailure(access)) return access;
  const current = await getListingById(id);
  if (current.status !== "ok" || !current.data) return { ok: false, message: "No se encontró la publicación." };
  const removed = current.data.images.filter(
    (image) => image.storagePath && !images.some((next) => next.storagePath === image.storagePath),
  );
  for (const image of removed) await deleteStoragePath(image.storagePath);
  const saved = await updateListingImages(id, images, access.email);
  if (!saved.ok) return { ok: false, message: saved.message };
  refreshCatalog(current.data.slug);
  return { ok: true, message: "Las imágenes quedaron actualizadas." };
}

export async function archiveListingAction(id: string, archived: boolean): Promise<ActionResult> {
  const access = await guard();
  if (isFailure(access)) return access;
  const result = await setArchived(id, archived, access.email);
  if (!result.ok) return result;
  refreshCatalog();
  return { ok: true, message: archived ? "La publicación se archivó." : "La publicación volvió al listado." };
}

export async function saveBusinessAction(input: unknown): Promise<ActionResult> {
  const access = await guard();
  if (isFailure(access)) return access;
  const parsed = businessFormSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Revisá la configuración." };
  const phone = parsed.data.whatsappPhone.replace(/\D/g, "");
  const business: BusinessSettings = {
    ...defaultBusiness(),
    ...(await getBusiness()).data,
    name: parsed.data.name,
    description: parsed.data.description,
    instagramUrl: parsed.data.instagramUrl,
    whatsappPhone: phone || null,
    location: parsed.data.location,
    address: parsed.data.address || null,
    hours: parsed.data.hours || null,
    paymentsInfo: parsed.data.paymentsInfo || null,
    warrantyInfo: parsed.data.warrantyInfo || null,
    seoTitle: parsed.data.seoTitle,
    seoDescription: parsed.data.seoDescription,
  };
  await writeSettings("business", business, "Se actualizó la configuración del negocio.", access.email);
  refreshCatalog();
  return { ok: true, message: "La configuración quedó guardada." };
}

export async function savePricingAction(input: unknown, recalculate: boolean): Promise<ActionResult> {
  const access = await guard();
  if (isFailure(access)) return access;
  const parsed = pricingFormSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Revisá la cotización." };
  const rate = parseLooseDecimalToCents(parsed.data.usdRate);
  const surcharge = parseLooseDecimalToCents(parsed.data.surchargePercent);
  if (rate == null || rate <= 0 || surcharge == null || surcharge < 0) {
    return { ok: false, message: "La cotización o el recargo no son válidos." };
  }
  const rateOf = (value: string) => {
    if (!value.trim()) return null;
    const parsedRate = parseLooseDecimalToCents(value);
    return parsedRate;
  };
  const pricing: PricingSettings = {
    usdRateScaled: rate,
    surchargeBps: surcharge,
    priceDisclaimer: parsed.data.priceDisclaimer,
    plans: [
      { count: 3, enabled: parsed.data.plan3, globalRateBps: rateOf(parsed.data.rate3) },
      { count: 6, enabled: parsed.data.plan6, globalRateBps: rateOf(parsed.data.rate6) },
      { count: 9, enabled: parsed.data.plan9, globalRateBps: rateOf(parsed.data.rate9) },
      { count: 12, enabled: parsed.data.plan12, globalRateBps: rateOf(parsed.data.rate12) },
    ],
  };
  await writeSettings("pricing", pricing, "Se actualizó la cotización y el recargo comercial.", access.email);

  if (recalculate) {
    const listings = await listListings("admin");
    if (listings.status !== "ok") return { ok: false, message: listings.message ?? "No se pudieron recalcular los precios." };
    for (const listing of listings.data) {
      if (listing.archived || listing.priceMode !== "automatico") continue;
      const prices = computeAutomaticPrices(listing.priceUsdCents, pricing.usdRateScaled, pricing.surchargeBps);
      if (prices.cashArsCents === listing.cashArsCents && prices.listArsCents === listing.listArsCents) continue;
      const next: Listing = { ...listing, ...prices, updatedAt: new Date().toISOString() };
      await saveListingDocument(next, access.email, `Precio automático recalculado en ${next.internalCode}.`);
    }
  }

  refreshCatalog();
  return {
    ok: true,
    message: recalculate
      ? "Cotización guardada. Se recalcularon los precios automáticos."
      : "Cotización guardada. Los precios manuales no se modificaron.",
  };
}

export async function saveContentAction(input: {
  home: HomeContent;
  about: AboutContent;
  faq: FaqItem[];
  conditions: ConditionsContent;
}): Promise<ActionResult> {
  const access = await guard();
  if (isFailure(access)) return access;
  const text = contentTextSchema.safeParse({
    heroTitle: input.home.hero.title,
    heroSubtitle: input.home.hero.subtitle,
    heroPrimaryLabel: input.home.hero.primaryCtaLabel,
    heroSecondaryLabel: input.home.hero.secondaryCtaLabel,
    featuredTitle: input.home.featuredTitle,
    featuredSubtitle: input.home.featuredSubtitle,
    benefitsTitle: input.home.benefitsTitle,
    incomingTitle: input.home.incomingTitle,
    incomingSubtitle: input.home.incomingSubtitle,
    finalTitle: input.home.finalCtaTitle,
    finalSubtitle: input.home.finalCtaSubtitle,
    finalLabel: input.home.finalCtaLabel,
    aboutTitle: input.about.title,
    aboutBody: input.about.paragraphs.join("\n\n"),
    conditions: input.conditions.body,
  });
  if (!text.success) return { ok: false, message: text.error.issues[0]?.message ?? "Revisá los textos." };
  const testimonials: Testimonial[] = input.home.testimonials.filter((item) => item.quote.trim() && item.author.trim());
  await writeCms("home", { ...input.home, testimonials }, access.email);
  await writeCms("about", input.about, access.email);
  await writeCms("faq", { items: input.faq.filter((item) => item.question.trim() && item.answer.trim()) }, access.email);
  await writeCms("conditions", input.conditions, access.email);
  refreshCatalog();
  return { ok: true, message: "El contenido de la web quedó actualizado." };
}

export async function importInventoryAction(csv: string, strategy: "skip" | "update"): Promise<ActionResult> {
  const access = await guard();
  if (isFailure(access)) return access;
  const { parseInventoryCsv } = await import("@/lib/csv");
  const parsed = parseInventoryCsv(csv);
  if (parsed.rows.length === 0) {
    return { ok: false, message: parsed.invalid[0]?.reason ?? "El archivo no tiene publicaciones válidas." };
  }
  const existing = await listListings("admin");
  if (existing.status !== "ok") return { ok: false, message: existing.message ?? "No se pudo leer el inventario." };
  const plan = classifyImport(parsed.rows, existing.data.map((item) => item.id));
  let created = 0;
  let updated = 0;
  let skipped = 0;
  const now = new Date().toISOString();
  let index = existing.data.length;

  for (const item of plan) {
    if (item.action === "invalid") {
      skipped += 1;
      continue;
    }
    if (item.action === "duplicate") {
      if (strategy === "skip") {
        skipped += 1;
        continue;
      }
      const current = existing.data.find((listing) => listing.id === item.row.id);
      if (!current) continue;
      const merged = mergeImportedListing(current, item.row, now);
      await saveListingDocument(merged, access.email, `Importación actualizó ${merged.internalCode}.`);
      updated += 1;
      continue;
    }
    const listing = rowToListing(item.row, index, now, "importacion-csv");
    index += 1;
    await saveListingDocument(listing, access.email, `Importación creó ${listing.internalCode}.`);
    created += 1;
  }

  refreshCatalog();
  return {
    ok: true,
    message: `Importación lista. Nuevas: ${created}. Actualizadas: ${updated}. Omitidas: ${skipped}. Filas inválidas: ${parsed.invalid.length}.`,
  };
}
