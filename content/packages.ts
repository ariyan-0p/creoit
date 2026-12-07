/**
 * Monthly retainers — content/packages.ts
 *
 * From Creoit_Monthly_Retainer_Packages.pdf (1 December 2026, pages 1–4): three packages, the add-on Meta ads fee and the
 * individual service rate card. Prices are in INR. Keep the wording close to the PDF: it is what clients are quoted.
 */

/** v is the full wording; s is the one-line form for the compact phone card (leave it out when v is already short) */
export type Perk = { k: string; v: string; s?: string; on?: boolean };

export type Pack = {
  id: string;
  no: string;
  name: string;
  price: number;
  line: string;
  tag: string;
  reels: number;
  carousels: number;
  stories: number;
  /** stories given as a range (the PDF says 10–15): the rest are drawn as open slots */
  storiesMax?: number;
  storiesLabel: string;
  perks: Perk[];
};

export const packages: Pack[] = [
  {
    id: "essential",
    no: "01",
    name: "Essential",
    price: 25000,
    line: "Build your presence.",
    tag: "Core content",
    reels: 5,
    carousels: 6,
    stories: 10,
    storiesLabel: "10",
    perks: [
      { k: "Reporting & audit", v: "Once a month" },
      { k: "Client meetings", v: "2 per month: 1 virtual + 1 physical", s: "1 virtual + 1 physical" },
      { k: "Social media management", v: "Content scheduling, publishing and routine account management on agreed channels", s: "Agreed channels" },
      { k: "Google SEO", v: "Included (complimentary)", s: "Complimentary" },
      { k: "YouTube channel handling", v: "Not included; available as a paid add-on", s: "Paid add-on", on: false },
    ],
  },
  {
    id: "growth",
    no: "02",
    name: "Growth",
    price: 45000,
    line: "Become impossible to ignore.",
    tag: "Instagram + YouTube",
    reels: 8,
    carousels: 10,
    stories: 10,
    storiesMax: 15,
    storiesLabel: "10–15",
    perks: [
      { k: "Reporting & audit", v: "Every 15 days" },
      { k: "Client meetings", v: "3 per month: 2 virtual + 1 physical", s: "2 virtual + 1 physical" },
      { k: "Social media management", v: "Content scheduling and publishing across agreed platforms, including Instagram and YouTube", s: "Instagram + YouTube" },
      { k: "Brand optimization", v: "Monthly brand and profile optimization", s: "Monthly" },
      { k: "Google SEO", v: "Included (complimentary)", s: "Complimentary" },
    ],
  },
  {
    id: "premium",
    no: "03",
    name: "Premium",
    price: 65000,
    line: "Own your brand presence.",
    tag: "Dedicated contact",
    reels: 12,
    carousels: 10,
    stories: 15,
    storiesLabel: "15",
    perks: [
      { k: "Reporting & analysis", v: "Weekly" },
      { k: "Client meetings", v: "4 per month: 3 virtual + 1 physical", s: "3 virtual + 1 physical" },
      { k: "Social media management", v: "Content scheduling and publishing across agreed platforms", s: "Agreed platforms" },
      { k: "Brand optimization & SEO", v: "Monthly brand optimization + complimentary Google SEO", s: "Monthly + free SEO" },
      { k: "Google Business Profile", v: "Profile management and genuine review-building support", s: "Managed + reviews" },
      { k: "Offers & sales support", v: "Personalized offers and promotional campaign planning", s: "Campaign planning" },
      { k: "Dedicated point of contact", v: "One assigned team member for queries and coordination", s: "One team member" },
    ],
  },
];

/** the add-on that sits beside every retainer */
/** revised 5 Dec 2026 (was a flat ₹15,000 / month): now quoted "From ₹25,000 / month", always separate from the retainers and from ad spend */
export const metaAddon = {
  title: "Meta ads management / lead generation",
  price: 25000,
  from: true,
  unit: "month",
  note: "Separate for every retainer",
  spend: "Ad spend is paid directly to Meta and is not part of this fee.",
};

/** the individual service rate card (page 4) */
export const rateCard: { service: string; fee: string; from?: boolean }[] = [
  { service: "Google SEO", fee: "₹10,000 / month" },
  { service: "Brand / social profile optimization", fee: "₹5,000 / month" },
  { service: "Google Business Profile (GMB) management", fee: "₹5,000 / month" },
  { service: "Google review-building support", fee: "₹3,000 / month" },
  { service: "Website design & development", fee: "From ₹25,000 / project" },
  { service: "Google Ads management", fee: "₹15,000 / month" },
  { service: "LinkedIn Ads management", fee: "₹15,000 / month" },
  { service: "YouTube Ads management", fee: "₹12,000 / month" },
  { service: "YouTube organic channel handling", fee: "₹7,500 / month" },
  { service: "Other paid advertising platforms", fee: "From ₹10,000 / month" },
  { service: "Additional HQ reels", fee: "From ₹5,000 / reel" },
  { service: "Additional carousel / poster", fee: "From ₹1,000 / post" },
  { service: "Additional shoot / special campaign", fee: "Custom quotation" },
];

export const terms = [
  "Google SEO is complimentary in all three monthly retainers. Standalone rates apply when a service is bought separately or outside the package scope.",
  "Paid ad management fees do not include advertising spend, which the client pays separately. No paid advertising platform is included in any retainer.",
  "Website hosting, domain, paid tools, external production costs and applicable taxes, if any, are extra. Additional scope is quoted before work begins.",
];
