"use client";

/**
 * WhatWeDo — the six things we do, as one big list (no pinned scroll, the whole section fits on a screen).
 *
 * Each discipline is a row: its number and its name, centred, between thin lines. Point at a row and a purple bar swells out
 * behind it, the name rolls over into italic, one by one the things we do under it flash up at the side, and a small card with
 * its pixel icon follows the pointer. On a phone (no hover) a tap opens the row to show what is inside it.
 * The data lives in content/services.ts.
 */

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { services } from "@/content/services";
import { PixelIcon } from "@/components/ui/PixelIcon";

const ICON: Record<string, string> = {
  branding: "brand-identity",
  content: "reels-films",
  performance: "meta-ads",
  digital: "website-development",
  experiences: "event-marketing",
  growth: "brand-strategy",
};

/** the colour of each discipline's card */
const CARD: Record<string, string> = {
  branding: "bg-lilac text-ink",
  content: "bg-[#ece6ff] text-ink",
  performance: "bg-signal text-paper",
  digital: "bg-paper text-ink",
  experiences: "bg-lilac text-ink",
  growth: "bg-[#ece6ff] text-ink",
};

/** touch screens have no hover: there a tap opens the row instead */
function useTouch() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia("(hover: none)");
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia("(hover: none)").matches,
    () => false
  );
}

export function WhatWeDo() {
  const root = useRef<HTMLElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const [shown, setShown] = useState(0); // the card keeps the last discipline while it fades out
  const [kw, setKw] = useState(0); // which of its offerings is flashing at the side
  const touch = useTouch();

  // one by one, the things we do under the active discipline flash at the side of its name
  useEffect(() => {
    if (active === null) return;
    const id = window.setInterval(() => setKw((k) => k + 1), 700);
    return () => window.clearInterval(id);
  }, [active]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".ws-head > *", { opacity: 0, y: 30, duration: 0.9, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: ".ws-head", start: "top 85%", once: true } });
        gsap.from(".ws-row", { opacity: 0, y: 46, duration: 0.9, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: ".ws-list", start: "top 85%", once: true } });
        gsap.from(".ws-line", { scaleX: 0, transformOrigin: "50% 50%", duration: 1.2, stagger: 0.08, ease: "expo.out", scrollTrigger: { trigger: ".ws-list", start: "top 85%", once: true } });
      });

      // the card follows the pointer, leaning the way it moves
      const el = card.current;
      if (!el) return;
      gsap.set(el, { xPercent: 0, yPercent: 0 });
      const x = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" });
      const y = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
      const r = gsap.quickTo(el, "rotation", { duration: 0.5, ease: "power3.out" });
      let rest = 0;
      const move = (e: PointerEvent) => {
        const w = el.offsetWidth;
        const flip = e.clientX > window.innerWidth - w - 60;
        x(flip ? e.clientX - w - 28 : e.clientX + 28);
        y(e.clientY + 24);
        r(gsap.utils.clamp(-10, 10, e.movementX * 0.9));
        window.clearTimeout(rest);
        rest = window.setTimeout(() => r(0), 90);
      };
      const list = root.current?.querySelector(".ws-list");
      list?.addEventListener("pointermove", move as EventListener);
      return () => list?.removeEventListener("pointermove", move as EventListener);
    },
    { scope: root }
  );

  const go = (i: number | null) => {
    setActive(i);
    if (i !== null) {
      setShown(i);
      setKw(0);
    }
  };
  const s = services[shown];

  return (
    <section ref={root} id="what-we-do" data-nav="dark" aria-labelledby="ws-title" className="relative z-10 overflow-hidden bg-deep py-[clamp(3.5rem,6vw,5.5rem)] text-paper">
      <style>{`
        .ws-roll,.ws-roll-b{transition:transform .6s cubic-bezier(.7,0,.2,1)}
        .ws-bar{transform:scaleX(0);transition:transform .6s cubic-bezier(.7,0,.2,1)}
        [data-on=true] .ws-bar{transform:scaleX(1)}
        [data-on=true] .ws-roll,[data-on=true] .ws-roll-b{transform:translateY(-100%)}
        .ws-kw{opacity:0;transform:translateX(-8px);transition:opacity .35s .12s,transform .35s .12s}
        [data-on=true] .ws-kw{opacity:1;transform:none}
      `}</style>
      <div aria-hidden className="pointer-events-none absolute -left-[10%] top-[18%] h-[34rem] w-[34rem] rounded-full bg-signal/25 blur-[150px]" />

      <div className="relative px-[var(--pad)]">
        <div className="ws-head flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-[46rem]">
            <p className="mono flex items-center gap-3 text-lilac">
              <i className="rec" /> What we do
            </p>
            <h2 id="ws-title" className="display mt-4 text-[clamp(1.8rem,3.4vw,3.4rem)] leading-[0.98]">
              One team. Six ways to make a brand <span className="serif-i text-lilac">unforgettable.</span>
            </h2>
          </div>
          <p className="mono max-w-[16rem] text-[0.68rem] leading-relaxed text-paper/55 max-lg:hidden">Point at a discipline to see what is inside it.</p>
          <p className="mono max-w-[16rem] text-[0.68rem] leading-relaxed text-paper/55 lg:hidden">Tap a discipline to see what is inside it.</p>
        </div>

        <ul className="ws-list mx-auto mt-[clamp(1.5rem,3vw,2.5rem)] max-w-[80rem]" onPointerLeave={() => go(null)}>
          <li aria-hidden className="ws-line h-px bg-paper/20" />
          {services.map((v, i) => {
            const on = active === i;
            const offer = v.offerings[kw % v.offerings.length];
            const body = (
              <>
                {/* the bar that swells out behind the row */}
                <span aria-hidden className="ws-bar absolute inset-x-[-1.2rem] inset-y-[0.45rem] rounded-full bg-signal lg:inset-x-[-3vw]" />

                <span className="relative z-10 flex items-center justify-center gap-[clamp(0.8rem,2vw,1.8rem)] px-2 py-[clamp(0.7rem,1.3vw,1.1rem)] max-md:justify-start">
                  <span className="mono mt-[0.6em] text-[0.7rem] opacity-65">({v.number})</span>
                  <span className="display relative block overflow-hidden text-[clamp(2.1rem,4.6vw,4.6rem)] leading-[1.04]">
                    <span className="ws-roll block">{v.title}</span>
                    <span aria-hidden className="serif-i ws-roll-b absolute inset-x-0 top-full block text-center normal-case">
                      {v.title}
                    </span>
                  </span>
                  {/* the things we do, one at a time */}
                  <span aria-hidden className="ws-kw mono absolute right-[clamp(1rem,4vw,3.5rem)] top-1/2 -translate-y-1/2 text-[0.7rem] max-md:hidden">
                    {offer}
                  </span>
                </span>
              </>
            );
            return (
              <li key={v.id} className="ws-row group relative" data-on={on}>
                {touch ? (
                  <>
                    <button type="button" aria-expanded={on} onClick={() => go(on ? null : i)} className="relative block w-full text-left">
                      {body}
                    </button>
                    {/* on a phone, the row opens to show what is inside */}
                    <div className={`grid transition-[grid-template-rows] duration-500 ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                      <div className="overflow-hidden">
                        <div className="pb-6 pt-1">
                          <p className="serif-i text-[1.3rem] leading-tight text-lilac">{v.headline}</p>
                          <p className="mt-2 text-[0.95rem] leading-snug text-paper/70">{v.description}</p>
                          <ul className="mt-4 flex flex-wrap gap-2">
                            {v.offerings.map((o) => (
                              <li key={o} className="mono rounded-full border border-paper/25 px-3 py-1.5 text-[0.62rem] text-paper/80">
                                {o}
                              </li>
                            ))}
                          </ul>
                          <Link href="/what-we-do" className="mono mt-5 inline-flex items-center gap-2 text-[0.7rem] text-paper underline decoration-paper/40 underline-offset-4">
                            Explore {v.title} <span aria-hidden>→</span>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <Link href="/what-we-do" onPointerEnter={() => go(i)} onFocus={() => go(i)} onBlur={() => go(null)} className="relative block">
                    {body}
                    <span className="sr-only">
                      : {v.headline} {v.offerings.join(", ")}
                    </span>
                  </Link>
                )}
                <span aria-hidden className="ws-line absolute inset-x-0 bottom-0 h-px bg-paper/20 transition-opacity duration-300 group-data-[on=true]:opacity-0" />
              </li>
            );
          })}
        </ul>

        <div className="mx-auto mt-[clamp(2rem,3.5vw,3rem)] flex max-w-[80rem] flex-wrap items-center justify-between gap-5">
          <p className="max-w-[26rem] text-[1rem] leading-snug text-paper/65">Not sure which one you need? Pick the pieces you want, or just tell us the goal.</p>
          <div className="flex flex-wrap gap-3">
            <a href="#pick" data-cursor="Pick" className="mono inline-flex items-center gap-3 rounded-full border border-paper/30 px-7 py-4 text-[0.74rem] transition-colors hover:border-paper hover:bg-paper hover:text-ink">
              Pick what you need <span aria-hidden>↑</span>
            </a>
            <Link href="/contact" data-cursor="Talk" className="mono inline-flex items-center gap-3 rounded-full bg-signal px-7 py-4 text-[0.74rem] transition-[filter,transform] hover:-translate-y-0.5 hover:brightness-110">
              Start a project <span aria-hidden>→</span>
            </Link>
          </div>
        </div>
      </div>

      {/* the card that follows the pointer (a mouse only) */}
      <div
        ref={card}
        aria-hidden
        className={`pointer-events-none fixed left-0 top-0 z-[60] w-[17rem] max-lg:hidden ${active !== null ? "opacity-100" : "opacity-0"} transition-opacity duration-300`}
        style={{ willChange: "transform" }}
      >
        <div className={`rounded-[1.5rem] p-5 shadow-[0_30px_60px_-24px_rgba(0,0,0,0.8)] transition-[transform,background-color] duration-500 ${CARD[s.id]} ${active !== null ? "scale-100" : "scale-75"}`}>
          <div className="flex items-start justify-between gap-3">
            <span className="mono text-[0.62rem] opacity-65">
              ({s.number}) {s.title}
            </span>
            <PixelIcon name={ICON[s.id]} className="h-[4.2rem] w-[4.2rem]" />
          </div>
          <p className="serif-i mt-3 text-[1.25rem] leading-[1.1]">{s.headline}</p>
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {s.offerings.map((o) => (
              <li key={o} className="mono rounded-full border border-current/30 px-2.5 py-1 text-[0.56rem] opacity-85">
                {o}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
