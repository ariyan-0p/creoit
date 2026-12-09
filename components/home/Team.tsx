"use client";

/**
 * Team — "Different people. Different skills. One direction."
 *
 * An intro, then the team as strips. The screen holds while you scroll: the first person's strip rises into place on the left, showing
 * their photo and details. Scroll on and the next person's strip rises beside it, the one before folds down to a slim strip (photo and
 * name), and the newest opens wide. By the end every person is on the wall. On a phone the strips are bands: they stack down the screen
 * and the newest opens below the folded ones. Short screens and reduced motion get a plain list of cards instead.
 */

import { useRef, type CSSProperties } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { team } from "@/content/team";
import { Pill } from "@/components/ui/Pill";
import { CodeCard } from "@/components/ui/CodeCard";
import type { TeamMember } from "@/types";

const MEMBERS = team;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

/** where each face sits in its photo, as an object-position (x% y%), so every crop keeps the face in frame */
const FOCUS: Record<string, string> = {
  "sujal-sharma": "62% 62%",
  "rohit-prajapati": "58% 8%",
  "vaishali-mankar": "50% 6%",
  "aman-kumar": "56% 10%",
  "sushant-mehndole": "50% 24%",
  "ariyan-samal": "84% 26%",
};
const focus = (id: string) => FOCUS[id] ?? "50% 20%";

/** the shade behind the text: only where the words are (left side on a wide strip, the bottom on a phone band), never over the face */
const shadeWide = (tint: string) => `linear-gradient(90deg, ${tint}f2 0%, ${tint}b8 34%, ${tint}40 54%, transparent 72%), linear-gradient(0deg, ${tint}99 0%, transparent 34%)`;
const shadeTall = (tint: string) => `linear-gradient(0deg, ${tint}f5 0%, ${tint}e0 26%, ${tint}66 41%, transparent 56%)`;

/** each person's colour: it tints the photo and the details */
const TINTS = ["#6a3dff", "#2a0f73", "#4a22d9", "#140021", "#7a4dff", "#1c0a4a"];

const STAGE = "(min-height: 501px) and (prefers-reduced-motion: no-preference)";

/** the details of one person: role, name, quote, bio, what they do, and where to go next */
function Details({ m, i, last, showCode }: { m: TeamMember; i: number; last: boolean; showCode?: boolean }) {
  return (
    <>
      <p className="mono flex items-center gap-3 text-[0.64rem] text-paper/80">
        <i className="rec" /> {m.role}
        <span className="ml-auto opacity-70">
          {String(i + 1).padStart(2, "0")} / {String(MEMBERS.length).padStart(2, "0")}
        </span>
      </p>
      <h3 className="display mt-3 max-w-[12ch] text-[clamp(2.2rem,5.2vw,5.6rem)] leading-[0.94] text-paper">{m.name}</h3>
      {m.quote && <p className="serif-i mt-3 max-w-[26ch] text-[1.2rem] leading-[1.1] text-lilac group-data-[tight=true]/ul:hidden md:text-[clamp(1.3rem,2vw,2rem)]">&ldquo;{m.quote}&rdquo;</p>}
      <p className="mt-3 line-clamp-3 max-w-[30rem] text-[0.88rem] leading-relaxed text-paper/80 group-data-[tight=true]/ul:hidden md:line-clamp-none md:text-[1rem] max-lg:[@media(max-height:700px)]:hidden">{m.bio}</p>
      {m.craft && (
        <ul className="mono mt-3 flex max-w-[34rem] flex-wrap gap-1.5 group-data-[tight=true]/ul:hidden md:mt-4 md:gap-2">
          {m.craft.map((c) => (
            <li key={c} className="rounded-full border border-paper/35 px-3 py-1 text-[0.62rem] text-paper/90">
              {c}
            </li>
          ))}
        </ul>
      )}
      {m.code && showCode && <CodeCard file={m.code.file} lines={m.code.lines} accent="text-lilac" className="mt-4 hidden max-w-[24rem] border-paper/25 text-paper/90 group-data-[tight=true]/ul:!hidden [@media(min-width:1024px)_and_(min-height:820px)]:block" />}
      <div className="mt-4 md:mt-6">
        {last ? (
          <Pill href="/team" tone="light">
            See our whole team
          </Pill>
        ) : (
          <Link href="/work" className="mono u-link text-paper">
            See the work →
          </Link>
        )}
      </div>
    </>
  );
}

export function Team() {
  const root = useRef<HTMLElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const go = useRef<(i: number) => void>(() => {});
  const n = MEMBERS.length;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".tm-intro-in", { y: 46, opacity: 0, duration: 1.1, stagger: 0.1, ease: "expo.out", scrollTrigger: { trigger: ".tm-intro", start: "top 75%" } });
      });

      /** the strips. vertical = bands down a phone screen; otherwise strips across a desktop screen */
      const build = (vertical: boolean) => () => {
        const el = wrap.current;
        const ul = el?.querySelector<HTMLElement>(".tm-ul");
        if (!el || !ul) return;
        const strips = gsap.utils.toArray<HTMLElement>(".tm-s", ul);
        const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
        const total = () => (vertical ? ul.clientHeight : ul.clientWidth);
        const folded = () => (vertical ? (window.innerHeight < 640 ? 3 : 3.5) * rem : Math.max(5.6 * rem, ul.clientWidth * 0.07));
        const intro = { v: 0 }; // the first strip rises when the section arrives
        const st = { p: 0 };

        strips.forEach((s) => gsap.set(s, vertical ? { width: "100%" } : { height: "100%" }));

        // the open strip must fit the room it opens into; if its details are too tall for this screen, the lesser ones give way (CSS, via data-tight)
        const fitTight = () => {
          ul.dataset.tight = "false";
          const room = vertical ? ul.clientHeight - (n - 1) * folded() : ul.clientHeight;
          const need = Math.max(...strips.map((s) => s.querySelector<HTMLElement>(".tm-ex")?.offsetHeight ?? 0));
          ul.dataset.tight = need > room - 6 ? "true" : "false";
        };

        const apply = (p: number) => {
          const T = total();
          const c = folded();
          const a = strips.map((_, i) => (i === 0 ? intro.v : clamp(p - (i - 1))));
          const e = strips.map((_, i) => Math.max(0, 1 - Math.abs(p - i)));
          const sumFolded = a.reduce((sum, v) => sum + v * c, 0);
          const openMax = T - (n - 1) * c; // desktop: the open strip's width, fixed at what it will be once everyone has risen
          strips.forEach((s, i) => {
            const size = a[i] * c + e[i] * (vertical ? T - sumFolded : openMax - c);
            const rise = (1 - ease(a[i])) * ul.clientHeight;
            gsap.set(s, { ...(vertical ? { height: size } : { width: size }), y: rise, visibility: a[i] <= 0.001 ? "hidden" : "visible" });
            const img = s.querySelector<HTMLElement>(".tm-img");
            if (img && !vertical) img.style.filter = `grayscale(${(1 - e[i]).toFixed(2)})`;
            s.querySelectorAll<HTMLElement>(".tm-tint").forEach((t) => (t.style.opacity = String(0.3 + 0.7 * e[i])));
            const lab = s.querySelector<HTMLElement>(".tm-col");
            if (lab) lab.style.opacity = String(1 - clamp(e[i] * 2));
          });
        };

        // WHICH person is open is decided by where the scroll rests; the details are shown by time, never by scroll position, so they are
        // always fully readable once a person is the current one, however fast the scrolling was
        let shown = -1;
        const show = (idx: number, instant = false) => {
          if (idx === shown) return;
          shown = idx;
          const ghost = ul.querySelector<HTMLElement>(".tm-ghost");
          if (ghost) ghost.textContent = String(idx + 1).padStart(2, "0");
          strips.forEach((s, i) => {
            const ex = s.querySelector<HTMLElement>(".tm-ex");
            if (ex) {
              gsap.to(ex, { opacity: i === idx ? 1 : 0, y: i === idx ? 0 : 18, duration: instant ? 0 : i === idx ? 0.4 : 0.15, delay: i === idx && !instant ? 0.22 : 0, ease: "power2.out", overwrite: true });
              ex.toggleAttribute("inert", i !== idx);
            }
            const hit = s.querySelector<HTMLButtonElement>(".tm-hit");
            if (hit) {
              hit.style.pointerEvents = i === idx ? "none" : "auto";
              hit.tabIndex = i === idx ? -1 : 0;
            }
          });
        };
        const goTo = (idx: number) => {
          gsap.to(st, { p: idx, duration: 0.8, ease: "power3.inOut", overwrite: true, onUpdate: () => apply(st.p) });
          show(idx);
        };

        fitTight();
        apply(0);
        document.fonts?.ready.then(() => {
          fitTight();
          apply(st.p);
        });

        let target = 0;
        const trigger = ScrollTrigger.create({
          trigger: el,
          start: "top top",
          end: "bottom bottom",
          snap: { snapTo: 1 / (n - 1), duration: { min: 0.25, max: 0.6 }, delay: 0.1, ease: "power2.inOut", inertia: false },
          onUpdate: (self) => {
            const idx = clamp(Math.round(self.progress * (n - 1)), 0, n - 1);
            if (idx !== target) {
              target = idx;
              goTo(idx);
            }
          },
          onRefresh: () => {
            fitTight();
            apply(st.p);
          },
        });
        show(0, true);
        gsap.set(strips[0].querySelector(".tm-ex"), { opacity: 0 });
        gsap.to(intro, {
          v: 1,
          duration: 1.2,
          ease: "expo.out",
          onUpdate: () => apply(st.p),
          onStart: () => gsap.to(strips[0].querySelector(".tm-ex"), { opacity: 1, y: 0, duration: 0.5, delay: 0.6, overwrite: true }),
          scrollTrigger: { trigger: el, start: "top 70%", once: true },
        });

        go.current = (i) => window.scrollTo({ top: trigger.start + (clamp(i, 0, n - 1) / (n - 1)) * (trigger.end - trigger.start), behavior: "smooth" });
        const onResize = () => {
          fitTight();
          apply(st.p);
        };
        window.addEventListener("resize", onResize);
        return () => {
          window.removeEventListener("resize", onResize);
          trigger.kill();
          go.current = () => {};
        };
      };

      mm.add(`(min-width: 1024px) and ${STAGE}`, build(false));
      mm.add(`(max-width: 1023.98px) and ${STAGE}`, build(true));
    },
    { scope: root }
  );

  return (
    <section ref={root} id="team" aria-labelledby="team-title" className="relative z-10">
      <style>{`.tm-stage,.tm-list-wrap{display:none}@media ${STAGE}{.tm-stage{display:block}}@media not all and ${STAGE}{.tm-list-wrap{display:block}}`}</style>

      {/* intro */}
      <div data-nav="light" className="tm-intro bg-paper px-[var(--pad)] pb-[clamp(2.25rem,4.5vw,3.75rem)] pt-[clamp(4rem,6.5vw,5.75rem)] text-ink">
        <p className="mono tm-intro-in mb-5 flex items-center justify-between text-ink/55">
          <span>[ 03 ] The team</span>
          <span className="hidden sm:block">{team.length} of us, up close</span>
        </p>
        <h2 id="team-title" className="tm-intro-in display max-w-[17ch] text-[clamp(2rem,4.8vw,5rem)] leading-[0.98]">
          Different people. Different skills. <span className="serif-i text-[1.08em] text-signal">One direction.</span>
        </h2>
        <div className="tm-intro-in mt-6 flex flex-wrap items-center gap-x-8 gap-y-3">
          <Pill href="/team" tone="signal">
            See our whole team
          </Pill>
          <p className="max-w-xs text-[0.92rem] leading-snug text-ink/65">Scroll to meet the people behind the work.</p>
        </div>
      </div>

      {/* the strips: held on screen while you scroll */}
      <div ref={wrap} data-nav="dark" className="tm-stage relative bg-ink" style={{ ["--n" as string]: n - 1 } as CSSProperties}>
        <div className="h-[calc(100svh+var(--n)*58svh)] max-lg:h-[calc(100svh+var(--n)*40svh)]">
          <div className="sticky top-0 h-svh overflow-hidden max-lg:pb-2 max-lg:pt-[4.6rem]">
            <ul className="tm-ul group/ul relative flex h-full overflow-hidden max-lg:flex-col max-lg:rounded-[1.4rem]" data-tight="false" aria-label="The team">
              <span aria-hidden className="tm-ghost display pointer-events-none absolute inset-y-0 right-0 z-0 flex items-center pr-[3vw] text-[clamp(10rem,26vw,28rem)] leading-none text-transparent opacity-[0.16] [-webkit-text-stroke:1.5px_rgba(255,255,255,0.9)] max-lg:hidden">
                01
              </span>
              {MEMBERS.map((m, i) => (
                <li key={m.id} className="tm-s relative min-h-0 min-w-0 shrink-0 overflow-hidden" style={{ background: TINTS[i % TINTS.length], zIndex: i + 1 }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={m.photo} alt={m.name} loading="eager" decoding="async" draggable={false} className="tm-img absolute inset-0 h-full w-full object-cover" style={{ objectPosition: focus(m.id) }} />
                  <div aria-hidden className="tm-tint absolute inset-0 max-lg:hidden" style={{ background: shadeWide(TINTS[i % TINTS.length]) }} />
                  <div aria-hidden className="tm-tint absolute inset-0 lg:hidden" style={{ background: shadeTall(TINTS[i % TINTS.length]) }} />

                  {/* folded: the number and the name, standing up on a desktop strip, along a phone band */}
                  <div aria-hidden className="tm-col pointer-events-none absolute inset-0 flex items-end justify-between p-4 text-paper max-lg:items-center max-lg:px-4 max-lg:py-0 lg:flex-col lg:items-start lg:justify-between">
                    <span className="mono text-[0.62rem] opacity-80">{String(i + 1).padStart(2, "0")}</span>
                    <span className="display text-[1.15rem] leading-none max-lg:ml-3 max-lg:mr-auto max-lg:text-[1.25rem] lg:[rotate:180deg] lg:[writing-mode:vertical-rl]">{m.name}</span>
                  </div>

                  {/* open: all the details, over the photo */}
                  <div className="tm-ex absolute bottom-0 left-0 z-30 w-full p-5 opacity-0 [text-shadow:0_1px_16px_rgba(10,0,30,0.55)] md:p-8 lg:w-[min(38rem,calc(100vw-var(--pad)*2-30rem))] lg:p-10">
                    <Details m={m} i={i} last={i === n - 1} showCode />
                  </div>

                  <button type="button" onClick={() => go.current(i)} aria-label={`Show ${m.name}, ${m.role}`} className="tm-hit absolute inset-0 z-20 cursor-pointer" />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* short screens and reduced motion: the same people as a plain list */}
      <div data-nav="dark" className="tm-list-wrap bg-ink px-[var(--pad)] py-6">
        <ul className="grid gap-4 md:grid-cols-2" aria-label="The team">
          {MEMBERS.map((m, i) => (
            <li key={m.id} className="relative flex min-h-[28rem] flex-col justify-end overflow-hidden rounded-[1.6rem] p-6" style={{ background: TINTS[i % TINTS.length] }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.photo} alt={m.name} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: focus(m.id) }} />
              <div aria-hidden className="absolute inset-0" style={{ background: shadeTall(TINTS[i % TINTS.length]) }} />
              <div className="relative">
                <Details m={m} i={i} last={i === n - 1} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
