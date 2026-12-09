/**
 * Reels — content/reels.ts
 *
 * The shape of a reel, and the DEMO reels. Real reels are not kept here: they are uploaded, ordered and published in the admin
 * ("Website Reels") and read by lib/reels.ts. The demo reels below (animated brand-colour art, no footage) stand in on the website
 * until the first real reel is published, then they disappear.
 */

export type Reel = {
  id: string;
  title: string;
  /** small label under the title, e.g. "Music video" or "Teaser" */
  tag: string;
  /** the video address (from the API). Left out only for demo reels */
  src?: string;
  /** a still of the reel, shown before it plays and when autoplay is off */
  poster?: string;
  /** e.g. "0:18" */
  duration?: string;
  /** optional, e.g. "130K views": only put numbers you can stand behind */
  views?: string;
};

/** stand-ins shown until the first real reel is published: animated brand-colour art, no footage */
export const demoReels: Reel[] = [
  { id: "d1", title: "Music video", tag: "Demo reel", duration: "0:18" },
  { id: "d2", title: "Teaser", tag: "Demo reel", duration: "0:12" },
  { id: "d3", title: "Behind the scenes", tag: "Demo reel", duration: "0:15" },
  { id: "d4", title: "Campaign film", tag: "Demo reel", duration: "0:20" },
  { id: "d5", title: "Product story", tag: "Demo reel", duration: "0:14" },
  { id: "d6", title: "Event recap", tag: "Demo reel", duration: "0:16" },
];
