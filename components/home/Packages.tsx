"use client";

/**
 * Packages — the monthly retainers, straight after the service picker.
 *
 * A dark page slides up over the white one. On a desktop the packages are a presentation: the section pins to the screen and
 * scrolling slides the packages across one at a time, snapping to each. The one in focus is sharp and large, the others sit
 * beside it small and blurred; when a package takes focus its price counts up and "your month at a glance" lights up tile by
 * tile (one tile per reel, per carousel, per story). A giant ghost of its name drifts behind. On a phone the packages are a
 * swipeable row. Under them sit the Meta ads add-on and the rate card for single services. The data lives in content/packages.ts.
 */

import { useRef, type PointerEvent, type ReactNode } from "react";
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
function Tiles({ n, kind, extra = 0, big }: { n: number; kind: "reel" | "post" | "story"; extra?: number; big?: boolean }) {
  const shape = big
    ? kind === "reel" ? "h-[1.3rem] w-[0.8rem] rounded-[3px]" : kind === "post" ? "h-[1.05rem] w-[1.05rem] rounded-[3px]" : "h-[0.8rem] w-[0.8rem] rounded-full"
    : kind === "reel" ? "h-[1.15rem] w-[0.7rem] rounded-[3px]" : kind === "post" ? "h-[0.95rem] w-[0.95rem] rounded-[3px]" : "h-[0.85rem] w-[0.85rem] rounded-full";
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
            data-cursor="Talk"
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

        /** a package takes the stage: its name rises, its numbers count, its tiles and lines light up */
        const reveal = (i: number) => {
          const sl = slides[i];
          gsap.fromTo(sl.querySelector(".pg-name"), { yPercent: 45, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.9, ease: "expo.out", overwrite: true });
          sl.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
            const to = Number(el.dataset.count);
            const money = el.hasAttribute("data-money");
            const o = { v: 0 };
            gsap.to(o, { v: to, duration: 1.4, ease: "expo.out", overwrite: true, onUpdate: () => (el.textContent = money ? inr(Math.round(o.v)) : String(Math.round(o.v))) });
          });
          gsap.fromTo(sl.querySelectorAll(".pg-tile"), { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, stagger: 0.03, delay: 0.15, ease: "back.out(2.4)", overwrite: true });
          gsap.fromTo(sl.querySelectorAll(".pg-perk"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.07, delay: 0.2, ease: "power3.out", overwrite: true });
        };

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
            reveal(a);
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
    <section ref={root} id="packages" data-nav="dark" aria-labelledby="pg-title" className="relative z-10 -mt-8 overflow-hidden rounded-t-[1.75rem] bg-ink text-paper">
      <style>{`.pg-scroll::-webkit-scrollbar{display:none}.pg-step{opacity:.4;transition:opacity .4s}.pg-step.on{opacity:1}.pg-faint{background-image:radial-gradient(rgba(255,255,255,.06) 1px,transparent 1.2px);background-size:16px 16px}`}</style>
      <div aria-hidden className="pg-faint pointer-events-none absolute inset-0" />
      <div aria-hidden className="pointer-events-none absolute -left-[20%] top-[8%] h-[38rem] w-[38rem] [background:radial-gradient(closest-side,rgba(106,61,255,0.30),transparent)]" />
      <div aria-hidden className="pointer-events-none absolute -right-[15%] top-[48%] h-[34rem] w-[34rem] [background:radial-gradient(closest-side,rgba(164,139,255,0.2),transparent)]" />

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

        {/* desktop: the presentation (pinned, slides across one package at a time) */}
        <div className="-mx-[var(--pad)] mt-[clamp(1.5rem,3vw,2.5rem)] hidden lg:block">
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

        {/* phones: a swipeable row */}
        <ul
          className="pg-scroll lg:hidden -mx-[var(--pad)] mt-[clamp(2.5rem,5vw,4.5rem)] flex snap-x snap-mandatory gap-4 overflow-x-auto px-[var(--pad)] pb-6 [perspective:1400px]"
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
