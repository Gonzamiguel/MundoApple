import { NextResponse } from "next/server";

import { clearAdminSession } from "@/server/session";

export const runtime = "nodejs";

export async function POST(request: Request) {
  await clearAdminSession();
  return NextResponse.redirect(new URL("/admin/login", request.url), { status: 303 });
}
