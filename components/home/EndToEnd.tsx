"use client";

/**
 * EndToEnd — "End to end, or anywhere in between."
 *
 * A full-screen, pinned scroll with nothing on it but the cards. Four tall cards, one for each stage of building a brand, fly in
 * from the right one after another: each trails a streak of light, swings flat in 3D, lands with a thud and a ring, and locks
 * into an overlapping, slightly crooked row. The cards go from pale lilac to black as the brand goes from idea to impact. Once
 * the row is built every card tilts toward the pointer and the hovered one lifts out of the pile.
 * On a phone there is no pin: the cards are a swipeable row. With reduced motion the finished row is simply shown.
 */

import { useEffect, useRef, type CSSProperties, type PointerEvent } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { PixelIcon } from "@/components/ui/PixelIcon";

type Stage = { no: string; name: string; line: string; icon: string; chips: string[]; text: string; look: string; rot: number; y: number };

const stages: Stage[] = [
  {
    no: "01",
    name: "Brand",
    line: "Know who you are, and look like it.",
    icon: "brand-identity",
    chips: ["Strategy", "Naming", "Logo & identity", "Guidelines"],
    text: "Who you are and who you are for, then the mark, colour and type that carry it everywhere.",
    look: "bg-[#ece6ff] text-ink",
    rot: -3.4,
    y: 8,
  },
  {
    no: "02",
    name: "Content",
    line: "Make things people watch.",
    icon: "reels-films",
    chips: ["Reels & films", "Shoots", "Photography", "Social media"],
    text: "Films, reels and stills, planned, shot, edited and posted every single month.",
    look: "bg-lilac text-ink",
    rot: 2.6,
    y: -18,
  },
  {
    no: "03",
    name: "Performance",
    line: "Put it in front of them.",
    icon: "meta-ads",
    chips: ["Meta ads", "Google ads", "Lead generation", "Tracking"],
    text: "Paid campaigns built to be measured, scaled, and switched off the day they stop earning.",
    look: "bg-signal text-paper",
    rot: -2,
    y: 12,
  },
  {
    no: "04",
    name: "Digital",
    line: "Be where they look.",
    icon: "website-development",
    chips: ["Websites", "Landing pages", "SEO", "Google Business"],
    text: "A site that works as hard as your best salesperson, and search that finds you first.",
    look: "bg-ink text-paper border border-paper/15",
    rot: 3,
    y: -8,
  },
];

export function EndToEnd() {
  const root = useRef<HTMLElement>(null);

  /** the card tilts toward the pointer (the card's own transform belongs to the scroll animation) */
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

  /** move the phone row by whole cards (also used with reduced motion, when the focus effects are off) */
  const goBy = (d: number) => {
    const ul = root.current?.querySelector<HTMLElement>(".ee-row");
    if (!ul) return;
    const c = ul.children[1] as HTMLElement | undefined;
    const pitch = c ? c.offsetLeft - (ul.children[0] as HTMLElement).offsetLeft : ul.clientWidth;
    ul.scrollBy({ left: d * pitch, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  // the indicator, the arrows and the dots always follow the card that is in view, animated or not (reduced motion has no focus effects at all)
  useEffect(() => {
    const el = root.current;
    const ul = el?.querySelector<HTMLElement>(".ee-row");
    if (!el || !ul) return;
    const cards = Array.from(ul.children) as HTMLElement[];
    const dots = Array.from(el.querySelectorAll<HTMLElement>(".ee-pd"));
    const prev = el.querySelector<HTMLButtonElement>(".ee-prev");
    const next = el.querySelector<HTMLButtonElement>(".ee-next");
    let raf = 0;
    const sync = () => {
      raf = 0;
      if (!ul.offsetParent || cards.length < 2) return; // the row is not a scroller on a desktop
      const pitch = cards[1].offsetLeft - cards[0].offsetLeft || 1;
      const a = Math.max(0, Math.min(cards.length - 1, Math.round(ul.scrollLeft / pitch)));
      dots.forEach((d, i) => d.classList.toggle("on", i === a));
      if (prev) prev.disabled = a === 0;
      if (next) next.disabled = a === cards.length - 1;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(sync);
    };
    ul.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    sync();
    return () => {
      ul.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // phones and tablets: the same build-up, played when the row comes into view (no pin, so the page always scrolls past), then
      // a swipeable row where the card nearest the middle takes the focus, as it does on the desktop
      mm.add("(max-width: 1023.98px) and (prefers-reduced-motion: no-preference)", () => {
        const ul = root.current?.querySelector<HTMLElement>(".ee-row");
        if (!ul) return;
        const cards = gsap.utils.toArray<HTMLElement>(".ee-card", ul);
        const n = cards.length;
        const pitch = () => (cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : 1);
        let cur = -1;
        let built = false;

        // focus: nearest the middle = full size and sharp; the others sit back, a little crooked
        const focus = () => {
          const p = Math.max(0, Math.min(n - 1, ul.scrollLeft / pitch()));
          cards.forEach((c, i) => {
            const f = Math.max(0, 1 - Math.abs(p - i));
            gsap.set(c.querySelector(".ee-slot"), { scale: 0.88 + 0.12 * f, opacity: 0.55 + 0.45 * f, rotation: (i - p) * 2.4 });
          });
          const a = Math.round(p);
          if (a !== cur) {
            cur = a;
            if (built) {
              const c = cards[a];
              gsap.fromTo(c.querySelector(".ee-body"), { opacity: 0.35, y: 18 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", overwrite: true });
              gsap.fromTo(c.querySelector(".ee-ring"), { scale: 0.7, opacity: 0.7 }, { scale: 1.35, opacity: 0, duration: 0.7, ease: "power2.out", overwrite: true });
            }
          }
        };
        let raf = 0;
        const onScroll = () => {
          if (!raf) raf = requestAnimationFrame(() => ((raf = 0), focus()));
        };
        ul.addEventListener("scroll", onScroll, { passive: true });
        focus();

        // the build-up: each card flies in from the right, swings flat, lands with a thud and a ring
        const tl = gsap.timeline({ paused: true, onComplete: () => (built = true) });
        cards.forEach((c, i) => {
          const at = i * 0.16;
          tl.fromTo(c, { x: 150 + i * 30, y: 40 + (i % 2) * 30, rotation: 20, rotationY: -50, scale: 0.7, opacity: 0, transformPerspective: 900 }, { x: 0, y: 0, rotation: 0, rotationY: 0, scale: 1, opacity: 1, duration: 1.1, ease: "power3.out" }, at);
          tl.fromTo(c.querySelector(".ee-ring"), { scale: 0.5, opacity: 0.8 }, { scale: 1.5, opacity: 0, duration: 0.6, ease: "power2.out", immediateRender: false }, at + 0.8);
          tl.fromTo(c.querySelector(".ee-body"), { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }, at + 0.55);
        });
        gsap.set(cards, { opacity: 0 });
        const st = ScrollTrigger.create({ trigger: ul, start: "top 82%", once: true, onEnter: () => tl.play() });
        gsap.from(".ee-ctrl", { opacity: 0, y: 20, duration: 0.7, delay: 0.6, ease: "power3.out", scrollTrigger: { trigger: ul, start: "top 82%", once: true } });

        return () => {
          ul.removeEventListener("scroll", onScroll);
          cancelAnimationFrame(raf);
          st.kill();
          tl.kill();
          gsap.set(cards, { clearProps: "all" });
          cards.forEach((c) => gsap.set(c.querySelector(".ee-slot"), { clearProps: "all" }));
        };
      });

      // desktop: the pinned build-up
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const stage = root.current?.querySelector<HTMLElement>(".ee-stage");
        if (!stage) return;
        const cards = gsap.utils.toArray<HTMLElement>(".ee-card", stage);
        const dots = gsap.utils.toArray<HTMLElement>(".ee-dot", stage);
        const START = 0.3;
        const GAP = 0.9;
        const FLY = 1.5;

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: stage,
            start: "top top",
            end: () => `+=${Math.round(window.innerHeight * 3.6)}`,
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
            dots.forEach((d, i) => d.classList.toggle("on", i < landed));
          },
        });

        cards.forEach((c, i) => {
          const at = START + i * GAP;
          const ring = c.querySelector(".ee-ring");
          const streak = c.querySelector(".ee-streak");
          const body = c.querySelector(".ee-body");
          const slot = c.querySelector(".ee-slot");
          // from beyond the right edge, swung and tilted in 3D, to its slot in the row
          tl.fromTo(
            c,
            { x: () => window.innerWidth - c.getBoundingClientRect().left + 140 + c.offsetWidth * 0.4, y: () => 50 + (i % 2) * 50, rotation: 28, rotationY: -58, scale: 0.7, opacity: 0, transformPerspective: 1100 },
            { x: 0, y: 0, rotation: 0, rotationY: 0, scale: 1, opacity: 1, duration: FLY, ease: "power3.out" },
            at
          );
          // the streak of light it trails while it travels, gone by the time it lands
          tl.fromTo(streak, { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, duration: FLY * 0.35, ease: "power2.out" }, at + 0.05);
          tl.to(streak, { opacity: 0, duration: FLY * 0.4, ease: "power2.in" }, at + FLY * 0.5);
          // the thud on landing, and a ring that goes out from it
          tl.fromTo(slot, { scale: 1.07 }, { scale: 1, duration: 0.3, ease: "back.out(3)", immediateRender: false }, at + FLY * 0.78);
          tl.fromTo(ring, { scale: 0.5, opacity: 0.8 }, { scale: 1.6, opacity: 0, duration: 0.6, ease: "power2.out", immediateRender: false }, at + FLY * 0.78);
          tl.fromTo(body, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }, at + FLY * 0.6);
        });

        const land = START + (cards.length - 1) * GAP + FLY;
        tl.to({}, { duration: 1 }, land); // a pause with the whole row built
      });
    },
    { scope: root }
  );

  return (
    <section ref={root} id="end-to-end" data-nav="dark" aria-labelledby="ee-title" className="relative z-10 overflow-hidden bg-deep text-paper">
      <style>{`
        .ee-dots{background-image:radial-gradient(rgba(255,255,255,.07) 1px,transparent 1.2px);background-size:16px 16px}
        .ee-scroll::-webkit-scrollbar{display:none}
        .ee-dot{background:rgba(255,255,255,.22);transition:background .4s,transform .4s}
        .ee-dot.on{background:#a48bff;transform:scale(1.6)}
        .ee-row:hover .ee-card:not(:hover) .ee-tilt{filter:saturate(.45) brightness(.88)}
        .ee-card:hover{z-index:30}
        .ee-tilt{transform:perspective(900px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transition:transform .5s cubic-bezier(.2,.8,.2,1),filter .4s}
        .ee-card:hover .ee-tilt{transform:perspective(900px) translateY(-1.2rem) scale(1.04) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transition:transform .15s}
        .ee-streak{transform-origin:100% 50%}
        @keyframes ee-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3%)}}
        .ee-ico{animation:ee-bob 3.4s steps(6,end) infinite}
        @media (prefers-reduced-motion:reduce){.ee-ico{animation:none}}
      `}</style>
      <div aria-hidden className="ee-dots pointer-events-none absolute inset-0" />
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[46rem] w-[60rem] -translate-x-1/2 -translate-y-1/2 [background:radial-gradient(closest-side,rgba(106,61,255,0.30),transparent)]" />

      <h2 id="ee-title" className="sr-only">
        End to end, or anywhere in between: brand, content, performance and digital
      </h2>

      <div className="ee-stage relative flex flex-col justify-center px-[var(--pad)] py-[clamp(4rem,9vw,6rem)] max-lg:gap-8 lg:h-svh lg:items-center lg:py-0">
        <p className="mono flex items-center gap-3 text-lilac lg:hidden">
          <i className="rec" /> End to end, or anywhere in between
        </p>

        {/* the cards: a swipeable row on a phone, the overlapping build-up on a desktop */}
        <ul className="ee-row ee-scroll -mx-[var(--pad)] flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain px-[calc((100vw-min(78vw,23rem))/2)] pb-4 lg:mx-0 lg:justify-center lg:gap-0 lg:overflow-visible lg:px-0 lg:pb-0" aria-label="The four stages">
          {stages.map((s, i) => (
            <li
              key={s.no}
              className="ee-card relative w-[78vw] max-w-[23rem] shrink-0 snap-center lg:-ml-[1.3vw] lg:w-[min(24.5vw,52svh)] lg:max-w-none lg:snap-align-none first:lg:ml-0"
              style={{ zIndex: i + 1, ["--r" as string]: `${s.rot}deg`, ["--y" as string]: `${s.y}px` } as CSSProperties}
              onPointerMove={tilt}
              onPointerLeave={untilt}
            >
              <div className="ee-slot lg:[rotate:var(--r)] lg:[translate:0_var(--y)]">
                {/* the streak of light it trails, and the ring it throws on landing */}
                <span aria-hidden className="ee-streak pointer-events-none absolute right-full top-[46%] h-[0.6rem] w-[34vw] -translate-y-1/2 bg-gradient-to-l from-lilac to-transparent opacity-0 max-lg:hidden" />
                <span aria-hidden className="ee-ring pointer-events-none absolute inset-0 rounded-[1.8rem] border-2 border-lilac opacity-0" />

                <article className={`ee-tilt relative aspect-[3/4.6] overflow-hidden rounded-[1.8rem] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)] [container-type:inline-size] ${s.look}`}>
                  {/* the big number, outlined and cropped by the corner */}
                  <span aria-hidden className="display pointer-events-none absolute -bottom-[8cqw] -right-[4cqw] select-none text-[62cqw] leading-none text-transparent opacity-[0.16] [-webkit-text-stroke:0.6cqw_currentColor]">
                    {s.no}
                  </span>
                  {/* a sheen that follows the pointer */}
                  <span aria-hidden className="pointer-events-none absolute inset-0 opacity-80" style={{ background: "radial-gradient(circle at var(--sx,30%) var(--sy,0%), rgba(255,255,255,0.3), transparent 55%)" }} />

                  <div className="ee-body relative flex h-full flex-col p-[7cqw]">
                    <div className="flex items-start justify-between">
                      <span className="mono rounded-full border border-current/30 px-[3.4cqw] py-[1.3cqw] text-[3.4cqw] opacity-80">
                        {s.no} / 04
                      </span>
                      <span className="mono text-[3.2cqw] opacity-60">Stage</span>
                    </div>

                    {/* the pixel icon, large, on a soft halo */}
                    <div className="relative mx-auto mt-[5cqw] grid aspect-square w-[40cqw] place-items-center">
                      <span aria-hidden className="absolute inset-0 rounded-full bg-current opacity-[0.09]" />
                      <span aria-hidden className="absolute inset-[12%] rounded-full border border-dashed border-current opacity-25" />
                      <PixelIcon name={s.icon} className="ee-ico h-[58%] w-[58%]" />
                    </div>

                    <div className="mt-[6cqw] text-center">
                      <h3 className="display text-[11cqw] leading-[0.95]">{s.name}</h3>
                      <p className="serif-i mx-auto mt-[2.6cqw] max-w-[78cqw] text-[6cqw] leading-[1.1] opacity-90">{s.line}</p>
                    </div>

                    <ul className="mt-auto flex flex-wrap justify-center gap-[1.8cqw] pt-[5cqw]">
                      {s.chips.map((c) => (
                        <li key={c} className="mono rounded-full border border-current/30 px-[3cqw] py-[1.2cqw] text-[3.1cqw] opacity-85">
                          {c}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-[4cqw] text-center text-[3.8cqw] leading-snug opacity-75">{s.text}</p>
                    <a href="#pick" data-cursor="Pick" className="mono mt-[4.5cqw] flex items-center justify-center gap-[2cqw] rounded-full border border-current/40 py-[3cqw] text-[3.4cqw] transition-opacity hover:opacity-70">
                      <span>Start here</span> <span aria-hidden>→</span>
                    </a>
                  </div>
                </article>
              </div>
            </li>
          ))}
        </ul>

        {/* phones: arrows and four dots (tap one to jump to that stage) */}
        <div className="ee-ctrl flex items-center justify-center gap-4 lg:hidden">
          <button type="button" aria-label="Previous stage" className="ee-prev grid h-11 w-11 place-items-center rounded-full border border-paper/30 text-paper transition-opacity disabled:opacity-30" onClick={() => goBy(-1)}>
            <span aria-hidden>←</span>
          </button>
          <ul className="flex items-center">
            {stages.map((s, i) => (
              <li key={s.no}>
                <button
                  type="button"
                  aria-label={`Go to ${s.name}`}
                  className="grid h-11 w-8 place-items-center"
                  onClick={() => goBy(i - Number(root.current?.querySelector(".ee-pd.on")?.getAttribute("data-i") ?? 0))}
                >
                  <i data-i={i} className={`ee-pd ee-dot block h-[6px] w-[6px] rounded-full ${i === 0 ? "on" : ""}`} />
                </button>
              </li>
            ))}
          </ul>
          <button type="button" aria-label="Next stage" className="ee-next grid h-11 w-11 place-items-center rounded-full border border-paper/30 text-paper transition-opacity disabled:opacity-30" onClick={() => goBy(1)}>
            <span aria-hidden>→</span>
          </button>
        </div>

        {/* where you are: four dots, lighting as the cards land */}
        <ul className="absolute bottom-[clamp(1.2rem,3vh,2rem)] left-1/2 flex -translate-x-1/2 gap-3 max-lg:hidden" aria-hidden>
          {stages.map((s) => (
            <li key={s.no} className="ee-dot h-[6px] w-[6px] rounded-full" />
          ))}
        </ul>
      </div>
    </section>
  );
}
