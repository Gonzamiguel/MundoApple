import { NextResponse } from "next/server";

import { isSameOrigin } from "@/lib/auth-claims";
import { recordEvent } from "@/lib/firebase/store";

export const runtime = "nodejs";

const TYPES = ["product_view", "whatsapp_click", "instagram_click"] as const;

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (origin && !isSameOrigin(origin, host)) {
    return NextResponse.json({ ok: false }, { status: 403 });
  }

  const body = (await request.json().catch(() => null)) as { type?: string; listingId?: unknown; path?: unknown } | null;
  if (!body || !TYPES.includes(body.type as (typeof TYPES)[number])) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const listingId = typeof body.listingId === "string" && /^[A-Za-z0-9_-]{1,40}$/.test(body.listingId) ? body.listingId : null;
  const path = typeof body.path === "string" ? body.path.slice(0, 180) : "/";

  try {
    await recordEvent({ type: body.type as (typeof TYPES)[number], listingId, path });
  } catch {
    return NextResponse.json({ ok: false }, { status: 202 });
  }
  return NextResponse.json({ ok: true });
}
