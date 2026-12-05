"use client";

/**
 * LetsWork — the closing photo moment, right before the footer.
 *
 * One big framed photo with the headline over it. The photo drifts and slowly pushes in as you scroll through, the headline lines
 * rise out of a mask, and the button's dot pulses. Swap PHOTO for a real still (a shoot, a behind-the-scenes frame) and nothing else changes.
 */

import { useRef } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";

/** the photo behind the section (Pexels licence, photo by Kyle Loftus): a path under /public. A dark, cinematic frame works best (the text sits on the left) */
const PHOTO = "/images/lets-work.jpg";
/** the same frame at 1100px wide for phones (decoding the 2200px one costs a phone real time) */
const PHOTO_SMALL = "/images/lets-work-s.jpg";

export function LetsWork() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // the photo pushes in and drifts up while the section is on screen
        gsap.fromTo(".lw-photo", { scale: 1.02, yPercent: -4 }, { scale: 1.16, yPercent: 4, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
        // the frame opens from a slim band to full height as it arrives
        gsap.fromTo(".lw-frame", { clipPath: "inset(14% 3% 14% 3% round 2.2rem)" }, { clipPath: "inset(0% 0% 0% 0% round 1.2rem)", ease: "none", scrollTrigger: { trigger: root.current, start: "top 90%", end: "top 15%", scrub: true } });
        gsap.from(".lw-line > span", { yPercent: 110, duration: 1.1, stagger: 0.12, ease: "expo.out", scrollTrigger: { trigger: root.current, start: "top 55%", once: true } });
        gsap.from(".lw-in", { opacity: 0, y: 26, duration: 0.9, stagger: 0.12, delay: 0.35, ease: "power3.out", scrollTrigger: { trigger: root.current, start: "top 55%", once: true } });
      });
    },
    { scope: root }
  );

  return (
    <section ref={root} id="lets-work" data-nav="dark" aria-labelledby="lw-title" className="relative z-10 bg-ink px-[clamp(0.5rem,1vw,1rem)] py-[clamp(0.5rem,1vw,1rem)] text-paper">
      <style>{`
        @keyframes lw-pulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.7);opacity:.45}}
        .lw-photo{background-image:url(${PHOTO})}
        @media (max-width:820px){.lw-photo{background-image:url(${PHOTO_SMALL})}}
        .lw-dot{animation:lw-pulse 1.8s ease-in-out infinite}
        @media (prefers-reduced-motion:reduce){.lw-dot{animation:none}}
      `}</style>

      <div className="lw-frame relative h-[max(27rem,64svh)] max-md:h-[max(30rem,70svh)] overflow-hidden rounded-[1.2rem] bg-deep">
        <div aria-hidden className="lw-photo absolute inset-[-6%] bg-cover bg-center will-change-transform" />
        {/* darken the left (where the words are) and the edges, like a lit stage */}
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgba(10,0,20,0.86)_0%,rgba(10,0,20,0.45)_45%,rgba(10,0,20,0.1)_100%)]" />
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(120%_90%_at_60%_50%,transparent_40%,rgba(5,0,12,0.75)_100%)]" />
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay [@media(hover:none)]:hidden [background-image:radial-gradient(#fff_1px,transparent_1.2px)] [background-size:4px_4px]" />

        <div className="relative z-10 flex h-full flex-col justify-between px-[clamp(1.25rem,4vw,4rem)] py-[clamp(1.75rem,4vw,3.5rem)]">
          <h2 id="lw-title" className="display text-[clamp(2.6rem,7vw,7.6rem)] leading-[0.92]">
            <span className="lw-line block overflow-hidden pb-[0.06em]">
              <span className="block">Let&apos;s get</span>
            </span>
            <span className="lw-line block overflow-hidden pb-[0.12em]">
              <span className="block">
                to <span className="serif-i text-lilac">work.</span>
              </span>
            </span>
          </h2>

          <div className="max-w-[30rem]">
            <p className="lw-in text-[clamp(1rem,1.5vw,1.35rem)] leading-snug text-paper/85">
              Tell us the goal. We&apos;ll come back with a plan, a team and a date, and talk creative, logistics and execution straight with you.
            </p>
            <div className="lw-in mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link href="/contact" data-cursor="Talk" className="mono group inline-flex items-center gap-3 rounded-full bg-signal px-8 py-4 text-[0.78rem] transition-[background-color,transform] duration-300 hover:-translate-y-0.5 hover:bg-lilac hover:text-ink">
                Start a project <i className="lw-dot h-2 w-2 rounded-full bg-current" />
              </Link>
              <a href="mailto:team@creoit.in" className="mono u-link text-[0.74rem] text-paper/70">
                team@creoit.in
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
