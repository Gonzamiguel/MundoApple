import "server-only";

import { getAuth } from "firebase-admin/auth";
import { cookies } from "next/headers";

import { getAdminApp, isAdminConfigured } from "@/lib/firebase/admin-app";
import { isAdminClaim } from "@/lib/auth-claims";

export const SESSION_COOKIE = "__session";
const FIVE_DAYS_MS = 60 * 60 * 24 * 5 * 1000;

export async function createAdminSession(idToken: string) {
  if (!isAdminConfigured()) {
    return { ok: false as const, status: 503, message: "Firebase Admin no está configurado en el servidor." };
  }
  const auth = getAuth(getAdminApp());
  const decoded = await auth.verifyIdToken(idToken);
  if (!isAdminClaim(decoded)) {
    return {
      ok: false as const,
      status: 403,
      message: "Esta cuenta no tiene permiso de administración. Hay que asignarle el rol desde el script seguro.",
    };
  }
  const session = await auth.createSessionCookie(idToken, { expiresIn: FIVE_DAYS_MS });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, session, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: FIVE_DAYS_MS / 1000,
  });
  return { ok: true as const, email: decoded.email ?? "Administrador" };
}

export async function readAdminSession() {
  if (!isAdminConfigured()) return null;
  const jar = await cookies();
  const value = jar.get(SESSION_COOKIE)?.value;
  if (!value) return null;
  try {
    const decoded = await getAuth(getAdminApp()).verifySessionCookie(value, true);
    if (!isAdminClaim(decoded)) return null;
    return decoded;
  } catch {
    return null;
  }
}

export async function clearAdminSession() {
  const jar = await cookies();
  const value = jar.get(SESSION_COOKIE)?.value;
  if (value && isAdminConfigured()) {
    try {
      const decoded = await getAuth(getAdminApp()).verifySessionCookie(value, false);
      await getAuth(getAdminApp()).revokeRefreshTokens(decoded.uid);
    } catch {
      // La cookie se borra igual si el token ya no es válido.
    }
  }
  jar.delete(SESSION_COOKIE);
}
