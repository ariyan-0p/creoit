"use client";

/**
 * Work — the "Selected work" heading and the reels showcase (components/home/Reels.tsx).
 * The Kalrav case lives on its own page, /work/kalrav.
 */

import { useRef } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { Reels } from "./Reels";

export function Work() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".wk-head > *", { y: 34, opacity: 0, duration: 1, stagger: 0.1, ease: "expo.out", scrollTrigger: { trigger: ".wk-head", start: "top 85%", once: true } });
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
      <div className="wk-head px-[var(--pad)]">
        <div className="mono mb-10 flex items-center justify-between text-ink/55">
          <span>[ 04 ] Selected work</span>
          <Link href="/work" className="u-link">All work →</Link>
        </div>
        <h2 id="work-title" className="display max-w-[16ch] text-[clamp(2.4rem,7.4vw,8.4rem)] leading-[0.98]">
          Some things we&apos;ve been <span className="serif-i text-signal text-[1.08em]">busy</span> making.
        </h2>
      </div>

      {/* the reels: vertical films in a showcase of their own (demo reels until content/reels.ts has real ones) */}
      <Reels />
    </section>
  );
}
