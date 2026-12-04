"use client";

/**
 * ServicePicker — "Pick what you need", the first white page to slide up over the hero.
 *
 * It starts low on the screen with a gently lens-curved top edge, already showing a row of four
 * services (the tease). Each service is a small viewfinder tile with a pixel icon. Tapping one is
 * like pressing a camera's shutter: an aperture snaps over the tile, the tile flips to ink, and a
 * small light flies into the list. The list sits beside the tiles (a bar and a sheet on a phone)
 * and its Enquire button sends the whole list through /api/contact. Scrolling brings in the rest.
 */

import { useRef, useState, type FormEvent } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { offerings, type Offering } from "@/content/offerings";
import { PIXEL_ICONS } from "@/content/pixelIcons";

const TEASED = 4;
type Step = "list" | "form" | "sent";
type Chosen = Offering & { qty: number };
const MAX_QTY = 99;

const field =
  "w-full border-0 border-b border-ink/25 bg-transparent px-0 py-3 text-[1rem] text-ink placeholder:text-ink/35 transition-colors duration-500 focus:border-signal focus:outline-none";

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

/** a minus, the number, a plus: minus at one removes it */
function Stepper({ qty, title, onChange, hidden, small }: { qty: number; title: string; onChange: (delta: number) => void; hidden?: boolean; small?: boolean }) {
  const btn = `grid place-items-center rounded-full border border-ink/20 bg-paper text-ink transition-colors hover:border-signal hover:text-signal ${small ? "h-6 w-6" : "h-7 w-7"}`;
  return (
    <span
      aria-hidden={hidden}
      className={`flex items-center gap-2 transition-[opacity,transform] duration-300 ${hidden ? "pointer-events-none -translate-y-1 opacity-0" : "opacity-100"}`}
    >
      <button type="button" tabIndex={hidden ? -1 : 0} onClick={() => onChange(-1)} aria-label={qty <= 1 ? `Remove ${title}` : `One less ${title}`} className={btn}>
        <span aria-hidden className="text-[1rem] leading-none">
          −
        </span>
      </button>
      <span aria-live="polite" className="mono min-w-[1.4rem] text-center text-ink">
        {qty}
      </span>
      <button type="button" tabIndex={hidden ? -1 : 0} onClick={() => onChange(1)} disabled={qty >= MAX_QTY} aria-label={`One more ${title}`} className={`${btn} disabled:opacity-40`}>
        <span aria-hidden className="text-[1rem] leading-none">
          +
        </span>
      </button>
    </span>
  );
}

export function ServicePicker() {
  const root = useRef<HTMLElement>(null);
  const [items, setItems] = useState<{ id: string; qty: number }[]>([]);
  const [step, setStep] = useState<Step>("list");
  const [sheet, setSheet] = useState(false); // the list as a bottom sheet on a phone
  const [barOn, setBarOn] = useState(false); // the phone bar shows only while this section is on screen
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [opened] = useState(() => Date.now());

  const chosen: Chosen[] = items.map((it) => ({ ...offerings.find((o) => o.id === it.id)!, qty: it.qty })).filter((o) => o.id);
  const qtyOf = (id: string) => items.find((i) => i.id === id)?.qty ?? 0;
  const listOpen = chosen.length > 0 || step !== "list"; // the list stays out of sight until the first thing is added

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // the apps pop in one after another; the first four are the tease and arrive as the page loads
        gsap.utils.toArray<HTMLElement>(".pk-app").forEach((t, i) => {
          gsap.from(t, {
            opacity: 0,
            scale: 0.55,
            y: 26,
            duration: 0.9,
            delay: i < TEASED ? 0.5 + i * 0.09 : (i % TEASED) * 0.06,
            ease: "back.out(1.8)",
            scrollTrigger: { trigger: t, start: "top 96%", once: true },
          });
        });
      });
      ScrollTrigger.create({ trigger: root.current, start: "top 45%", end: "bottom 35%", onToggle: (s) => setBarOn(s.isActive) });
    },
    { scope: root }
  );

  /** the shutter click: an aperture snaps open over the tile and the tile settles with a bump */
  const click = (tile: HTMLElement) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const f = document.createElement("span");
    f.setAttribute("aria-hidden", "true");
    f.style.cssText =
      "position:absolute;inset:-30%;z-index:6;pointer-events:none;background:#6a3dff;clip-path:polygon(50% 0,93% 25%,93% 75%,50% 100%,7% 75%,7% 25%)";
    tile.appendChild(f);
    gsap.fromTo(f, { scale: 0, rotation: -70, opacity: 1 }, { scale: 1.6, rotation: 0, duration: 0.3, ease: "power3.out" });
    gsap.to(f, { opacity: 0, duration: 0.32, delay: 0.24, onComplete: () => f.remove() });
    gsap.fromTo(tile, { scale: 0.93 }, { scale: 1, duration: 0.7, ease: "elastic.out(1,0.5)" });
  };

  /** a small light flies from the tile to the list, like dropping something in a basket (it follows the list while that slides in) */
  const fly = (from: HTMLElement) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const find = () => Array.from(document.querySelectorAll<HTMLElement>("[data-pk-target]")).find((t) => t.offsetParent !== null);
    if (!find()) return;
    const a = from.getBoundingClientRect();
    const ax = a.left + a.width / 2;
    const ay = a.top + a.height / 2;
    const dot = document.createElement("span");
    dot.setAttribute("aria-hidden", "true");
    dot.style.cssText = `position:fixed;z-index:90;left:${ax - 6}px;top:${ay - 6}px;width:12px;height:12px;background:#6a3dff;box-shadow:0 0 0 3px rgba(106,61,255,.3),0 0 20px 8px rgba(106,61,255,.45);pointer-events:none`;
    document.body.appendChild(dot);
    const t = { p: 0 };
    gsap.to(t, {
      p: 1,
      duration: 0.85,
      ease: "power3.inOut",
      onUpdate: () => {
        const to = find();
        if (!to) return;
        const b = to.getBoundingClientRect();
        gsap.set(dot, { x: (b.left + b.width / 2 - ax) * t.p, y: (b.top + b.height / 2 - ay) * t.p, scale: 1 - 0.5 * t.p, rotation: 90 * t.p });
      },
      onComplete: () => {
        dot.remove();
        const to = find();
        if (to) gsap.fromTo(to, { scale: 1.5 }, { scale: 1, duration: 0.5, ease: "back.out(3)" });
      },
    });
  };

  /** + or - on a service (minus at one takes it out of the list) */
  const change = (id: string, delta: number) => {
    setItems((cur) =>
      cur.flatMap((i) => {
        if (i.id !== id) return [i];
        const q = Math.min(MAX_QTY, i.qty + delta);
        return q > 0 ? [{ ...i, qty: q }] : [];
      })
    );
  };

  /** pressing an app icon: the first press adds it (the shutter clicks and a light flies to the list), every press after adds one more */
  const press = (o: Offering, el: HTMLElement) => {
    click(el);
    if (qtyOf(o.id) === 0) {
      fly(el);
      setItems([...items, { id: o.id, qty: 1 }]);
      if (step === "sent") setStep("list");
    } else change(o.id, 1);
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
      const titles = chosen.map((o) => (o.qty > 1 ? `${o.title} x${o.qty}` : o.title));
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
        setItems([]);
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
      onChange={change}
      onRemove={(id) => setItems(items.filter((x) => x.id !== id))}
      onStep={(s) => {
        setError("");
        setStep(s);
      }}
      onSubmit={submit}
      onClose={() => setSheet(false)}
    />
  );

  return (
    <section ref={root} id="pick" data-nav="light" aria-labelledby="pk-title" className="relative z-10 -mt-[24svh] lg:-mt-[30svh]">
      <style>{`
        @keyframes pk-in{from{opacity:0;transform:translateX(18px)}to{opacity:1;transform:none}}
        @keyframes pk-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}
        .pk-item{animation:pk-in .5s var(--ease) both}
        .pk-btn:hover .pk-ico{animation:pk-bob .7s steps(2,end) infinite}
                .pk-dots{background-image:radial-gradient(rgba(10,10,11,.09) 1px,transparent 1.2px);background-size:14px 14px}
        @media (prefers-reduced-motion:reduce){.pk-item,.pk-btn:hover .pk-ico{animation:none}}
      `}</style>

      {/* the white page: a lens-curved top edge, sliding up over the hero */}
      <div className="relative overflow-hidden rounded-t-[50%_clamp(1.5rem,5vw,4.5rem)] bg-paper px-[var(--pad)] pb-[clamp(4rem,9vw,8rem)] pt-[clamp(3.6rem,6.2vw,6.2rem)] text-ink shadow-[0_-24px_70px_-24px_rgba(106,61,255,0.55)]">
        <div aria-hidden className="pk-dots pointer-events-none absolute inset-0" />

        <h2 id="pk-title" className="sr-only">
          Pick what you need
        </h2>

        <div className={`relative grid gap-10 transition-[grid-template-columns] duration-[900ms] ease-[var(--ease)] lg:gap-0 ${listOpen ? "lg:grid-cols-[minmax(0,1fr)_25.5rem]" : "lg:grid-cols-[minmax(0,1fr)_0px]"}`}>
          <ul className="grid w-full grid-cols-4 gap-x-3 gap-y-12 sm:gap-x-6 lg:gap-y-14" aria-label="Services">
            {offerings.map((o) => {
              const qty = qtyOf(o.id);
              const on = qty > 0;
              return (
                <li key={o.id} className="pk-app flex justify-center">
                  <div className="pk-btn group flex w-full max-w-[7.5rem] flex-col items-center gap-3 text-center">
                    <button
                      type="button"
                      title={`${o.title}: ${o.blurb}`}
                      aria-label={on ? `Add one more ${o.title} (${qty} in your list)` : `Add ${o.title} to your list`}
                      onClick={(e) => press(o, e.currentTarget.querySelector<HTMLElement>(".pk-tile")!)}
                      className="flex flex-col items-center gap-3 text-center"
                    >
                      {/* the app icon: a soft rounded square with the pixel icon inside */}
                      <span
                        className={`pk-tile relative grid aspect-square w-[clamp(3.9rem,5.4vw,5.4rem)] place-items-center rounded-[28%] border transition-[background-color,color,border-color,box-shadow,transform] duration-300 group-hover:-translate-y-1 ${
                          on
                            ? "border-ink bg-ink text-paper shadow-[0_14px_26px_-12px_rgba(10,10,11,0.65)]"
                            : "border-ink/10 bg-gradient-to-b from-paper to-[#f1edfb] text-ink shadow-[0_10px_24px_-14px_rgba(40,20,90,0.55)] group-hover:border-signal/50 group-hover:shadow-[0_16px_30px_-14px_rgba(106,61,255,0.6)]"
                        }`}
                      >
                        <PixelIcon name={o.id} className="pk-ico h-[48%] w-[48%]" />
                        {/* the badge: a plus to add, then how many you have, like the corner of an app on a home screen */}
                        <span
                          aria-hidden
                          className={`mono absolute -right-1.5 -top-1.5 grid h-[1.45rem] min-w-[1.45rem] place-items-center rounded-full border px-1 text-[0.8rem] leading-none transition-colors duration-300 ${
                            on ? "border-signal bg-signal text-paper" : "border-ink/15 bg-paper text-ink/70 shadow-sm group-hover:border-signal group-hover:text-signal"
                          }`}
                        >
                          {on ? qty : "+"}
                        </span>
                      </span>
                      <span className="mono max-w-full text-[0.62rem] leading-[1.35] tracking-[0.1em] text-ink/75 sm:text-[0.66rem]">{o.title}</span>
                    </button>
                    {/* plus and minus, like a product in a basket (its room is kept so rows never jump) */}
                    <Stepper qty={qty} title={o.title} onChange={(d) => change(o.id, d)} hidden={!on} />
                  </div>
                </li>
              );
            })}
          </ul>

          {/* the list: beside the tiles, following you down the page */}
          <aside aria-label="Your list" aria-hidden={!listOpen} inert={!listOpen} className="hidden self-start overflow-hidden lg:sticky lg:top-[6rem] lg:block">
            <div className={`w-[25.5rem] pl-14 transition-[opacity,transform] duration-[800ms] ease-[var(--ease)] ${listOpen ? "translate-x-0 opacity-100 delay-150" : "translate-x-12 opacity-0"}`}>{panel}</div>
          </aside>
        </div>
      </div>

      {/* phones: a bar that shows what is in the list, opening the list as a sheet */}
      {barOn && chosen.length > 0 && !sheet && (
        <div className="fixed inset-x-3 bottom-3 z-40 lg:hidden">
          <button
            type="button"
            onClick={() => setSheet(true)}
            className="flex w-full items-center justify-between gap-3 bg-ink px-5 py-4 text-paper shadow-[0_18px_40px_-12px_rgba(10,10,11,0.7)]"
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
          <button type="button" aria-label="Close" className="absolute inset-0 bg-ink/60" onClick={() => setSheet(false)} />
          <div className="relative max-h-[88svh] w-full overflow-hidden bg-paper text-ink" data-lenis-prevent>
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
  onChange,
  onRemove,
  onStep,
  onSubmit,
  onClose,
}: {
  chosen: Chosen[];
  step: Step;
  sending: boolean;
  error: string;
  onChange: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onStep: (s: Step) => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  onClose: () => void;
}) {
  return (
    <div className="flex max-h-[calc(100svh-8rem)] flex-col border border-ink/15 bg-paper text-ink shadow-[0_20px_50px_-30px_rgba(10,10,11,0.5)] max-lg:max-h-[88svh] max-lg:border-0 max-lg:shadow-none">
      <div className="flex items-center justify-between gap-3 border-b border-ink/10 px-5 py-4">
        <p className="mono flex items-center gap-3 text-ink">
          <span data-pk-target className="grid h-7 min-w-7 place-items-center bg-signal px-2 text-paper">
            {chosen.length}
          </span>
          {step === "form" ? "Your enquiry" : "Your list"}
        </p>
        <button type="button" onClick={onClose} className="mono text-ink/55 hover:text-ink lg:hidden">
          Close ✕
        </button>
      </div>

      {step === "sent" ? (
        <div role="status" className="flex flex-col gap-4 px-5 py-8">
          <p className="mono flex items-center gap-3 text-signal">
            <i className="rec" /> Frame captured
          </p>
          <p className="display text-[2rem] leading-[0.98]">
            Enquiry <span className="serif-i text-signal">sent.</span>
          </p>
          <p className="text-ink/70">Thank you. We read every enquiry and reply personally, usually within a day.</p>
          <button type="button" onClick={() => onStep("list")} className="mono u-link w-fit text-ink">
            ← Pick more
          </button>
        </div>
      ) : step === "form" ? (
        <form onSubmit={onSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4" data-lenis-prevent>
            <p className="mono mb-4 text-ink/55">{chosen.map((o) => (o.qty > 1 ? `${o.title} x${o.qty}` : o.title)).join(" · ")}</p>
            <label className="block">
              <span className="mono text-ink/60">Your name *</span>
              <input name="name" type="text" autoComplete="name" placeholder="Full name" className={field} />
            </label>
            <label className="mt-3 block">
              <span className="mono text-ink/60">Brand / company *</span>
              <input name="company" type="text" autoComplete="organization" placeholder="Brand name" className={field} />
            </label>
            <label className="mt-3 block">
              <span className="mono text-ink/60">Email *</span>
              <input name="email" type="email" autoComplete="email" placeholder="you@company.com" className={field} />
            </label>
            <label className="mt-3 block">
              <span className="mono text-ink/60">Phone</span>
              <input name="phone" type="tel" autoComplete="tel" placeholder="Optional" className={field} />
            </label>
            <label className="mt-3 block">
              <span className="mono text-ink/60">Anything we should know?</span>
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
          <div className="flex items-center justify-between gap-3 border-t border-ink/10 px-5 py-4">
            <button type="button" onClick={() => onStep("list")} className="mono u-link text-ink/70">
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
            {chosen.length === 0 && <li className="py-6 text-[0.95rem] leading-snug text-ink/50">Nothing here yet. Press any tile and it lands in this list.</li>}
            {chosen.map((o) => (
              <li key={o.id} className="pk-item flex items-center gap-3 border-b border-ink/10 py-3 last:border-b-0">
                <PixelIcon name={o.id} className="h-7 w-7 shrink-0 text-ink" />
                <span className="min-w-0 flex-1">
                  <span className="mono block text-ink/45">{o.group}</span>
                  <span className="display block truncate text-[1.05rem] leading-tight">{o.title}</span>
                  <span className="mt-2 block">
                    <Stepper qty={o.qty} title={o.title} onChange={(d) => onChange(o.id, d)} small />
                  </span>
                </span>
                <button type="button" onClick={() => onRemove(o.id)} aria-label={`Remove ${o.title}`} className="grid h-8 w-8 shrink-0 place-items-center border border-ink/20 text-ink/60 transition-colors hover:border-signal hover:text-signal">
                  ✕
                </button>
              </li>
            ))}
          </ul>
          <div className="border-t border-ink/10 px-5 py-4">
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
