import { randomUUID } from "node:crypto";
import path from "node:path";

import { getFirestore } from "firebase-admin/firestore";
import sharp from "sharp";

import { getAdminApp, isAdminConfigured } from "../src/lib/firebase/admin-app";
import { publicStorageUrl, storageBucket } from "../src/lib/firebase/store";
import type { Listing, ListingImage } from "../src/types/domain";

const assets = "C:\\Users\\Gonzalo Miguel\\.cursor\\projects\\c-Users-Gonzalo-Miguel-Desktop-mundoApple\\assets";
const SOURCE = "Imagen ilustrativa genérica de referencia.";

const files: Record<string, string> = {
  "iPhone 12|Azul": "iphone-12-azul.jpg",
  "iPhone 12 Pro|Blanco": "iphone-12-pro-blanco.jpg",
  "iPhone 13 Pro|Verde": "iphone-13-pro-verde.jpg",
  "iPhone 13 Pro Max|Dorado": "iphone-13-pro-max-dorado.jpg",
  "iPhone 14 Pro|Negro": "iphone-14-pro-negro.jpg",
  "iPhone 15|Azul": "iphone-15-azul.jpg",
  "iPhone 15 Pro|Azul": "iphone-15-pro-azul.jpg",
  "iPhone 15 Pro|Negro": "iphone-15-pro-negro.jpg",
  "iPhone 15 Pro Max|Negro": "iphone-15-pro-max-negro.jpg",
  "iPhone 15 Pro Max|Azul": "iphone-15-pro-max-azul.jpg",
  "iPhone 16 Pro|Natural": "iphone-16-pro-natural.jpg",
  "iPhone 16 Pro Max|Desert": "iphone-16-pro-max-desert.jpg",
  "iPhone 17|Blanco": "iphone-17-blanco.jpg",
  "iPhone 17 Pro|Naranja": "iphone-17-pro-naranja.jpg",
  "iPhone 17 Pro|Azul": "iphone-17-pro-azul.jpg",
  "iPhone 17 Pro Max|Naranja": "iphone-17-pro-max-naranja.jpg",
  "iPhone 18 Pro|": "iphone-18-pro.jpg",
  "iPhone 18 Pro Max|Glaciar": "iphone-18-pro-max-glaciar.jpg",
};

function keyOf(listing: Listing) {
  return `${listing.modelName}|${listing.colorName ?? ""}`;
}

async function main() {
  if (!isAdminConfigured()) {
    console.error("Firebase Admin no está configurado.");
    process.exit(1);
  }

  const database = getFirestore(getAdminApp());
  const snapshot = await database.collection("listings").get();
  let updated = 0;

  for (const doc of snapshot.docs) {
    const listing = { ...(doc.data() as Listing), id: doc.id };
    if (listing.images.some((image) => image.kind === "actual" && image.url)) {
      console.log(`${listing.internalCode}: ya tiene foto real, se deja.`);
      continue;
    }
    if (listing.images.some((image) => image.source === SOURCE)) {
      console.log(`${listing.internalCode}: la referencia ya está cargada.`);
      continue;
    }
    const file = files[keyOf(listing)];
    if (!file) {
      console.log(`${listing.internalCode}: sin imagen para ${keyOf(listing)}.`);
      continue;
    }

    const imageId = randomUUID();
    const storagePath = `catalog/${listing.id}/${imageId}.webp`;
    const output = await sharp(path.join(assets, file)).rotate().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
    const token = randomUUID();
    await storageBucket().file(storagePath).save(output, {
      contentType: "image/webp",
      metadata: { metadata: { firebaseStorageDownloadTokens: token } },
    });

    const color = listing.colorName ? ` color ${listing.colorName}` : "";
    const placeholder: ListingImage = {
      id: imageId,
      url: publicStorageUrl(storagePath, token),
      alt: `Imagen ilustrativa de un ${listing.modelName}${color}. No es la fotografía de esta unidad.`,
      kind: "illustrative",
      isCover: true,
      order: 0,
      storagePath,
      source: SOURCE,
      pendingReplacement: true,
    };
    const images = [placeholder, ...listing.images.map((image, index) => ({ ...image, isCover: false, order: index + 1 }))];
    await doc.ref.update({ images, updatedAt: new Date().toISOString() });
    updated += 1;
    console.log(`${listing.internalCode}: referencia cargada.`);
  }

  console.log(`Listo. ${updated} equipos actualizados.`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
