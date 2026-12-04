"use client";

/**
 * Packages — the monthly retainers, straight after the service picker.
 *
 * A dark page slides up over the white one. Three package cards stand side by side (a swipeable row on a phone): each shows
 * its price counting up, then "your month at a glance" as a row of little tiles that light up one by one (one tile per reel,
 * per carousel, per story), then what is included. A light follows the pointer across each card. Under them sit the Meta ads
 * add-on and the full rate card for single services. The data lives in content/packages.ts (from the retainer PDF).
 */

import { useRef, type PointerEvent } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { PixelIcon } from "@/components/ui/PixelIcon";
import { packages, metaAddon, rateCard, terms, type Pack } from "@/content/packages";

const inr = (n: number) => "₹" + n.toLocaleString("en-IN");

/** a figure that counts up when it scrolls into view (written straight to the DOM, no re-renders) */
function Count({ to, money, className }: { to: number; money?: boolean; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const show = (v: number) => (el.textContent = money ? inr(Math.round(v)) : String(Math.round(v)));
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const o = { v: 0 };
      show(0);
      gsap.to(o, { v: to, duration: 1.8, ease: "expo.out", onUpdate: () => show(o.v), scrollTrigger: { trigger: el, start: "top 92%", once: true } });
    },
    { scope: ref, dependencies: [to, money] }
  );
  return (
    <span ref={ref} className={className}>
      {money ? inr(to) : to}
    </span>
  );
}

/** one row of "what you get each month": a tile for every reel, carousel or story */
function Tiles({ n, kind, extra = 0 }: { n: number; kind: "reel" | "post" | "story"; extra?: number }) {
  const shape = kind === "reel" ? "h-[1.15rem] w-[0.7rem] rounded-[3px]" : kind === "post" ? "h-[0.95rem] w-[0.95rem] rounded-[3px]" : "h-[0.85rem] w-[0.85rem] rounded-full";
  return (
    <span className="mt-3 flex flex-wrap items-end gap-1.5" aria-hidden>
      {Array.from({ length: n }, (_, i) => (
        <i key={i} className={`pg-tile block bg-lilac ${shape}`} />
      ))}
      {Array.from({ length: extra }, (_, i) => (
        <i key={`x${i}`} className={`pg-tile block border border-dashed border-lilac/50 ${shape}`} />
      ))}
    </span>
  );
}

function Card({ p, mid }: { p: Pack; mid: boolean }) {
  /** the light that follows the pointer */
  const move = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return (
    <li className={`pg-card max-lg:w-[84vw] max-lg:max-w-[26rem] max-lg:shrink-0 max-lg:snap-center ${mid ? "lg:-translate-y-6" : "lg:mt-0"}`}>
      <article
        onPointerMove={move}
        className={`pg-face group relative flex h-full flex-col overflow-hidden rounded-[1.9rem] border p-6 transition-[border-color,box-shadow] duration-500 sm:p-8 ${
          mid
            ? "border-signal/70 bg-gradient-to-b from-signal/[0.28] via-signal/[0.1] to-paper/[0.03] shadow-[0_30px_80px_-30px_rgba(106,61,255,0.8)]"
            : "border-paper/12 bg-gradient-to-b from-paper/[0.07] to-paper/[0.015] hover:border-lilac/50"
        }`}
      >
        {/* the light under the pointer */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{ background: "radial-gradient(380px circle at var(--mx,50%) var(--my,0%), rgba(164,139,255,0.22), transparent 65%)" }}
        />

        <header className="relative">
          <div className="flex items-center justify-between gap-3">
            <p className="mono text-lilac">Package {p.no}</p>
            <span className={`mono rounded-full border px-3 py-1 text-[0.6rem] ${mid ? "border-lilac/60 bg-lilac/15 text-paper" : "border-paper/20 text-paper/70"}`}>{p.tag}</span>
          </div>
          <h3 className="display mt-5 text-[clamp(2.1rem,3.2vw,3rem)] leading-[0.95] text-paper">{p.name}</h3>
          <p className="serif-i mt-2 text-[1.2rem] leading-tight text-lilac">{p.line}</p>
          <p className="mt-6 flex items-baseline gap-2">
            <Count to={p.price} money className="display text-[clamp(2.3rem,3.4vw,3.2rem)] leading-none text-paper" />
            <span className="mono text-[0.7rem] text-paper/60">/ month</span>
          </p>
        </header>

        {/* your month at a glance */}
        <div className="relative mt-7 border-t border-paper/12 pt-6">
          <p className="mono flex items-center gap-2 text-[0.62rem] text-paper/55">
            <i className="rec" /> Your month at a glance
          </p>
          <div className="mt-5 grid gap-5">
            <div>
              <p className="flex items-baseline gap-2">
                <Count to={p.reels} className="display text-[2rem] leading-none text-paper" />
                <span className="mono text-[0.66rem] text-paper/65">HQ reels</span>
              </p>
              <Tiles n={p.reels} kind="reel" />
            </div>
            <div>
              <p className="flex items-baseline gap-2">
                <Count to={p.carousels} className="display text-[2rem] leading-none text-paper" />
                <span className="mono text-[0.66rem] text-paper/65">Carousels / posters</span>
              </p>
              <Tiles n={p.carousels} kind="post" />
            </div>
            <div>
              <p className="flex items-baseline gap-2">
                <span className="display text-[2rem] leading-none text-paper">{p.storiesLabel}</span>
                <span className="mono text-[0.66rem] text-paper/65">Stories</span>
              </p>
              <Tiles n={p.stories} kind="story" extra={p.storiesMax ? p.storiesMax - p.stories : 0} />
            </div>
          </div>
        </div>

        {/* what is included */}
        <ul className="relative mt-7 flex-1 border-t border-paper/12">
          {p.perks.map((x) => (
            <li key={x.k} className="flex gap-3 border-b border-paper/10 py-3.5 last:border-b-0">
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
          data-cursor="Talk"
          className={`mono relative mt-7 flex items-center justify-between gap-3 rounded-full px-6 py-4 text-[0.74rem] transition-[background-color,color,transform] duration-300 hover:-translate-y-0.5 ${
            mid ? "bg-paper text-ink hover:bg-lilac" : "border border-paper/30 text-paper hover:border-paper hover:bg-paper hover:text-ink"
          }`}
        >
          Discuss {p.name}
          <span aria-hidden>→</span>
        </Link>
      </article>
    </li>
  );
}

export function Packages() {
  const root = useRef<HTMLElement>(null);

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

  return (
    <section ref={root} id="packages" data-nav="dark" aria-labelledby="pg-title" className="relative z-10 -mt-8 overflow-hidden rounded-t-[1.75rem] bg-ink text-paper">
      <style>{`.pg-scroll::-webkit-scrollbar{display:none}.pg-faint{background-image:radial-gradient(rgba(255,255,255,.06) 1px,transparent 1.2px);background-size:16px 16px}`}</style>
      <div aria-hidden className="pg-faint pointer-events-none absolute inset-0" />
      <div aria-hidden className="pointer-events-none absolute -left-[20%] top-[8%] h-[38rem] w-[38rem] rounded-full bg-signal/25 blur-[140px]" />
      <div aria-hidden className="pointer-events-none absolute -right-[15%] top-[48%] h-[34rem] w-[34rem] rounded-full bg-lilac/15 blur-[140px]" />

      <div className="relative px-[var(--pad)] pb-[clamp(5rem,10vw,9rem)] pt-[clamp(4.5rem,9vw,8.5rem)]">
        <div className="pg-head max-w-[52rem]">
          <p className="mono flex items-center gap-3 text-lilac">
            <i className="rec" /> Monthly retainers
          </p>
          <h2 id="pg-title" className="display mt-5 text-[clamp(2rem,4.8vw,4.6rem)] leading-[0.98]">
            Three ways to keep <span className="serif-i text-lilac">showing up.</span>
          </h2>
          <p className="mt-5 max-w-[34rem] text-[1.02rem] leading-snug text-paper/65">Content, creative and digital marketing on a monthly retainer. Pick the rhythm that fits your brand; every package comes with reporting, meetings and complimentary Google SEO.</p>
        </div>

        {/* the three cards (a swipeable row on a phone) */}
        <ul
          className="pg-scroll -mx-[var(--pad)] mt-[clamp(2.5rem,5vw,4.5rem)] flex snap-x snap-mandatory gap-4 overflow-x-auto px-[var(--pad)] pb-6 [perspective:1400px] lg:mx-0 lg:grid lg:grid-cols-3 lg:items-stretch lg:gap-6 lg:overflow-visible lg:px-0 lg:pb-0 lg:pt-6"
          aria-label="Monthly packages"
        >
          {packages.map((p, i) => (
            <Card key={p.id} p={p} mid={i === 1} />
          ))}
        </ul>
        <p className="mono mt-2 text-center text-[0.62rem] text-paper/40 lg:hidden">Swipe for the other packages →</p>

        <p className="mono mx-auto mt-[clamp(2rem,4vw,3.5rem)] max-w-[44rem] text-center text-[0.68rem] leading-relaxed text-paper/55">
          Paid advertising is not included in any package. Meta ads management is {inr(metaAddon.price)} / month extra, Google ads and other paid platforms are billed separately, and media spend is excluded.
        </p>

        {/* add-ons and single services */}
        <div className="mt-[clamp(4rem,8vw,7rem)] grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)] lg:gap-16">
          <div>
            <p className="mono text-lilac">Add-ons &amp; single services</p>
            <h3 className="display mt-4 text-[clamp(1.7rem,3vw,2.8rem)] leading-[1]">
              Only need <span className="serif-i text-lilac">one thing?</span>
            </h3>
            <p className="mt-4 max-w-[26rem] text-[0.98rem] leading-snug text-paper/65">For clients who want individual services, or support beyond their retainer.</p>

            <div className="pg-add relative mt-8 overflow-hidden rounded-[1.6rem] border border-lilac/40 bg-gradient-to-br from-signal/30 to-signal/5 p-6 sm:p-7">
              <PixelIcon name="meta-ads" className="absolute -right-3 -top-3 h-24 w-24 text-paper/10" />
              <p className="mono relative text-[0.62rem] text-lilac">Add-on for every retainer</p>
              <p className="display relative mt-3 text-[1.35rem] leading-tight">{metaAddon.title}</p>
              <p className="relative mt-4 flex items-baseline gap-2">
                <span className="display text-[2.4rem] leading-none">{inr(metaAddon.price)}</span>
                <span className="mono text-[0.68rem] text-paper/65">/ {metaAddon.unit}</span>
              </p>
              <p className="mono relative mt-2 text-[0.62rem] text-paper/55">{metaAddon.note}</p>
            </div>
          </div>

          <div>
            <p className="mono text-[0.66rem] text-paper/55">Individual service rate card</p>
            <ul className="pg-rate mt-4 border-t border-paper/15">
              {rateCard.map((r) => (
                <li key={r.service} className="group flex items-baseline justify-between gap-4 border-b border-paper/12 py-3.5 transition-colors duration-300 hover:bg-paper/[0.04] sm:px-2">
                  <span className="text-[0.95rem] text-paper/85 transition-transform duration-300 group-hover:translate-x-1">{r.service}</span>
                  <span className="mono shrink-0 text-right text-[0.7rem] text-lilac">{r.fee}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* the fine print */}
        <div className="mt-[clamp(3rem,6vw,5rem)] grid gap-4 border-t border-paper/12 pt-8 md:grid-cols-3 md:gap-8">
          {terms.map((t, i) => (
            <p key={i} className="text-[0.8rem] leading-relaxed text-paper/50">
              <span className="mono mr-2 text-lilac">0{i + 1}</span>
              {t}
            </p>
          ))}
        </div>

        <div className="mt-[clamp(3rem,6vw,5rem)] flex flex-wrap items-center justify-between gap-5">
          <p className="display text-[clamp(1.4rem,2.4vw,2.2rem)] leading-[1.05]">
            Not sure which fits? <span className="serif-i text-lilac">Let&apos;s talk it through.</span>
          </p>
          <Link href="/contact" data-cursor="Talk" className="mono inline-flex items-center gap-3 rounded-full bg-signal px-8 py-4 text-[0.76rem] text-paper transition-[filter,transform] hover:-translate-y-0.5 hover:brightness-110">
            Start the conversation <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
