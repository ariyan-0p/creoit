"use client";

/**
 * Manifesto — the premise, and everything a brand needs, streaming past.
 *
 * Three bands cross the page left to right at different speeds, a little off level like tape:
 *  - an ink band of the things brands want (attention, trust, reach, leads...) with pixel icons,
 *  - a conveyor of small dashboard cards, one for each thing a brand needs us to move
 *    (followers, reels, engagement, reach, ROAS, leads, reviews, search rank, identity, calendar,
 *    website, revenue), each one bobbing on its own beat,
 *  - a purple band of outlined words.
 * Scrolling makes them rush and lean (speed and skew follow the scroll), pointing at the cards
 * slows the conveyor so they can be read. Under it, three beats say how hard each thing is to win.
 * The numbers on the cards are samples, and the page says so.
 */

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { PixelIcon } from "@/components/ui/PixelIcon";

const BEATS = [
  { label: "Attention", line: "is easy to buy.", effort: 0.28 },
  { label: "Trust", line: "is difficult to earn.", effort: 0.66 },
  { label: "Relevance", line: "is even harder.", effort: 1 },
] as const;

/* ── the two tapes: words and pixel icons ─────────────────────────────────────────────────── */
const WANTS: [string, string][] = [
  ["Attention", "social-media"],
  ["Trust", "brand-identity"],
  ["Relevance", "brand-strategy"],
  ["Reach", "meta-ads"],
  ["Leads", "lead-generation"],
  ["Sales", "seo"],
  ["Loyalty", "influencer-marketing"],
  ["Buzz", "creative-campaigns"],
];
const WORDS = ["Followers", "Engagement", "ROAS", "Reels", "Reviews", "Rank", "Revenue", "Recall"];

/* ── the dashboard cards ──────────────────────────────────────────────────────────────────── */
const card = "relative h-[9.6rem] w-[15.5rem] shrink-0 overflow-hidden rounded-[1.1rem] border border-ink/10 bg-paper p-4 shadow-[0_26px_50px_-28px_rgba(106,61,255,0.6),0_2px_6px_rgba(10,10,11,0.05)] sm:h-[10.4rem] sm:w-[17rem]";
const tag = "mono flex items-center gap-2 text-ink/55";
const big = "display text-[clamp(2rem,2.9vw,2.9rem)] leading-none";

const CARDS: { key: string; node: React.ReactNode }[] = [
  {
    key: "followers",
    node: (
      <>
        <p className={tag}>
          <span className="grid h-5 w-5 place-items-center rounded-full bg-gradient-to-br from-signal to-lilac text-[0.6rem] text-paper">c</span>
          Followers
        </p>
        <p className={`${big} mt-3`}>109K</p>
        <div className="mt-2 flex items-center justify-between">
          <span className="mono rounded-full bg-[#12a15f]/12 px-2 py-0.5 text-[#0b7a46]">↑ 12.4%</span>
          <svg viewBox="0 0 100 30" className="h-7 w-20" fill="none" stroke="#6a3dff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M0 26 L12 22 L24 24 L36 16 L48 18 L60 10 L72 12 L84 5 L100 2" />
          </svg>
        </div>
      </>
    ),
  },
  {
    key: "reel",
    node: (
      <div className="-m-4 flex h-[calc(100%+2rem)]">
        <div className="relative w-[42%] shrink-0" style={{ background: "linear-gradient(160deg,#140021 0%,#4a2bc8 62%,#a48bff 100%)" }}>
          <span className="absolute left-1/2 top-1/2 grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-paper/90">
            <svg viewBox="0 0 10 12" className="ml-0.5 h-3.5 w-3.5" fill="#140021">
              <path d="M0 0 L10 6 L0 12 Z" />
            </svg>
          </span>
        </div>
        <div className="flex flex-1 flex-col justify-center gap-2 p-4">
          <p className={tag}>Reel</p>
          <p className={big}>1.2M</p>
          <p className="mono text-ink/55">views</p>
        </div>
      </div>
    ),
  },
  {
    key: "engagement",
    node: (
      <>
        <p className={tag}>
          <span className="h-2 w-2 rounded-full bg-[#2563eb]" />
          Engagement
        </p>
        <div className="mt-3 flex items-center gap-3">
          <svg viewBox="0 0 36 36" className="h-14 w-14 -rotate-90">
            <circle cx="18" cy="18" r="15.9155" fill="none" stroke="rgba(10,10,11,0.08)" strokeWidth="3.4" />
            <circle cx="18" cy="18" r="15.9155" fill="none" stroke="#6a3dff" strokeWidth="3.4" strokeLinecap="round" pathLength={100} strokeDasharray={100} strokeDashoffset={28} />
          </svg>
          <p className={big}>8.6%</p>
        </div>
        <p className="mono mt-2 flex gap-3 text-ink/55">
          <span>♥ 12K</span>
          <span>✎ 940</span>
          <span>↗ 2.1K</span>
        </p>
      </>
    ),
  },
  {
    key: "reach",
    node: (
      <>
        <p className={tag}>
          <span className="h-2 w-2 rounded-full bg-lilac" />
          Reach
        </p>
        <div className="mt-3 flex items-center justify-between">
          <p className={big}>2.4M</p>
          <span className="relative grid h-14 w-14 place-items-center">
            {[0, 0.9, 1.8].map((d) => (
              <span key={d} className="cv-ripple absolute inset-0 rounded-full border border-signal" style={{ animationDelay: `${d}s` }} />
            ))}
            <span className="h-2.5 w-2.5 rounded-full bg-signal" />
          </span>
        </div>
        <p className="mono mt-1 text-ink/55">people, this month</p>
      </>
    ),
  },
  {
    key: "roas",
    node: (
      <>
        <p className={tag}>
          <span className="h-2 w-2 rounded-full bg-[#ff5a1f]" />
          ROAS
        </p>
        <div className="mt-3 flex items-end justify-between gap-3">
          <p className={big}>4.8x</p>
          <span className="flex h-12 items-end gap-1">
            {[34, 46, 40, 68, 96].map((h, i) => (
              <span key={i} className="block w-2.5 rounded-sm bg-signal" style={{ height: `${h}%`, opacity: 0.35 + i * 0.16 }} />
            ))}
          </span>
        </div>
        <p className="mono mt-2 text-ink/55">Meta · Google</p>
      </>
    ),
  },
  {
    key: "leads",
    node: (
      <div className="-m-4 flex h-[calc(100%+2rem)] flex-col justify-between bg-ink p-4 text-paper">
        <p className="mono flex items-center gap-2.5 text-paper/70">
          <span className="relative flex h-2.5 w-2.5">
            <span className="cv-ripple absolute inset-0 rounded-full bg-[#34d399]" />
            <span className="relative h-2.5 w-2.5 rounded-full bg-[#34d399]" />
          </span>
          New leads
        </p>
        <p className="display text-[clamp(2.6rem,3.8vw,3.8rem)] leading-none">+38</p>
        <p className="mono text-paper/60">today · 6 from reels</p>
      </div>
    ),
  },
  {
    key: "reviews",
    node: (
      <>
        <p className={tag}>
          <span className="h-2 w-2 rounded-full bg-[#f5b301]" />
          Reviews
        </p>
        <p className={`${big} mt-3`}>
          4.9 <span className="text-[0.55em] text-[#f5b301]">★★★★★</span>
        </p>
        <p className="mono mt-3 text-ink/55">2,180 reviews</p>
        <span className="mt-2 block h-[3px] rounded-full bg-ink/10">
          <span className="block h-full w-[94%] rounded-full bg-[#f5b301]" />
        </span>
      </>
    ),
  },
  {
    key: "rank",
    node: (
      <>
        <p className={tag}>
          <span className="h-2 w-2 rounded-full bg-[#12a15f]" />
          Search
        </p>
        <p className={`${big} mt-3`}>#1</p>
        <div className="mt-3 grid gap-1.5">
          <span className="h-2 w-[88%] rounded-full bg-signal" />
          <span className="h-2 w-[64%] rounded-full bg-ink/10" />
          <span className="h-2 w-[46%] rounded-full bg-ink/10" />
        </div>
      </>
    ),
  },
  {
    key: "identity",
    node: (
      <>
        <p className={tag}>
          <PixelIcon name="brand-identity" className="h-4 w-4 text-signal" />
          Identity
        </p>
        <div className="mt-3 flex items-end justify-between">
          <p className="display text-[3.1rem] leading-none">Aa</p>
          <span className="flex gap-1.5">
            {["#140021", "#6a3dff", "#a48bff", "#e7e3f0"].map((c) => (
              <span key={c} className="h-7 w-7 rounded-full border border-ink/10" style={{ background: c }} />
            ))}
          </span>
        </div>
        <p className="mono mt-2 text-ink/55">logo · colour · type</p>
      </>
    ),
  },
  {
    key: "calendar",
    node: (
      <>
        <p className={tag}>
          <span className="h-2 w-2 rounded-full bg-signal" />
          Content calendar
        </p>
        <div className="mt-3 grid grid-cols-7 gap-1.5">
          {Array.from({ length: 21 }, (_, i) => (
            <span key={i} className={`h-3.5 rounded-[0.3rem] ${[1, 4, 6, 8, 11, 13, 15, 18, 20].includes(i) ? "bg-signal" : "bg-ink/10"}`} />
          ))}
        </div>
        <p className="mono mt-2 text-ink/55">30 posts planned</p>
      </>
    ),
  },
  {
    key: "site",
    node: (
      <>
        <p className={tag}>
          <span className="h-2 w-2 rounded-full bg-[#0ea5e9]" />
          Website
        </p>
        <div className="mt-3 rounded-lg border border-ink/10">
          <div className="flex gap-1 border-b border-ink/10 px-2 py-1.5">
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-1.5 w-1.5 rounded-full bg-ink/20" />
            ))}
          </div>
          <div className="flex items-center justify-between px-3 py-2">
            <p className="display text-[1.6rem] leading-none">3.1%</p>
            <span className="mono rounded-full bg-[#12a15f]/12 px-2 py-0.5 text-[#0b7a46]">↑ converts</span>
          </div>
        </div>
      </>
    ),
  },
  {
    key: "revenue",
    node: (
      <>
        <p className={tag}>
          <span className="h-2 w-2 rounded-full bg-[#12a15f]" />
          Sales
        </p>
        <p className={`${big} mt-3`}>₹1.2Cr</p>
        <div className="mt-2 flex items-center justify-between">
          <span className="mono rounded-full bg-[#12a15f]/12 px-2 py-0.5 text-[#0b7a46]">↑ 38% YoY</span>
          <svg viewBox="0 0 100 30" className="h-7 w-20" fill="none" stroke="#12a15f" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M0 27 L14 24 L28 25 L42 17 L56 19 L70 9 L84 11 L100 3" />
          </svg>
        </div>
      </>
    ),
  },
];

/** one copy of the conveyor (the track holds two, so it can loop without a seam) */
function Conveyor({ hidden }: { hidden?: boolean }) {
  return (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center gap-5 pr-5">
      {CARDS.map((c, i) => (
        <li key={c.key} className="cv-card shrink-0" style={{ animationDelay: `${-i * 0.55}s` }}>
          <div className={card}>{c.node}</div>
        </li>
      ))}
    </ul>
  );
}

function Tape({ hidden, children }: { hidden?: boolean; children: React.ReactNode }) {
  return (
    <div aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {children}
    </div>
  );
}

export function Manifesto() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".mf-in", { y: 36, opacity: 0, duration: 1.2, stagger: 0.12, ease: "expo.out", scrollTrigger: { trigger: ".mf-head", start: "top 85%" } });

        // every band crosses left to right; each has its own speed (seconds for one full copy)
        const tracks = gsap.utils.toArray<HTMLElement>(".mq-track");
        const tweens = tracks.map((el) => gsap.fromTo(el, { xPercent: -50 }, { xPercent: 0, ease: "none", duration: Number(el.dataset.speed ?? 40), repeat: -1 }));

        // scrolling pushes them faster and leans the tapes; pointing at the cards slows them to a crawl
        let boost = 0;
        let hover = false;
        const tapes = gsap.utils.toArray<HTMLElement>(".mq-tape");
        const skew = tapes.map((t) => gsap.quickTo(t, "skewX", { duration: 0.6, ease: "power3" }));
        const lean = gsap.utils.toArray<HTMLElement>(".mq-lean");
        const st = ScrollTrigger.create({
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            const v = self.getVelocity();
            boost = Math.max(boost, Math.min(Math.abs(v) / 260, 7));
            skew.forEach((s, i) => s(Math.max(-5, Math.min(5, v / -420)) * (i % 2 ? -1 : 1)));
          },
        });
        const tick = () => {
          boost *= 0.94;
          const target = hover ? 0.12 : 1 + boost;
          tweens.forEach((t, i) => {
            const base = Number(tracks[i].dataset.pace ?? 1);
            t.timeScale(gsap.utils.interpolate(t.timeScale(), target * base, 0.08));
          });
        };
        gsap.ticker.add(tick);
        const stage = root.current?.querySelector<HTMLElement>(".cv-stage");
        const on = () => (hover = true);
        const off = () => (hover = false);
        stage?.addEventListener("pointerenter", on);
        stage?.addEventListener("pointerleave", off);
        void lean;
        return () => {
          gsap.ticker.remove(tick);
          stage?.removeEventListener("pointerenter", on);
          stage?.removeEventListener("pointerleave", off);
          st.kill();
          tweens.forEach((t) => t.kill());
        };
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".mf-beat", { y: 40, opacity: 0, duration: 1, stagger: 0.12, ease: "expo.out", scrollTrigger: { trigger: ".mf-beats", start: "top 85%" } });
        gsap.utils.toArray<HTMLElement>(".mf-bar").forEach((bar) => {
          gsap.fromTo(bar, { scaleX: 0 }, { scaleX: Number(bar.dataset.effort), duration: 1.6, ease: "expo.out", scrollTrigger: { trigger: bar, start: "top 90%" } });
        });
        gsap.from(".mf-close", { y: 24, opacity: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".mf-close", start: "top 94%" } });
      });
    },
    { scope: root }
  );

  return (
    <section
      ref={root}
      data-nav="light"
      aria-labelledby="manifesto-title"
      className="relative z-10 overflow-hidden rounded-t-[1.75rem] bg-paper pb-[clamp(5rem,12vw,11rem)] pt-[clamp(5rem,11vw,10rem)] text-ink"
    >
      <style>{`
        @keyframes cv-bob{0%,100%{transform:translateY(-9px) rotate(-.8deg)}50%{transform:translateY(9px) rotate(.8deg)}}
        @keyframes cv-ping{0%{transform:scale(.35);opacity:.7}100%{transform:scale(1.15);opacity:0}}
        .cv-card{animation:cv-bob 4.2s ease-in-out infinite;transition:transform .5s var(--ease)}
        .cv-card:hover{animation-play-state:paused;transform:scale(1.07) rotate(0deg)}
        .cv-ripple{animation:cv-ping 2.8s ease-out infinite}
        .mq-outline{-webkit-text-stroke:1.6px #fff;color:transparent}
        @media (prefers-reduced-motion:reduce){.cv-card,.cv-ripple{animation:none}.mq-track{transform:none!important}}
      `}</style>

      <div className="mf-head px-[var(--pad)]">
        <div className="mono mf-in mb-10 flex items-center justify-between text-ink/55 md:mb-14">
          <span>[ 01 ] The premise</span>
          <span className="hidden sm:block">Why we exist</span>
        </div>

        <h2 id="manifesto-title" className="display mf-in max-w-[24ch] text-[clamp(1.9rem,4.7vw,5.2rem)] leading-[1] md:max-w-[26ch]">
          We don&apos;t just market brands. We build their <span className="serif-i text-signal [font-size:1.08em]">presence.</span>
        </h2>
      </div>

      {/* what a brand needs, crossing left to right */}
      <div className="cv-stage relative mt-[clamp(3rem,6vw,6rem)] py-[clamp(1.5rem,3vw,3rem)]">
        {/* the ink tape */}
        <div className="mq-tape relative z-10 -mx-4 -rotate-[1.6deg] bg-ink py-3 text-paper md:py-4">
          <div className="mq-track flex w-max" data-speed="60" data-pace="1">
            {[0, 1].map((n) => (
              <Tape key={n} hidden={n === 1}>
                {WANTS.map(([w, icon]) => (
                  <span key={w} className="flex items-center gap-[clamp(1rem,2.2vw,2.2rem)] pr-[clamp(1rem,2.2vw,2.2rem)]">
                    <span className="display text-[clamp(1.8rem,4.2vw,4rem)] leading-none">{w}</span>
                    <PixelIcon name={icon} className="h-[clamp(1.5rem,3vw,2.8rem)] w-[clamp(1.5rem,3vw,2.8rem)] text-lilac" />
                  </span>
                ))}
              </Tape>
            ))}
          </div>
        </div>

        {/* the conveyor of cards: it slows when you point at it */}
        <div className="relative z-20 my-[clamp(1.5rem,3.4vw,3.4rem)] py-4">
          <div className="mq-track flex w-max" data-speed="95" data-pace="1">
            <Conveyor />
            <Conveyor hidden />
          </div>
        </div>

        {/* the purple tape */}
        <div className="mq-tape relative z-10 -mx-4 rotate-[1.2deg] bg-signal py-3 md:py-4">
          <div className="mq-track flex w-max" data-speed="46" data-pace="1.35">
            {[0, 1].map((n) => (
              <Tape key={n} hidden={n === 1}>
                {WORDS.map((w) => (
                  <span key={w} className="flex items-center gap-[clamp(1rem,2.2vw,2.2rem)] pr-[clamp(1rem,2.2vw,2.2rem)]">
                    <span className="display mq-outline text-[clamp(1.8rem,4.2vw,4rem)] leading-none">{w}</span>
                    <span aria-hidden className="text-[clamp(1.2rem,2.4vw,2.2rem)] leading-none text-paper">
                      ✦
                    </span>
                  </span>
                ))}
              </Tape>
            ))}
          </div>
        </div>
        <p className="mono mt-6 px-[var(--pad)] text-right text-ink/30">Sample numbers, to show what we measure</p>
      </div>

      <div className="mf-beats mx-[var(--pad)] mt-[clamp(3rem,7vw,7rem)] grid gap-10 border-t border-ink/15 pt-10 md:grid-cols-3 md:gap-8">
        {BEATS.map((b, i) => (
          <div key={b.label} className="mf-beat">
            <p className="mono mb-5 flex items-center justify-between text-ink/55">
              <span>0{i + 1}</span>
              <span>Effort to win</span>
            </p>
            <p className="display text-[clamp(2rem,3.4vw,3.4rem)] leading-none">{b.label}</p>
            <p className="serif-i mt-2 text-[clamp(1.4rem,2.2vw,2.1rem)] text-ink/70">{b.line}</p>
            <div className="mt-6 h-[3px] w-full bg-ink/10">
              <div data-effort={b.effort} className="mf-bar h-full origin-left bg-signal" />
            </div>
          </div>
        ))}
      </div>

      <p className="mf-close display mx-[var(--pad)] mt-[clamp(3rem,6vw,6rem)] text-[clamp(1.5rem,2.6vw,2.6rem)] leading-tight">
        We help brands build all three<span className="text-signal">.</span>
      </p>
    </section>
  );
}
