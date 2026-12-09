"use client";

/**
 * Preloader — just the real CREOIT logo on white. Two moves: (1) the whole word
 * "creoit" writes itself on, left to right, as one piece; (2) the dot of the i is a round ticker
 * that flips through our social icons, then settles into a plain round purple dot. The full stop is a
 * matching round dot. (The logo art is cut into two files with both dots removed:
 * public/images/logo/pl-script.png and pl-it.png.)
 *
 * Exit: that dot is the lens. Purple floods out of it and swallows the page,
 * then an iris opens from the same point and reveals the site underneath
 * (the hero camera pushes in, the headline rises, the nav drops).
 *
 * Plays on every full page load (client-side navigation keeps the shell
 * mounted, so it doesn't replay). Reduced motion: a quick fade instead.
 *
 * Built to stay smooth on a phone while the page is still starting up behind it. Everything up to the exit (the write-on, the dot, the
 * flipping icons) is plain CSS animation of transforms and opacity, which runs on the graphics chip from the very first paint, so the page
 * hydrating and setting itself up cannot make it stutter. The exit (the flood, then the reveal) is driven by GSAP and starts when that CSS
 * sequence ends, by which time the page is quiet again. The flood is a circle that scales (no repaint). The iris that follows is the same
 * on every device: on a desktop it is a mask, on a phone it is a small canvas (purple with a round hole that grows), because a full-screen
 * CSS mask repainted every frame is what made a phone lag.
 */

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { markReady } from "@/lib/ready";
import { useLenis } from "@/providers/SmoothScrollProvider";

const ICONS = [
  { src: "/images/instagram.png", alt: "Instagram" },
  { src: "/images/facebook.png", alt: "Facebook" },
  { src: "/images/twitter.png", alt: "X" },
  { src: "/images/youtube%20(1).png", alt: "YouTube" },
  { src: "/images/linkedin%20(1).png", alt: "LinkedIn" },
];

/** logo geometry: the art is 1762x542; the i dot centre is at (75.6%, 6.7%), the full stop at (97.8%, 92.8%) */
const SCRIPT_W = (1277 / 1762) * 100;
/** the art has a 38px gap between the o and the i; the "it" slides left so they join */
const JOIN = (40 / 1762) * 100;

/* ── the CSS sequence (seconds from the first paint) ───────────────────────────────────────────── */
const FLIPS = 7;
const FLIP = 0.2;
const FIRST = 1.5; // the first flip
const SETTLE = FIRST + FLIPS * FLIP + 0.1; // 3.0: the icons fade and the ticker becomes the dot
const SEQ = SETTLE + 0.75; // 3.75: the CSS part is over
/** where the exit starts, measured from the first paint: the dot breathes in */
const EXIT_AT = SETTLE + 0.72;

const EASE_IN = "cubic-bezier(.55,.085,.68,.53)";
const EASE_OUT = "cubic-bezier(.25,.46,.45,.94)";

/** the keyframes of one icon's slot: it starts parked above (or showing, for the first), slides out down on its turn and in from above on its turn */
function iconCss(j: number) {
  type Stop = { t: number; y: number; ease?: string; o?: number };
  const total = SETTLE + 0.2;
  const events: { start: number; end: number; from: number; to: number; ease: string }[] = [];
  for (let k = 0; k < FLIPS; k++) {
    const at = FIRST + k * FLIP;
    if (k % ICONS.length === j) events.push({ start: at, end: at + FLIP * 0.8, from: 0, to: 100, ease: EASE_IN });
    if ((k + 1) % ICONS.length === j) events.push({ start: at + FLIP * 0.2, end: at + FLIP, from: -100, to: 0, ease: EASE_OUT });
  }
  events.sort((a, b) => a.start - b.start);
  let y = j === 0 ? 0 : -100;
  const stops: Stop[] = [{ t: 0, y }];
  for (const e of events) {
    if (y !== e.from) {
      stops.push({ t: e.start - 0.002, y });
      stops.push({ t: e.start - 0.001, y: e.from });
    }
    stops.push({ t: e.start, y: e.from, ease: e.ease });
    stops.push({ t: e.end, y: e.to });
    y = e.to;
  }
  stops.push({ t: SETTLE, y, o: 1 }, { t: total, y, o: 0 });
  const frames = stops
    .map((s) => `${((s.t / total) * 100).toFixed(3)}%{transform:translateY(${s.y}%);opacity:${s.o ?? 1};${s.ease ? `animation-timing-function:${s.ease};` : ""}}`)
    .join("");
  return `@keyframes pl-ic-${j}{${frames}}.pl-ic-${j}{animation:pl-ic-${j} ${total}s linear both}`;
}

const pct = (t: number) => `${((t / SEQ) * 100).toFixed(3)}%`;
const CSS = `
  .pl-cover{position:absolute;inset:-14% -1%;background:#fff;will-change:transform;animation:pl-wipe 1.6s cubic-bezier(.45,0,.55,1) .15s both}
  @keyframes pl-wipe{to{transform:translateX(101%)}}
  .pl-stop{animation:pl-stop .6s cubic-bezier(.34,1.56,.64,1) 1.45s both;will-change:transform}
  @keyframes pl-stop{from{transform:scale(0)}to{transform:scale(1)}}
  .pl-tile{animation:pl-tile ${SEQ}s linear both;will-change:transform}
  @keyframes pl-tile{
    0%,${pct(1.2)}{transform:translateY(-25%) scale(0);opacity:0}
    ${pct(1.5)}{transform:translateY(-25%) scale(1.12);opacity:1;animation-timing-function:ease-in-out}
    ${pct(1.8)},${pct(SETTLE + 0.05)}{transform:translateY(-25%) scale(1);opacity:1}
    ${pct(SETTLE + 0.26)}{transform:translateY(-10%) scale(.38)}
    ${pct(SETTLE + 0.45)}{transform:translateY(0) scale(.52)}
    ${pct(SETTLE + 0.6)}{transform:translateY(0) scale(.45)}
    100%{transform:translateY(0) scale(.47);opacity:1}
  }
  ${ICONS.map((_, j) => iconCss(j)).join("")}
  @media (prefers-reduced-motion: reduce){
    .pl-cover,.pl-icon{display:none}
    .pl-stop{animation:none;transform:scale(1)}
    .pl-tile{animation:none;transform:scale(.47);opacity:1}
  }
`;

/** purple everywhere except a round hole of radius r at (cx, cy) */
function drawIris(cv: HTMLCanvasElement, cx: number, cy: number, r: number) {
  const g = cv.getContext("2d");
  if (!g) return;
  g.globalCompositeOperation = "source-over";
  g.clearRect(0, 0, cv.width, cv.height);
  g.fillStyle = "#6a3dff";
  g.fillRect(0, 0, cv.width, cv.height);
  if (r > 0) {
    g.globalCompositeOperation = "destination-out";
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.fill();
  }
}

export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const curtain = useRef<HTMLDivElement>(null);
  const tile = useRef<HTMLDivElement>(null);
  const iris = useRef<HTMLCanvasElement>(null);
  const [gone, setGone] = useState(false);
  const lenis = useLenis();

  useEffect(() => {
    const el = sheet.current;
    if (!el) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const handheld = window.matchMedia("(hover: none) and (pointer: coarse)").matches || window.innerWidth < 700;
    document.documentElement.style.overflow = "hidden";
    lenis?.stop();

    const finish = () => {
      document.documentElement.style.overflow = "";
      lenis?.start();
      setGone(true);
    };

    if (reduce) {
      markReady();
      const t = gsap.to(root.current, { opacity: 0, duration: 0.5, delay: 0.3, onComplete: finish });
      return () => {
        t.kill();
        document.documentElement.style.overflow = "";
      };
    }

    // the CSS sequence has been running since the first paint; the exit starts when it ends
    // how far into that CSS sequence we are, read from the animation itself (every browser agrees on that); paint timing is only the fallback
    const running = el.querySelector<HTMLElement>(".pl-cover")?.getAnimations?.()[0]?.currentTime;
    const paint = performance.getEntriesByName("first-contentful-paint")[0] ?? performance.getEntriesByName("first-paint")[0];
    const sincePaint = Math.max(0, running != null ? Number(running) / 1000 : (performance.now() - (paint?.startTime ?? 0)) / 1000);
    const wait = Math.max(0, EXIT_AT - sincePaint);
    const seek = process.env.NODE_ENV !== "production" && new URLSearchParams(window.location.search).has("plseek");

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: finish, paused: true });
      if (seek) (window as unknown as { __plTl?: gsap.core.Timeline }).__plTl = tl; // dev-only: ?plseek holds the exit so it can be stepped through

      const hole = { v: 0 };
      let cx = 0;
      let cy = 0;
      let far = 0;

      // 0) hand the dot over from the CSS animation to GSAP, exactly where the animation left it
      tl.call(
        () => {
          tile.current!.style.animation = "none";
          gsap.set(tile.current, { scale: 0.47, yPercent: 0, opacity: 1 });
        },
        undefined,
        0
      )
        // 1) the dot breathes in
        .to(tile.current, { scale: 0.8, duration: 0.24, ease: "power2.out" }, 0)
        // 2) purple floods out of the dot and swallows the page: a circle that only ever scales
        .call(
          () => {
            const bb = tile.current!.getBoundingClientRect();
            cx = bb.left + bb.width / 2;
            cy = bb.top + bb.height / 2;
            far = Math.hypot(Math.max(cx, window.innerWidth - cx), Math.max(cy, window.innerHeight - cy)) + 40;
            const c = curtain.current!;
            c.style.width = c.style.height = `${(far * 2).toFixed(0)}px`;
            c.style.left = `${(cx - far).toFixed(0)}px`;
            c.style.top = `${(cy - far).toFixed(0)}px`;
            gsap.set(c, { scale: 0 });
          },
          undefined,
          0.18
        )
        .to(curtain.current, { scale: 1, duration: 0.72, ease: "power3.inOut" }, 0.18)
        // 3) the site is revealed underneath
        .call(
          () => {
            markReady();
            if (handheld) {
              // the page is fully covered by purple now: swap the white sheet and the flood for one canvas of purple with a hole in it
              const cv = iris.current!;
              cv.width = window.innerWidth;
              cv.height = window.innerHeight;
              drawIris(cv, cx, cy, 0);
              cv.style.display = "block";
              sheet.current!.style.visibility = "hidden";
              curtain.current!.style.visibility = "hidden";
              return;
            }
            const r = root.current!;
            r.style.setProperty("--cx", `${cx}px`);
            r.style.setProperty("--cy", `${cy}px`);
            r.style.setProperty("--r", "0px");
            const mask = "radial-gradient(circle at var(--cx) var(--cy), transparent var(--r), #000 calc(var(--r) + 1px))";
            r.style.setProperty("-webkit-mask-image", mask);
            r.style.setProperty("mask-image", mask);
          },
          undefined,
          0.78
        );
      // 4) the iris opens from the same point and the site shows through it
      tl.to(
        hole,
        {
          v: 1,
          duration: 1.05,
          ease: "expo.inOut",
          onUpdate: () => {
            if (handheld) drawIris(iris.current!, cx, cy, hole.v * far);
            else root.current!.style.setProperty("--r", `${(hole.v * far).toFixed(1)}px`);
          },
        },
        0.78
      );

      if (!seek) gsap.delayedCall(wait, () => tl.play());
    }, el);

    return () => {
      ctx.revert();
      document.documentElement.style.overflow = "";
    };
    // lenis arrives after first render; only stop/start is needed from it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (gone) return null;

  return (
    <div ref={root} id="preloader" aria-hidden="true" className="fixed inset-0 z-[200]">
      <style>{CSS}</style>

      <div ref={sheet} className="absolute inset-0 grid place-items-center bg-paper px-[var(--pad)] text-ink">
        {/* the real logo: script + it, with the two dots drawn here so they can be round */}
        <div className="relative w-[min(76vw,60rem)] md:w-[min(80vw,60rem)]" style={{ aspectRatio: "1762 / 542" }}>
          {/* the word shows as a cover slides away to the right: a wipe from left to right */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute inset-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/logo/pl-script.png" alt="" className="absolute left-0 top-0 h-full" style={{ width: `${SCRIPT_W}%` }} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/logo/pl-it.png" alt="" className="absolute top-0 h-full" style={{ left: `${SCRIPT_W - JOIN}%`, width: `${100 - SCRIPT_W}%` }} />
            </div>
            <div aria-hidden className="pl-cover" />
          </div>

          {/* the ticker: a round badge where the dot of the i sits */}
          <div
            ref={tile}
            className="pl-tile absolute aspect-square overflow-hidden rounded-full bg-signal shadow-[0_0_0_0.5vw_rgba(106,61,255,0.18)]"
            style={{ left: `${70.9 - JOIN}%`, top: "-8.5%", width: "9.4%" }}
          >
            {ICONS.map((ic, j) => (
              /* each slot is the FULL badge, so sliding ±100% moves the neighbour completely out of view */
              <div key={ic.alt} className={`pl-icon pl-ic-${j} absolute inset-0 grid place-items-center`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={ic.src} alt="" className="h-[50%] w-[50%] object-contain max-md:h-[64%] max-md:w-[64%]" style={{ filter: "brightness(0) invert(1)" }} />
              </div>
            ))}
          </div>

          {/* the full stop: a round purple dot, the twin of the settled ticker */}
          <div className="pl-stop absolute aspect-square rounded-full bg-signal" style={{ left: `${95.7 - JOIN}%`, top: "85.9%", width: "4.3%" }} />
        </div>
      </div>

      {/* a phone's iris: purple with a round hole that grows (drawn on a canvas; shown only for the reveal) */}
      <canvas ref={iris} aria-hidden className="absolute inset-0 hidden h-full w-full" />

      {/* purple flood: a circle that grows out of the dot */}
      <div ref={curtain} aria-hidden className="absolute rounded-full bg-signal will-change-transform" style={{ width: 0, height: 0, transform: "scale(0)" }} />
    </div>
  );
}
