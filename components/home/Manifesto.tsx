"use client";

/**
 * Manifesto — the premise, read slowly, then shown.
 *
 * On a desktop the statement pins in place while scroll reads it word by word (each word is
 * "out of focus" until scroll brings it in). When the last words land, six small dashboard
 * cards drop in from above with a bit of gravity and then float: followers, engagement, ROAS,
 * reach, a reel and a lead notification. The numbers count up, the cards drift on their own and
 * lean away from the pointer. They are what a marketing agency moves, so a visitor sees what
 * CREOIT is before they read a word of it. Under that, three beats say how hard each thing is
 * to win. The numbers on the cards are samples; the page says so.
 */

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger, SplitText } from "@/lib/gsap";
import { bindPointer, pointer } from "@/lib/pointer";

const BEATS = [
  { label: "Attention", line: "is easy to buy.", effort: 0.28 },
  { label: "Trust", line: "is difficult to earn.", effort: 0.66 },
  { label: "Relevance", line: "is even harder.", effort: 1 },
] as const;

/** a number that counts up when the card lands (it reads as its final value without JavaScript) */
function Count({ to, dec = 0, pre = "", suf = "" }: { to: number; dec?: number; pre?: string; suf?: string }) {
  return (
    <span className="mf-count tabular-nums" data-to={to} data-dec={dec} data-pre={pre} data-suf={suf}>
      {pre}
      {to.toFixed(dec)}
      {suf}
    </span>
  );
}

/** the outer element drops and floats; the inner one leans with the pointer */
function Float({ className, depth, children }: { className: string; depth: number; children: React.ReactNode }) {
  return (
    <div className={`mf-card md:absolute ${className}`} data-depth={depth}>
      <div className="mf-tilt h-full w-full will-change-transform">{children}</div>
    </div>
  );
}

const shell = "rounded-[1.1rem] border border-ink/10 bg-paper p-4 shadow-[0_26px_50px_-26px_rgba(106,61,255,0.55),0_2px_6px_rgba(10,10,11,0.05)]";
const tag = "mono flex items-center gap-2 text-ink/55";

export function Manifesto() {
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      bindPointer();
      const mm = gsap.matchMedia();

      /** the headline, word by word: only the few words mid-change are touched */
      const split = () => {
        const sp = SplitText.create(".mf-text", { type: "words", wordsClass: "mf-word" });
        const words = sp.words as HTMLElement[];
        const each = 0.12;
        const dur = 0.5;
        const total = (words.length - 1) * each + dur;
        const last = new Array<string>(words.length).fill("");
        const paint = (p: number) => {
          const t = p * total;
          for (let i = 0; i < words.length; i++) {
            const w = Math.min(1, Math.max(0, (t - i * each) / dur));
            const b = Math.round((1 - w) * 6 * 2) / 2;
            const key = `${b}|${w === 0 || w === 1 ? w : w.toFixed(2)}`;
            if (key === last[i]) continue;
            last[i] = key;
            words[i].style.opacity = String(0.12 + 0.88 * w);
            words[i].style.filter = b === 0 ? "none" : `blur(${b}px)`;
          }
        };
        paint(0);
        return { paint, revert: () => sp.revert() };
      };

      /** the cards: they start out of sight; `drop` is played once, when the words are done */
      const cards = gsap.utils.toArray<HTMLElement>(".mf-card");
      const counts = gsap.utils.toArray<HTMLElement>(".mf-count");
      const rings = gsap.utils.toArray<SVGElement>(".mf-ring");
      const lines = gsap.utils.toArray<SVGElement>(".mf-draw");
      const bars = gsap.utils.toArray<HTMLElement>(".mf-bar2");

      const arm = () => {
        gsap.set(cards, { opacity: 0 });
        counts.forEach((c) => (c.textContent = `${c.dataset.pre}${(0).toFixed(Number(c.dataset.dec))}${c.dataset.suf}`));
        gsap.set(rings, { strokeDashoffset: 100 });
        gsap.set(lines, { strokeDashoffset: 1 });
        gsap.set(bars, { scaleY: 0, transformOrigin: "50% 100%" });
      };

      const floats: gsap.core.Tween[] = [];
      const makeDrop = () => {
        const drop = gsap.timeline({ paused: true });
        cards.forEach((c, i) => {
          const at = i * 0.14;
          const side = i % 2 ? 1 : -1;
          drop.fromTo(c, { y: -300 - i * 24, rotation: side * (14 + i * 3), scale: 0.88 }, { y: 0, rotation: 0, scale: 1, duration: 1.6, ease: "bounce.out" }, at);
          drop.to(c, { opacity: 1, duration: 0.35, ease: "power1.out" }, at);
          // a gentle float once it has settled
          drop.add(() => {
            floats.push(gsap.to(c, { y: i % 2 ? 11 : -11, rotation: side * 1.4, duration: 3.2 + i * 0.45, ease: "sine.inOut", yoyo: true, repeat: -1 }));
          }, at + 1.5);
        });
        counts.forEach((c, i) => {
          const o = { v: 0 };
          const to = Number(c.dataset.to);
          const dec = Number(c.dataset.dec);
          drop.to(o, { v: to, duration: 2.2, ease: "power2.out", onUpdate: () => (c.textContent = `${c.dataset.pre}${o.v.toFixed(dec)}${c.dataset.suf}`) }, 0.5 + i * 0.1);
        });
        drop.to(rings, { strokeDashoffset: 28, duration: 2, ease: "power3.out" }, 0.9);
        drop.to(lines, { strokeDashoffset: 0, duration: 2, ease: "power2.inOut", stagger: 0.2 }, 0.8);
        drop.to(bars, { scaleY: 1, duration: 1.2, ease: "back.out(1.6)", stagger: 0.09 }, 1.1);
        return drop;
      };

      /** the cards lean away from the pointer, each by its own depth (fine pointers only) */
      const lean = () => {
        if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return () => {};
        const set = cards.map((c) => {
          const t = c.querySelector<HTMLElement>(".mf-tilt")!;
          const d = Number(c.dataset.depth ?? 1);
          return { d, x: gsap.quickTo(t, "x", { duration: 1.1, ease: "power3" }), y: gsap.quickTo(t, "y", { duration: 1.1, ease: "power3" }), r: gsap.quickTo(t, "rotationY", { duration: 1.1, ease: "power3" }) };
        });
        const tick = () => {
          for (const s of set) {
            s.x(-pointer.nx * 16 * s.d);
            s.y(-pointer.ny * 11 * s.d);
            s.r(pointer.nx * 7 * s.d);
          }
        };
        gsap.ticker.add(tick);
        return () => gsap.ticker.remove(tick);
      };

      // desktop: the statement pins and is read over a long, slow scroll; the cards drop at the end
      mm.add("(min-width: 768px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)", () => {
        const s = split();
        arm();
        const drop = makeDrop();
        let dropped = false;
        const stopLean = lean();
        ScrollTrigger.create({
          trigger: pin.current,
          start: () => `top ${Math.round(parseFloat(getComputedStyle(document.documentElement).fontSize) * 6.5)}px`,
          end: "+=170%",
          pin: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            s.paint(Math.min(1, self.progress / 0.55));
            if (self.progress > 0.52 && !dropped) {
              dropped = true;
              drop.play();
            }
          },
        });
        return () => {
          stopLean();
          floats.splice(0).forEach((f) => f.kill());
          drop.kill();
          s.revert();
        };
      });

      // phones, short windows: no pin; the words read as they pass and the cards drop when they come into view
      mm.add("(max-width: 767px), (max-height: 619px)", () => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const s = split();
        arm();
        const drop = makeDrop();
        const prog = { p: 0 };
        gsap.to(prog, { p: 1, ease: "none", onUpdate: () => s.paint(prog.p), scrollTrigger: { trigger: ".mf-text", start: "top 80%", end: "bottom 38%", scrub: 1 } });
        ScrollTrigger.create({ trigger: ".mf-stage", start: "top 88%", once: true, onEnter: () => drop.play() });
        return () => {
          floats.splice(0).forEach((f) => f.kill());
          drop.kill();
          s.revert();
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
      className="relative z-10 rounded-t-[1.75rem] bg-paper px-[var(--pad)] pb-[clamp(5rem,12vw,11rem)] pt-[clamp(5rem,11vw,10rem)] text-ink"
    >
      <style>{`
        @keyframes mf-ping{0%{transform:scale(.35);opacity:.7}100%{transform:scale(1.15);opacity:0}}
        .mf-ripple{animation:mf-ping 2.8s ease-out infinite}
        @media (prefers-reduced-motion:reduce){.mf-ripple{animation:none;opacity:.25;transform:scale(.8)}}
      `}</style>

      <div className="mono mb-10 flex items-center justify-between text-ink/55 md:mb-14">
        <span>[ 01 ] The premise</span>
        <span className="hidden sm:block">Why we exist</span>
      </div>

      <div ref={pin} className="mf-pin">
        <h2
          id="manifesto-title"
          className="display mf-text max-w-[24ch] text-[clamp(1.9rem,4.7vw,5.2rem)] leading-[1] md:max-w-[26ch] [&_.serif-i]:text-[1.08em]"
        >
          We don&apos;t just market brands. We build their <span className="serif-i text-signal">presence.</span>
        </h2>

        {/* what an agency moves, floating: the cards sit in a 2 x 2 grid on a phone and scatter on a desktop */}
        <div className="mf-stage relative mt-9 grid grid-cols-2 gap-3 md:mt-10 md:block md:h-[clamp(15rem,22vw,22rem)]" aria-hidden>
          {/* followers */}
          <Float depth={0.8} className="md:left-[1%] md:top-[24%] md:w-[clamp(12.5rem,16vw,15.5rem)] md:-rotate-3">
            <div className={shell}>
              <p className={tag}>
                <span className="grid h-5 w-5 place-items-center rounded-full bg-gradient-to-br from-signal to-lilac text-[0.6rem] text-paper">c</span>
                Followers
              </p>
              <p className="display mt-3 text-[clamp(1.9rem,2.7vw,2.7rem)] leading-none">
                <Count to={109} suf="K" />
              </p>
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="mono rounded-full bg-[#12a15f]/12 px-2 py-0.5 text-[#0b7a46]">↑ 12.4%</span>
                <svg viewBox="0 0 100 30" className="h-6 w-16" fill="none" stroke="#6a3dff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path className="mf-draw" pathLength={1} strokeDasharray={1} d="M0 26 L12 22 L24 24 L36 16 L48 18 L60 10 L72 12 L84 5 L100 2" />
                </svg>
              </div>
            </div>
          </Float>

          {/* a reel */}
          <Float depth={1.3} className="max-md:hidden md:left-[23%] md:top-[0%] md:w-[clamp(6.8rem,8.6vw,8.6rem)] md:rotate-3">
            <div className="relative aspect-[9/14] overflow-hidden rounded-[1.1rem] shadow-[0_26px_50px_-24px_rgba(106,61,255,0.7)]" style={{ background: "linear-gradient(160deg,#140021 0%,#4a2bc8 62%,#a48bff 100%)" }}>
              <span className="absolute left-1/2 top-[42%] grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-paper/90">
                <svg viewBox="0 0 10 12" className="ml-0.5 h-3.5 w-3.5" fill="#140021">
                  <path d="M0 0 L10 6 L0 12 Z" />
                </svg>
              </span>
              <div className="absolute inset-x-3 bottom-3 text-paper">
                <p className="mono">
                  <Count to={1.2} dec={1} suf="M" /> views
                </p>
                <span className="mt-2 block h-[3px] rounded-full bg-paper/25">
                  <span className="block h-full w-2/3 rounded-full bg-paper" />
                </span>
              </div>
            </div>
          </Float>

          {/* engagement */}
          <Float depth={0.6} className="md:left-[38%] md:top-[30%] md:w-[clamp(11.5rem,14vw,14rem)] md:rotate-2">
            <div className={shell}>
              <p className={tag}>
                <span className="h-2 w-2 rounded-full bg-[#2563eb]" />
                Engagement
              </p>
              <div className="mt-3 flex items-center gap-3">
                <svg viewBox="0 0 36 36" className="h-14 w-14 -rotate-90">
                  <circle cx="18" cy="18" r="15.9155" fill="none" stroke="rgba(10,10,11,0.08)" strokeWidth="3.4" />
                  <circle className="mf-ring" cx="18" cy="18" r="15.9155" fill="none" stroke="#6a3dff" strokeWidth="3.4" strokeLinecap="round" pathLength={100} strokeDasharray={100} />
                </svg>
                <p className="display text-[clamp(1.7rem,2.3vw,2.3rem)] leading-none">
                  <Count to={8.6} dec={1} suf="%" />
                </p>
              </div>
              <p className="mono mt-3 flex gap-3 text-ink/55">
                <span>♥ 12K</span>
                <span>✎ 940</span>
                <span>↗ 2.1K</span>
              </p>
            </div>
          </Float>

          {/* reach */}
          <Float depth={1.1} className="md:left-[59%] md:top-[2%] md:w-[clamp(11rem,13.5vw,13.5rem)] md:-rotate-2">
            <div className={`${shell} overflow-hidden`}>
              <p className={tag}>
                <span className="h-2 w-2 rounded-full bg-lilac" />
                Reach
              </p>
              <div className="relative mt-3 flex items-center justify-between">
                <p className="display text-[clamp(1.8rem,2.5vw,2.5rem)] leading-none">
                  <Count to={2.4} dec={1} suf="M" />
                </p>
                <span className="relative grid h-12 w-12 place-items-center">
                  {[0, 0.9, 1.8].map((d) => (
                    <span key={d} className="mf-ripple absolute inset-0 rounded-full border border-signal" style={{ animationDelay: `${d}s` }} />
                  ))}
                  <span className="h-2.5 w-2.5 rounded-full bg-signal" />
                </span>
              </div>
              <p className="mono mt-2 text-ink/55">people, this month</p>
            </div>
          </Float>

          {/* ROAS */}
          <Float depth={0.9} className="md:left-[77%] md:top-[28%] md:w-[clamp(11.5rem,14.5vw,14.5rem)] md:rotate-3">
            <div className={shell}>
              <p className={tag}>
                <span className="h-2 w-2 rounded-full bg-[#ff5a1f]" />
                ROAS
              </p>
              <div className="mt-3 flex items-end justify-between gap-3">
                <p className="display text-[clamp(1.9rem,2.7vw,2.7rem)] leading-none">
                  <Count to={4.8} dec={1} suf="x" />
                </p>
                <span className="flex h-10 items-end gap-1">
                  {[34, 46, 40, 68, 96].map((h, i) => (
                    <span key={i} className="mf-bar2 block w-2 rounded-sm bg-signal" style={{ height: `${h}%`, opacity: 0.35 + i * 0.16 }} />
                  ))}
                </span>
              </div>
              <p className="mono mt-2 text-ink/55">Meta · Google</p>
            </div>
          </Float>

          {/* a lead notification */}
          <Float depth={1.5} className="max-md:hidden md:left-[53%] md:top-[80%] md:-rotate-2">
            <div className="mono flex items-center gap-3 rounded-full bg-ink px-4 py-3 text-paper shadow-[0_22px_40px_-18px_rgba(10,10,11,0.7)]">
              <span className="relative flex h-2.5 w-2.5">
                <span className="mf-ripple absolute inset-0 rounded-full bg-[#34d399]" />
                <span className="relative h-2.5 w-2.5 rounded-full bg-[#34d399]" />
              </span>
              <Count to={38} pre="+" /> new leads today
            </div>
          </Float>
        </div>
        <p className="mono mt-4 text-right text-ink/30 max-md:mt-6">Sample numbers, to show what we measure</p>
      </div>

      <div className="mf-beats mt-[clamp(3rem,7vw,7rem)] grid gap-10 border-t border-ink/15 pt-10 md:grid-cols-3 md:gap-8">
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

      <p className="mf-close display mt-[clamp(3rem,6vw,6rem)] text-[clamp(1.5rem,2.6vw,2.6rem)] leading-tight">
        We help brands build all three<span className="text-signal">.</span>
      </p>
    </section>
  );
}
