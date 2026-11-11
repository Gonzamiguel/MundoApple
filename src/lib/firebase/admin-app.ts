import { cert, getApps, initializeApp, type App } from "firebase-admin/app";

function privateKey() {
  const value = process.env.FIREBASE_PRIVATE_KEY;
  if (!value) return undefined;
  return value.replace(/^"|"$/g, "").replace(/\\n/g, "\n");
}

export function isAdminConfigured() {
  if (process.env.FIRESTORE_EMULATOR_HOST) return true;
  return Boolean(process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_CLIENT_EMAIL && privateKey());
}

export function getAdminApp(): App {
  const current = getApps()[0];
  if (current) return current;

  if (process.env.FIRESTORE_EMULATOR_HOST) {
    return initializeApp({
      projectId: process.env.FIREBASE_PROJECT_ID || "demo-mundo-apple",
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
    });
  }

  const key = privateKey();
  if (!process.env.FIREBASE_PROJECT_ID || !process.env.FIREBASE_CLIENT_EMAIL || !key) {
    throw new Error("Firebase Admin no está configurado.");
  }

  return initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: key,
    }),
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  });
}
