"use client";

/**
 * Packages — the monthly retainers, straight after the service picker.
 *
 * A dark page slides up over the white one. On a desktop the packages are a presentation: the section pins to the screen and
 * scrolling slides the packages across one at a time, snapping to each. The one in focus is sharp and large, the others sit
 * beside it small and blurred; when a package takes focus its price counts up and "your month at a glance" lights up tile by
 * tile (one tile per reel, per carousel, per story). A giant ghost of its name drifts behind. A phone gets the same
 * presentation with a compact card that fits one screen (phones on their side, or with reduced motion, get a swipeable row). Under them sit the Meta ads add-on and the rate card for single services. The data lives in content/packages.ts.
 */

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { PixelIcon } from "@/components/ui/PixelIcon";
import { packages, metaAddon, rateCard, terms, type Pack } from "@/content/packages";

const inr = (n: number) => "₹" + n.toLocaleString("en-IN");

/** a package takes the stage (desktop slide or phone card): its name rises, its numbers count, its tiles and lines light up */
function reveal(sl: HTMLElement) {
  gsap.fromTo(sl.querySelector(".pg-name"), { yPercent: 45, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.9, ease: "expo.out", overwrite: true });
  sl.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
    const to = Number(el.dataset.count);
    const money = el.hasAttribute("data-money");
    const o = { v: 0 };
    gsap.to(o, { v: to, duration: 1.4, ease: "expo.out", overwrite: true, onUpdate: () => (el.textContent = money ? inr(Math.round(o.v)) : String(Math.round(o.v))) });
  });
  gsap.fromTo(sl.querySelectorAll(".pg-tile"), { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, stagger: 0.03, delay: 0.15, ease: "back.out(2.4)", overwrite: true });
  gsap.fromTo(sl.querySelectorAll(".pg-perk"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.07, delay: 0.2, ease: "power3.out", overwrite: true });
}

/** one row of "what you get each month": a tile for every reel, carousel or story */
function Tiles({ n, kind, extra = 0, big, small }: { n: number; kind: "reel" | "post" | "story"; extra?: number; big?: boolean; small?: boolean }) {
  const shape = small
    ? kind === "reel" ? "h-[0.8rem] w-[0.45rem] rounded-[2px]" : kind === "post" ? "h-[0.55rem] w-[0.55rem] rounded-[2px]" : "h-[0.5rem] w-[0.5rem] rounded-full"
    : big
    ? kind === "reel" ? "h-[1.3rem] w-[0.8rem] rounded-[3px]" : kind === "post" ? "h-[1.05rem] w-[1.05rem] rounded-[3px]" : "h-[0.8rem] w-[0.8rem] rounded-full"
    : kind === "reel" ? "h-[1.15rem] w-[0.7rem] rounded-[3px]" : kind === "post" ? "h-[0.95rem] w-[0.95rem] rounded-[3px]" : "h-[0.85rem] w-[0.85rem] rounded-full";
  return (
    <span className={`flex flex-wrap items-end ${small ? "mt-2 gap-[3px]" : "mt-3 gap-1.5"}`} aria-hidden>
      {Array.from({ length: n }, (_, i) => (
        <i key={i} className={`pg-tile block bg-lilac ${shape}`} />
      ))}
      {Array.from({ length: extra }, (_, i) => (
        <i key={`x${i}`} className={`pg-tile block border border-dashed border-lilac/50 ${shape}`} />
      ))}
    </span>
  );
}

/** one package as a slide of the presentation (desktop) */
function Slide({ p, i }: { p: Pack; i: number }) {
  const mid = i === 1;
  const stat = (to: number | null, label: string, node: ReactNode, shown?: string) => (
    <div>
      <p className="flex items-baseline gap-3">
        {to !== null ? <span data-count={to} className="display text-[2.2rem] leading-none text-paper">{to}</span> : <span className="display text-[2.2rem] leading-none text-paper">{shown}</span>}
        <span className="mono text-[0.66rem] text-paper/65">{label}</span>
      </p>
      {node}
    </div>
  );
  return (
    <li className="pg-slide w-[56vw] shrink-0 will-change-transform" style={{ transformOrigin: "50% 50%" }}>
      <article
        className={`relative grid h-[clamp(34rem,68svh,43rem)] grid-cols-[0.92fr_1.08fr] overflow-hidden rounded-[2.2rem] border ${
          mid ? "border-signal/70 bg-gradient-to-br from-signal/[0.32] via-[#1a0d3a] to-ink shadow-[0_40px_120px_-30px_rgba(106,61,255,0.85)]" : "border-paper/14 bg-gradient-to-br from-paper/[0.09] via-ink-2 to-ink"
        }`}
      >
        <div className="flex min-h-0 flex-col justify-between p-[clamp(1.6rem,2.6vw,2.8rem)]">
          <div>
            <div className="flex items-center justify-between gap-3">
              <p className="mono text-lilac">Package {p.no}</p>
              <span className={`mono rounded-full border px-3 py-1 text-[0.6rem] ${mid ? "border-lilac/60 bg-lilac/15 text-paper" : "border-paper/20 text-paper/70"}`}>{p.tag}</span>
            </div>
            <h3 className="display pg-name mt-4 text-[clamp(2.6rem,4.4vw,4.8rem)] leading-[0.92] text-paper">{p.name}</h3>
            <p className="serif-i mt-2 text-[1.25rem] leading-tight text-lilac">{p.line}</p>
            <p className="mt-5 flex items-baseline gap-2">
              <span data-count={p.price} data-money className="display text-[clamp(2.2rem,3.2vw,3.4rem)] leading-none text-paper">{inr(p.price)}</span>
              <span className="mono text-[0.7rem] text-paper/60">/ month</span>
            </p>
          </div>
          <div>
            <p className="mono mb-4 flex items-center gap-2 text-[0.62rem] text-paper/55">
              <i className="rec" /> Your month at a glance
            </p>
            <div className="grid gap-4">
              {stat(p.reels, "HQ reels", <Tiles n={p.reels} kind="reel" big />)}
              {stat(p.carousels, "Carousels / posters", <Tiles n={p.carousels} kind="post" big />)}
              {stat(null, "Stories", <Tiles n={p.stories} kind="story" extra={p.storiesMax ? p.storiesMax - p.stories : 0} big />, p.storiesLabel)}
            </div>
          </div>
        </div>

        <div className="flex min-h-0 flex-col border-l border-paper/12 bg-paper/[0.035] p-[clamp(1.6rem,2.6vw,2.8rem)]">
          <p className="mono text-[0.62rem] text-paper/55">What is included, every month</p>
          <ul className="mt-3 flex-1">
            {p.perks.map((x) => (
              <li key={x.k} className="pg-perk flex gap-3 border-b border-paper/10 py-[0.6rem] last:border-b-0">
                <span aria-hidden className={`mono mt-[0.1rem] grid h-5 w-5 shrink-0 place-items-center rounded-full text-[0.7rem] leading-none ${x.on === false ? "border border-paper/25 text-paper/40" : "bg-lilac text-ink"}`}>
                  {x.on === false ? "–" : "✓"}
                </span>
                <span className="min-w-0">
                  <span className={`mono block text-[0.64rem] ${x.on === false ? "text-paper/45" : "text-paper"}`}>{x.k}</span>
                  <span className={`mt-0.5 block text-[0.8rem] leading-snug ${x.on === false ? "text-paper/40" : "text-paper/70"}`}>{x.v}</span>
                </span>
              </li>
            ))}
          </ul>
          <Link
            href="/contact"
           
            className={`mono mt-4 flex items-center justify-between gap-3 rounded-full px-6 py-4 text-[0.74rem] transition-[background-color,color,transform] duration-300 hover:-translate-y-0.5 ${
              mid ? "bg-paper text-ink hover:bg-lilac" : "border border-paper/30 text-paper hover:border-paper hover:bg-paper hover:text-ink"
            }`}
          >
            Discuss {p.name}
            <span aria-hidden>→</span>
          </Link>
        </div>
      </article>
    </li>
  );
}

/** one package as a card of the phone presentation: the same name / count / tiles / perks sequence as the desktop slide */
function PhoneCard({ p, mid, grid }: { p: Pack; mid: boolean; grid?: boolean }) {
  const stat = (to: number | null, label: string, node: ReactNode, shown?: string) => (
    <div>
      <p className="flex items-baseline gap-2">
        {to !== null ? <span data-count={to} className="display text-[2rem] leading-none text-paper">{to}</span> : <span className="display text-[2rem] leading-none text-paper">{shown}</span>}
        <span className="mono text-[0.66rem] text-paper/65">{label}</span>
      </p>
      {node}
    </div>
  );
  return (
    <li className={grid ? "pg-card" : "pg-card w-[min(84vw,26rem)] shrink-0 snap-center will-change-transform"}>
      <article
        className={`pg-face relative flex h-full flex-col overflow-hidden rounded-[1.9rem] border p-6 sm:p-8 ${
          mid
            ? "border-signal/70 bg-gradient-to-b from-signal/[0.28] via-signal/[0.1] to-paper/[0.03] shadow-[0_30px_80px_-30px_rgba(106,61,255,0.8)]"
            : "border-paper/12 bg-gradient-to-b from-paper/[0.07] to-paper/[0.015]"
        }`}
      >
        <header>
          <div className="flex items-center justify-between gap-3">
            <p className="mono text-lilac">Package {p.no}</p>
            <span className={`mono rounded-full border px-3 py-1 text-[0.6rem] ${mid ? "border-lilac/60 bg-lilac/15 text-paper" : "border-paper/20 text-paper/70"}`}>{p.tag}</span>
          </div>
          <h3 className="display pg-name mt-5 text-[clamp(2.3rem,10vw,3rem)] leading-[0.95] text-paper">{p.name}</h3>
          <p className="serif-i mt-2 text-[1.2rem] leading-tight text-lilac">{p.line}</p>
          <p className="mt-5 flex items-baseline gap-2">
            <span data-count={p.price} data-money className="display text-[clamp(2.3rem,9vw,3.2rem)] leading-none text-paper">{inr(p.price)}</span>
            <span className="mono text-[0.7rem] text-paper/60">/ month</span>
          </p>
        </header>

        <div className="mt-6 border-t border-paper/12 pt-5">
          <p className="mono flex items-center gap-2 text-[0.62rem] text-paper/55">
            <i className="rec" /> Your month at a glance
          </p>
          <div className="mt-4 grid gap-4">
            {stat(p.reels, "HQ reels", <Tiles n={p.reels} kind="reel" />)}
            {stat(p.carousels, "Carousels / posters", <Tiles n={p.carousels} kind="post" />)}
            {stat(null, "Stories", <Tiles n={p.stories} kind="story" extra={p.storiesMax ? p.storiesMax - p.stories : 0} />, p.storiesLabel)}
          </div>
        </div>

        <ul className="mt-6 flex-1 border-t border-paper/12">
          {p.perks.map((x) => (
            <li key={x.k} className="pg-perk flex gap-3 border-b border-paper/10 py-3 last:border-b-0">
              <span aria-hidden className={`mono mt-[0.15rem] grid h-5 w-5 shrink-0 place-items-center rounded-full text-[0.7rem] leading-none ${x.on === false ? "border border-paper/25 text-paper/40" : "bg-lilac text-ink"}`}>
                {x.on === false ? "–" : "✓"}
              </span>
              <span className="min-w-0">
                <span className={`mono block text-[0.66rem] ${x.on === false ? "text-paper/45" : "text-paper"}`}>{x.k}</span>
                <span className={`mt-1 block text-[0.88rem] leading-snug ${x.on === false ? "text-paper/40" : "text-paper/70"}`}>{x.v}</span>
              </span>
            </li>
          ))}
        </ul>

        <Link
          href="/contact"
          className={`mono mt-6 flex items-center justify-between gap-3 rounded-full px-6 py-4 text-[0.74rem] ${mid ? "bg-paper text-ink" : "border border-paper/30 text-paper"}`}
        >
          Discuss {p.name}
          <span aria-hidden>→</span>
        </Link>
      </article>
    </li>
  );
}

/** the phone presentation runs when there is room for it; otherwise (phone on its side, reduced motion) the swipeable row below does */
const PHONE_STAGE = "(max-width: 1023px) and (min-height: 521px) and (prefers-reduced-motion: no-preference)";

/** one package, compact enough to be read on a single phone screen */
function CompactSlide({ p, mid }: { p: Pack; mid: boolean }) {
  const stat = (to: number | null, label: string, node: ReactNode, shown?: string) => (
    <div className="min-w-0">
      {to !== null ? <span data-count={to} className="display block text-[1.6rem] leading-none text-paper">{to}</span> : <span className="display block whitespace-nowrap text-[1.6rem] leading-none text-paper">{shown}</span>}
      <span className="mono mt-1 block text-[0.54rem] text-paper/65">{label}</span>
      {node}
    </div>
  );
  return (
    <li className="pg-slot absolute inset-0 flex items-center justify-center will-change-transform">
      <article
        className={`pg-fit relative flex w-[min(86vw,27rem)] shrink-0 flex-col overflow-hidden rounded-[1.6rem] border p-5 [@media(max-height:640px)]:p-4 ${
          mid ? "border-signal/70 bg-gradient-to-b from-[#2c1766] via-[#1a0d3a] to-ink shadow-[0_24px_60px_-24px_rgba(106,61,255,0.85)]" : "border-paper/14 bg-gradient-to-b from-[#1d1d21] via-ink-2 to-ink"
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <p className="mono text-[0.66rem] text-lilac">Package {p.no}</p>
          <span className={`mono rounded-full border px-2.5 py-1 text-[0.54rem] ${mid ? "border-lilac/60 bg-lilac/15 text-paper" : "border-paper/20 text-paper/70"}`}>{p.tag}</span>
        </div>
        <h3 className="display pg-name mt-3 text-[2.35rem] [@media(max-height:640px)]:mt-2 [@media(max-height:640px)]:text-[1.9rem] leading-[0.95] text-paper">{p.name}</h3>
        <p className="serif-i mt-1 text-[1.05rem] leading-tight text-lilac">{p.line}</p>
        <p className="mt-3 flex items-baseline gap-2 [@media(max-height:640px)]:mt-1.5">
          <span data-count={p.price} data-money className="display text-[2.25rem] leading-none [@media(max-height:640px)]:text-[1.85rem] text-paper">{inr(p.price)}</span>
          <span className="mono text-[0.62rem] text-paper/60">/ month</span>
        </p>

        <div className="mt-4 grid grid-cols-3 gap-3 border-t border-paper/12 pt-4 [@media(max-height:640px)]:mt-2.5 [@media(max-height:640px)]:pt-2.5">
          {stat(p.reels, "HQ reels", <Tiles n={p.reels} kind="reel" small />)}
          {stat(p.carousels, "Posts", <Tiles n={p.carousels} kind="post" small />)}
          {stat(null, "Stories", <Tiles n={p.stories} kind="story" extra={p.storiesMax ? p.storiesMax - p.stories : 0} small />, p.storiesLabel)}
        </div>

        <ul className="mt-4 border-t border-paper/12 pt-1 [@media(max-height:640px)]:mt-2.5">
          {p.perks.map((x) => (
            <li key={x.k} className="pg-perk flex items-center gap-2.5 border-b border-paper/8 py-[0.36rem] last:border-b-0 [@media(max-height:640px)]:py-[0.2rem]">
              <span aria-hidden className={`mono grid h-4 w-4 shrink-0 place-items-center rounded-full text-[0.58rem] leading-none ${x.on === false ? "border border-paper/25 text-paper/40" : "bg-lilac text-ink"}`}>
                {x.on === false ? "–" : "✓"}
              </span>
              <span className={`min-w-0 flex-1 text-[0.74rem] font-medium leading-[1.25] ${x.on === false ? "text-paper/50" : "text-paper"}`}>{x.k}</span>
              <span className={`shrink-0 text-right text-[0.68rem] leading-[1.25] ${x.on === false ? "text-paper/40" : "text-paper/60"}`}>{x.s ?? x.v}</span>
            </li>
          ))}
        </ul>

        <Link href="/contact" className={`mono mt-3 flex min-h-11 items-center justify-between gap-3 rounded-full px-5 text-[0.7rem] ${mid ? "bg-paper text-ink" : "border border-paper/30 text-paper"}`}>
          Discuss {p.name}
          <span aria-hidden>→</span>
        </Link>
      </article>
    </li>
  );
}

/**
 * The desktop presentation, on a phone: the screen holds (CSS sticky, so it stays smooth under a thumb) while scrolling slides
 * the packages across one at a time and settles on each. A sideways swipe or the step names move too. Transforms and opacity
 * only (no blur): that is what a phone can animate without stutter.
 */
function PhoneStage() {
  const wrap = useRef<HTMLDivElement>(null);
  const go = useRef<(i: number) => void>(() => {});
  const n = packages.length;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(PHONE_STAGE, () => {
        const el = wrap.current!;
        const area = el.querySelector<HTMLElement>(".pg-area")!;
        const slots = gsap.utils.toArray<HTMLElement>(".pg-slot", el);
        const cards = gsap.utils.toArray<HTMLElement>(".pg-fit", el);
        const ghosts = gsap.utils.toArray<HTMLElement>(".pg-ghost", el);
        const steps = gsap.utils.toArray<HTMLElement>(".pg-step", el);
        const bar = el.querySelector<HTMLElement>(".pg-bar")!;
        let active = -1;
        let seen = false; // the first reveal waits until the stage is on screen

        // every card the same height, and the whole thing scaled down only if this screen is too short for it
        const fit = () => {
          gsap.set(cards, { clearProps: "minHeight,transform" });
          const h = Math.max(...cards.map((c) => c.offsetHeight));
          if (!h || !area.clientHeight) return;
          gsap.set(cards, { minHeight: h, scale: Math.min(1, area.clientHeight / h) });
        };

        const apply = (p: number) => {
          slots.forEach((sl, i) => {
            const d = i - p;
            const f = Math.max(0, 1 - Math.abs(d));
            gsap.set(sl, { x: d * window.innerWidth * 0.84, scale: 0.84 + 0.16 * f, opacity: 0.35 + 0.65 * f, rotateY: d * -14, zIndex: Math.round(f * 10) });
            gsap.set(ghosts[i], { opacity: 0.16 * f, xPercent: d * -30 });
          });
          gsap.set(bar, { scaleX: p / (n - 1) });
          const a = Math.round(p);
          if (a !== active) {
            active = a;
            steps.forEach((st, i) => {
              st.classList.toggle("on", i === a);
              st.setAttribute("aria-current", String(i === a));
            });
            slots.forEach((sl, i) => (sl.inert = i !== a));
            if (seen) reveal(slots[a]);
          }
        };

        fit();
        apply(0);
        const state = { p: 0 };
        const tween = gsap.to(state, {
          p: n - 1,
          ease: "none",
          onUpdate: () => apply(state.p),
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.3,
            snap: { snapTo: 1 / (n - 1), duration: { min: 0.2, max: 0.55 }, delay: 0.1, ease: "power2.inOut", inertia: false },
            onRefresh: () => {
              fit();
              apply(state.p);
            },
          },
        });
        ScrollTrigger.create({
          trigger: el,
          start: "top 45%",
          once: true,
          onEnter: () => {
            seen = true;
            reveal(slots[Math.max(0, active)]);
          },
        });

        go.current = (i) => {
          const st = tween.scrollTrigger;
          if (st) window.scrollTo({ top: st.start + (Math.max(0, Math.min(n - 1, i)) / (n - 1)) * (st.end - st.start), behavior: "smooth" });
        };

        let x = 0;
        let y = 0;
        const down = (e: TouchEvent) => {
          x = e.touches[0].clientX;
          y = e.touches[0].clientY;
        };
        const up = (e: TouchEvent) => {
          const dx = e.changedTouches[0].clientX - x;
          const dy = e.changedTouches[0].clientY - y;
          if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) go.current(active + (dx < 0 ? 1 : -1));
        };
        area.addEventListener("touchstart", down, { passive: true });
        area.addEventListener("touchend", up, { passive: true });
        document.fonts?.ready.then(fit);
        return () => {
          area.removeEventListener("touchstart", down);
          area.removeEventListener("touchend", up);
          slots.forEach((sl) => (sl.inert = false));
          go.current = () => {};
        };
      });
    },
    { scope: wrap }
  );

  return (
    <div ref={wrap} className="pg-pstage -mx-[var(--pad)] mt-4 max-md:mt-16" style={{ height: `calc(${100 + (n - 1) * 60}svh)` }}>
      <div className="sticky top-0 flex h-svh flex-col overflow-hidden pb-3 pt-[4.6rem]">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center overflow-hidden">
          {packages.map((p, i) => (
            <span key={p.id} className="pg-ghost display absolute bottom-0 whitespace-nowrap text-[34vw] leading-[0.8] text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.9)]" style={{ opacity: i === 0 ? 0.16 : 0 }}>
              {p.name}
            </span>
          ))}
        </div>
        <div className="relative z-10 px-[var(--pad)]">
          <ul className="flex justify-between">
            {packages.map((p, i) => (
              <li key={p.id}>
                <button type="button" onClick={() => go.current(i)} className={`pg-step mono flex min-h-11 items-center gap-1.5 text-[0.64rem] text-paper ${i === 0 ? "on" : ""}`}>
                  <span className="text-lilac">{p.no}</span> {p.name}
                </button>
              </li>
            ))}
          </ul>
          <div className="relative h-px bg-paper/15">
            <span className="pg-bar absolute inset-y-0 left-0 w-full origin-left bg-lilac" style={{ transform: "scaleX(0)" }} />
          </div>
        </div>
        <ul className="pg-area relative z-10 mt-2 min-h-0 flex-1 [perspective:1200px]" aria-label="Monthly packages">
          {packages.map((p, i) => (
            <CompactSlide key={p.id} p={p} mid={i === 1} />
          ))}
        </ul>
      </div>
    </div>
  );
}

/**
 * The fallback for phones on their side and reduced motion: a swipeable row, native scroll (so vertical scrolling stays natural and you can always scroll past it).
 * As the row moves, the card nearest the middle grows sharp and full, the others sit back; the card that takes focus plays the same
 * reveal as the desktop slide. Arrows and the step bar move between cards.
 */
function PhoneRow() {
  const row = useRef<HTMLUListElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);
  const to = useRef<(i: number) => void>(() => {});

  useEffect(() => {
    const ul = row.current;
    if (!ul) return;
    const cards = Array.from(ul.querySelectorAll<HTMLElement>(".pg-card"));
    const n = cards.length;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pitch = () => (cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : 0) || 1; // 0 while the row is hidden (desktop)
    let cur = -1;
    let seen = false; // the first reveal waits until the row is on screen
    let raf = 0;

    const apply = () => {
      raf = 0;
      if (!ul.offsetParent) return; // the phone row is hidden on a desktop: nothing to do
      const p = Math.max(0, Math.min(n - 1, ul.scrollLeft / pitch()));
      if (!reduce) {
        cards.forEach((c, i) => {
          const f = Math.max(0, 1 - Math.abs(p - i));
          gsap.set(c, { scale: 0.88 + 0.12 * f, opacity: 0.5 + 0.5 * f });
        });
      }
      if (bar.current) bar.current.style.transform = `scaleX(${(p / (n - 1)).toFixed(3)})`;
      const a = Math.round(p);
      if (a !== cur) {
        cur = a;
        setActive(a);
        if (!reduce && seen) reveal(cards[a]);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    ul.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    apply();

    const st = reduce
      ? null
      : ScrollTrigger.create({
          trigger: ul,
          start: "top 80%",
          once: true,
          onEnter: () => {
            if (!ul.offsetParent) return;
            seen = true;
            reveal(cards[Math.max(0, cur)]);
          },
        });

    to.current = (i) => ul.scrollTo({ left: Math.max(0, Math.min(n - 1, i)) * pitch(), behavior: reduce ? "auto" : "smooth" });
    return () => {
      ul.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      st?.kill();
    };
  }, []);

  return (
    <div className="pg-prow lg:hidden">
      <ul
        ref={row}
        tabIndex={0}
        className="pg-scroll -mx-[var(--pad)] mt-[clamp(2rem,5vw,3.5rem)] flex snap-x snap-mandatory items-stretch gap-[3vw] overflow-x-auto overscroll-x-contain pb-5 [perspective:1400px]"
        style={{ paddingInline: "calc((100vw - min(84vw, 26rem)) / 2)", scrollbarWidth: "none" }}
        aria-label="Monthly packages: swipe or use the arrows"
      >
        {packages.map((p, i) => (
          <PhoneCard key={p.id} p={p} mid={i === 1} />
        ))}
      </ul>

      <div className="mt-1 flex items-center gap-3">
        <button type="button" aria-label="Previous package" disabled={active === 0} onClick={() => to.current(active - 1)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-paper/30 text-paper transition-opacity disabled:opacity-30">
          <span aria-hidden>←</span>
        </button>
        <div className="min-w-0 flex-1">
          <ul className="flex justify-between">
            {packages.map((p, i) => (
              <li key={p.id}>
                <button type="button" onClick={() => to.current(i)} aria-current={active === i} className={`pg-step mono flex min-h-11 items-center gap-1.5 text-[0.64rem] text-paper ${active === i ? "on" : ""}`}>
                  <span className="text-lilac">{p.no}</span> <span className="max-[400px]:sr-only">{p.name}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="relative h-px bg-paper/15">
            <span ref={bar} className="absolute inset-y-0 left-0 w-full origin-left bg-lilac" style={{ transform: "scaleX(0)" }} />
          </div>
        </div>
        <button type="button" aria-label="Next package" disabled={active === packages.length - 1} onClick={() => to.current(active + 1)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-paper/30 text-paper transition-opacity disabled:opacity-30">
          <span aria-hidden>→</span>
        </button>
      </div>
    </div>
  );
}

/** phones and touch screens: there is no hover, so the rate cards work differently there (see RateReel) */
const RATE_TOUCH = "(max-width: 767px), (hover: none)";

/** "From ₹25,000 / project" -> its parts, so the figure can be set large and counted up. "Custom quotation" has none */
const parseFee = (fee: string) => {
  const m = fee.match(/^(From )?₹([\d,]+) \/ (.+)$/);
  return m ? { from: !!m[1], amount: Number(m[2].replace(/,/g, "")), unit: m[3] } : null;
};

/**
 * The rate cards for a thumb. Swiping does what hovering does with a mouse: the card that reaches the middle opens its price by
 * itself and counts it up, its neighbours sit back. The ticks underneath jump to any service, and the whole list can be unfolded.
 */
function RateReel() {
  const row = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const [seen, setSeen] = useState(false); // the first price opens when the row is actually on screen
  const [all, setAll] = useState(false);
  const n = rateCard.length;

  const pitch = () => {
    const [a, b] = Array.from(row.current?.children ?? []) as HTMLElement[];
    return a && b ? b.offsetLeft - a.offsetLeft : 1;
  };
  const go = (i: number) => row.current?.scrollTo({ left: Math.max(0, Math.min(n - 1, i)) * pitch(), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });

  useEffect(() => {
    const ul = row.current;
    if (!ul) return;
    const cards = Array.from(ul.children) as HTMLElement[];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const apply = () => {
      raf = 0;
      if (!ul.offsetParent) return; // hidden on a desktop
      const p = Math.max(0, Math.min(n - 1, ul.scrollLeft / (cards[1].offsetLeft - cards[0].offsetLeft || 1)));
      if (!reduce) {
        cards.forEach((c, i) => {
          const f = Math.max(0, 1 - Math.abs(p - i));
          c.style.transform = `scale(${(0.9 + 0.1 * f).toFixed(3)})`;
          c.style.opacity = (0.5 + 0.5 * f).toFixed(3);
        });
      }
      setAt(Math.round(p));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    ul.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    apply();
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.6 });
    io.observe(ul);
    return () => {
      ul.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [n]);

  // the figure counts up as its card opens
  useEffect(() => {
    const el = row.current?.children[at]?.querySelector<HTMLElement>("[data-amount]");
    if (!el || !seen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const to = Number(el.dataset.amount);
    const o = { v: to * 0.4 };
    const t = gsap.to(o, { v: to, duration: 0.7, ease: "power3.out", onUpdate: () => (el.textContent = inr(Math.round(o.v))) });
    return () => {
      t.kill();
      el.textContent = inr(to);
    };
  }, [at, seen]);

  const arrow = "grid h-11 w-11 shrink-0 place-items-center rounded-full border border-paper/30 text-paper transition-opacity disabled:opacity-30";

  return (
    <div className="pg-reel mt-12">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="mono text-[0.66rem] text-paper/55">Individual service rate cards</p>
          <p className="mono mt-2 text-[0.62rem] text-paper/40">Swipe · the price opens by itself</p>
        </div>
        <p className="mono shrink-0 text-[0.7rem] text-paper/60">
          <span className="text-lilac">{String(at + 1).padStart(2, "0")}</span> / {String(n).padStart(2, "0")}
        </p>
      </div>

      <ul
        ref={row}
        className="pg-scroll -mx-[var(--pad)] mt-4 flex snap-x snap-mandatory gap-2 overflow-x-auto overscroll-x-contain py-2"
        style={{ paddingInline: "calc((100vw - min(74vw, 18rem)) / 2)", scrollbarWidth: "none" }}
        aria-label="Individual service rates"
      >
        {rateCard.map((r, i) => {
          const fee = parseFee(r.fee);
          const on = seen && at === i;
          return (
            <li key={r.service} className="w-[min(74vw,18rem)] shrink-0 snap-center" data-on={on}>
              <div onClick={() => at !== i && go(i)} className={`relative flex h-[12.25rem] max-[359px]:h-[13rem] flex-col overflow-hidden rounded-[1.5rem] border transition-colors duration-500 ${on ? "border-lilac/70 bg-signal/25" : "border-paper/15 bg-paper/[0.04]"}`}>
                <div className="flex-1 p-5">
                  <p className="mono text-[0.62rem] text-paper/50">{String(i + 1).padStart(2, "0")}</p>
                  <p className="display mt-2 text-[1.25rem] leading-[1.08] text-paper max-[359px]:text-[1.05rem]">{r.service}</p>
                </div>
                <div className="pg-fee absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-lilac px-5 py-3.5 text-ink max-[359px]:gap-1 max-[359px]:px-3.5">
                  <p className="min-w-0">
                    <span className="mono block text-[0.56rem] opacity-70">{fee ? (fee.from ? "Starting from" : "Rate") : "Quoted per project"}</span>
                    {fee ? (
                      <>
                        <span data-amount={fee.amount} className="display text-[1.7rem] leading-none max-[359px]:text-[1.2rem]">{inr(fee.amount)}</span>
                        <span className="mono ml-1.5 whitespace-nowrap text-[0.6rem] max-[359px]:ml-1">/ {fee.unit}</span>
                      </>
                    ) : (
                      <span className="display text-[1.25rem] leading-tight max-[359px]:text-[1rem]">{r.fee}</span>
                    )}
                  </p>
                  <Link href="/contact" tabIndex={on ? 0 : -1} aria-label={`Enquire about ${r.service}`} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink text-paper max-[359px]:h-9 max-[359px]:w-9">
                    <span aria-hidden>→</span>
                  </Link>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-2 flex items-center gap-2">
        <button type="button" aria-label="Previous service" disabled={at === 0} onClick={() => go(at - 1)} className={arrow}>
          <span aria-hidden>←</span>
        </button>
        <div className="flex min-w-0 flex-1 items-center">
          {rateCard.map((r, i) => (
            <button key={r.service} type="button" onClick={() => go(i)} aria-label={r.service} aria-current={at === i} className="flex h-11 min-w-0 flex-1 items-center justify-center">
              <span className={`block w-[3px] rounded-full transition-all duration-300 ${at === i ? "h-5 bg-lilac" : "h-2.5 bg-paper/25"}`} />
            </button>
          ))}
        </div>
        <button type="button" aria-label="Next service" disabled={at === n - 1} onClick={() => go(at + 1)} className={arrow}>
          <span aria-hidden>→</span>
        </button>
      </div>

      <button type="button" aria-expanded={all} onClick={() => setAll((v) => !v)} className="mono mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-paper/20 text-[0.66rem] text-paper/80">
        {all ? "Hide the full list" : `See all ${n} rates at once`} <span aria-hidden>{all ? "−" : "+"}</span>
      </button>
      {all && (
        <ul className="pg-all mt-3 rounded-[1.5rem] border border-paper/15 bg-paper/[0.04] px-4">
          {rateCard.map((r) => (
            <li key={r.service} className="flex items-baseline justify-between gap-4 border-b border-paper/10 py-3 last:border-b-0">
              <span className="min-w-0 text-[0.82rem] leading-snug text-paper/80">{r.service}</span>
              <span className="shrink-0 text-right text-[0.82rem] font-medium text-lilac">{r.fee}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * Individual service rates as a row of cards, Google SEO first. Swipe, use the arrows, or Tab through them.
 * A card shows its rate when you hover it, focus it (keyboard) or tap it; the rate is always in the page text, so nothing is lost for readers or search.
 */
function RateCards() {
  const row = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [at, setAt] = useState(0);
  const n = rateCard.length;

  useEffect(() => {
    const ul = row.current;
    if (!ul) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const c = ul.children[1] as HTMLElement | undefined;
        const pitch = c ? c.offsetLeft - (ul.children[0] as HTMLElement).offsetLeft : 1;
        setAt(Math.min(n - 1, Math.max(0, Math.round(ul.scrollLeft / pitch))));
      });
    };
    ul.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      ul.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [n]);

  const go = (d: number) => {
    const ul = row.current;
    if (!ul) return;
    const c = ul.children[1] as HTMLElement;
    const pitch = c.offsetLeft - (ul.children[0] as HTMLElement).offsetLeft;
    ul.scrollBy({ left: d * pitch * (window.innerWidth < 640 ? 1 : 2), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  return (
    <div className="pg-mouse mt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mono text-[0.66rem] text-paper/55">Individual service rate cards</p>
          <p className="mono mt-2 text-[0.62rem] text-paper/40">
            Swipe or use the arrows · hover or focus a card for its rate
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="mono text-[0.7rem] text-paper/60">
            <span className="text-lilac">{String(at + 1).padStart(2, "0")}</span> / {String(n).padStart(2, "0")}
          </span>
          <button type="button" aria-label="Previous services" disabled={at === 0} onClick={() => go(-1)} className="grid h-11 w-11 place-items-center rounded-full border border-paper/30 text-paper transition-[opacity,background-color] hover:bg-paper hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-paper">
            <span aria-hidden>←</span>
          </button>
          <button type="button" aria-label="Next services" disabled={at >= n - 1} onClick={() => go(1)} className="grid h-11 w-11 place-items-center rounded-full border border-paper/30 text-paper transition-[opacity,background-color] hover:bg-paper hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-paper">
            <span aria-hidden>→</span>
          </button>
        </div>
      </div>

      <ul
        ref={row}
        className="pg-scroll pg-rate -mx-[var(--pad)] mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-[var(--pad)] pb-3 [scroll-padding-inline:var(--pad)] md:gap-4"
        style={{ scrollbarWidth: "none" }}
        aria-label="Individual service rates"
      >
        {rateCard.map((r, i) => {
          const shown = open === i;
          const starting = r.fee.startsWith("From");
          return (
            <li key={r.service} className="w-[72vw] max-w-[17rem] shrink-0 snap-start sm:w-[15rem]">
              <button
                type="button"
                aria-expanded={shown}
                onClick={() => setOpen(shown ? null : i)}
                onBlur={() => setOpen((c) => (c === i ? null : c))}
                className={`pg-rc group relative flex h-[13.5rem] w-full flex-col gap-3 overflow-hidden rounded-[1.5rem] border p-5 text-left transition-[border-color,background-color] duration-500 ${
                  shown ? "border-lilac/70 bg-signal/25" : "border-paper/15 bg-paper/[0.04] hover:border-lilac/50 focus-visible:border-lilac/70"
                }`}
                data-open={shown}
              >
                <span className="mono flex items-center justify-between text-[0.62rem] text-paper/50">
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <span aria-hidden className="grid h-6 w-6 place-items-center rounded-full border border-paper/25 text-[0.8rem] leading-none transition-transform duration-500 group-hover:rotate-45 group-data-[open=true]:rotate-45">+</span>
                </span>
                <span className="display text-[1.3rem] leading-[1.08] text-paper">{r.service}</span>
                {/* (the title sits at the top so the rate that slides up from the bottom never covers it) */}
                {/* the rate: slides up over the card on hover / focus / tap */}
                <span className="pg-rc-fee absolute inset-x-0 bottom-0 flex translate-y-full flex-col gap-1 bg-lilac px-5 py-4 text-ink transition-transform duration-500 ease-[var(--ease)] group-hover:translate-y-0 group-focus-visible:translate-y-0 group-data-[open=true]:translate-y-0">
                  <span className="mono text-[0.58rem] opacity-70">{starting ? "Starting rate" : r.fee === "Custom quotation" ? "Quoted per project" : "Rate"}</span>
                  <span className="display text-[1.15rem] leading-tight">{r.fee}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function Packages() {
  const root = useRef<HTMLElement>(null);
  const go = useRef<(i: number) => void>(() => {});

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".pg-head > *", { opacity: 0, y: 34, duration: 1, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: ".pg-head", start: "top 85%", once: true } });
        gsap.utils.toArray<HTMLElement>(".pg-card").forEach((c, i) => {
          gsap.from(c.querySelector(".pg-face"), { opacity: 0, y: 90, rotateX: -8, duration: 1.2, delay: i * 0.1, ease: "expo.out", scrollTrigger: { trigger: c, start: "top 90%", once: true } });
          // the tiles light up one after another, as if each piece of the month were being made
          gsap.from(c.querySelectorAll(".pg-tile"), {
            scale: 0,
            opacity: 0,
            duration: 0.5,
            stagger: 0.035,
            ease: "back.out(2.4)",
            scrollTrigger: { trigger: c, start: "top 70%", once: true },
          });
        });
        gsap.from(".pg-add", { opacity: 0, y: 40, duration: 1, stagger: 0.12, ease: "power3.out", scrollTrigger: { trigger: ".pg-add", start: "top 90%", once: true } });
        gsap.from(".pg-rate li", { opacity: 0, x: -24, duration: 0.7, stagger: 0.05, ease: "power3.out", scrollTrigger: { trigger: ".pg-rate", start: "top 85%", once: true } });
      });
    },
    { scope: root }
  );

  /** the presentation: pinned, the track slides across one package at a time, the others sit beside it small and blurred */
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const stage = root.current?.querySelector<HTMLElement>(".pg-stage");
        if (!stage) return;
        const track = stage.querySelector<HTMLElement>(".pg-track")!;
        const slides = gsap.utils.toArray<HTMLElement>(".pg-slide", stage);
        const ghosts = gsap.utils.toArray<HTMLElement>(".pg-ghost", stage);
        const steps = gsap.utils.toArray<HTMLElement>(".pg-step", stage);
        const bar = stage.querySelector<HTMLElement>(".pg-bar")!;
        const n = slides.length;
        const pitch = () => slides[1].offsetLeft - slides[0].offsetLeft;
        let active = -1;

        /** p runs 0..n-1: how far along the track we are. The nearer a package is to the middle, the sharper and larger it gets. */
        const apply = (p: number) => {
          slides.forEach((sl, i) => {
            const f = Math.max(0, 1 - Math.abs(p - i));
            gsap.set(sl, { scale: 0.8 + 0.2 * f, opacity: 0.45 + 0.55 * f, filter: `blur(${((1 - f) * 7).toFixed(2)}px)`, rotateY: (i - p) * -9, z: -120 * (1 - f) });
            gsap.set(ghosts[i], { opacity: 0.16 * f, xPercent: (i - p) * -14 });
          });
          gsap.set(bar, { scaleX: p / (n - 1) });
          const a = Math.round(p);
          if (a !== active) {
            active = a;
            steps.forEach((st, i) => st.classList.toggle("on", i === a));
            reveal(slides[a]);
          }
        };
        apply(0);

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: stage,
            start: "top top",
            end: () => `+=${Math.round((n - 1) * window.innerHeight * 0.95)}`,
            pin: true,
            scrub: 0.6,
            snap: { snapTo: 1 / (n - 1), duration: { min: 0.3, max: 0.8 }, delay: 0.06, ease: "power2.inOut" },
            invalidateOnRefresh: true,
          },
          onUpdate: () => apply(tl.progress() * (n - 1)),
        });
        tl.to(track, { x: () => -(n - 1) * pitch() }, 0);

        go.current = (i) => {
          const st = tl.scrollTrigger;
          if (st) window.scrollTo({ top: st.start + (i / (n - 1)) * (st.end - st.start), behavior: "smooth" });
        };
        return () => {
          go.current = () => {};
        };
      });
    },
    { scope: root }
  );

  return (
    <section ref={root} id="packages" data-nav="dark" aria-labelledby="pg-title" className="relative z-10 -mt-8 overflow-clip rounded-t-[1.75rem] bg-ink text-paper">
      <style>{`.pg-pstage{display:none}@media ${PHONE_STAGE}{.pg-pstage{display:block}.pg-prow{display:none}}.pg-reel{display:none}@media ${RATE_TOUCH}{.pg-reel{display:block}.pg-mouse{display:none}}.pg-fee{transform:translateY(101%);transition:transform .45s var(--ease)}[data-on=true] .pg-fee{transform:none}@media (prefers-reduced-motion:reduce){.pg-fee{transform:none;transition:none}}.pg-scroll::-webkit-scrollbar{display:none}.pg-step{opacity:.4;transition:opacity .4s}.pg-step.on{opacity:1}.pg-faint{background-image:radial-gradient(rgba(255,255,255,.06) 1px,transparent 1.2px);background-size:16px 16px}`}</style>
      <div aria-hidden className="pg-faint pointer-events-none absolute inset-0" />
      <div aria-hidden className="pointer-events-none absolute -left-[20%] top-[8%] h-[38rem] w-[38rem] [background:radial-gradient(closest-side,rgba(106,61,255,0.30),transparent)]" />
      <div aria-hidden className="pointer-events-none absolute -right-[15%] top-[48%] h-[34rem] w-[34rem] [background:radial-gradient(closest-side,rgba(164,139,255,0.2),transparent)]" />

      <div className="relative px-[var(--pad)] pb-[clamp(5rem,10vw,9rem)] pt-[clamp(4.5rem,9vw,8.5rem)] max-md:pt-32">
        <div className="pg-head max-w-[52rem]">
          <p className="mono flex items-center gap-3 text-lilac">
            <i className="rec" /> Monthly retainers
          </p>
          <h2 id="pg-title" className="display mt-5 text-[clamp(2rem,4.8vw,4.6rem)] leading-[0.98] max-md:mt-8">
            Three ways to keep <span className="serif-i text-lilac">showing up.</span>
          </h2>
          <p className="mt-5 max-w-[34rem] text-[1.02rem] leading-snug text-paper/65 max-md:mt-5 max-md:text-[0.9rem] max-md:leading-[1.65] max-md:text-paper/55">Content, creative and digital marketing on a monthly retainer. Pick the rhythm that fits your brand; every package comes with reporting, meetings and complimentary Google SEO.</p>
        </div>

        {/* desktop: the presentation (pinned, slides across one package at a time) */}
        <div className="-mx-[var(--pad)] mt-[clamp(1.5rem,3vw,2.5rem)] hidden lg:block motion-reduce:lg:hidden">
        <div className="pg-stage relative h-svh w-full overflow-hidden">
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 top-[35%] flex justify-center overflow-hidden">
            {packages.map((p, i) => (
              <span key={p.id} className="pg-ghost display absolute bottom-0 whitespace-nowrap text-[clamp(10rem,24vw,26rem)] leading-[0.8] text-transparent [-webkit-text-stroke:1.5px_rgba(255,255,255,0.9)]" style={{ opacity: i === 0 ? 0.16 : 0 }}>
                {p.name}
              </span>
            ))}
          </div>

          {/* top bar: where you are in the presentation */}
          <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-6 px-[var(--pad)] pt-[5.4rem]">
            <p className="mono text-[0.66rem] text-paper/55">Scroll to move through the packages</p>
            <div className="w-[min(34rem,50vw)]">
              <ul className="flex justify-between">
                {packages.map((p, i) => (
                  <li key={p.id}>
                    <button type="button" onClick={() => go.current(i)} className={`pg-step mono flex items-center gap-2 text-[0.68rem] text-paper ${i === 0 ? "on" : ""}`}>
                      <span className="text-lilac">{p.no}</span> {p.name}
                    </button>
                  </li>
                ))}
              </ul>
              <div className="relative mt-3 h-px bg-paper/15">
                <span className="pg-bar absolute inset-y-0 left-0 w-full origin-left bg-lilac" style={{ transform: "scaleX(0)" }} />
              </div>
            </div>
          </div>

          <div className="relative flex h-full items-center pt-16" style={{ perspective: "1600px" }}>
            <ul className="pg-track flex items-center gap-[3vw] pl-[22vw] pr-[22vw]" aria-label="Monthly packages">
              {packages.map((p, i) => (
                <Slide key={p.id} p={p} i={i} />
              ))}
            </ul>
          </div>
        </div>
        </div>

        {/* phones: the same presentation, compact. The swipeable row takes over where it cannot run */}
        <PhoneStage />
        <PhoneRow />

        {/* desktop with reduced motion: no pinned slideshow (it needs the scroll animation), just all three packages side by side, fully readable */}
        <ul className="mt-[clamp(2rem,4vw,3rem)] hidden items-stretch gap-6 motion-reduce:lg:grid motion-reduce:lg:grid-cols-3" aria-label="Monthly packages">
          {packages.map((p, i) => (
            <PhoneCard key={p.id} p={p} mid={i === 1} grid />
          ))}
        </ul>

        <p className="mono mx-auto mt-[clamp(2rem,4vw,3.5rem)] max-w-[44rem] text-center text-[0.68rem] leading-relaxed text-paper/55 max-md:[@media(min-height:820px)]:-mt-9">
          Paid advertising is not included in any package. Meta ads management / lead generation is an add-on from {inr(metaAddon.price)} / month, kept separate from every retainer. Google ads and other paid platforms are billed separately, and media spend is excluded.
        </p>

        {/* add-ons and single services */}
        <div className="mt-[clamp(4rem,8vw,7rem)]">
          <p className="mono text-lilac">Add-ons &amp; single services</p>
          <h3 className="display mt-4 text-[clamp(1.7rem,3vw,2.8rem)] leading-[1]">
            Only need <span className="serif-i text-lilac">one thing?</span>
          </h3>
          <p className="mt-4 max-w-[28rem] text-[0.98rem] leading-snug text-paper/65">For clients who want individual services, or support beyond their retainer.</p>

          {/* the Meta ads add-on: big, because it is the one most clients add */}
          <div className="pg-add relative mt-8 grid gap-6 overflow-hidden rounded-[2rem] border border-lilac/50 bg-gradient-to-br from-signal/40 via-signal/15 to-signal/5 p-7 sm:p-10 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:items-end md:gap-10">
            <PixelIcon name="meta-ads" className="pointer-events-none absolute -right-4 -top-4 h-36 w-36 text-paper/10 sm:h-48 sm:w-48" />
            <div className="relative">
              <p className="mono flex items-center gap-2 text-[0.66rem] text-lilac">
                <i className="rec" /> Add-on for every retainer
              </p>
              <p className="display mt-4 text-[clamp(1.7rem,3.4vw,2.9rem)] leading-[1.02]">{metaAddon.title}</p>
              <p className="mt-4 max-w-[30rem] text-[0.95rem] leading-snug text-paper/70">{metaAddon.spend} {metaAddon.note}, so you can add it to any package, or take it on its own.</p>
            </div>
            <div className="relative md:text-right">
              <p className="mono text-[0.7rem] text-paper/70">From</p>
              <p className="display text-[clamp(3rem,7vw,5.6rem)] leading-[0.9]">{inr(metaAddon.price)}</p>
              <p className="mono mt-2 text-[0.72rem] text-paper/75">/ {metaAddon.unit}</p>
              <Link href="/contact" className="mono mt-6 inline-flex items-center gap-3 rounded-full bg-paper px-7 py-4 text-[0.74rem] text-ink transition-[background-color,transform] duration-300 hover:-translate-y-0.5 hover:bg-lilac">
                Add it to my plan <span aria-hidden>→</span>
              </Link>
            </div>
          </div>

          <RateReel />
          <RateCards />
        </div>

        {/* the fine print */}
        <div className="mt-[clamp(3rem,6vw,5rem)] grid gap-4 border-t border-paper/12 pt-8 max-md:mt-20 max-md:gap-8 max-md:pt-12 md:grid-cols-3 md:gap-8">
          {terms.map((t, i) => (
            <p key={i} className="text-[0.8rem] leading-relaxed text-paper/50 max-md:text-[0.76rem] max-md:leading-[1.8] max-md:text-paper/45">
              <span className="mono mr-2 text-lilac">0{i + 1}</span>
              {t}
            </p>
          ))}
        </div>

        <div className="mt-[clamp(3rem,6vw,5rem)] flex flex-wrap items-center justify-between gap-5 max-md:mt-24 max-md:gap-9">
          <p className="display text-[clamp(1.4rem,2.4vw,2.2rem)] leading-[1.05] max-md:text-[1.35rem] max-md:leading-[1.15]">
            Not sure which fits? <span className="serif-i text-lilac">Let&apos;s talk it through.</span>
          </p>
          <Link href="/contact" className="mono inline-flex items-center gap-3 rounded-full bg-signal px-8 py-4 text-[0.76rem] text-paper transition-[filter,transform] hover:-translate-y-0.5 hover:brightness-110">
            Start the conversation <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
