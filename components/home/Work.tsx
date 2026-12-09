/**
 * Work — the "Selected work" section of the home page: the heading and the reels showcase live together in Reels.tsx.
 * (The Kalrav case has its own page, /work/kalrav.)
 */

import { Reels } from "./Reels";
import type { Reel } from "@/content/reels";

export function Work({ reels }: { reels?: Reel[] }) {
  return (
    <div id="work">
      <Reels items={reels} />
    </div>
  );
}
