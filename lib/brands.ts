/**
 * Brands for the home page: the published brands from the CREOIT API (managed in the admin under "Website Brands").
 * Fetched on the server and cached with the tag "brands": the API pings /api/revalidate when anything changes, and the cache
 * also expires by itself after a minute, so a publish, reorder, replace or unpublish shows without rebuilding the site.
 * If the API is unreachable the section simply hides (an empty list) rather than breaking the page.
 */

import type { Client } from "@/content/clients";

type ApiBrand = { name: string; tag: string | null; href: string | null; featured: boolean; logo: string; logoWidth: number; logoHeight: number };

const API = (process.env.BRANDS_API_URL ?? "https://api.creoit.in").replace(/\/$/, "");

export async function getBrands(): Promise<Client[]> {
  try {
    const res = await fetch(`${API}/v1/public/brands`, { next: { revalidate: 60, tags: ["brands"] }, signal: AbortSignal.timeout(4000) });
    if (!res.ok) return [];
    const json = (await res.json()) as { brands?: ApiBrand[] };
    return (json.brands ?? []).map((b) => ({
      name: b.name,
      logo: b.logo,
      logoWidth: b.logoWidth,
      logoHeight: b.logoHeight,
      tag: b.tag ?? undefined,
      href: b.href ?? undefined,
      priority: b.featured,
    }));
  } catch {
    return [];
  }
}
