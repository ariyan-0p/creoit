"use client";

/**
 * WhatWeDo — the six things we do: the camera's aperture beside a big list (no pinned scroll, about one screen).
 *
 * On the left, the aperture. On the right, the six disciplines as big rows between thin lines. Point at a row (tap, on a phone)
 * and the iris turns and stops down to that discipline's f-stop, the lights behind the blades sharpen, a purple bar swells out
 * behind the row, its name rolls over into italic, the things we do under it flash at the side, and under the list its headline,
 * description and a sketch of its illustration draw themselves on. The data lives in content/services.ts.
 */

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { services } from "@/content/services";

const RADII = [62, 53, 45, 37, 29, 21]; // hole circumradius per service
const STOPS = ["f/1.4", "f/2", "f/2.8", "f/4", "f/5.6", "f/8"];
const RIM = 94;
const N = 6;

/** Real, existing work to point at (Kalrav is branding + events). */
const SEEN_IN: Record<string, { href: string; label: string }> = {
  branding: { href: "/work/kalrav", label: "Kalrav Garba 2024" },
  experiences: { href: "/work/kalrav", label: "Kalrav Garba 2024" },
};

/** Soft lights behind the blades: [x, y, base radius]. */
const BOKEH: [number, number, number][] = [
  [-18, -12, 11],
  [22, -20, 9],
  [8, 18, 13],
  [-26, 14, 8],
  [30, 10, 7],
  [-4, -32, 10],
  [14, -2, 6],
  [-34, -22, 7],
];

function iris(r: number, rot: number) {
  const v = Array.from({ length: N }, (_, i) => {
    const a = ((i * 360) / N + rot) * (Math.PI / 180);
    return [Math.cos(a) * r, Math.sin(a) * r] as const;
  });
  // Blade edge i runs v[i] -> v[i+1]; extend it beyond v[i+1] out to the rim.
  const lines = v.map((p, i) => {
    const q = v[(i + 1) % N];
    const dx = q[0] - p[0];
    const dy = q[1] - p[1];
    const len = Math.hypot(dx, dy);
    const ux = dx / len;
    const uy = dy / len;
    const b = q[0] * ux + q[1] * uy;
    const c = q[0] * q[0] + q[1] * q[1] - RIM * RIM;
    const t = -b + Math.sqrt(b * b - c);
    return { x1: q[0], y1: q[1], x2: q[0] + ux * t, y2: q[1] + uy * t };
  });
  const hole = `M${v.map((p) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join("L")}Z`;
  return { lines, hole };
}

/* ── per-service illustrations (drawn on as the panel arrives) ───────────── */

const sk = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const D = { pathLength: 1 } as const; // lets every shape be "drawn on" with dashoffset 1 → 0

function Illus({ id }: { id: string }) {
  let body: ReactNode = null;
  switch (id) {
    case "branding": // identity construction sheet
      body = (
        <>
          <circle className="il" {...D} cx="70" cy="65" r="40" />
          <circle className="il" {...D} cx="70" cy="65" r="24" />
          <line className="il" {...D} x1="20" y1="65" x2="120" y2="65" />
          <line className="il" {...D} x1="70" y1="15" x2="70" y2="115" />
          <rect className="il" {...D} x="124" y="26" width="58" height="58" rx="9" />
          <path className="il" {...D} d="M124 102 H182 M124 114 H160" />
          <circle className="il-pop" cx="153" cy="55" r="10" fill="currentColor" />
        </>
      );
      break;
    case "content": // film strip with play
      body = (
        <>
          <rect className="il" {...D} x="14" y="28" width="172" height="74" rx="7" />
          <rect className="il" {...D} x="30" y="46" width="38" height="38" rx="3" />
          <rect className="il" {...D} x="81" y="46" width="38" height="38" rx="3" />
          <rect className="il" {...D} x="132" y="46" width="38" height="38" rx="3" />
          <path className="il" {...D} d="M92 55 L108 65 L92 75 Z" />
          <path className="il" {...D} d="M24 36 H176 M24 94 H176" />
        </>
      );
      break;
    case "performance": // rising line to a target
      body = (
        <>
          <path className="il" {...D} d="M20 112 H186 M20 112 V16" />
          <polyline className="il" {...D} points="26,96 56,84 82,90 112,58 142,50 172,24" />
          <circle className="il" {...D} cx="172" cy="24" r="10" />
          <circle className="il-pop" cx="172" cy="24" r="3.5" fill="currentColor" />
        </>
      );
      break;
    case "digital": // browser wireframe
      body = (
        <>
          <rect className="il" {...D} x="18" y="16" width="164" height="100" rx="9" />
          <line className="il" {...D} x1="18" y1="36" x2="182" y2="36" />
          <circle className="il-pop" cx="32" cy="26" r="2.6" fill="currentColor" />
          <circle className="il-pop" cx="42" cy="26" r="2.6" fill="currentColor" />
          <circle className="il-pop" cx="52" cy="26" r="2.6" fill="currentColor" />
          <rect className="il" {...D} x="30" y="46" width="84" height="32" rx="4" />
          <rect className="il" {...D} x="124" y="46" width="46" height="32" rx="4" />
          <rect className="il" {...D} x="30" y="86" width="36" height="20" rx="3" />
          <rect className="il" {...D} x="74" y="86" width="36" height="20" rx="3" />
          <rect className="il" {...D} x="118" y="86" width="52" height="20" rx="3" />
        </>
      );
      break;
    case "experiences": // ripples off a stage
      body = (
        <>
          <path className="il" {...D} d="M64 96 A36 36 0 0 1 136 96" />
          <path className="il" {...D} d="M44 96 A56 56 0 0 1 156 96" />
          <path className="il" {...D} d="M24 96 A76 76 0 0 1 176 96" />
          <path className="il" {...D} d="M18 110 H182" />
          <circle className="il-pop" cx="100" cy="96" r="4" fill="currentColor" />
          <circle className="il-pop" cx="60" cy="104" r="2.4" fill="currentColor" />
          <circle className="il-pop" cx="82" cy="106" r="2.4" fill="currentColor" />
          <circle className="il-pop" cx="118" cy="106" r="2.4" fill="currentColor" />
          <circle className="il-pop" cx="140" cy="104" r="2.4" fill="currentColor" />
        </>
      );
      break;
    default: // growth: compounding steps
      body = (
        <>
          <rect className="il" {...D} x="26" y="86" width="26" height="26" rx="3" />
          <rect className="il" {...D} x="62" y="68" width="26" height="44" rx="3" />
          <rect className="il" {...D} x="98" y="48" width="26" height="64" rx="3" />
          <rect className="il" {...D} x="134" y="24" width="26" height="88" rx="3" />
          <path className="il" {...D} d="M26 70 C70 62 112 42 168 14" />
          <path className="il" {...D} d="M156 12 L170 14 L166 28" />
        </>
      );
  }
  return (
    <svg viewBox="0 0 200 130" className="lp-il h-full w-full text-lilac" aria-hidden {...sk}>
      {body}
    </svg>
  );
}


/** touch screens have no hover: there a tap selects (and opens) the row instead */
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
  const holeRef = useRef<SVGPathElement>(null);
  const lineRefs = useRef<(SVGLineElement | null)[]>([]);
  const bokehRefs = useRef<(SVGCircleElement | null)[]>([]);
  const blurRef = useRef<SVGFEGaussianBlurElement>(null);
  const lightSig = useRef("");
  const state = useRef({ r: RADII[0], rot: 0, dof: 0 });
  const turn = useRef<(i: number, instant?: boolean) => void>(() => {});
  const [active, setActive] = useState(0);
  const [kw, setKw] = useState(0); // which of its offerings is flashing at the side
  const touch = useTouch();

  useGSAP(
    () => {
      const draw = (r: number, rot: number, dof: number) => {
        const { lines, hole } = iris(r, rot);
        holeRef.current?.setAttribute("d", `M0 -${RIM}A${RIM} ${RIM} 0 1 1 0 ${RIM}A${RIM} ${RIM} 0 1 1 0 -${RIM}Z${hole}`);
        lines.forEach((l, i) => {
          const el = lineRefs.current[i];
          if (!el) return;
          el.setAttribute("x1", l.x1.toFixed(2));
          el.setAttribute("y1", l.y1.toFixed(2));
          el.setAttribute("x2", l.x2.toFixed(2));
          el.setAttribute("y2", l.y2.toFixed(2));
        });
        // lights: dof 0 (wide open) → 1 (stopped down); the blur is the costly part, so write it only when a value really moved
        const sd = (Math.round((7 - dof * 6.6) * 8) / 8).toFixed(3);
        const size = Math.round((1.55 - dof * 1.2) * 40) / 40;
        const op = (Math.round((0.5 + dof * 0.45) * 50) / 50).toFixed(2);
        const sig = `${sd}|${size}|${op}`;
        if (sig === lightSig.current) return;
        lightSig.current = sig;
        blurRef.current?.setAttribute("stdDeviation", sd);
        bokehRefs.current.forEach((c, i) => {
          if (!c) return;
          c.setAttribute("r", (BOKEH[i][2] * size).toFixed(2));
          c.setAttribute("opacity", op);
        });
      };
      draw(state.current.r, state.current.rot, state.current.dof);

      // turn the iris to a discipline
      turn.current = (i, instant) => {
        const still = instant || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        gsap.to(state.current, {
          r: RADII[i],
          rot: i * 22,
          dof: i / (N - 1),
          duration: still ? 0 : 1,
          ease: "power3.inOut",
          overwrite: true,
          onUpdate: () => draw(state.current.r, state.current.rot, state.current.dof),
        });
      };

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".ws-head > *", { opacity: 0, y: 30, duration: 0.9, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: ".ws-head", start: "top 85%", once: true } });
        gsap.from(".ws-aperture", { opacity: 0, scale: 0.8, rotate: -25, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: ".ws-aperture", start: "top 85%", once: true } });
        gsap.from(".ws-row", { opacity: 0, y: 46, duration: 0.9, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: ".ws-list", start: "top 85%", once: true } });
        gsap.from(".ws-line", { scaleX: 0, transformOrigin: "50% 50%", duration: 1.2, stagger: 0.08, ease: "expo.out", scrollTrigger: { trigger: ".ws-list", start: "top 85%", once: true } });
      });
    },
    { scope: root }
  );

  // a new discipline: the iris turns, and its sketch draws itself on
  useEffect(() => {
    turn.current(active);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = root.current;
    if (!el) return;
    const g = gsap.context(() => {
      gsap.fromTo(".ws-il .il", { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.8, stagger: 0.04, ease: "none" });
      gsap.fromTo(".ws-il .il-pop", { opacity: 0, scale: 0.2, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.4, delay: 0.5, stagger: 0.05, ease: "back.out(2.5)" });
    }, el);
    return () => g.revert();
  }, [active]);

  // the things we do under the active discipline flash at the side of its name, one at a time
  useEffect(() => {
    // the flashing words are only shown from md up; on a phone do not re-render the section every 0.7s for nothing
    if (window.matchMedia("(max-width: 767.98px)").matches) return;
    const id = window.setInterval(() => document.visibilityState === "visible" && setKw((k) => k + 1), 700);
    return () => window.clearInterval(id);
  }, [active]);

  const pick = (i: number) => {
    if (i === active) return;
    setActive(i);
    setKw(0);
  };
  const s = services[active];
  const seen = SEEN_IN[s.id];

  return (
    <section ref={root} id="what-we-do" data-nav="dark" aria-labelledby="ws-title" className="relative z-10 overflow-hidden bg-deep py-[clamp(2.5rem,4.2vw,3.75rem)] text-paper">
      <style>{`
        @keyframes lp-drift{0%,100%{transform:translate(0,0)}50%{transform:translate(2.2px,-2.6px)}}
        .lp-bk{animation:lp-drift 7s ease-in-out infinite}
        @keyframes ws-in{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
        .ws-fade{animation:ws-in .55s var(--ease) both}
        .ws-roll,.ws-roll-b{transition:transform .6s cubic-bezier(.7,0,.2,1)}
        .ws-bar{transform:scaleX(0);transition:transform .6s cubic-bezier(.7,0,.2,1)}
        [data-on=true] .ws-bar{transform:scaleX(1)}
        [data-on=true] .ws-roll,[data-on=true] .ws-roll-b{transform:translateY(-100%)}
        .ws-kw{opacity:0;transform:translateX(-8px);transition:opacity .35s .12s,transform .35s .12s}
        [data-on=true] .ws-kw{opacity:1;transform:none}
        @media (prefers-reduced-motion:reduce){.lp-bk,.ws-fade{animation:none}}
      `}</style>
      <div aria-hidden className="pointer-events-none absolute -left-[10%] top-[18%] h-[34rem] w-[34rem] [background:radial-gradient(closest-side,rgba(106,61,255,0.30),transparent)]" />

      <div className="relative px-[var(--pad)]">
        <div className="ws-head flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-[46rem]">
            <p className="mono flex items-center gap-3 text-lilac">
              <i className="rec" /> What we do
            </p>
            <h2 id="ws-title" className="display mt-4 text-[clamp(1.6rem,2.8vw,2.7rem)] leading-[1]">
              One team. Six ways to make a brand <span className="serif-i text-lilac">unforgettable.</span>
            </h2>
          </div>
          <p className="mono text-[0.7rem] text-paper/55">
            <span className="text-lilac">{services[active].number}</span> / 06 <span className="ml-3 hidden sm:inline">{touch ? "Tap" : "Point at"} a discipline</span>
          </p>
        </div>

        <div className="mt-[clamp(1.1rem,2vw,1.75rem)] grid items-center gap-5 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-[clamp(1.5rem,4vw,4rem)]">
          {/* ── the aperture ── */}
          <div className="ws-aperture relative mx-auto flex w-[min(46vw,12.5rem)] flex-col items-center lg:w-[min(100%,44vh)]">
            <div className="relative aspect-square w-full">
              <svg viewBox="-104 -104 208 208" className="h-full w-full" role="img" aria-label="An aperture that turns to each of our services">
                <defs>
                  <radialGradient id="lens-light" cx="50%" cy="50%" r="50%">
                    <stop offset="0" stopColor="#ffffff" />
                    <stop offset="0.35" stopColor="#a48bff" />
                    <stop offset="1" stopColor="#5a2bff" />
                  </radialGradient>
                  <filter id="lens-bokeh" x="-60%" y="-60%" width="220%" height="220%">
                    <feGaussianBlur ref={blurRef} stdDeviation="7" />
                  </filter>
                  <clipPath id="lens-disc">
                    <circle r={RIM} />
                  </clipPath>
                </defs>
                <circle r={RIM} fill="url(#lens-light)" />
                <g clipPath="url(#lens-disc)">
                  <g filter="url(#lens-bokeh)">
                    {BOKEH.map(([x, y, r], i) => (
                      <circle
                        key={i}
                        ref={(el) => {
                          bokehRefs.current[i] = el;
                        }}
                        className="lp-bk"
                        style={{ animationDelay: `${-i * 0.9}s` }}
                        cx={x}
                        cy={y}
                        r={r * 1.55}
                        fill="#ffffff"
                        opacity="0.5"
                      />
                    ))}
                  </g>
                </g>
                <path ref={holeRef} fill="#0a0a0b" fillRule="evenodd" />
                {Array.from({ length: N }).map((_, i) => (
                  <line
                    key={i}
                    ref={(el) => {
                      lineRefs.current[i] = el;
                    }}
                    stroke="rgba(255,255,255,0.28)"
                    strokeWidth="0.45"
                  />
                ))}
                <circle r={RIM} fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="0.8" />
                <circle r={RIM + 5} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="0.5" strokeDasharray="1.2 2.4" />
              </svg>
            </div>
            <p className="mono mt-3 flex items-center gap-3 text-[0.7rem] text-paper/60">
              <span key={active} className="ws-fade text-lilac">{STOPS[active]}</span>
              <span className="h-px w-8 bg-paper/25" />
              <span key={`t${active}`} className="ws-fade">{s.title}</span>
            </p>
          </div>

          {/* ── the list, and under it what the chosen discipline is ── */}
          <div className="min-w-0">
            <ul className="ws-list" aria-label="What we do">
              <li aria-hidden className="ws-line h-px bg-paper/20" />
              {services.map((v, i) => {
                const on = active === i;
                const offer = v.offerings[kw % v.offerings.length];
                const body = (
                  <>
                    {/* the bar that swells out behind the row */}
                    <span aria-hidden className="ws-bar absolute inset-x-[-1rem] inset-y-[0.4rem] rounded-full bg-signal lg:inset-x-[-1.4rem]" />
                    <span className="relative z-10 flex items-center gap-[clamp(0.8rem,1.6vw,1.6rem)] px-2 py-[clamp(0.45rem,0.8vw,0.7rem)]">
                      <span className="mono mt-[0.6em] text-[0.7rem] opacity-65">({v.number})</span>
                      <span className="display relative block overflow-hidden text-[clamp(1.55rem,2.7vw,2.7rem)] leading-[1.06]">
                        <span className="ws-roll block">{v.title}</span>
                        <span aria-hidden className="serif-i ws-roll-b absolute inset-x-0 top-full block normal-case">
                          {v.title}
                        </span>
                      </span>
                      {/* the things we do, one at a time */}
                      <span aria-hidden className="ws-kw mono absolute right-[clamp(1rem,2vw,2rem)] top-1/2 -translate-y-1/2 text-[0.82rem] font-medium tracking-[0.04em] text-paper max-md:hidden">
                        {offer}
                      </span>
                    </span>
                  </>
                );
                return (
                  <li key={v.id} className="ws-row group relative" data-on={on}>
                    {touch ? (
                      <>
                        <button type="button" aria-expanded={on} onClick={() => pick(i)} className="relative block w-full text-left">
                          {body}
                        </button>
                        {/* on a phone, the chosen row opens to show what is inside */}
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
                              <Link href={SEEN_IN[v.id]?.href ?? "/what-we-do"} className="mono mt-5 inline-flex items-center gap-2 text-[0.7rem] text-paper underline decoration-paper/40 underline-offset-4">
                                {SEEN_IN[v.id] ? `Seen in: ${SEEN_IN[v.id].label}` : `Explore ${v.title}`} <span aria-hidden>→</span>
                              </Link>
                            </div>
                          </div>
                        </div>
                      </>
                    ) : (
                      <Link href="/what-we-do" onPointerEnter={() => pick(i)} onFocus={() => pick(i)} className="relative block">
                        {body}
                      </Link>
                    )}
                    <span aria-hidden className="ws-line absolute inset-x-0 bottom-0 h-px bg-paper/20 transition-opacity duration-300 group-data-[on=true]:opacity-0" />
                  </li>
                );
              })}
            </ul>

            {/* a mouse: what the chosen discipline is, under the list (its sketch draws itself on) */}
            {!touch && (
              <div key={active} className="ws-fade mt-4 grid min-h-[9.5rem] gap-5 border-t border-paper/15 pt-4 md:grid-cols-[minmax(0,1fr)_minmax(0,11rem)] md:items-end">
                <div>
                  <p className="serif-i max-w-[26ch] text-[clamp(1.3rem,2vw,1.9rem)] leading-[1.1]">{s.headline}</p>
                  <p className="mt-3 max-w-[34rem] text-[0.92rem] leading-relaxed text-paper/65">{s.description}</p>
                  <ul className="mono mt-4 flex flex-wrap gap-2">
                    {s.offerings.map((o) => (
                      <li key={o} className="rounded-full border border-paper/25 px-3 py-1.5 text-[0.62rem] text-paper/80">
                        {o}
                      </li>
                    ))}
                  </ul>
                  <p className="mono mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.7rem] text-paper/60">
                    {seen ? (
                      <Link href={seen.href} data-cursor="View" className="u-link text-paper">
                        Seen in: {seen.label} →
                      </Link>
                    ) : (
                      <Link href="/contact" data-cursor="Talk" className="u-link text-paper">
                        Start a {s.title.toLowerCase()} project →
                      </Link>
                    )}
                    <Link href="/what-we-do" className="u-link">
                      All services
                    </Link>
                  </p>
                </div>
                <div className="ws-il hidden aspect-[200/130] w-full md:block" aria-hidden>
                  <Illus id={s.id} />
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-[clamp(1.25rem,2.2vw,2rem)] flex flex-wrap items-center justify-between gap-4">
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
    </section>
  );
}
