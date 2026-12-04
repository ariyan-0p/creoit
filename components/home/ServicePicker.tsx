"use client";

/**
 * ServicePicker — "Pick what you need", the first page to slide up over the hero.
 *
 * It rises from the middle of the screen with a gentle lens-curved top edge, already showing a
 * row of four services (the tease). Each service is a viewfinder tile with a white pixel icon.
 * Tapping one is like pressing a camera's shutter: the tile flashes, flips to white, and a small
 * light flies into the list. The list sits beside the tiles (a bar and a sheet on a phone) and its
 * Enquire button sends the whole list through /api/contact. Scrolling brings in the rest and the
 * glass panel slowly turns solid as it covers the hero.
 */

import { useMemo, useRef, useState, type CSSProperties, type FormEvent } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { offerings, type Offering } from "@/content/offerings";
import { PIXEL_ICONS } from "@/content/pixelIcons";

const TEASED = 4;
type Step = "list" | "form" | "sent";

const field =
  "w-full border-0 border-b border-paper/25 bg-transparent px-0 py-3 text-[1rem] text-paper placeholder:text-paper/35 transition-colors duration-500 focus:border-lilac focus:outline-none";

/** a 16x16 bitmap as one crisp SVG path (a run of lit pixels is one rectangle) */
const pathCache = new Map<string, string>();
function pixelPath(name: string) {
  let d = pathCache.get(name);
  if (d !== undefined) return d;
  d = "";
  (PIXEL_ICONS[name] ?? []).forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] !== "#") continue;
      let w = 1;
      while (row[x + w] === "#") w++;
      d += `M${x} ${y}h${w}v1h-${w}z`;
      x += w - 1;
    }
  });
  pathCache.set(name, d);
  return d;
}
function PixelIcon({ name, className }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden className={className}>
      <path d={pixelPath(name)} fill="currentColor" />
    </svg>
  );
}

/** the camera-shutter mark: six blades round an opening (geometry worked out once) */
function ShutterMark({ className }: { className?: string }) {
  const blades = useMemo(() => {
    const R = 9;
    return Array.from({ length: 6 }, (_, i) => {
      const a = (i * 60 + 10) * (Math.PI / 180);
      const px = Math.cos(a) * 3.4;
      const py = Math.sin(a) * 3.4;
      const b = a + (125 * Math.PI) / 180;
      const ux = Math.cos(b);
      const uy = Math.sin(b);
      const bb = px * ux + py * uy;
      const t = -bb + Math.sqrt(bb * bb - (px * px + py * py - R * R));
      return { x1: px, y1: py, x2: px + ux * t, y2: py + uy * t };
    });
  }, []);
  return (
    <svg viewBox="-10 -10 20 20" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round">
      <circle r="9" />
      {blades.map((l, i) => (
        <line key={i} {...l} />
      ))}
    </svg>
  );
}

export function ServicePicker() {
  const root = useRef<HTMLElement>(null);
  const glass = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [step, setStep] = useState<Step>("list");
  const [sheet, setSheet] = useState(false); // the list as a bottom sheet on a phone
  const [barOn, setBarOn] = useState(false); // the phone bar shows only while this section is on screen
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [opened] = useState(() => Date.now());

  const chosen = picked.map((id) => offerings.find((o) => o.id === id)!).filter(Boolean);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // each tile opens like a shutter; the first four are the tease and open as the page loads
        gsap.utils.toArray<HTMLElement>(".pk-tile").forEach((t, i) => {
          gsap.from(t, {
            clipPath: "circle(0% at 50% 50%)",
            opacity: 0,
            scale: 0.9,
            duration: 1.1,
            delay: i < TEASED ? 0.5 + i * 0.1 : (i % TEASED) * 0.07,
            ease: "expo.out",
            scrollTrigger: { trigger: t, start: "top 96%", once: true },
          });
        });
        gsap.from(".pk-bar > *", { opacity: 0, y: 14, duration: 0.9, stagger: 0.06, delay: 0.4, ease: "power3.out" });
        // the shutter mark turns slowly
        gsap.to(".pk-spin", { rotation: 360, duration: 24, ease: "none", repeat: -1, transformOrigin: "50% 50%" });
      });
      // the glass turns solid as the page rises over the hero
      gsap.to(glass.current, { "--pk-a": 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top 55%", end: "top 6%", scrub: true } });
      ScrollTrigger.create({ trigger: root.current, start: "top 45%", end: "bottom 35%", onToggle: (s) => setBarOn(s.isActive) });
    },
    { scope: root }
  );

  /** the shutter click: a white aperture snaps open over the tile and the tile settles with a bump */
  const click = (tile: HTMLElement) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const f = document.createElement("span");
    f.setAttribute("aria-hidden", "true");
    f.style.cssText =
      "position:absolute;inset:-30%;z-index:6;pointer-events:none;background:#fff;clip-path:polygon(50% 0,93% 25%,93% 75%,50% 100%,7% 75%,7% 25%)";
    tile.appendChild(f);
    gsap.fromTo(f, { scale: 0, rotation: -70, opacity: 1 }, { scale: 1.6, rotation: 0, duration: 0.3, ease: "power3.out" });
    gsap.to(f, { opacity: 0, duration: 0.32, delay: 0.24, onComplete: () => f.remove() });
    gsap.fromTo(tile, { scale: 0.93 }, { scale: 1, duration: 0.7, ease: "elastic.out(1,0.5)" });
  };

  /** a small light flies from the tile to the list, like dropping something in a basket */
  const fly = (from: HTMLElement) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const to = Array.from(document.querySelectorAll<HTMLElement>("[data-pk-target]")).find((t) => t.offsetParent !== null);
    if (!to) return;
    const a = from.getBoundingClientRect();
    const b = to.getBoundingClientRect();
    const dot = document.createElement("span");
    dot.setAttribute("aria-hidden", "true");
    dot.style.cssText = `position:fixed;z-index:90;left:${a.left + a.width / 2 - 6}px;top:${a.top + a.height / 2 - 6}px;width:12px;height:12px;background:#fff;box-shadow:0 0 0 3px rgba(164,139,255,.55),0 0 22px 8px rgba(164,139,255,.55);pointer-events:none`;
    document.body.appendChild(dot);
    gsap.to(dot, {
      x: b.left + b.width / 2 - (a.left + a.width / 2),
      y: b.top + b.height / 2 - (a.top + a.height / 2),
      scale: 0.5,
      rotation: 90,
      duration: 0.8,
      ease: "power3.inOut",
      onComplete: () => {
        dot.remove();
        gsap.fromTo(to, { scale: 1.5 }, { scale: 1, duration: 0.5, ease: "back.out(3)" });
      },
    });
  };

  const toggle = (o: Offering, el: HTMLElement) => {
    if (picked.includes(o.id)) {
      setPicked(picked.filter((id) => id !== o.id));
      return;
    }
    click(el);
    fly(el);
    setPicked([...picked, o.id]);
    if (step === "sent") setStep("list");
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<string, string>;
    if (!d.name?.trim() || !d.company?.trim() || !/^\S+@\S+\.\S+$/.test(d.email ?? "")) {
      setError("Please add your name, brand and a valid email so we can reply.");
      return;
    }
    setError("");
    setSending(true);
    try {
      const titles = chosen.map((o) => o.title);
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: d.name,
          company: d.company,
          email: d.email,
          phone: d.phone,
          website: d.website, // the hidden trap field for bots: people never fill it
          interests: titles,
          budget: "",
          message: d.message?.trim() || `Enquiry from the home page. They picked: ${titles.join(", ")}.`,
          t: opened,
        }),
      });
      const out = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (res.ok && out.ok) {
        setStep("sent");
        setPicked([]);
      } else setError(out.error ?? "Something went wrong. Please try again, or email team@creoit.in.");
    } catch {
      setError("We couldn't reach the server. Please try again, or email team@creoit.in.");
    } finally {
      setSending(false);
    }
  };

  const panel = (
    <Panel
      chosen={chosen}
      step={step}
      sending={sending}
      error={error}
      onRemove={(id) => setPicked(picked.filter((x) => x !== id))}
      onStep={(s) => {
        setError("");
        setStep(s);
      }}
      onSubmit={submit}
      onClose={() => setSheet(false)}
    />
  );

  return (
    <section
      ref={root}
      id="pick"
      data-nav="dark"
      aria-labelledby="pk-title"
      className="relative z-10 -mt-[34svh] lg:-mt-[46svh]"
    >
      <style>{`
        @keyframes pk-in{from{opacity:0;transform:translateX(18px)}to{opacity:1;transform:none}}
        @keyframes pk-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
        .pk-item{animation:pk-in .5s var(--ease) both}
        .pk-tile:hover .pk-ico{animation:pk-bob .7s steps(2,end) infinite}
        .pk-tile .pk-cn{transition:transform .5s var(--ease)}
        .pk-tile:hover .pk-cn{transform:scale(1.35)}
        .pk-dots{background-image:radial-gradient(rgba(255,255,255,.09) 1px,transparent 1.2px);background-size:14px 14px}
        @media (prefers-reduced-motion:reduce){.pk-item,.pk-tile:hover .pk-ico{animation:none}}
      `}</style>

      {/* the glass: a lens-curved top edge, see-through at first and solid once it covers the hero */}
      <div
        ref={glass}
        style={{ "--pk-a": 0.8, background: "rgba(20,0,33,var(--pk-a))" } as CSSProperties}
        className="relative overflow-hidden rounded-t-[50%_clamp(1.5rem,5vw,4.5rem)] border-t border-lilac/45 px-[var(--pad)] pb-[clamp(4rem,9vw,8rem)] pt-[clamp(2rem,3.6vw,3.2rem)] backdrop-blur-[12px]"
      >
        <div aria-hidden className="pk-dots pointer-events-none absolute inset-0" />

        <h2 id="pk-title" className="sr-only">
          Pick what you need
        </h2>

        <div className="pk-bar relative mb-[clamp(1.2rem,2.4vw,2rem)] flex items-center justify-between gap-4">
          <p className="mono flex items-center gap-3 text-paper">
            <ShutterMark className="pk-spin h-6 w-6 text-lilac" />
            Pick what you need
            <span className="hidden text-paper/50 sm:inline">· {offerings.length} ways we can help</span>
          </p>
          <Link href="/contact" className="mono u-link hidden text-paper sm:inline-block">
            Or start a project →
          </Link>
        </div>

        <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(19rem,23rem)] lg:gap-10">
          <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-3 md:gap-4 xl:grid-cols-4" aria-label="Services">
            {offerings.map((o, i) => {
              const on = picked.includes(o.id);
              return (
                <li key={o.id}>
                  <button
                    type="button"
                    aria-pressed={on}
                    aria-label={`${on ? "Remove" : "Add"} ${o.title} ${on ? "from" : "to"} your list`}
                    title={o.blurb}
                    onClick={(e) => toggle(o, e.currentTarget)}
                    className={`pk-tile group relative flex aspect-square w-full flex-col justify-between overflow-hidden border p-3 text-left transition-[background-color,color,border-color] duration-300 sm:p-4 md:aspect-[5/4] ${
                      on ? "border-paper bg-paper text-ink" : "border-paper/20 bg-paper/[0.04] text-paper hover:border-lilac hover:bg-paper/[0.09]"
                    }`}
                  >
                    {/* viewfinder corners */}
                    {[
                      "left-1.5 top-1.5 border-l border-t",
                      "right-1.5 top-1.5 border-r border-t",
                      "bottom-1.5 left-1.5 border-b border-l",
                      "bottom-1.5 right-1.5 border-b border-r",
                    ].map((c) => (
                      <span key={c} aria-hidden className={`pk-cn pointer-events-none absolute h-2.5 w-2.5 ${on ? "border-ink/60" : "border-lilac"} ${c}`} />
                    ))}
                    <span className="mono relative flex items-center justify-between opacity-60">
                      <span>{String(i + 1).padStart(2, "0")}</span>
                      <span className="hidden sm:inline">{o.group}</span>
                    </span>
                    <PixelIcon name={o.id} className="pk-ico relative mx-auto h-[clamp(2.8rem,5vw,5.2rem)] w-[clamp(2.8rem,5vw,5.2rem)]" />
                    <span className="relative flex items-end justify-between gap-2">
                      <span className="display text-[clamp(0.8rem,1.25vw,1.15rem)] leading-[1]">{o.title}</span>
                      <span aria-hidden className={`mono grid h-6 w-6 shrink-0 place-items-center border text-[0.95rem] leading-none ${on ? "border-ink bg-ink text-paper" : "border-paper/40"}`}>
                        {on ? "✓" : "+"}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {/* the list: beside the tiles, following you down the page */}
          <aside aria-label="Your list" className="hidden lg:block">
            <div className="sticky top-[6rem]">{panel}</div>
          </aside>
        </div>
      </div>

      {/* phones: a bar that shows what is in the list, opening the list as a sheet */}
      {barOn && chosen.length > 0 && !sheet && (
        <div className="fixed inset-x-3 bottom-3 z-40 lg:hidden">
          <button
            type="button"
            onClick={() => setSheet(true)}
            className="flex w-full items-center justify-between gap-3 bg-paper px-5 py-4 text-ink shadow-[0_18px_40px_-12px_rgba(106,61,255,0.8)]"
          >
            <span className="mono flex items-center gap-3">
              <span data-pk-target className="grid h-7 min-w-7 place-items-center bg-signal px-2 text-paper">
                {chosen.length}
              </span>
              Your list
            </span>
            <span className="mono">Enquire →</span>
          </button>
        </div>
      )}
      {sheet && (
        <div className="fixed inset-0 z-[80] flex items-end lg:hidden" role="dialog" aria-modal="true" aria-label="Your list">
          <button type="button" aria-label="Close" className="absolute inset-0 bg-ink/70" onClick={() => setSheet(false)} />
          <div className="relative max-h-[88svh] w-full overflow-hidden bg-deep" data-lenis-prevent>
            {panel}
          </div>
        </div>
      )}
    </section>
  );
}

/** the list, the enquiry form and the thank-you, in one box (shared by the side column and the phone sheet) */
function Panel({
  chosen,
  step,
  sending,
  error,
  onRemove,
  onStep,
  onSubmit,
  onClose,
}: {
  chosen: Offering[];
  step: Step;
  sending: boolean;
  error: string;
  onRemove: (id: string) => void;
  onStep: (s: Step) => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  onClose: () => void;
}) {
  return (
    <div className="flex max-h-[calc(100svh-8rem)] flex-col border border-paper/25 bg-ink/70 backdrop-blur-xl max-lg:max-h-[88svh] max-lg:border-0 max-lg:bg-transparent">
      <div className="flex items-center justify-between gap-3 border-b border-paper/15 px-5 py-4">
        <p className="mono flex items-center gap-3 text-paper">
          <span data-pk-target className="grid h-7 min-w-7 place-items-center bg-signal px-2">
            {chosen.length}
          </span>
          {step === "form" ? "Your enquiry" : "Your list"}
        </p>
        <button type="button" onClick={onClose} className="mono text-paper/55 hover:text-paper lg:hidden">
          Close ✕
        </button>
      </div>

      {step === "sent" ? (
        <div role="status" className="flex flex-col gap-4 px-5 py-8">
          <p className="mono flex items-center gap-3 text-lilac">
            <i className="rec" /> Frame captured
          </p>
          <p className="display text-[2rem] leading-[0.98]">
            Enquiry <span className="serif-i text-lilac">sent.</span>
          </p>
          <p className="text-paper/70">Thank you. We read every enquiry and reply personally, usually within a day.</p>
          <button type="button" onClick={() => onStep("list")} className="mono u-link w-fit text-paper">
            ← Pick more
          </button>
        </div>
      ) : step === "form" ? (
        <form onSubmit={onSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4" data-lenis-prevent>
            <p className="mono mb-4 text-paper/55">{chosen.map((o) => o.title).join(" · ")}</p>
            <label className="block">
              <span className="mono text-paper/60">Your name *</span>
              <input name="name" type="text" autoComplete="name" placeholder="Full name" className={field} />
            </label>
            <label className="mt-3 block">
              <span className="mono text-paper/60">Brand / company *</span>
              <input name="company" type="text" autoComplete="organization" placeholder="Brand name" className={field} />
            </label>
            <label className="mt-3 block">
              <span className="mono text-paper/60">Email *</span>
              <input name="email" type="email" autoComplete="email" placeholder="you@company.com" className={field} />
            </label>
            <label className="mt-3 block">
              <span className="mono text-paper/60">Phone</span>
              <input name="phone" type="tel" autoComplete="tel" placeholder="Optional" className={field} />
            </label>
            <label className="mt-3 block">
              <span className="mono text-paper/60">Anything we should know?</span>
              <textarea name="message" rows={2} placeholder="Optional" className={`${field} resize-none`} />
            </label>
            {/* honeypot: people never see or fill this, bots do */}
            <input name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />
            {error && (
              <p role="alert" className="mono mt-4 text-signal">
                {error}
              </p>
            )}
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-paper/15 px-5 py-4">
            <button type="button" onClick={() => onStep("list")} className="mono u-link text-paper/70">
              ← Back
            </button>
            <button type="submit" disabled={sending} className="mono bg-signal px-7 py-4 text-paper transition-opacity hover:brightness-110 disabled:opacity-60">
              {sending ? "Sending…" : "Send enquiry →"}
            </button>
          </div>
        </form>
      ) : (
        <>
          <ul className="min-h-[7rem] flex-1 overflow-y-auto px-5 py-3" data-lenis-prevent aria-live="polite">
            {chosen.length === 0 && <li className="py-6 text-[0.95rem] leading-snug text-paper/50">Nothing here yet. Press any tile and it lands in this list.</li>}
            {chosen.map((o) => (
              <li key={o.id} className="pk-item flex items-center gap-3 border-b border-paper/10 py-3 last:border-b-0">
                <PixelIcon name={o.id} className="h-8 w-8 shrink-0 text-paper" />
                <span className="min-w-0 flex-1">
                  <span className="mono block text-paper/45">{o.group}</span>
                  <span className="display block truncate text-[1.1rem] leading-tight">{o.title}</span>
                </span>
                <button type="button" onClick={() => onRemove(o.id)} aria-label={`Remove ${o.title}`} className="grid h-8 w-8 shrink-0 place-items-center border border-paper/25 text-paper/70 transition-colors hover:border-signal hover:text-signal">
                  ✕
                </button>
              </li>
            ))}
          </ul>
          <div className="border-t border-paper/15 px-5 py-4">
            <button
              type="button"
              disabled={chosen.length === 0}
              onClick={() => onStep("form")}
              className="mono flex w-full items-center justify-center gap-3 bg-signal px-7 py-4 text-paper transition-[filter,opacity] hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Enquire{chosen.length ? ` · ${chosen.length}` : ""} <span aria-hidden>→</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
