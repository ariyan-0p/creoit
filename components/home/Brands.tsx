"use client";

/**
 * Brands — the wall of brands we have worked with, straight after the end-to-end section.
 *
 * Reads content/clients.ts. Three rows of big tiles stream across the screen in opposite directions; they speed up and lean with the
 * scroll, and the row under the pointer slows almost to a stop so a tile can be read (it turns to ink and shows what we did).
 * Empty list = hidden on the live site; in development it shows clearly marked sample brands so the layout can be previewed.
 * With reduced motion the rows are simply swipeable.
 */

import { useRef } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import type { Client } from "@/content/clients";

const SAMPLES: Client[] = [
  { name: "Sample One", tag: "Branding", year: 2024 },
  { name: "Sample Two", tag: "Social media", year: 2025 },
  { name: "Sample Three", tag: "Films & reels", year: 2023 },
  { name: "Sample Four", tag: "Performance", year: 2025 },
  { name: "Sample Five", tag: "Events", year: 2024 },
  { name: "Sample Six", tag: "Website & SEO", year: 2025 },
  { name: "Sample Seven", tag: "Branding", year: 2022 },
  { name: "Sample Eight", tag: "Photography", year: 2024 },
  { name: "Sample Nine", tag: "Artist management", year: 2023 },
  { name: "Sample Ten", tag: "Campaign", year: 2025 },
  { name: "Sample Eleven", tag: "Social media", year: 2024 },
  { name: "Sample Twelve", tag: "Lead generation", year: 2025 },
];

/** the tile looks cycle so the wall has a rhythm: mostly white, now and then lilac, ink or purple */
const LOOKS = [
  "bg-paper text-ink border-ink/10",
  "bg-[#f1ecff] text-ink border-ink/10",
  "bg-paper text-ink border-ink/10",
  "bg-ink text-paper border-ink",
  "bg-paper text-ink border-ink/10",
  "bg-signal text-paper border-signal",
  "bg-[#f1ecff] text-ink border-ink/10",
];

/** the tile looks for real logos: light only */
const LOGO_LOOKS = ["bg-paper text-ink border-ink/10", "bg-[#f1ecff] text-ink border-ink/10"];

function Tile({ c, i, n, fill }: { c: Client; i: number; n: number; fill?: boolean }) {
  // a real logo always sits on a light tile (it can be any colour, and a dark or purple tile would lose it)
  const look = c.logo ? LOGO_LOOKS[i % LOGO_LOOKS.length] : LOOKS[i % LOOKS.length];
  const inner = (
    <>
      <span className="relative z-10 flex items-start justify-between gap-3">
        <span className="mono text-[0.62rem] opacity-55">{String((i % n) + 1).padStart(2, "0")}</span>
        {c.year && <span className="mono text-[0.62rem] opacity-55">{c.year}</span>}
      </span>

      <span className={`relative z-10 my-auto flex items-center justify-center py-3 ${c.logo ? "mix-blend-multiply" : ""}`}>
        {c.logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={c.logo} alt={c.name} width={c.logoWidth} height={c.logoHeight} loading="lazy" decoding="async" className={`w-auto max-w-[80%] object-contain ${fill ? "max-h-[5rem] md:max-h-[8.5rem]" : "max-h-[4.2rem]"}`} />
        ) : (
          <span className="display text-center text-[clamp(1.5rem,2.4vw,2.4rem)] leading-[1]">{c.name}</span>
        )}
      </span>

      <span className="relative z-10 flex items-end justify-between gap-3">
        <span className="mono text-[0.62rem] opacity-70">{c.tag ?? ""}</span>
        <span aria-hidden className="mono grid h-7 w-7 place-items-center rounded-full border border-current/40 text-[0.8rem] transition-transform duration-500 group-hover:-rotate-45">
          →
        </span>
      </span>

      {/* on hover the tile floods with colour from the bottom */}
      <span aria-hidden className={`br-flood pointer-events-none absolute inset-0 z-0 translate-y-full ${c.logo ? "bg-[#e4dcff]" : "bg-signal"} transition-transform duration-500 ease-[var(--ease)] group-hover:translate-y-0`} />
    </>
  );
  const cls = `br-tile group relative flex ${fill ? "min-h-[10.5rem] w-full max-md:p-4 md:aspect-[16/10]" : "aspect-[16/10] w-[clamp(15rem,23vw,23rem)] shrink-0"} flex-col justify-between overflow-hidden rounded-[1.5rem] border p-5 transition-colors duration-500 ${c.logo ? "" : "hover:text-paper"} ${look}`;
  return c.href ? (
    <a href={c.href} target={c.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className={cls}>
      {inner}
    </a>
  ) : (
    <div className={cls}>{inner}</div>
  );
}

export function Brands({ clients: realClients = [] }: { clients?: Client[] }) {
  const root = useRef<HTMLElement>(null);
  const real = realClients.length > 0;
  const list = real ? realClients : SAMPLES;
  // the priority brands (five or six, in the order supplied) are featured first; everyone else follows in the moving wall
  const featured = real ? realClients.filter((c) => c.priority).slice(0, 6) : [];
  const rest = featured.length ? realClients.filter((c) => !featured.includes(c)) : list;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".br-head > *", { opacity: 0, y: 34, duration: 1, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: ".br-head", start: "top 85%", once: true } });
        gsap.from(".br-row", { opacity: 0, y: 50, duration: 1, stagger: 0.12, ease: "power3.out", scrollTrigger: { trigger: ".br-wall", start: "top 88%", once: true } });

        const rows = gsap.utils.toArray<HTMLElement>(".br-row");
        const dirs = [1, -1, 1]; // right, left, right
        const speeds = [60, 48, 72]; // seconds for one loop
        const tweens = rows.map((row, i) => {
          const track = row.querySelector<HTMLElement>(".br-track")!;
          return dirs[i % dirs.length] > 0
            ? gsap.fromTo(track, { xPercent: -50 }, { xPercent: 0, ease: "none", duration: speeds[i % 3], repeat: -1 })
            : gsap.fromTo(track, { xPercent: 0 }, { xPercent: -50, ease: "none", duration: speeds[i % 3], repeat: -1 });
        });

        let boost = 0;
        let hover = -1;
        rows.forEach((row, i) => {
          row.addEventListener("pointerenter", () => (hover = i));
          row.addEventListener("pointerleave", () => (hover = -1));
        });
        const lean = gsap.quickTo(".br-wall", "--lean", { duration: 0.6, ease: "power3.out" });
        // nothing moves while the wall is off screen
        let active = false;
        const tick = () => {
          if (!active) return;
          boost *= 0.93;
          tweens.forEach((t, i) => t.timeScale(gsap.utils.interpolate(t.timeScale(), hover === i ? 0.1 : 1 + boost, 0.08)));
          lean(boost);
        };
        gsap.ticker.add(tick);
        tweens.forEach((t) => t.pause());
        const st = ScrollTrigger.create({
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => {
            active = self.isActive;
            tweens.forEach((t) => (active ? t.resume() : t.pause()));
          },
          onUpdate: (s) => (boost = Math.min(5, Math.abs(s.getVelocity()) / 450)),
        });
        active = st.isActive;
        if (active) tweens.forEach((t) => t.resume());
        return () => {
          gsap.ticker.remove(tick);
          st.kill();
        };
      });
    },
    { scope: root }
  );

  if (!real && process.env.NODE_ENV === "production") return null;

  // enough tiles per half that a row always covers a wide screen, shifted so the three rows do not line up
  const wallList = rest.length ? rest : list;
  const half = Array.from({ length: Math.ceil(10 / wallList.length) }).flatMap(() => wallList);
  const rowsOf = [0, 4, 8].map((shift) => half.map((_, i) => half[(i + shift) % half.length]));

  return (
    <section ref={root} id="brands" data-nav="light" aria-labelledby="br-title" className="relative z-10 overflow-hidden bg-paper py-[clamp(4.5rem,9vw,8.5rem)] text-ink">
      <style>{`
        .br-wall{--lean:0}
        .br-track{transform:skewX(calc(var(--lean) * -1.6deg))}
        .br-scroll::-webkit-scrollbar{display:none}
        @media (prefers-reduced-motion:reduce){.br-track{transform:none}}
      `}</style>
      <div aria-hidden className="pointer-events-none absolute inset-0 [background-image:radial-gradient(rgba(10,10,11,.08)_1px,transparent_1.2px)] [background-size:15px_15px]" />

      <div className="relative">
        <div className="br-head flex flex-wrap items-end justify-between gap-6 px-[var(--pad)]">
          <div className="max-w-[48rem]">
            <p className="mono flex items-center gap-3 text-signal">
              <i className="rec" /> {real ? "Our brands" : "Our brands · sample wall, add real ones in content/clients.ts (hidden on the live site until then)"}
            </p>
            <h2 id="br-title" className="display mt-4 text-[clamp(2rem,4.8vw,4.8rem)] leading-[0.98]">
              Brands that chose to be <span className="serif-i text-signal">remembered.</span>
            </h2>
          </div>
          <p className="flex items-end gap-3">
            <span className="display text-[clamp(3rem,7vw,6.5rem)] leading-[0.85]">{String(list.length).padStart(2, "0")}</span>
            <span className="mono pb-1 text-[0.68rem] text-ink/55">brands, and counting</span>
          </p>
        </div>

        {/* the priority brands: a still grid, in the order supplied */}
        {featured.length > 0 && (
          <ul className="mt-[clamp(2rem,4vw,3.5rem)] grid grid-cols-2 gap-3 px-[var(--pad)] md:grid-cols-3 md:gap-5" aria-label="Featured brands">
            {featured.map((c, i) => (
              <li key={c.name} className="br-feat">
                <Tile c={c} i={i} n={featured.length} fill />
              </li>
            ))}
          </ul>
        )}

        {/* the wall: three rows, each going its own way */}
        <div className="br-wall relative mt-[clamp(2.5rem,5vw,4.5rem)] space-y-4 [@media(hover:hover)]:[mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)] md:space-y-5" aria-label="Our brands">
          {rowsOf.map((row, r) => (
            <div key={r} className={`br-row br-scroll overflow-x-auto motion-reduce:snap-x ${r === 2 ? "max-md:hidden" : ""}`}>
              <div className="br-track flex w-max will-change-transform">
                {[0, 1].map((dup) => (
                  <div key={dup} className="flex shrink-0 gap-4 pr-4 md:gap-5 md:pr-5" aria-hidden={dup === 1 || undefined}>
                    {row.map((c, i) => (
                      <Tile key={`${dup}-${i}`} c={c} i={i} n={wallList.length} />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ))}
          {/* touch screens: the same edge fade, drawn as two gradients (a mask on moving content is repainted every frame on a phone) */}
          <span aria-hidden className="pointer-events-none absolute inset-y-0 left-0 hidden w-[6%] bg-gradient-to-r from-paper to-transparent [@media(hover:none)]:block" />
          <span aria-hidden className="pointer-events-none absolute inset-y-0 right-0 hidden w-[6%] bg-gradient-to-l from-paper to-transparent [@media(hover:none)]:block" />
        </div>

        <div className="mt-[clamp(2.5rem,5vw,4rem)] flex flex-wrap items-center justify-between gap-5 px-[var(--pad)]">
          <p className="max-w-[28rem] text-[1rem] leading-snug text-ink/65">Every one of them started with a conversation. Yours could be next.</p>
          <Link href="/work" className="mono inline-flex items-center gap-3 rounded-full bg-ink px-8 py-4 text-[0.76rem] text-paper transition-[background-color,transform] hover:-translate-y-0.5 hover:bg-signal">
            See the work <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
