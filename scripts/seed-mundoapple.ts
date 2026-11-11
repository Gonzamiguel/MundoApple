import { getFirestore } from "firebase-admin/firestore";

import { INITIAL_INVENTORY_CSV } from "../src/data/initial-inventory";
import {
  defaultAbout,
  defaultBusiness,
  defaultConditions,
  defaultFaq,
  defaultHome,
  defaultPricing,
} from "../src/features/cms/defaults";
import { modelFromListing, rowToListing, variantFromListing } from "../src/features/catalog/map-listing";
import { parseInventoryCsv } from "../src/lib/csv";
import { seedDecision } from "../src/lib/duplicates";
import { getAdminApp, isAdminConfigured } from "../src/lib/firebase/admin-app";

async function main() {
  const force = process.argv.includes("--update");
  if (!isAdminConfigured()) {
    console.error("Faltan FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL y FIREBASE_PRIVATE_KEY, o el emulador.");
    process.exit(1);
  }

  const parsed = parseInventoryCsv(INITIAL_INVENTORY_CSV);
  if (parsed.rows.length !== 20 || parsed.invalid.length > 0) {
    console.error("La planilla inicial no produjo 20 publicaciones válidas.");
    process.exit(1);
  }

  const db = getFirestore(getAdminApp());
  const now = new Date().toISOString();
  let written = 0;
  let skipped = 0;

  for (const [index, row] of parsed.rows.entries()) {
    const listing = rowToListing(row, index, now);
    const ref = db.collection("listings").doc(listing.id);
    const current = await ref.get();
    if (seedDecision(current.exists, force) === "skip") {
      skipped += 1;
    } else {
      const createdAt = current.exists ? String(current.data()?.createdAt ?? now) : now;
      await ref.set({ ...listing, createdAt, updatedAt: now });
      written += 1;
    }

    const modelRef = db.collection("deviceModels").doc(listing.modelId);
    const model = await modelRef.get();
    if (seedDecision(model.exists, force) === "write") {
      await modelRef.set(modelFromListing(listing, now));
    }

    const variantRef = db.collection("variants").doc(listing.variantId);
    const variant = await variantRef.get();
    if (seedDecision(variant.exists, force) === "write") {
      await variantRef.set(variantFromListing(listing, now));
    }
  }

  const settings = [
    ["business", defaultBusiness()],
    ["pricing", defaultPricing()],
  ] as const;
  for (const [id, data] of settings) {
    const ref = db.collection("settings").doc(id);
    const snap = await ref.get();
    if (seedDecision(snap.exists, force) === "write") await ref.set(data);
  }

  const content = [
    ["home", defaultHome()],
    ["about", defaultAbout()],
    ["faq", { items: defaultFaq() }],
    ["conditions", defaultConditions()],
  ] as const;
  for (const [id, data] of content) {
    const ref = db.collection("cms").doc(id);
    const snap = await ref.get();
    if (seedDecision(snap.exists, force) === "write") await ref.set(data);
  }

  if (written > 0) {
    await db.collection("activity").add({
      at: now,
      type: "import",
      summary: `Carga inicial de noviembre 2026: ${written} publicaciones escritas y ${skipped} conservadas.`,
      listingId: null,
      actor: "seed",
    });
  }

  console.log(`Listo. Escritas: ${written}. Conservadas: ${skipped}. Total de la planilla: ${parsed.rows.length}.`);
  if (!force) console.log("Las publicaciones ya editadas no se pisaron. Para reemplazarlas, ejecutá npm run seed -- --update.");
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
