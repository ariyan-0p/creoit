/**
 * Reels — content/reels.ts
 *
 * The vertical films shown in the "Press play" showcase on the home page (inside Selected work). While this list is empty the
 * demo reels below stand in, so the design is visible; the moment a real reel is added here they are replaced.
 *
 * To add a reel:
 *   1. Export the video vertical (9:16), 720x1280 is plenty, H.264 mp4, ideally under 4 MB for 15-20 seconds.
 *      With ffmpeg:  ffmpeg -i in.mp4 -vf scale=720:-2 -c:v libx264 -crf 26 -preset slow -movflags +faststart public/reels/kalrav-01.mp4
 *      (add -an to drop the sound; leave it in if the reel should have sound in the full-screen player.)
 *   2. A still frame as the poster, 720 wide:  ffmpeg -i in.mp4 -frames:v 1 -vf scale=720:-2 public/reels/kalrav-01.jpg
 *   3. Add a line below.
 */

export type Reel = {
  id: string;
  title: string;
  /** small label under the title, e.g. "Music video" or "Teaser" */
  tag: string;
  /** path under /public, e.g. "/reels/kalrav-01.mp4". Leave out only for demo reels */
  src?: string;
  /** a still of the reel, shown before it plays and when autoplay is off */
  poster?: string;
  /** e.g. "0:18" */
  duration?: string;
  /** optional, e.g. "130K views": only put numbers you can stand behind */
  views?: string;
};

export const reels: Reel[] = [
  // { id: "kalrav-01", title: "Kalrav: the music video", tag: "Music video", src: "/reels/kalrav-01.mp4", poster: "/reels/kalrav-01.jpg", duration: "0:18", views: "130K+ views" },
];

/** stand-ins shown while `reels` above is empty: animated brand-colour art, no footage */
export const demoReels: Reel[] = [
  { id: "d1", title: "Music video", tag: "Demo reel", duration: "0:18" },
  { id: "d2", title: "Teaser", tag: "Demo reel", duration: "0:12" },
  { id: "d3", title: "Behind the scenes", tag: "Demo reel", duration: "0:15" },
  { id: "d4", title: "Campaign film", tag: "Demo reel", duration: "0:20" },
  { id: "d5", title: "Product story", tag: "Demo reel", duration: "0:14" },
  { id: "d6", title: "Event recap", tag: "Demo reel", duration: "0:16" },
];
