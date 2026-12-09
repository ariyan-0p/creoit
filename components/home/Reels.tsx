"use client";

/**
 * Reels — the "Selected work" showcase: the vertical (9:16) films, shown the way they were made to be watched.
 *
 * Desktop: the screen holds while scrolling turns an arc of reels; the one in the middle plays (muted) inside a viewfinder with REC
 * and a running timecode, the rest lean away. Phone: the same, as a swipe row. Tap or click the middle reel to open the full-screen
 * player (sound, swipe or arrow keys for the next reel, scrubber). Only the middle reel ever plays, and nothing autoplays with
 * reduced motion or Save-Data. The reels come from the admin ("Website Reels", read by lib/reels.ts); until one is published the demo reels
 * in content/reels.ts stand in.
 */

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useLenis } from "@/providers/SmoothScrollProvider";
import { demoReels, type Reel } from "@/content/reels";

const DESK = "(min-width: 1024px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)";
const pad2 = (n: number) => String(n).padStart(2, "0");
const timecode = (t: number) => `00:${pad2(Math.floor(t) % 60)}:${pad2(Math.floor((t % 1) * 30))}`;

/** art for a reel with no picture yet (demo): brand colours, different for each */
const ART = [
  ["#6a3dff", "#a48bff"],
  ["#a48bff", "#2a0f73"],
  ["#4a22d9", "#ece6ff"],
  ["#8e63ff", "#0d0420"],
  ["#2a0f73", "#a48bff"],
  ["#6a3dff", "#0d0420"],
];

/** may a video start by itself? Not with reduced motion or Save-Data */
const none = () => () => {};
function useAutoplayOk() {
  return useSyncExternalStore(
    none,
    () => {
      const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
      return !window.matchMedia("(prefers-reduced-motion: reduce)").matches && nav.connection?.saveData !== true;
    },
    () => false
  );
}

/** the timecode ticks from the video's own clock (or a stopwatch for a demo reel), written straight to the DOM */
function Timecode({ video, run }: { video: HTMLVideoElement | null; run: boolean }) {
  const el = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!run) return;
    const t0 = performance.now();
    let raf = 0;
    const tick = () => {
      if (el.current) el.current.textContent = timecode(video ? video.currentTime : (performance.now() - t0) / 1000);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [video, run]);
  return <span ref={el}>00:00:00</span>;
}

/** one reel as a picture-perfect 9:16 card with the viewfinder HUD */
function Face({ reel, i, total, live, showPlay }: { reel: Reel; i: number; total: number; live: boolean; showPlay: boolean }) {
  const [video, setVideo] = useState<HTMLVideoElement | null>(null);
  const [ready, setReady] = useState(false);
  const [a, b] = ART[i % ART.length];
  return (
    <div className={`rl-face relative aspect-[9/16] w-full overflow-hidden rounded-[1.4rem] bg-deep ${live ? "rl-live" : ""}`}>
      {reel.poster ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={reel.poster} alt="" loading="lazy" decoding="async" draggable={false} className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <div aria-hidden className="rl-art absolute inset-0" style={{ ["--a" as string]: a, ["--b" as string]: b } as CSSProperties} />
      )}
      {live && reel.src && (
        <video
          ref={setVideo}
          src={reel.src}
          poster={reel.poster}
          muted
          loop
          playsInline
          autoPlay
          preload="auto"
          onLoadStart={() => setReady(false)}
          onPlaying={() => setReady(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}
        />
      )}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-ink/35" />

      {/* viewfinder: corner brackets, REC, timecode */}
      <div aria-hidden className="pointer-events-none absolute inset-3">
        <i className="absolute left-0 top-0 h-4 w-4 border-l-2 border-t-2 border-paper/80" />
        <i className="absolute right-0 top-0 h-4 w-4 border-r-2 border-t-2 border-paper/80" />
        <i className="absolute bottom-0 left-0 h-4 w-4 border-b-2 border-l-2 border-paper/80" />
        <i className="absolute bottom-0 right-0 h-4 w-4 border-b-2 border-r-2 border-paper/80" />
      </div>
      <div className="mono absolute inset-x-5 top-5 flex items-center justify-between text-[0.6rem] text-paper">
        <span className="flex items-center gap-1.5">
          <i className={`rec ${live ? "" : "opacity-40"}`} /> {live ? "REC" : "PAUSED"}
        </span>
        <span className="opacity-80">
          {pad2(i + 1)} / {pad2(total)}
        </span>
      </div>
      <div className="absolute inset-x-5 bottom-5 text-paper">
        <p className="mono text-[0.58rem] opacity-70">{reel.tag}</p>
        <p className="display mt-1 text-[1.35rem] leading-[1]">{reel.title}</p>
        <p className="mono mt-2 flex items-center justify-between text-[0.58rem] opacity-80">
          <Timecode video={video} run={live} />
          <span>{reel.duration ?? ""}</span>
        </p>
      </div>
      {showPlay && (
        <span aria-hidden className="absolute left-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-paper/70 bg-ink/40 text-paper backdrop-blur-sm">
          <svg viewBox="0 0 24 24" className="h-5 w-5 translate-x-[1px]" fill="currentColor">
            <path d="M7 4.5v15l13-7.5z" />
          </svg>
        </span>
      )}
    </div>
  );
}

/** the desktop presentation: pinned, scroll turns the arc */
function Stage({ list, live, onOpen }: { list: Reel[]; live: boolean; onOpen: (i: number) => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  const go = useRef<(i: number) => void>(() => {});
  const [active, setActive] = useState(0);
  const n = list.length;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(DESK, () => {
        const el = wrap.current!;
        const cards = gsap.utils.toArray<HTMLElement>(".rl-dc", el);
        const ghosts = gsap.utils.toArray<HTMLElement>(".rl-ghost", el);
        const bar = el.querySelector<HTMLElement>(".rl-bar")!;
        let cur = -1;
        const apply = (p: number) => {
          const w = cards[0].offsetWidth;
          cards.forEach((c, i) => {
            const d = i - p;
            const f = Math.max(0, 1 - Math.abs(d));
            const far = Math.min(1, Math.max(0, Math.abs(d) - 1.6)); // beyond two cards away they fade out
            gsap.set(c, { x: d * w * 0.98, scale: 0.7 + 0.3 * f, opacity: (0.55 + 0.45 * f) * (1 - far), rotateY: Math.max(-48, Math.min(48, d * -30)), z: -260 * (1 - f), zIndex: Math.round(f * 10), pointerEvents: Math.abs(d) > 2 ? "none" : "auto" });
          });
          ghosts.forEach((g, i) => gsap.set(g, { opacity: 0.14 * Math.max(0, 1 - Math.abs(p - i)), xPercent: (i - p) * -22 }));
          gsap.set(bar, { scaleX: n > 1 ? p / (n - 1) : 1 });
          const a = Math.round(p);
          if (a !== cur) {
            cur = a;
            setActive(a);
          }
        };
        apply(0);
        const s = { p: 0 };
        const tween = gsap.to(s, {
          p: n - 1,
          ease: "none",
          onUpdate: () => apply(s.p),
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.4,
            snap: n > 1 ? { snapTo: 1 / (n - 1), duration: { min: 0.25, max: 0.6 }, delay: 0.08, ease: "power2.inOut", inertia: false } : undefined,
            onRefresh: () => apply(s.p),
          },
        });
        go.current = (i) => {
          const st = tween.scrollTrigger;
          if (st && n > 1) window.scrollTo({ top: st.start + (Math.max(0, Math.min(n - 1, i)) / (n - 1)) * (st.end - st.start), behavior: "smooth" });
        };
        return () => {
          go.current = () => {};
        };
      });
    },
    { scope: wrap, dependencies: [n] }
  );

  const r = list[active];
  return (
    <div ref={wrap} className="rl-d" style={{ height: `${100 + Math.max(0, n - 1) * 50}svh` }}>
      <div className="sticky top-0 h-svh overflow-hidden">
        {/* giant outlined names drifting behind */}
        <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
          {list.map((x, i) => (
            <span key={x.id} className="rl-ghost display absolute whitespace-nowrap text-[clamp(8rem,22vw,24rem)] leading-[0.8] text-transparent [-webkit-text-stroke:1.5px_rgba(255,255,255,0.9)]" style={{ opacity: i === 0 ? 0.14 : 0 }}>
              {x.title}
            </span>
          ))}
        </div>

        <div className="absolute inset-x-0 top-[5.4rem] z-20 flex items-center justify-between px-[var(--pad)]">
          <p className="mono text-[0.66rem] text-paper/55">Scroll to turn the wall · click the middle reel for sound</p>
          <div className="w-[min(30rem,40vw)]">
            <div className="relative h-px bg-paper/15">
              <span className="rl-bar absolute inset-y-0 left-0 w-full origin-left bg-lilac" style={{ transform: "scaleX(0)" }} />
            </div>
          </div>
        </div>

        <ul className="absolute inset-0 flex items-center justify-center pt-12" style={{ perspective: "1700px" }} aria-label="Reels">
          {list.map((x, i) => (
            <li key={x.id} className="rl-dc absolute w-[min(calc(74svh*9/16),26rem)] will-change-transform">
              <button
                type="button"
                onClick={() => (i === active ? onOpen(i) : go.current(i))}
                aria-label={i === active ? `Watch ${x.title} with sound` : `Go to ${x.title}`}
                className="block w-full rounded-[1.4rem] text-left shadow-[0_40px_90px_-30px_rgba(106,61,255,0.7)] transition-transform duration-500 hover:-translate-y-2 focus-visible:-translate-y-2"
              >
                <Face reel={x} i={i} total={n} live={live && i === active} showPlay={i === active && !live} />
              </button>
            </li>
          ))}
        </ul>

        <div className="absolute inset-x-0 bottom-8 z-20 flex items-end justify-between px-[var(--pad)]">
          <div>
            <p className="mono text-[0.66rem] text-lilac">
              {pad2(active + 1)} / {pad2(n)}
            </p>
            <p className="display mt-2 text-[clamp(1.4rem,2.2vw,2.2rem)] leading-none">{r.title}</p>
            {r.views && <p className="mono mt-2 text-[0.62rem] text-paper/60">{r.views}</p>}
          </div>
          <div className="flex items-center gap-3">
            <button type="button" aria-label="Previous reel" disabled={active === 0} onClick={() => go.current(active - 1)} className="grid h-12 w-12 place-items-center rounded-full border border-paper/30 transition-[opacity,background-color] hover:bg-paper hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-paper">
              <span aria-hidden>←</span>
            </button>
            <button type="button" aria-label="Next reel" disabled={active === n - 1} onClick={() => go.current(active + 1)} className="grid h-12 w-12 place-items-center rounded-full border border-paper/30 transition-[opacity,background-color] hover:bg-paper hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-paper">
              <span aria-hidden>→</span>
            </button>
            <button type="button" onClick={() => onOpen(active)} className="mono flex h-12 items-center gap-3 rounded-full bg-signal px-6 text-[0.72rem] text-paper transition-[filter,transform] hover:-translate-y-0.5 hover:brightness-110">
              Watch with sound <span aria-hidden>▶</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/** phones, tablets and anything that cannot run the pinned version: a swipe row where the middle reel plays */
function Row({ list, live, onOpen }: { list: Reel[]; live: boolean; onOpen: (i: number) => void }) {
  const row = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const n = list.length;
  const pitch = () => {
    const a = row.current?.children[0] as HTMLElement | undefined;
    const b = row.current?.children[1] as HTMLElement | undefined;
    return a && b ? b.offsetLeft - a.offsetLeft : a?.offsetWidth ?? 1;
  };
  const go = (i: number) => row.current?.scrollTo({ left: Math.max(0, Math.min(n - 1, i)) * pitch(), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });

  useEffect(() => {
    const ul = row.current;
    if (!ul) return;
    const cards = Array.from(ul.children) as HTMLElement[];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const apply = () => {
      raf = 0;
      if (!ul.offsetParent) return; // hidden while the desktop version is showing
      const p = Math.max(0, Math.min(n - 1, ul.scrollLeft / pitch()));
      if (!reduce) {
        cards.forEach((c, i) => {
          const f = Math.max(0, 1 - Math.abs(p - i));
          c.style.transform = `scale(${(0.86 + 0.14 * f).toFixed(3)})`;
          c.style.opacity = (0.45 + 0.55 * f).toFixed(3);
        });
      }
      setActive(Math.round(p));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    ul.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    apply();
    return () => {
      ul.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [n]);

  const w = "min(66vw, 19rem, calc(64svh * 9 / 16))";
  return (
    <div className="rl-m">
      <ul ref={row} className="rl-scroll flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain py-4" style={{ paddingInline: `calc((100vw - ${w}) / 2)`, scrollbarWidth: "none" }} aria-label="Reels">
        {list.map((x, i) => (
          <li key={x.id} className="shrink-0 snap-center" style={{ width: w }}>
            <button type="button" onClick={() => (i === active ? onOpen(i) : go(i))} aria-label={i === active ? `Watch ${x.title} with sound` : `Go to ${x.title}`} className="block w-full rounded-[1.4rem] text-left shadow-[0_30px_70px_-30px_rgba(106,61,255,0.7)]">
              <Face reel={x} i={i} total={n} live={live && i === active} showPlay={i === active && !live} />
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-1 flex items-center justify-center gap-3 px-[var(--pad)]">
        <button type="button" aria-label="Previous reel" disabled={active === 0} onClick={() => go(active - 1)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-paper/30 transition-opacity disabled:opacity-30">
          <span aria-hidden>←</span>
        </button>
        <button type="button" onClick={() => onOpen(active)} className="mono flex h-11 max-w-[16rem] flex-1 items-center justify-center gap-2 rounded-full bg-signal text-[0.7rem] text-paper">
          Watch with sound <span aria-hidden>▶</span>
        </button>
        <button type="button" aria-label="Next reel" disabled={active === n - 1} onClick={() => go(active + 1)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-paper/30 transition-opacity disabled:opacity-30">
          <span aria-hidden>→</span>
        </button>
      </div>
      <div className="mt-3 flex justify-center">
        {list.map((x, i) => (
          <button key={x.id} type="button" aria-label={x.title} aria-current={i === active} onClick={() => go(i)} className="grid h-8 w-6 place-items-center">
            <i className={`block rounded-full transition-all duration-300 ${i === active ? "h-1.5 w-5 bg-lilac" : "h-1.5 w-1.5 bg-paper/30"}`} />
          </button>
        ))}
      </div>
    </div>
  );
}

/** the full-screen player: sound on, swipe or arrow keys for the next reel, a scrubber, tap to pause */
function Player({ list, start, onClose }: { list: Reel[]; start: number; onClose: () => void }) {
  const [i, setI] = useState(start);
  const [muted, setMuted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [prog, setProg] = useState(0);
  const vid = useRef<HTMLVideoElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const sw = useRef({ x: 0, y: 0 });
  const lenis = useLenis();
  const n = list.length;
  const r = list[i];
  const [a, b] = ART[i % ART.length];
  const to = (v: number) => {
    setI(v);
    setProg(0);
    setPaused(false);
  };
  const step = (d: number) => to(Math.max(0, Math.min(n - 1, i + d)));

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    closeBtn.current?.focus();
    gsap.fromTo(box.current, { opacity: 0, scale: 0.94, y: 24 }, { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: "expo.out" });
    return () => {
      lenis?.start();
      document.documentElement.style.overflow = "";
      opener?.focus?.();
    };
  }, [lenis]);

  // a new reel starts from the top; the demo reels run a stopwatch so the scrubber still moves
  useEffect(() => {
    const v = vid.current;
    if (v) {
      v.currentTime = 0;
      v.play().catch(() => setPaused(true));
      return;
    }
    const t0 = performance.now();
    const total = 12;
    const h = window.setInterval(() => {
      const e = (performance.now() - t0) / 1000;
      if (e >= total) {
        if (i < n - 1) to(i + 1);
      } else setProg(e / total);
    }, 100);
    return () => window.clearInterval(h);
  }, [i, n]);

  const toggle = () => {
    const v = vid.current;
    if (!v) return setPaused((p) => !p);
    if (v.paused) {
      void v.play();
      setPaused(false);
    } else {
      v.pause();
      setPaused(true);
    }
  };

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight" || e.key === "ArrowDown") step(1);
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") step(-1);
      else if (e.key === "m" || e.key === "M") setMuted((m) => !m);
      else if (e.key === " " && document.activeElement?.tagName !== "BUTTON") {
        e.preventDefault();
        toggle();
      } else if (e.key === "Tab") {
        const f = Array.from(box.current?.parentElement?.querySelectorAll<HTMLElement>("button:not(:disabled), input:not(:disabled)") ?? []);
        if (!f.length) return;
        const at = f.indexOf(document.activeElement as HTMLElement);
        e.preventDefault();
        f[(at + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  return createPortal(
    <div className="fixed inset-0 z-[400] grid place-items-center bg-ink/90 backdrop-blur-md" role="dialog" aria-modal="true" aria-label={`${r.title}, reel ${i + 1} of ${n}`} data-lenis-prevent>
      <div aria-hidden className="absolute inset-0" onClick={onClose} />
      <div
        ref={box}
        className="relative aspect-[9/16] overflow-hidden rounded-[1.6rem] bg-deep shadow-[0_40px_120px_-30px_rgba(106,61,255,0.9)]"
        style={{ height: "min(calc(100svh - 1.5rem), calc((100vw - 1.5rem) * 16 / 9))" }}
        onTouchStart={(e) => (sw.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
        onTouchEnd={(e) => {
          const dx = e.changedTouches[0].clientX - sw.current.x;
          const dy = e.changedTouches[0].clientY - sw.current.y;
          if (Math.abs(dy) > 60 && Math.abs(dy) > Math.abs(dx)) step(dy < 0 ? 1 : -1);
        }}
      >
        {r.src ? (
          <video
            key={r.id}
            ref={vid}
            src={r.src}
            poster={r.poster}
            muted={muted}
            playsInline
            autoPlay
            onTimeUpdate={(e) => setProg(e.currentTarget.duration ? e.currentTarget.currentTime / e.currentTarget.duration : 0)}
            onEnded={() => (i < n - 1 ? step(1) : void vid.current?.play())}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div aria-hidden className={`rl-art absolute inset-0 ${paused ? "" : "rl-live"}`} style={{ ["--a" as string]: a, ["--b" as string]: b } as CSSProperties} />
        )}
        <button type="button" onClick={toggle} aria-label={paused ? "Play" : "Pause"} className="absolute inset-0 h-full w-full">
          {paused && (
            <span className="absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-paper/70 bg-ink/40 text-paper backdrop-blur-sm">
              <svg viewBox="0 0 24 24" className="h-6 w-6 translate-x-[1px]" fill="currentColor">
                <path d="M7 4.5v15l13-7.5z" />
              </svg>
            </span>
          )}
        </button>
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-ink/50" />

        <div className="pointer-events-none absolute inset-x-4 top-4 flex items-center justify-between text-paper">
          <p className="mono flex items-center gap-2 text-[0.62rem]">
            <i className="rec" /> {pad2(i + 1)} / {pad2(n)}
          </p>
          <button ref={closeBtn} type="button" onClick={onClose} aria-label="Close player" className="pointer-events-auto grid h-11 w-11 place-items-center rounded-full border border-paper/50 bg-ink/40 backdrop-blur-sm">
            <span aria-hidden>✕</span>
          </button>
        </div>
        <div className="pointer-events-none absolute inset-x-4 bottom-4 text-paper">
          <p className="mono text-[0.6rem] opacity-70">{r.tag}</p>
          <p className="display mt-1 text-[1.6rem] leading-[1]">{r.title}</p>
          <div className="pointer-events-auto mt-3 flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={1000}
              value={Math.round(prog * 1000)}
              aria-label="Scrub"
              onChange={(e) => {
                const v = vid.current;
                if (v?.duration) v.currentTime = (Number(e.target.value) / 1000) * v.duration;
              }}
              className="rl-range h-11 min-w-0 flex-1"
              style={{ ["--v" as string]: `${prog * 100}%` } as CSSProperties}
              disabled={!r.src}
            />
            {r.src && (
              <button type="button" onClick={() => setMuted((m) => !m)} aria-label={muted ? "Sound on" : "Sound off"} aria-pressed={!muted} className="mono grid h-11 w-11 shrink-0 place-items-center rounded-full border border-paper/50 bg-ink/40 text-[0.6rem] backdrop-blur-sm">
                {muted ? "OFF" : "ON"}
              </button>
            )}
          </div>
        </div>
      </div>

      <button type="button" aria-label="Previous reel" disabled={i === 0} onClick={() => step(-1)} className="absolute left-[max(1rem,calc(50%-min(100svh*9/32,50vw)-5rem))] top-1/2 hidden h-14 w-14 -translate-y-1/2 place-items-center rounded-full border border-paper/40 text-paper transition-opacity disabled:opacity-25 md:grid">
        <span aria-hidden>←</span>
      </button>
      <button type="button" aria-label="Next reel" disabled={i === n - 1} onClick={() => step(1)} className="absolute right-[max(1rem,calc(50%-min(100svh*9/32,50vw)-5rem))] top-1/2 hidden h-14 w-14 -translate-y-1/2 place-items-center rounded-full border border-paper/40 text-paper transition-opacity disabled:opacity-25 md:grid">
        <span aria-hidden>→</span>
      </button>
    </div>,
    document.body
  );
}

export function Reels({ items = [] }: { items?: Reel[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const [inView, setInView] = useState(false);
  const root = useRef<HTMLElement>(null);
  const autoplay = useAutoplayOk();

  const list = items.length ? items : demoReels; // until a real reel is published, the demo reels show the design
  const n = list.length;

  // the middle reel plays only while the section is on screen (and not while the full-screen player has the sound)
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, [n]);

  // the section appears after hydration (demo) or changes the page height: let the scroll animations re-measure
  useEffect(() => {
    if (!n) return;
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [n]);

  if (!n) return null;
  const live = autoplay && inView && open === null;

  return (
    <section ref={root} id="reels" aria-labelledby="work-title" data-nav="dark" className="relative overflow-clip bg-ink text-paper">
      <style>{`
        .rl-d{display:none}
        @media ${DESK}{.rl-d{display:block}.rl-m{display:none}}
        .rl-scroll::-webkit-scrollbar{display:none}
        .rl-art{background:radial-gradient(90% 60% at 22% 14%,var(--a),transparent 70%),radial-gradient(80% 60% at 88% 88%,var(--b),transparent 68%),linear-gradient(160deg,#1c0a4a,#0d0420);overflow:hidden}
        .rl-art::after{content:"";position:absolute;inset:-35%;background:conic-gradient(from 0deg,transparent 0 62%,rgba(255,255,255,.3) 78%,transparent 90%);animation:rl-sweep 7s linear infinite;animation-play-state:paused}
        .rl-live .rl-art::after,.rl-art.rl-live::after{animation-play-state:running}
        @keyframes rl-sweep{to{transform:rotate(360deg)}}
        .rl-range{-webkit-appearance:none;appearance:none;background:transparent}
        .rl-range::-webkit-slider-runnable-track{height:3px;border-radius:3px;background:linear-gradient(90deg,#a48bff var(--v),rgba(255,255,255,.28) var(--v))}
        .rl-range::-moz-range-track{height:3px;border-radius:3px;background:linear-gradient(90deg,#a48bff var(--v),rgba(255,255,255,.28) var(--v))}
        .rl-range::-webkit-slider-thumb{-webkit-appearance:none;width:14px;height:14px;margin-top:-5.5px;border-radius:50%;background:#fff}
        .rl-range::-moz-range-thumb{width:14px;height:14px;border:0;border-radius:50%;background:#fff}
        @media (prefers-reduced-motion:reduce){.rl-art::after{animation:none}}
      `}</style>
      <div aria-hidden className="pointer-events-none absolute -left-[15%] top-[10%] h-[34rem] w-[34rem] [background:radial-gradient(closest-side,rgba(106,61,255,0.32),transparent)]" />
      <div aria-hidden className="pointer-events-none absolute -right-[15%] bottom-[5%] h-[30rem] w-[30rem] [background:radial-gradient(closest-side,rgba(164,139,255,0.2),transparent)]" />

      <div className="relative px-[var(--pad)] pt-[clamp(5rem,10vw,9rem)]">
        <p className="mono mb-10 flex items-center justify-between text-paper/55">
          <span>[ 04 ] Selected work</span>
          <Link href="/work" className="u-link">
            All work →
          </Link>
        </p>
        <h2 id="work-title" className="display max-w-[16ch] text-[clamp(2.4rem,7.4vw,8.4rem)] leading-[0.98]">
          Some things we&apos;ve been <span className="serif-i text-[1.08em] text-lilac">busy</span> making.
        </h2>
        <p className="mt-5 max-w-[30rem] text-[1rem] leading-snug text-paper/65">Vertical films from our work, cut for the phone in your hand. Tap the one in the middle to watch it with sound.</p>
      </div>

      <div className="relative pb-[clamp(3rem,6vw,5rem)] pt-6">
        <Stage list={list} live={live} onOpen={setOpen} />
        <Row list={list} live={live} onOpen={setOpen} />
      </div>

      {open !== null && <Player list={list} start={open} onClose={() => setOpen(null)} />}
    </section>
  );
}
