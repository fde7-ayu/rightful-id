import { NextResponse } from "next/server";
import { config } from "@/lib/config";
import { clearSession } from "@/lib/session";

export const dynamic = "force-dynamic";

/** Clears the local session cookie and returns to the landing page. */
export async function POST(request: Request) {
  await clearSession();
  return NextResponse.redirect(new URL("/", config.publicOrigin), 302);
}

export async function GET(request: Request) {
  await clearSession();
  return NextResponse.redirect(new URL("/", config.publicOrigin), 302);
}
