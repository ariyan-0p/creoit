"use client";

/**
 * Brands — one compact section: the brands we have worked with, as three rows of logos drifting past in opposite directions.
 *
 * The logos are the ones managed in the admin under "Website Brands" (full colour, no tiles). Each row loops forever; a row slows to a
 * stop under the pointer so a logo can be read, everything pauses while the section is off screen (PausePaint), and with reduced motion
 * the rows are simply swipeable. Empty list = hidden on the live site; in development a few clearly marked samples show the layout.
 */

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import type { Client } from "@/content/clients";

const SAMPLES: Client[] = ["Sample One", "Sample Two", "Sample Three", "Sample Four", "Sample Five", "Sample Six", "Sample Seven", "Sample Eight", "Sample Nine"].map((name) => ({ name }));

/** seconds each logo takes to cross the screen: a little different per row so the rows never line up */
const PACE = [5.2, 6.4, 5.8];

function Logo({ c }: { c: Client }) {
  const art = c.logo ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={c.logo} alt={c.name} width={c.logoWidth} height={c.logoHeight} loading="lazy" decoding="async" draggable={false} className="h-[3.1rem] w-auto max-w-[13rem] object-contain [filter:brightness(1.045)] md:h-[4.4rem] md:max-w-[19rem]" />
  ) : (
    <span className="display whitespace-nowrap text-[1.6rem] text-ink/60">{c.name}</span>
  );
  return c.href ? (
    <a href={c.href} target={c.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="block shrink-0 transition-transform duration-300 hover:scale-105">
      {art}
    </a>
  ) : (
    <span className="block shrink-0">{art}</span>
  );
}

export function Brands({ clients: realClients = [] }: { clients?: Client[] }) {
  const root = useRef<HTMLElement>(null);
  const real = realClients.length > 0;
  const list = real ? realClients : SAMPLES;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".br-head > *", { opacity: 0, y: 28, duration: 0.9, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: ".br-head", start: "top 88%", once: true } });
        gsap.from(".br-row", { opacity: 0, y: 30, duration: 0.9, stagger: 0.12, ease: "power3.out", scrollTrigger: { trigger: ".br-wall", start: "top 92%", once: true } });
      });
    },
    { scope: root }
  );

  if (!real && process.env.NODE_ENV === "production") return null;

  // the brands are dealt out across three rows (so the admin's order, featured first, is spread over all of them); a row is repeated
  // until it is wider than a screen, and then twice over so the loop has no seam
  const rows = [0, 1, 2].map((r) => list.filter((_, i) => i % 3 === r)).filter((row) => row.length);
  const fill = (row: Client[]) => Array.from({ length: Math.max(1, Math.ceil(7 / row.length)) }).flatMap(() => row);

  return (
    <section ref={root} id="brands" data-nav="light" aria-labelledby="br-title" className="relative z-10 overflow-hidden bg-paper py-[clamp(3rem,6vw,5.5rem)] text-ink">
      <style>{`
        @keyframes br-run{to{transform:translateX(-50%)}}
        .br-track{animation:br-run var(--dur) linear infinite}
        .br-track.rev{animation-direction:reverse}
        @media (hover:hover){.br-row:hover .br-track{animation-play-state:paused}}
        .br-scroll::-webkit-scrollbar{display:none}
        @media (prefers-reduced-motion:reduce){.br-track{animation:none}}
      `}</style>

      <div className="br-head flex flex-wrap items-end justify-between gap-x-8 gap-y-3 px-[var(--pad)]">
        <div>
          <p className="mono flex items-center gap-3 text-signal">
            <i className="rec" /> {real ? "Our brands" : "Our brands · samples, add real ones in the admin (hidden on the live site until then)"}
          </p>
          <h2 id="br-title" className="display mt-3 text-[clamp(1.7rem,3.6vw,3.4rem)] leading-[1]">
            Brands that chose to be <span className="serif-i text-signal">remembered.</span>
          </h2>
        </div>
        <p className="mono pb-1 text-[0.7rem] text-ink/55">
          <span className="display mr-2 text-[clamp(1.8rem,3vw,2.8rem)] leading-none text-ink">{String(list.length).padStart(2, "0")}</span>
          brands, and counting
        </p>
      </div>

      <div className="br-wall relative mt-[clamp(1.75rem,3.5vw,3rem)] space-y-[clamp(1.25rem,2.4vw,2.2rem)] [@media(hover:hover)]:[mask-image:linear-gradient(90deg,transparent,#000_7%,#000_93%,transparent)]" aria-label="Our brands">
        {rows.map((row, r) => {
          const items = fill(row);
          return (
            <div key={r} className="br-row br-scroll overflow-x-auto motion-reduce:snap-x">
              <div className={`br-track flex w-max items-center will-change-transform ${r % 2 === 0 ? "" : "rev"}`} style={{ ["--dur" as string]: `${items.length * PACE[r % PACE.length]}s` }}>
                {[0, 1].map((dup) => (
                  <div key={dup} className="flex shrink-0 items-center gap-[clamp(3rem,7vw,6.5rem)] pr-[clamp(3rem,7vw,6.5rem)]" aria-hidden={dup === 1 || undefined}>
                    {items.map((c, i) => (
                      <Logo key={`${dup}-${i}`} c={c} />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
        {/* touch screens: the edge fade drawn as two gradients (a mask on moving content is repainted every frame on a phone) */}
        <span aria-hidden className="pointer-events-none absolute inset-y-0 left-0 hidden w-[7%] bg-gradient-to-r from-paper to-transparent [@media(hover:none)]:block" />
        <span aria-hidden className="pointer-events-none absolute inset-y-0 right-0 hidden w-[7%] bg-gradient-to-l from-paper to-transparent [@media(hover:none)]:block" />
      </div>
    </section>
  );
}
