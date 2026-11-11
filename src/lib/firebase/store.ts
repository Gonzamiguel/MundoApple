import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";
import { randomUUID } from "node:crypto";

import {
  defaultAbout,
  defaultBusiness,
  defaultConditions,
  defaultFaq,
  defaultHome,
  defaultPricing,
} from "@/features/cms/defaults";
import { modelFromListing, variantFromListing } from "@/features/catalog/map-listing";
import { getAdminApp, isAdminConfigured } from "@/lib/firebase/admin-app";
import { isVisibleOnPublicSite } from "@/lib/stock";
import type {
  AboutContent,
  ActivityEntry,
  AnalyticsEvent,
  BusinessSettings,
  ConditionsContent,
  DataResult,
  FaqItem,
  HomeContent,
  Listing,
  PricingSettings,
  SaleRecord,
} from "@/types/domain";

function withListingDefaults(listing: Listing): Listing {
  return { ...listing, costUsdCents: listing.costUsdCents ?? null, costArsCents: listing.costArsCents ?? null };
}

function database(): Firestore {
  return getFirestore(getAdminApp());
}

function errorMessage(error: unknown) {
  if (error instanceof Error && error.message) return error.message;
  return "No se pudo conectar con Firebase.";
}

async function readDoc<T>(collection: string, id: string, fallback: T): Promise<DataResult<T>> {
  if (!isAdminConfigured()) return { status: "unconfigured", data: fallback };
  try {
    const snapshot = await database().collection(collection).doc(id).get();
    if (!snapshot.exists) return { status: "ok", data: fallback };
    return { status: "ok", data: snapshot.data() as T };
  } catch (error) {
    return { status: "error", data: fallback, message: errorMessage(error) };
  }
}

export async function getBusiness() {
  return readDoc<BusinessSettings>("settings", "business", defaultBusiness());
}

export async function getPricing() {
  return readDoc<PricingSettings>("settings", "pricing", defaultPricing());
}

export async function getHomeContent() {
  return readDoc<HomeContent>("cms", "home", defaultHome());
}

export async function getAboutContent() {
  return readDoc<AboutContent>("cms", "about", defaultAbout());
}

export async function getFaqContent() {
  return readDoc<{ items: FaqItem[] }>("cms", "faq", { items: defaultFaq() });
}

export async function getConditionsContent() {
  return readDoc<ConditionsContent>("cms", "conditions", defaultConditions());
}

export async function listListings(scope: "public" | "admin"): Promise<DataResult<Listing[]>> {
  if (!isAdminConfigured()) return { status: "unconfigured", data: [] };
  try {
    const snapshot = await database().collection("listings").get();
    const listings = snapshot.docs.map((doc) => withListingDefaults({ ...(doc.data() as Listing), id: doc.id }));
    const visible =
      scope === "admin"
        ? listings
        : listings.filter((listing) => isVisibleOnPublicSite(listing) && listing.stockStatus !== "vendido");
    visible.sort((a, b) => a.priority - b.priority || a.internalCode.localeCompare(b.internalCode));
    return { status: "ok", data: visible };
  } catch (error) {
    return { status: "error", data: [], message: errorMessage(error) };
  }
}

export async function getListingById(id: string): Promise<DataResult<Listing | null>> {
  if (!isAdminConfigured()) return { status: "unconfigured", data: null };
  try {
    const snapshot = await database().collection("listings").doc(id).get();
    if (!snapshot.exists) return { status: "ok", data: null };
    return { status: "ok", data: withListingDefaults({ ...(snapshot.data() as Listing), id: snapshot.id }) };
  } catch (error) {
    return { status: "error", data: null, message: errorMessage(error) };
  }
}

export async function getPublicListingBySlug(slug: string): Promise<DataResult<Listing | null>> {
  const result = await listListings("admin");
  if (result.status !== "ok") return { status: result.status, data: null, message: result.message };
  const listing =
    result.data.find((item) => item.slug === slug && isVisibleOnPublicSite(item)) ?? null;
  return { status: "ok", data: listing };
}

export async function saveListingDocument(listing: Listing, actor: string, summary: string) {
  const db = database();
  const now = listing.updatedAt;
  const batch = db.batch();
  batch.set(db.collection("listings").doc(listing.id), listing);
  batch.set(db.collection("deviceModels").doc(listing.modelId), modelFromListing(listing, now));
  batch.set(db.collection("variants").doc(listing.variantId), variantFromListing(listing, now));
  batch.set(db.collection("activity").doc(randomUUID()), {
    id: "",
    at: now,
    type: summary.toLowerCase().includes("stock") ? "stock" : summary.toLowerCase().includes("precio") ? "price" : "content",
    summary,
    listingId: listing.id,
    actor,
  } satisfies ActivityEntry);
  await batch.commit();

  const siblings = await db.collection("listings").where("modelId", "==", listing.modelId).get();
  const specBatch = db.batch();
  let pending = 0;
  siblings.docs.forEach((doc) => {
    if (doc.id === listing.id) return;
    specBatch.update(doc.ref, { specs: listing.specs, updatedAt: now });
    pending += 1;
  });
  if (pending > 0) await specBatch.commit();
}

export async function setArchived(id: string, archived: boolean, actor: string) {
  const current = await getListingById(id);
  if (current.status !== "ok" || !current.data) return { ok: false as const, message: "No se encontró la publicación." };
  const now = new Date().toISOString();
  const listing: Listing = {
    ...current.data,
    archived,
    published: archived ? false : current.data.published,
    updatedAt: now,
  };
  await saveListingDocument(
    listing,
    actor,
    archived ? `Se archivó ${listing.internalCode}.` : `Se restauró ${listing.internalCode}.`,
  );
  return { ok: true as const };
}

export async function listSales(): Promise<DataResult<SaleRecord[]>> {
  if (!isAdminConfigured()) return { status: "unconfigured", data: [] };
  try {
    const snapshot = await database().collection("sales").get();
    const sales = snapshot.docs
      .map((doc) => ({ ...(doc.data() as SaleRecord), id: doc.id }))
      .sort((a, b) => b.soldAt.localeCompare(a.soldAt));
    return { status: "ok", data: sales };
  } catch (error) {
    return { status: "error", data: [], message: errorMessage(error) };
  }
}

export async function commitSale(listing: Listing, sale: SaleRecord, actor: string, summary: string) {
  const db = database();
  const batch = db.batch();
  batch.set(db.collection("listings").doc(listing.id), listing);
  batch.set(db.collection("sales").doc(sale.id), sale);
  batch.set(db.collection("activity").doc(randomUUID()), {
    id: "",
    at: listing.updatedAt,
    type: "stock",
    summary,
    listingId: listing.id,
    actor,
  } satisfies ActivityEntry);
  await batch.commit();
}

export async function getSaleById(id: string): Promise<SaleRecord | null> {
  const snapshot = await database().collection("sales").doc(id).get();
  if (!snapshot.exists) return null;
  return { ...(snapshot.data() as SaleRecord), id: snapshot.id };
}

export async function commitSaleUpdate(listing: Listing, sale: SaleRecord, actor: string, summary: string) {
  const db = database();
  const batch = db.batch();
  batch.set(db.collection("listings").doc(listing.id), listing);
  batch.set(db.collection("sales").doc(sale.id), sale);
  batch.set(db.collection("activity").doc(randomUUID()), {
    id: "",
    at: listing.updatedAt,
    type: "stock",
    summary,
    listingId: listing.id,
    actor,
  } satisfies ActivityEntry);
  await batch.commit();
}

export async function writeSettings<T>(id: "business" | "pricing", data: T, summary: string, actor: string) {
  const db = database();
  const now = new Date().toISOString();
  const batch = db.batch();
  batch.set(db.collection("settings").doc(id), data as object);
  batch.set(db.collection("activity").doc(randomUUID()), {
    id: "",
    at: now,
    type: "settings",
    summary,
    listingId: null,
    actor,
  } satisfies ActivityEntry);
  await batch.commit();
}

export async function writeCms(id: "home" | "about" | "faq" | "conditions", data: object, actor: string) {
  const db = database();
  const now = new Date().toISOString();
  const batch = db.batch();
  batch.set(db.collection("cms").doc(id), data);
  batch.set(db.collection("activity").doc(randomUUID()), {
    id: "",
    at: now,
    type: "content",
    summary: `Se actualizó el contenido ${id}.`,
    listingId: null,
    actor,
  } satisfies ActivityEntry);
  await batch.commit();
}

export async function listActivity(limit = 12): Promise<DataResult<ActivityEntry[]>> {
  if (!isAdminConfigured()) return { status: "unconfigured", data: [] };
  try {
    const snapshot = await database().collection("activity").orderBy("at", "desc").limit(limit).get();
    return {
      status: "ok",
      data: snapshot.docs.map((doc) => ({ ...(doc.data() as ActivityEntry), id: doc.id })),
    };
  } catch (error) {
    return { status: "error", data: [], message: errorMessage(error) };
  }
}

export async function listEvents(limit = 500): Promise<DataResult<AnalyticsEvent[]>> {
  if (!isAdminConfigured()) return { status: "unconfigured", data: [] };
  try {
    const snapshot = await database().collection("events").orderBy("createdAt", "desc").limit(limit).get();
    return {
      status: "ok",
      data: snapshot.docs.map((doc) => ({ ...(doc.data() as AnalyticsEvent), id: doc.id })),
    };
  } catch (error) {
    return { status: "error", data: [], message: errorMessage(error) };
  }
}

export async function recordEvent(event: Omit<AnalyticsEvent, "id" | "createdAt">) {
  if (!isAdminConfigured()) return;
  await database()
    .collection("events")
    .doc(randomUUID())
    .set({ ...event, createdAt: new Date().toISOString() });
}

export async function updateListingImages(id: string, images: Listing["images"], actor: string) {
  const current = await getListingById(id);
  if (current.status !== "ok" || !current.data) return { ok: false as const, message: "No se encontró la publicación." };
  const listing: Listing = { ...current.data, images, updatedAt: new Date().toISOString() };
  await saveListingDocument(listing, actor, `Se actualizaron las imágenes de ${listing.internalCode}.`);
  return { ok: true as const, listing };
}

export function storageBucket() {
  const bucketName = process.env.FIREBASE_STORAGE_BUCKET;
  if (!bucketName) throw new Error("Falta FIREBASE_STORAGE_BUCKET.");
  return getStorage(getAdminApp()).bucket(bucketName);
}

export async function deleteStoragePath(path: string | null) {
  if (!path) return;
  try {
    await storageBucket().file(path).delete({ ignoreNotFound: true });
  } catch {
    // La foto puede haber quedado sin archivo. La referencia igual se quita de la ficha.
  }
}

export function publicStorageUrl(path: string, token: string) {
  const bucket = process.env.FIREBASE_STORAGE_BUCKET;
  const emulator = process.env.FIREBASE_STORAGE_EMULATOR_HOST;
  const encoded = encodeURIComponent(path);
  if (emulator) {
    const host = emulator.startsWith("http") ? emulator : `http://${emulator}`;
    return `${host}/v0/b/${bucket}/o/${encoded}?alt=media&token=${token}`;
  }
  return `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encoded}?alt=media&token=${token}`;
}
