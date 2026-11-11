import { NextResponse } from "next/server";

import { isSameOrigin } from "@/lib/auth-claims";
import { createAdminSession } from "@/server/session";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!isSameOrigin(origin, host)) {
    return NextResponse.json({ message: "Origen no permitido." }, { status: 403 });
  }

  const body = (await request.json().catch(() => null)) as { idToken?: string } | null;
  if (!body?.idToken) return NextResponse.json({ message: "Falta el token de acceso." }, { status: 400 });

  try {
    const result = await createAdminSession(body.idToken);
    if (!result.ok) return NextResponse.json({ message: result.message }, { status: result.status });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ message: "No se pudo validar el ingreso." }, { status: 401 });
  }
}
