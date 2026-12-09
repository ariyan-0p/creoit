"use client";

/**
 * Work — one real case told properly (Kalrav).
 * The Kalrav frame opens from a small viewfinder crop to full-bleed on scroll.
 */

import { useRef } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { CountUp } from "@/components/ui/CountUp";
import { MandalaFrame } from "@/components/ui/MandalaFrame";
import { projects } from "@/content/work";
import { Reels } from "./Reels";

const kalrav = projects[0];
const FACTS = [
  { k: "Challenge", v: kalrav.challenge },
  { k: "Idea", v: kalrav.idea },
  { k: "Execution", v: kalrav.execution },
  { k: "Impact", v: kalrav.impact },
] as const;

export function Work() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".wk-frame",
          { clipPath: "inset(14% 15% 14% 15% round 28px)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 0px)",
            ease: "none",
            scrollTrigger: { trigger: ".wk-frame", start: "top 92%", end: "top 8%", scrub: true },
          }
        );
        gsap.fromTo(
          ".wk-art",
          { scale: 1.35 },
          { scale: 1, ease: "none", scrollTrigger: { trigger: ".wk-frame", start: "top 92%", end: "top 8%", scrub: true } }
        );
        gsap.from(".wk-fact", {
          y: 36,
          opacity: 0,
          duration: 1,
          stagger: 0.1,
          ease: "expo.out",
          scrollTrigger: { trigger: ".wk-facts", start: "top 84%" },
        });
      });
    },
    { scope: root }
  );

  return (
    <section
      ref={root}
      data-nav="light"
      id="work"
      aria-labelledby="work-title"
      className="relative z-10 bg-paper pt-[clamp(5rem,10vw,9rem)] text-ink"
    >
      <div className="px-[var(--pad)]">
        <div className="mono mb-10 flex items-center justify-between text-ink/55">
          <span>[ 04 ] Selected work</span>
          <Link href="/work" className="u-link">All work →</Link>
        </div>
        <h2 id="work-title" className="display max-w-[16ch] text-[clamp(2.4rem,7.4vw,8.4rem)] leading-[0.98]">
          Some things we&apos;ve been <span className="serif-i text-signal text-[1.08em]">busy</span> making.
        </h2>
      </div>

      {/* Kalrav — viewfinder frame */}
      <Link href="/work/kalrav" className="wk-frame relative mt-14 block aspect-[4/5] w-full overflow-hidden bg-[#0d0420] text-paper sm:aspect-[16/10] md:aspect-[16/9]">
        <MandalaFrame title="KALRAV" rec={kalrav.projectName} left={kalrav.categories.join(" · ")} right={`Bhopal · ${kalrav.year}`} video={kalrav.videoUrl} poster={kalrav.posterUrl} />
      </Link>

      <div className="px-[var(--pad)] pb-[clamp(5rem,10vw,9rem)]">
        <p className="serif-i mt-10 max-w-[28ch] text-[clamp(1.6rem,3vw,2.8rem)] leading-[1.1]">{kalrav.tagline}</p>

        <dl className="wk-facts mt-12 grid gap-x-8 gap-y-10 border-t border-ink/15 pt-10 sm:grid-cols-2 lg:grid-cols-4">
          {FACTS.map((f) => (
            <div key={f.k} className="wk-fact">
              <dt className="mono mb-3 text-signal">{f.k}</dt>
              <dd className="text-[0.95rem] leading-relaxed text-ink/75">{f.v}</dd>
            </div>
          ))}
        </dl>

        <ul className="mt-14 grid gap-6 border-t border-ink/15 pt-10 sm:grid-cols-3">
          {[
            { to: 130, suffix: "K+", label: "Music video views" },
            { to: 31, suffix: "K+", label: "Campaign views" },
            { to: 100, suffix: "%", label: "Tickets sold" },
          ].map((s) => (
            <li key={s.label}>
              <CountUp to={s.to} suffix={s.suffix} className="display block text-[clamp(3.4rem,8vw,8rem)] leading-none" />
              <p className="mono mt-2 text-ink/55">{s.label}</p>
            </li>
          ))}
        </ul>
      </div>

      {/* the reels: vertical films in a showcase of their own, hidden until content/reels.ts has some */}
      <Reels />
    </section>
  );
}
