import { cleanupExpired } from "@/lib/server/cleanup";
import { safeEqual } from "@/lib/server/crypto";
import { getDb } from "@/lib/server/db";
import { getEnv } from "@/lib/server/env";

/**
 * Daily housekeeping, called by Vercel Cron (see vercel.json). Vercel sends
 * `Authorization: Bearer <CRON_SECRET>`; anything else gets a 401.
 */
export async function GET(request: Request) {
  const secret = getEnv().CRON_SECRET;
  const auth = request.headers.get("authorization") ?? "";
  if (!secret || !safeEqual(auth, `Bearer ${secret}`)) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  const removed = await cleanupExpired(getDb());
  return Response.json({ ok: true, removed });
}
