/**
 * Clients — content/clients.ts
 *
 * Powers the "Brands" wall on the home page. Add real clients here and the wall appears; while this list is empty it stays hidden
 * on the live site (in development it shows clearly marked sample brands so the layout can be previewed).
 *
 * For each client:
 *   name  — shown as a big wordmark if there is no logo, and used as the logo's alt text
 *   logo  — optional path under /public, e.g. "/images/clients/acme.svg"
 *           (use a single-colour logo on a transparent background; SVG or PNG)
 *   tag   — optional short line of what we did for them, e.g. "Branding · Events"
 *   year  — optional year we started working together
 *   href  — optional link (their site, or the case study on /work)
 *   priority — true for the five or six brands to feature first (listed in the order they should appear); the rest follow in the moving wall
 */

export interface Client {
  name: string;
  logo?: string;
  tag?: string;
  year?: number;
  href?: string;
  /** one of the five or six priority brands: these are featured first, in the order they are listed here */
  priority?: boolean;
}

export const clients: Client[] = [];
