export function isAdminClaim(claims: object | null | undefined) {
  if (!claims || !("admin" in claims)) return false;
  return (claims as { admin?: unknown }).admin === true;
}

export function isSameOrigin(origin: string | null, host: string | null) {
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
