/**
 * POST /api/revalidate — the CREOIT API calls this when a website brand changes, so the home page's Brands section
 * refreshes straight away. Needs the shared secret (REVALIDATE_SECRET) in the x-revalidate-secret header.
 */

import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const secret = process.env.REVALIDATE_SECRET ?? "";
  const given = req.headers.get("x-revalidate-secret") ?? "";
  const a = Buffer.from(secret);
  const b = Buffer.from(given);
  if (secret.length < 16 || a.length !== b.length || !timingSafeEqual(a, b)) {
    return Response.json({ ok: false }, { status: 401 });
  }
  revalidateTag("brands", { expire: 0 });
  return Response.json({ ok: true });
}
