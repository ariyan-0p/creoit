"use client";

/**
 * Closing — the last scene of the home page, before the footer.
 *
 * The screen holds (CSS sticky) while scrolling does the work: a drift of dust gathers itself into a slowly turning cloud of light, and
 * over it the closing question and the button come up. Move the mouse and the dust parts around it.
 * One small canvas (about 1,300 points on a desktop, a third of that on a phone), drawn only while the scene is on screen.
 * With reduced motion the finished scene is simply shown. The words are always in the page, only their reveal is animated.
 */

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ScrollTrigger } from "@/lib/gsap";
import { EMAIL } from "@/lib/site";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
/** 0 before a, 1 after b, eased in between */
const win = (p: number, a: number, b: number) => ease(clamp((p - a) / (b - a)));

export function Closing() {
  const wrap = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = wrap.current;
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!el || !cv || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const handheld = window.matchMedia("(hover: none) and (pointer: coarse)").matches || window.innerWidth < 700;
    const N = handheld ? 420 : 1300;
    const lines = Array.from(el.querySelectorAll<HTMLElement>(".cl-line"));
    const fades = Array.from(el.querySelectorAll<HTMLElement>(".cl-fade"));
    const cap = el.querySelector<HTMLElement>(".cl-cap");
    const glow = el.querySelector<HTMLElement>(".cl-glow");
    const act = el.querySelector<HTMLElement>(".cl-act");

    // each point: where it drifts when scattered (sx, sy, as fractions of the screen), where it sits in the cloud (a point in a ball), when it joins
    const sx = new Float32Array(N);
    const sy = new Float32Array(N);
    const ox = new Float32Array(N);
    const oy = new Float32Array(N);
    const oz = new Float32Array(N);
    const dl = new Float32Array(N);
    const sz = new Float32Array(N);
    const ph = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      sx[i] = Math.random();
      sy[i] = Math.random();
      const u = Math.random() * 2 - 1;
      const a = Math.random() * Math.PI * 2;
      const r = Math.cbrt(Math.random()) * 0.55 + 0.45 * (Math.random() < 0.55 ? 1 : 0.7); // a loose shell with some inside
      const s = Math.sqrt(1 - u * u);
      ox[i] = s * Math.cos(a) * r;
      oy[i] = u * r;
      oz[i] = s * Math.sin(a) * r;
      dl[i] = Math.random() * 0.4;
      sz[i] = 1.3 + Math.random() * 2.3;
      ph[i] = Math.random() * 6.283;
    }
    const COLORS = ["255,255,255", "190,170,255", "140,105,255"];

    let w = 0;
    let h = 0;
    let dpr = 1;
    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, handheld ? 1.5 : 2);
      w = el.clientWidth;
      h = window.innerHeight;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
    };
    size();

    const ptr = { x: -9999, y: -9999 };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = cv.getBoundingClientRect();
      ptr.x = e.clientX - r.left;
      ptr.y = e.clientY - r.top;
    };
    const onLeave = () => {
      ptr.x = ptr.y = -9999;
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);

    let target = reduce ? 1 : 0; // scroll progress through the scene
    let pc = target; // the smoothed value everything is drawn from
    let acting = false;

    const text = (p: number) => {
      if (cap) cap.style.opacity = String(1 - win(p, 0.1, 0.4));
      lines.forEach((l, i) => {
        const t = win(p, 0.48 + i * 0.1, 0.72 + i * 0.1);
        l.style.transform = `translateY(${(1 - t) * 112}%)`;
      });
      fades.forEach((f, i) => {
        const t = win(p, 0.7 + i * 0.1, 0.92 + i * 0.08);
        f.style.opacity = String(t);
        f.style.transform = `translateY(${(1 - t) * 22}px)`;
      });
      if (glow) glow.style.opacity = String(0.25 + 0.75 * win(p, 0.2, 0.9));
      const on = p > 0.9;
      if (on !== acting && act) {
        acting = on;
        act.toggleAttribute("inert", !on);
      }
    };

    const draw = (time: number) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const R = Math.min(w, h) * 0.36;
      const cx = w / 2;
      const cy = h / 2;
      const ang = reduce ? 0.6 : time * 0.00016 + pc * 1.6;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const tilt = 0.38;
      const ct = Math.cos(tilt);
      const st = Math.sin(tilt);
      for (let k = 0; k < 3; k++) {
        ctx.fillStyle = `rgb(${COLORS[k]})`;
        for (let i = k; i < N; i += 3) {
          const e = ease(clamp((pc - dl[i] * 0.5) / 0.55));
          // scattered: drifting dust
          const dx = sx[i] * w + Math.sin(time * 0.0003 + ph[i]) * 16;
          const dy = sy[i] * h + Math.cos(time * 0.00026 + ph[i] * 1.3) * 16;
          // cloud: a ball turning about its tilted axis, in perspective
          const X = ox[i] * ca + oz[i] * sa;
          const Z0 = -ox[i] * sa + oz[i] * ca;
          const Y = oy[i] * ct - Z0 * st;
          const Z = oy[i] * st + Z0 * ct;
          const pr = 1 / (1 - Z * 0.3);
          const bx = cx + X * R * pr;
          const by = cy + Y * R * pr;
          let x = dx + (bx - dx) * e;
          let y = dy + (by - dy) * e;
          // the mouse parts the dust
          const mx = x - ptr.x;
          const my = y - ptr.y;
          const d2 = mx * mx + my * my;
          if (d2 < 22000) {
            const d = Math.sqrt(d2) || 1;
            const f = (1 - d / 148) * (28 + 40 * e);
            x += (mx / d) * f;
            y += (my / d) * f;
          }
          const depth = 0.4 + 0.6 * ((Z + 1) / 2);
          ctx.globalAlpha = Math.min(1, (0.5 * (1 - e) + depth * 1.15 * e) * (0.6 + 0.4 * Math.sin(time * 0.002 + ph[i]) ** 2));
          const s = sz[i] * (1 - e * 0.15 + e * (pr - 0.8));
          ctx.fillRect(x, y, s, s);
        }
      }
      ctx.globalAlpha = 1;
    };

    let raf = 0;
    let visible = false;
    const loop = (time: number) => {
      raf = requestAnimationFrame(loop);
      pc += (target - pc) * 0.1;
      if (Math.abs(target - pc) < 0.0005) pc = target;
      draw(time);
      text(pc);
    };
    const start = () => {
      if (!raf && visible) raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    text(pc);
    if (reduce) {
      draw(0);
    }
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (reduce) return;
        if (visible) start();
        else stop();
      },
      { rootMargin: "20% 0px" }
    );
    io.observe(el);

    const st = reduce
      ? null
      : ScrollTrigger.create({
          trigger: el,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => {
            target = self.progress;
          },
          onRefresh: (self) => {
            target = self.progress;
          },
        });
    const onResize = () => {
      size();
      if (reduce) draw(0);
    };
    window.addEventListener("resize", onResize);

    return () => {
      stop();
      io.disconnect();
      st?.kill();
      window.removeEventListener("resize", onResize);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <section ref={wrap} id="closing" data-nav="dark" aria-labelledby="closing-title" className="relative h-[290svh] overflow-clip bg-deep text-paper max-md:h-[240svh] motion-reduce:h-svh">
      <div className="sticky top-0 h-svh overflow-hidden">
        <div aria-hidden className="cl-glow pointer-events-none absolute left-1/2 top-1/2 h-[min(80vw,64rem)] w-[min(80vw,64rem)] -translate-x-1/2 -translate-y-1/2 [background:radial-gradient(closest-side,rgba(106,61,255,0.34),transparent)]" style={{ opacity: 0.25 }} />
        <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />

        <p className="cl-cap mono absolute inset-x-0 top-[44%] text-center text-[0.68rem] text-paper/55">
          <span className="inline-flex items-center gap-3">
            <i className="rec" /> The next frame
          </span>
        </p>

        <div className="relative z-10 flex h-full flex-col items-center justify-center px-[var(--pad)] text-center">
          <h2 id="closing-title" className="display text-[clamp(2.4rem,7.2vw,7.6rem)] leading-[0.96]">
            <span className="block overflow-hidden pb-[0.1em]">
              <span className="cl-line block">What will people</span>
            </span>
            <span className="block overflow-hidden pb-[0.14em]">
              <span className="cl-line block">
                <span className="serif-i text-[1.08em] text-lilac">remember</span> you for?
              </span>
            </span>
          </h2>
          <p className="cl-fade mx-auto mt-6 max-w-[34rem] text-[clamp(1rem,1.5vw,1.3rem)] leading-snug text-paper/85 [text-shadow:0_0_16px_#140021,0_0_6px_#140021]">
            Tell us the goal. We&apos;ll come back with a plan, a team and a date, and talk creative, logistics and execution straight with you.
          </p>
          <div className="cl-fade cl-act mt-9 flex flex-wrap items-center justify-center gap-x-7 gap-y-4" inert>
            <Link href="/contact" className="mono group inline-flex items-center gap-3 rounded-full bg-signal px-9 py-[1.15rem] text-[0.78rem] transition-[background-color,transform] duration-300 hover:-translate-y-0.5 hover:bg-lilac hover:text-ink">
              Start a project <span aria-hidden className="transition-transform duration-500 group-hover:rotate-45">↗</span>
            </Link>
            <a href={`mailto:${EMAIL}`} className="mono u-link text-[0.74rem] text-paper/75">
              {EMAIL}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
