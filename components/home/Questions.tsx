"use client";

/**
 * Questions — now only "From idea to impact": the five moves of how we work.
 * (The "Everything starts with a question" accordion and its pinned scroll were removed.)
 * The line draws across and the steps rise in as it scrolls into view; on a phone the steps stack and each one rises as it arrives.
 */

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";

const STEPS = [
  { n: "01", t: "Understand", d: "We understand the business, market and audience." },
  { n: "02", t: "Define", d: "We build the strategy and direction." },
  { n: "03", t: "Create", d: "We turn strategy into creative ideas." },
  { n: "04", t: "Execute", d: "We bring ideas to life." },
  { n: "05", t: "Optimize", d: "We analyze, learn and improve." },
];

export function Questions() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".pr-head > *", { y: 34, opacity: 0, duration: 0.9, stagger: 0.1, ease: "expo.out", scrollTrigger: { trigger: ".pr-head", start: "top 88%", once: true } });
        // the line: scrubbed on desktop where it runs across; the vertical rail on a phone grows as you read down
        gsap.from(".pr-line", { scaleX: 0, transformOrigin: "left center", ease: "none", scrollTrigger: { trigger: ".pr-steps", start: "top 80%", end: "bottom 60%", scrub: true } });
        gsap.from(".pr-rail", { scaleY: 0, transformOrigin: "top center", ease: "none", scrollTrigger: { trigger: ".pr-steps", start: "top 85%", end: "bottom 70%", scrub: true } });
        // each step rises as it arrives (individually, so on a phone they come one by one down the screen)
        gsap.utils.toArray<HTMLElement>(".pr-step").forEach((el) => {
          gsap.from(el, { y: 40, opacity: 0, duration: 0.9, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
        });
      });
    },
    { scope: root }
  );

  return (
    <section ref={root} data-nav="dark" aria-labelledby="pr-title" className="relative z-10 bg-ink text-paper">
      <div className="px-[var(--pad)] pb-[clamp(3.5rem,7vw,6rem)] pt-[clamp(4rem,8vw,7rem)]">
        <div className="pr-head">
          <div className="mono mb-6 flex items-center justify-between text-paper/55 md:mb-8">
            <span>[ 08 ] Process</span>
            <span className="hidden sm:block">Five moves</span>
          </div>
          <h2 id="pr-title" className="display max-w-[14ch] text-[clamp(2.2rem,5.6vw,6rem)] leading-[0.96]">
            From idea to <span className="serif-i text-[1.08em] text-lilac">impact.</span>
          </h2>
        </div>

        <div className="pr-steps relative mt-12 md:mt-16">
          <div className="pr-line absolute left-0 right-0 top-[0.4rem] hidden h-px bg-lilac lg:block" aria-hidden />
          {/* phones: a rail down the left that the steps hang from */}
          <div className="pr-rail absolute bottom-2 left-[0.3rem] top-2 w-px bg-lilac/70 sm:hidden" aria-hidden />
          <ol className="grid gap-9 max-sm:pl-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
            {STEPS.map((s) => (
              <li key={s.n} className="pr-step relative lg:pt-10">
                <span className="absolute left-0 top-0 hidden h-3 w-3 rounded-full bg-lilac lg:block" aria-hidden />
                <span className="absolute -left-8 top-[0.45rem] h-2.5 w-2.5 rounded-full bg-lilac sm:hidden" aria-hidden />
                <p className="mono mb-3 text-lilac">{s.n}</p>
                <p className="display text-[clamp(1.7rem,2.4vw,2.6rem)]">{s.t}</p>
                <p className="mt-3 max-w-[24ch] text-[0.92rem] leading-relaxed text-paper/65">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
