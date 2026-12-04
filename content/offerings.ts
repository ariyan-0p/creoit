/**
 * Offerings — content/offerings.ts
 *
 * The individual things a visitor can add to their list on the home page ("Pick what you need").
 * They sit under the six service groups in content/services.ts. The first four are what the page
 * teases before you scroll, so keep the most-asked-for ones at the top. Titles stay under 40
 * characters: they are sent with the enquiry.
 */

export type Offering = {
  id: string;
  title: string;
  group: "Branding" | "Content" | "Performance" | "Digital" | "Experiences" | "Growth";
  blurb: string;
};

export const offerings: Offering[] = [
  { id: "video-editing", title: "Video Editing", group: "Content", blurb: "Raw footage cut into films and reels with rhythm, the edit that makes people stop scrolling." },
  { id: "reels-films", title: "Reels & Films", group: "Content", blurb: "Short-form and brand films made to be watched, not skipped." },
  { id: "brand-identity", title: "Brand Identity", group: "Branding", blurb: "Logo, colour, type and the system that holds them together." },
  { id: "social-media", title: "Social Media", group: "Content", blurb: "Planning, posting and community, every day of the month." },
  { id: "videography", title: "Videography", group: "Content", blurb: "Cinematic shoots, lit, framed and directed on location." },
  { id: "photography", title: "Photography", group: "Content", blurb: "Product, people and place, shot to look like you." },
  { id: "creative-campaigns", title: "Creative Campaigns", group: "Content", blurb: "One big idea, carried across every channel." },
  { id: "brand-strategy", title: "Brand Strategy", group: "Branding", blurb: "Who you are, who you are for, and why they should care." },
  { id: "meta-ads", title: "Meta Ads", group: "Performance", blurb: "Instagram and Facebook ads built to be measured and scaled." },
  { id: "google-ads", title: "Google Ads", group: "Performance", blurb: "Be the answer when people are already searching." },
  { id: "lead-generation", title: "Lead Generation", group: "Performance", blurb: "A steady flow of people who actually want to talk to you." },
  { id: "website-development", title: "Website Development", group: "Digital", blurb: "A site that works as hard as your best salesperson." },
  { id: "seo", title: "SEO", group: "Digital", blurb: "Get found by the people who are looking for you." },
  { id: "event-marketing", title: "Event Marketing", group: "Experiences", blurb: "Events people talk about long after they are over." },
  { id: "brand-activations", title: "Brand Activations", group: "Experiences", blurb: "Bring the brand into the real world, where people can feel it." },
  { id: "influencer-marketing", title: "Influencer Marketing", group: "Experiences", blurb: "The right voices, saying the right thing, to the right crowd." },
  { id: "artist-management", title: "Artist Management", group: "Experiences", blurb: "Bookings, brand and growth for artists and performers." },
  { id: "marketing-strategy", title: "Marketing Strategy", group: "Growth", blurb: "A clear plan that compounds over time instead of adding noise." },
  { id: "brand-consulting", title: "Brand Consulting", group: "Growth", blurb: "A sharp outside view when you need to decide what is next." },
];
