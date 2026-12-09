/**
 * Reels for the home page: the published reels from the CREOIT API (managed in the admin under "Website Reels").
 * Fetched on the server and cached with the tag "reels": the API pings /api/revalidate when anything changes, and the cache also expires
 * by itself after a minute, so a publish, reorder, rename or unpublish shows without rebuilding the site. If the API is unreachable, or
 * nothing is published, the list is empty and the page shows its demo reels instead.
 */

import type { Reel } from "@/content/reels";

type ApiReel = { id: string; title: string; tag: string | null; views: string | null; duration: string; video: string; poster: string };

const API = (process.env.BRANDS_API_URL ?? "https://api.creoit.in").replace(/\/$/, "");

export async function getReels(): Promise<Reel[]> {
  try {
    const res = await fetch(`${API}/v1/public/reels`, { next: { revalidate: 60, tags: ["reels"] }, signal: AbortSignal.timeout(4000) });
    if (!res.ok) return [];
    const json = (await res.json()) as { reels?: ApiReel[] };
    return (json.reels ?? []).map((r) => ({ id: r.id, title: r.title, tag: r.tag ?? "Reel", src: r.video, poster: r.poster, duration: r.duration, views: r.views ?? undefined }));
  } catch {
    return [];
  }
}
