import { randomUUID } from "node:crypto";

import { getFirestore } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import sharp from "sharp";

import { getAdminApp } from "@/lib/firebase/admin-app";
import { getListingById, publicStorageUrl, storageBucket } from "@/lib/firebase/store";
import { readAdminSession } from "@/server/session";
import type { ListingImage } from "@/types/domain";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const session = await readAdminSession();
  if (!session) return NextResponse.json({ message: "No autorizado." }, { status: 401 });

  const form = await request.formData();
  const file = form.get("file");
  const listingId = String(form.get("listingId") ?? "");
  const alt = String(form.get("alt") ?? "").slice(0, 180);
  if (!(file instanceof File)) return NextResponse.json({ message: "Elegí una imagen." }, { status: 400 });
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    return NextResponse.json({ message: "Usá JPG, PNG o WebP." }, { status: 400 });
  }
  if (file.size > 8 * 1024 * 1024) return NextResponse.json({ message: "La imagen supera 8 MB." }, { status: 400 });

  const listing = await getListingById(listingId);
  if (!listing.data) return NextResponse.json({ message: "Primero guardá la publicación." }, { status: 404 });

  try {
    const imageId = randomUUID();
    const path = `catalog/${listingId}/${imageId}.webp`;
    const output = await sharp(Buffer.from(await file.arrayBuffer()))
      .rotate()
      .resize({ width: 1600, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
    const token = randomUUID();
    await storageBucket().file(path).save(output, {
      contentType: "image/webp",
      metadata: { metadata: { firebaseStorageDownloadTokens: token } },
    });

    const image: ListingImage = {
      id: imageId,
      url: publicStorageUrl(path, token),
      alt: alt || `Fotografía de ${listing.data.modelName}`,
      kind: "actual",
      isCover: listing.data.images.every((item) => item.kind !== "actual"),
      order: listing.data.images.length,
      storagePath: path,
      source: "Fotografía cargada desde el panel de Mundo Apple.",
      pendingReplacement: false,
    };

    const database = getFirestore(getAdminApp());
    await database.runTransaction(async (transaction) => {
      const ref = database.collection("listings").doc(listingId);
      const snapshot = await transaction.get(ref);
      const current = (snapshot.data()?.images ?? []) as ListingImage[];
      const next = image.isCover ? current.map((item) => ({ ...item, isCover: false })) : current;
      transaction.update(ref, { images: [...next, image], updatedAt: new Date().toISOString() });
    });

    return NextResponse.json({ image });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo guardar la imagen.";
    return NextResponse.json({ message }, { status: 500 });
  }
}
