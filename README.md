This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Brands on the home page

The brand logos come from the CREOIT API (managed in the admin under **Website Brands**), not from a file in this repo. Environment (in `/etc/creoit/web.env` on the server):

- `BRANDS_API_URL` — the API address, `https://api.creoit.in` (default).
- `REVALIDATE_SECRET` — the same secret as the API's `SITE_REVALIDATE_SECRET`; lets the API refresh the section immediately through `POST /api/revalidate`. The section also refreshes by itself every minute.

With no published brands the section is hidden. `?webgl=off` on any page shows the no-WebGL fallbacks (hero lights, globe) for testing.

## Reels on the home page

The vertical films in the Selected work section come from the CREOIT API (managed in the admin under **Website Reels**): upload an MP4, choose its cover, preview, publish. They use the same `BRANDS_API_URL` and `REVALIDATE_SECRET` as the brands, so publishing refreshes the page at once. Until a reel is published the section shows its demo reels (`content/reels.ts`).
