"use client";

/**
 * EndToEnd — "Whole brand, or just one piece."
 *
 * A pinned scroll. Five tall cards, one for each stage of building a brand, fly in from the right one after another: each
 * trails a streak of light, swings flat in 3D, lands with a thud and a ring, and locks into an overlapping, slightly crooked
 * row. The cards darken from pale to black as the brand goes from idea to impact, and a rail above them lights up node by
 * node. Once the row is built, every card tilts toward the pointer and the hovered one lifts out of the pile.
 * On a phone there is no pin: the cards are a swipeable row. With reduced motion the finished row is simply shown.
 */

import { useRef, type PointerEvent } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { PixelIcon } from "@/components/ui/PixelIcon";

type Stage = { no: string; name: string; line: string; icon: string; chips: string[]; text: string; look: string; rot: number; y: number };

const stages: Stage[] = [
  {
    no: "01",
    name: "Strategy",
    line: "Know who you are.",
    icon: "brand-strategy",
    chips: ["Brand strategy", "Positioning", "Messaging", "Naming"],
    text: "Before a single pixel: who you are, who you are for, and why they should care.",
    look: "bg-[#ece6ff] text-ink",
    rot: -3.2,
    y: 6,
  },
  {
    no: "02",
    name: "Identity",
    line: "Look like you mean it.",
    icon: "brand-identity",
    chips: ["Logo", "Visual identity", "Guidelines", "Packaging"],
    text: "The mark, the colours, the type and the rules that hold them together.",
    look: "bg-lilac text-ink",
    rot: 2.4,
    y: -16,
  },
  {
    no: "03",
    name: "Content",
    line: "Make things people watch.",
    icon: "reels-films",
    chips: ["Reels & films", "Shoots", "Photography", "Social"],
    text: "Films, reels and stills, planned, shot, edited and posted every month.",
    look: "bg-signal text-paper",
    rot: -1.6,
    y: 10,
  },
  {
    no: "04",
    name: "Performance",
    line: "Put it in front of them.",
    icon: "meta-ads",
    chips: ["Meta ads", "Google ads", "Lead generation", "Tracking"],
    text: "Paid campaigns built to be measured, scaled and switched off when they stop earning.",
    look: "bg-[#2b0f66] text-paper",
    rot: 2.8,
    y: -12,
  },
  {
    no: "05",
    name: "Digital",
    line: "Be where they look.",
    icon: "website-development",
    chips: ["Websites", "Landing pages", "SEO", "Google Business"],
    text: "A site that works as hard as your best salesperson, and search that finds you.",
    look: "bg-ink text-paper",
    rot: -2.2,
    y: 4,
  },
];

export function EndToEnd() {
  const root = useRef<HTMLElement>(null);

  /** the card tilts toward the pointer (the card's own transform is left to the scroll animation) */
  const tilt = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    e.currentTarget.style.setProperty("--ry", `${(x * 16).toFixed(2)}deg`);
    e.currentTarget.style.setProperty("--rx", `${(-y * 12).toFixed(2)}deg`);
    e.currentTarget.style.setProperty("--sx", `${((x + 0.5) * 100).toFixed(0)}%`);
    e.currentTarget.style.setProperty("--sy", `${((y + 0.5) * 100).toFixed(0)}%`);
  };
  const untilt = (e: PointerEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty("--ry", "0deg");
    e.currentTarget.style.setProperty("--rx", "0deg");
  };

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // phones: no pin, the cards just rise in as the row comes into view
      mm.add("(max-width: 1023.98px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.from(".ee-head > *", { opacity: 0, y: 30, duration: 0.9, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: ".ee-head", start: "top 85%", once: true } });
        gsap.from(".ee-card", { opacity: 0, y: 60, rotate: 4, duration: 0.9, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: ".ee-row", start: "top 88%", once: true } });
      });

      // desktop: the pinned build-up
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const stage = root.current?.querySelector<HTMLElement>(".ee-stage");
        if (!stage) return;
        const cards = gsap.utils.toArray<HTMLElement>(".ee-card", stage);
        const nodes = gsap.utils.toArray<HTMLElement>(".ee-node", stage);
        const bar = stage.querySelector<HTMLElement>(".ee-bar")!;
        const count = stage.querySelector<HTMLElement>(".ee-count")!;
        const START = 0.7;
        const GAP = 0.95;
        const FLY = 1.6;

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: stage,
            start: "top top",
            end: () => `+=${Math.round(window.innerHeight * 4.6)}`,
            pin: true,
            scrub: 0.7,
            invalidateOnRefresh: true,
          },
          onUpdate: () => {
            const t = tl.time();
            let landed = 0;
            cards.forEach((_, i) => {
              if (t >= START + i * GAP + FLY * 0.78) landed = i + 1;
            });
            nodes.forEach((n, i) => n.classList.toggle("on", i < landed));
            count.textContent = `${String(landed).padStart(2, "0")} / ${String(cards.length).padStart(2, "0")}`;
          },
        });

        tl.from(".ee-line", { yPercent: 115, duration: 0.7, stagger: 0.12, ease: "power3.out" }, 0);
        tl.from(".ee-sub, .ee-rail", { opacity: 0, y: 20, duration: 0.6, stagger: 0.1, ease: "power2.out" }, 0.3);

        cards.forEach((c, i) => {
          const at = START + i * GAP;
          const ring = c.querySelector(".ee-ring");
          const streak = c.querySelector(".ee-streak");
          const body = c.querySelector(".ee-body");
          const slot = c.querySelector(".ee-slot");
          // from beyond the right edge, swung and tilted in 3D, to its slot in the row
          tl.fromTo(
            c,
            { x: () => window.innerWidth - c.getBoundingClientRect().left + 120 + c.offsetWidth * 0.4, y: () => 40 + (i % 2) * 40, rotation: 26, rotationY: -55, scale: 0.7, opacity: 0, transformPerspective: 1100 },
            { x: 0, y: 0, rotation: 0, rotationY: 0, scale: 1, opacity: 1, duration: FLY, ease: "power3.out" },
            at
          );
          // the streak of light it trails while it travels, gone by the time it lands
          tl.fromTo(streak, { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, duration: FLY * 0.35, ease: "power2.out" }, at + 0.05);
          tl.to(streak, { opacity: 0, duration: FLY * 0.4, ease: "power2.in" }, at + FLY * 0.5);
          // the thud on landing, and a ring that goes out from it
          tl.fromTo(slot, { scale: 1.07 }, { scale: 1, duration: 0.3, ease: "back.out(3)", immediateRender: false }, at + FLY * 0.78);
          tl.fromTo(ring, { scale: 0.5, opacity: 0.7 }, { scale: 1.7, opacity: 0, duration: 0.6, ease: "power2.out", immediateRender: false }, at + FLY * 0.78);
          tl.fromTo(body, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }, at + FLY * 0.6);
        });

        const land = START + (cards.length - 1) * GAP + FLY;
        tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: land - START, ease: "none" }, START);
        tl.to({}, { duration: 1 }, land); // a pause with the whole row built
      });
    },
    { scope: root }
  );

  return (
    <section ref={root} id="end-to-end" data-nav="light" aria-labelledby="ee-title" className="relative z-10 overflow-hidden rounded-t-[1.75rem] bg-paper text-ink">
      <style>{`
        .ee-dots{background-image:radial-gradient(rgba(10,10,11,.09) 1px,transparent 1.2px);background-size:15px 15px}
        .ee-scroll::-webkit-scrollbar{display:none}
        .ee-node{background:rgba(10,10,11,.18);transition:background .4s,transform .4s}
        .ee-node.on{background:#6a3dff;transform:scale(1.5)}
        .ee-row:hover .ee-card:not(:hover) .ee-tilt{filter:saturate(.45) brightness(.9)}
        .ee-card:hover{z-index:30}
        .ee-tilt{transform:perspective(900px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transition:transform .5s cubic-bezier(.2,.8,.2,1),opacity .4s,filter .4s}
        .ee-card:hover .ee-tilt{transform:perspective(900px) translateY(-1.1rem) scale(1.05) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transition:transform .15s}
        .ee-streak{transform-origin:100% 50%}
      `}</style>
      <div aria-hidden className="ee-dots pointer-events-none absolute inset-0" />
      <div aria-hidden className="pointer-events-none absolute -right-[10%] top-[10%] h-[34rem] w-[34rem] rounded-full bg-signal/15 blur-[130px]" />

      <div className="ee-stage relative flex flex-col px-[var(--pad)] pb-[clamp(1.5rem,3vh,2.5rem)] pt-[clamp(5rem,9vh,6.2rem)] max-lg:gap-10 lg:h-svh">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="ee-head max-w-[56rem]">
            <p className="mono flex items-center gap-3 text-signal">
              <i className="rec" /> End to end, or anywhere in between
            </p>
            <h2 id="ee-title" className="display mt-4 text-[clamp(2rem,min(4.2vw,8.4svh),4.4rem)] leading-[0.98]">
              <span className="mask-line block">
                <span className="ee-line block">Your whole brand,</span>
              </span>
              <span className="mask-line block">
                <span className="ee-line serif-i block text-signal">or just one piece.</span>
              </span>
            </h2>
            <p className="ee-sub mt-4 max-w-[34rem] text-[1.02rem] leading-snug text-ink/65">Five stages, built to work on their own and better together. Start at the first, or join in wherever you are.</p>
          </div>
          <p className="ee-count mono text-[clamp(1.4rem,2.2vw,2rem)] leading-none text-ink max-lg:hidden" aria-hidden>
            00 / 05
          </p>
        </div>

        {/* the rail: idea to impact, lighting up as each card lands */}
        <div className="ee-rail mt-[clamp(1rem,2.4vh,2rem)] max-lg:hidden" aria-hidden>
          <div className="mono flex justify-between text-[0.62rem] text-ink/50">
            <span>Idea</span>
            <span>Impact</span>
          </div>
          <div className="relative mt-2 h-px bg-ink/15">
            <span className="ee-bar absolute inset-y-0 left-0 w-full origin-left bg-signal" />
            <ul className="absolute inset-x-0 -top-[3px] flex justify-between px-[8%]">
              {stages.map((s) => (
                <li key={s.no} className="ee-node h-[7px] w-[7px] rounded-full" />
              ))}
            </ul>
          </div>
        </div>

        {/* the cards: a swipeable row on a phone, the overlapping build-up on a desktop */}
        <ul className="ee-row ee-scroll -mx-[var(--pad)] flex snap-x snap-mandatory gap-4 overflow-x-auto px-[var(--pad)] pb-4 lg:mx-0 lg:mt-auto lg:justify-center lg:gap-0 lg:overflow-visible lg:px-0 lg:pb-0 lg:pt-[clamp(1rem,2vh,2rem)]" aria-label="The five stages">
          {stages.map((s, i) => (
            <li
              key={s.no}
              className="ee-card relative w-[74vw] max-w-[22rem] shrink-0 snap-center lg:-ml-[1.5vw] lg:w-[min(18.5vw,28svh)] lg:max-w-none lg:snap-align-none first:lg:ml-0"
              style={{ zIndex: i + 1, ["--r" as string]: `${s.rot}deg`, ["--y" as string]: `${s.y}px` } as React.CSSProperties}
              onPointerMove={tilt}
              onPointerLeave={untilt}
            >
              <div className="ee-slot lg:[rotate:var(--r)] lg:[translate:0_var(--y)]">
                {/* the streak of light it trails, and the ring it throws on landing */}
                <span aria-hidden className="ee-streak pointer-events-none absolute right-full top-[46%] h-[0.55rem] w-[32vw] -translate-y-1/2 bg-gradient-to-l from-signal to-transparent opacity-0 max-lg:hidden" />
                <span aria-hidden className="ee-ring pointer-events-none absolute inset-0 rounded-[1.6rem] border-2 border-signal opacity-0 max-lg:hidden" />

                <article className={`ee-tilt relative aspect-[3/4.25] overflow-hidden rounded-[1.6rem] shadow-[0_30px_60px_-28px_rgba(20,0,33,0.7)] [container-type:inline-size] ${s.look}`}>
                  {/* a sheen that follows the pointer */}
                  <span aria-hidden className="pointer-events-none absolute inset-0 opacity-70" style={{ background: "radial-gradient(circle at var(--sx,30%) var(--sy,0%), rgba(255,255,255,0.28), transparent 55%)" }} />
                  <div className="ee-body relative flex h-full flex-col p-[7cqw]">
                    <div className="flex items-start justify-between">
                      <span className="mono rounded-full border border-current/30 px-[3.2cqw] py-[1.2cqw] text-[3.6cqw] opacity-80">
                        {s.no} / 05
                      </span>
                      <PixelIcon name={s.icon} className="h-[13cqw] w-[13cqw] opacity-90" />
                    </div>

                    <div className="my-auto text-center">
                      <h3 className="display text-[10.6cqw] leading-[0.95]">{s.name}</h3>
                      <p className="serif-i mt-[3cqw] text-[6.2cqw] leading-tight opacity-90">{s.line}</p>
                    </div>

                    <ul className="mb-[4cqw] flex flex-wrap justify-center gap-[1.6cqw]">
                      {s.chips.map((c) => (
                        <li key={c} className="mono rounded-full border border-current/25 px-[2.6cqw] py-[1cqw] text-[3.1cqw] opacity-80">
                          {c}
                        </li>
                      ))}
                    </ul>
                    <p className="text-center text-[3.9cqw] leading-snug opacity-75">{s.text}</p>
                    <a href="#pick" data-cursor="Pick" className="mono mt-[4cqw] flex items-center justify-center gap-[2cqw] text-[3.6cqw] underline decoration-current/40 underline-offset-4 transition-opacity hover:opacity-70">
                      Start here <span aria-hidden>→</span>
                    </a>
                  </div>
                </article>
              </div>
            </li>
          ))}
        </ul>

      </div>
    </section>
  );
}
