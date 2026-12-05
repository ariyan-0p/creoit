"use client";

/**
 * ServicePicker — "Pick what you need", the first white page to slide up over the hero.
 *
 * It works like a store (think Blinkit or Amazon): a rail of ten categories on the left, the services of the chosen
 * category as product cards beside it, each with its scope, its price and an Add button that turns into a plus and minus.
 * A search box looks across all of them. What you add lands in a list that slides in on the right (a bar and a sheet on a
 * phone), and its Enquire button sends the whole list through /api/contact. Nothing is charged on the site.
 * The data lives in content/catalogue.ts.
 */

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { catalogue, categories, byId, priceLabel, type CatalogueItem } from "@/content/catalogue";
import { PixelIcon } from "@/components/ui/PixelIcon";
import { useLenis } from "@/providers/SmoothScrollProvider";

type Step = "list" | "form" | "sent";
type Chosen = CatalogueItem & { qty: number };
const MAX_QTY = 99;
const catOf = (id: string) => categories.find((c) => c.id === id)!;
/** how many app icons sit in a row: five from a small tablet up, four on a phone */
function useColumns() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia("(min-width: 640px)");
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => (window.matchMedia("(min-width: 640px)").matches ? 5 : 4),
    () => 5
  );
}

/** a restrained colour for each category's tile: always from the CREOIT palette (purple, lilac, ink), alternating so the grid has rhythm */
const TONES = [
  { tile: "from-paper to-[#ece6ff]", icon: "text-signal", bar: "bg-signal" },
  { tile: "from-paper to-[#f4f1fb]", icon: "text-ink", bar: "bg-ink" },
  { tile: "from-paper to-[#e4dcff]", icon: "text-[#4a22d9]", bar: "bg-lilac" },
  { tile: "from-paper to-[#f4f1fb]", icon: "text-signal", bar: "bg-signal" },
  { tile: "from-paper to-[#ece6ff]", icon: "text-ink", bar: "bg-ink" },
] as const;

/**
 * A category opens as a compact pop-up (a bottom sheet on a phone, a centred panel on a desktop) with its own scroll area, so the
 * page itself stays short. Escape, the backdrop, Close and Done all dismiss it, focus is kept inside while it is open, and on
 * close focus goes back to the category that opened it.
 */
function CategoryPopup({
  catId,
  open,
  onClose,
  qtyOf,
  onAdd,
  onChange,
  count,
  total,
  onViewList,
}: {
  catId: string;
  open: boolean;
  onClose: () => void;
  qtyOf: (id: string) => number;
  onAdd: (o: CatalogueItem, tile: HTMLElement) => void;
  onChange: (id: string, d: number) => void;
  count: number;
  total: number;
  onViewList: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const cat = catOf(catId);
  const list = catalogue.filter((i) => i.cat === catId);

  // open: mount (during render, so the first paint already has the pop-up), then animate in. close: animate out, then unmount
  if (open && !mounted) setMounted(true);

  useEffect(() => {
    if (!mounted) return;
    const el = panel.current;
    const bg = veil.current;
    if (!el || !bg) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sheet = window.matchMedia("(max-width: 767.98px)").matches;
    gsap.killTweensOf([el, bg]);
    if (open) {
      lenis?.stop();
      document.documentElement.style.overflow = "hidden";
      if (still) gsap.set([el, bg], { opacity: 1, y: 0, scale: 1 });
      else {
        gsap.fromTo(bg, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power2.out" });
        gsap.fromTo(el, sheet ? { yPercent: 100 } : { y: 40, scale: 0.94, opacity: 0 }, sheet ? { yPercent: 0, duration: 0.6, ease: "expo.out" } : { y: 0, scale: 1, opacity: 1, duration: 0.55, ease: "expo.out" });
      }
      el.querySelector<HTMLElement>("[data-first-focus]")?.focus({ preventScroll: true });
    } else {
      const done = () => {
        setMounted(false);
        lenis?.start();
        document.documentElement.style.overflow = "";
      };
      if (still) done();
      else {
        gsap.to(bg, { opacity: 0, duration: 0.3 });
        gsap.to(el, sheet ? { yPercent: 100, duration: 0.4, ease: "power3.in", onComplete: done } : { y: 30, scale: 0.96, opacity: 0, duration: 0.3, ease: "power2.in", onComplete: done });
      }
    }
  }, [open, mounted, lenis]);

  // never leave the page locked if the component goes away while open
  useEffect(
    () => () => {
      document.documentElement.style.overflow = "";
      lenis?.start();
    },
    [lenis]
  );

  // Escape closes; Tab stays inside the pop-up
  useEffect(() => {
    if (!open || !mounted) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const f = Array.from(panel.current?.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])') ?? []).filter((n) => n.offsetParent !== null);
      if (!f.length) return;
      const first = f[0];
      const lastEl = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [open, mounted, onClose]);

  if (!mounted) return null;
  return createPortal(
    <div className="fixed inset-0 z-[95] flex items-end justify-center md:items-center md:p-8" role="dialog" aria-modal="true" aria-label={cat.name}>
      <div ref={veil} className="absolute inset-0 bg-ink/65" onClick={onClose} aria-hidden />
      <div ref={panel} className="relative flex max-h-[86svh] w-full flex-col overflow-hidden rounded-t-[1.75rem] bg-[#f1ecff] text-ink shadow-[0_-20px_70px_-20px_rgba(10,10,11,0.6)] md:max-h-[82svh] md:max-w-[62rem] md:rounded-[1.75rem]">
        <div className="flex items-start justify-between gap-4 border-b border-ink/10 px-5 py-4 sm:px-7 sm:py-5">
          <div className="flex min-w-0 items-center gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[28%] bg-ink text-paper">
              <PixelIcon name={cat.icon} className="h-[52%] w-[52%]" />
            </span>
            <div className="min-w-0">
              <h3 className="display text-[clamp(1.3rem,2.2vw,1.9rem)] leading-[1]">{cat.name}</h3>
              <p className="mt-1.5 text-[0.9rem] leading-snug text-ink/70">{cat.blurb}</p>
            </div>
          </div>
          <button type="button" data-first-focus onClick={onClose} aria-label={`Close ${cat.name}`} className="mono grid h-11 shrink-0 place-items-center rounded-full border border-ink/25 px-4 text-[0.74rem] text-ink transition-colors hover:border-signal hover:text-signal">
            Close ✕
          </button>
        </div>

        {/* the cards: their own scroll area */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7" data-lenis-prevent>
          <ul key={catId} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label={cat.name}>
            {list.map((o, n) => {
              const qty = qtyOf(o.id);
              const on = qty > 0;
              const p = priceLabel(o);
              return (
                <li key={o.id} className="pk-card" style={{ animationDelay: `${Math.min(n, 9) * 45}ms` }}>
                  <div
                    className={`flex h-full flex-col rounded-[1.4rem] border p-4 transition-[border-color,box-shadow,background-color] duration-300 ${
                      on ? "border-ink bg-ink/[0.03] shadow-[0_18px_34px_-22px_rgba(10,10,11,0.55)]" : "border-ink/15 bg-paper hover:border-signal/45 hover:shadow-[0_18px_34px_-22px_rgba(106,61,255,0.55)]"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span className={`pk-tile relative grid h-12 w-12 shrink-0 place-items-center rounded-[28%] border transition-colors duration-300 ${on ? "border-ink bg-ink text-paper" : "border-ink/10 bg-gradient-to-b from-paper to-[#f1edfb] text-ink"}`}>
                        <PixelIcon name={cat.icon} className="pk-ico h-[52%] w-[52%]" />
                        {on && <span className="mono absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-signal px-1 text-[0.72rem] leading-none text-paper">{qty}</span>}
                      </span>
                      <span className="display block min-w-0 text-[1.15rem] leading-[1.1]">{o.title}</span>
                    </div>
                    <p className="mt-3 flex-1 text-[0.92rem] leading-snug text-ink/70">{o.scope}</p>
                    <div className="mt-4 flex items-end justify-between gap-3">
                      <div>
                        {p.prefix && <span className="mono block text-[0.68rem] text-ink/60">{p.prefix}</span>}
                        <span className="display text-[1.4rem] leading-none">{p.amount}</span>
                        <span className="mono ml-1 text-[0.7rem] text-ink/65">/ {p.unit}</span>
                        <span className="mono mt-1 block text-[0.66rem] text-ink/55">{modeNote[o.mode]}</span>
                      </div>
                      {on ? (
                        <Stepper qty={qty} title={o.title} onChange={(d) => onChange(o.id, d)} />
                      ) : (
                        <button
                          type="button"
                          aria-label={`Add ${o.title} to your list`}
                          onClick={(e) => onAdd(o, e.currentTarget.closest("li")!.querySelector<HTMLElement>(".pk-tile")!)}
                          className="mono flex min-h-11 items-center gap-2 rounded-full bg-ink px-5 text-[0.74rem] text-paper transition-colors hover:bg-signal"
                        >
                          Add <span aria-hidden>+</span>
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-ink/10 bg-paper px-5 py-3 sm:px-7">
          <p className="mono text-[0.72rem] text-ink/70">
            {count ? (
              <>
                <span className="text-signal">{count}</span> in your list · from ₹{total.toLocaleString("en-IN")}
              </>
            ) : (
              "Nothing added yet"
            )}
          </p>
          <div className="flex items-center gap-3">
            {count > 0 && (
              <button type="button" onClick={onViewList} className="mono min-h-11 rounded-full bg-signal px-5 text-[0.74rem] text-paper transition-[filter] hover:brightness-110 lg:hidden">
                View list →
              </button>
            )}
            <button type="button" onClick={onClose} className="mono min-h-11 rounded-full border border-ink/25 px-5 text-[0.74rem] text-ink transition-colors hover:border-signal hover:text-signal">
              Done
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

const modeNote = { Fixed: "Fixed price", From: "Final fee confirmed", Quote: "Scoped quote" } as const;

const field =
  "w-full border-0 border-b border-ink/25 bg-transparent px-0 py-3 text-[1rem] text-ink placeholder:text-ink/35 transition-colors duration-500 focus:border-signal focus:outline-none";

/** a minus, the number, a plus: minus at one removes it */
function Stepper({ qty, title, onChange, hidden, small }: { qty: number; title: string; onChange: (delta: number) => void; hidden?: boolean; small?: boolean }) {
  const btn = `grid place-items-center rounded-full border border-ink/20 bg-paper text-ink transition-colors hover:border-signal hover:text-signal ${small ? "h-6 w-6" : "h-8 w-8"} [@media(pointer:coarse)]:h-10 [@media(pointer:coarse)]:w-10`;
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

  const cols = useColumns();
  const trigger = useRef<HTMLElement | null>(null); // the category button that opened the pop-up: focus returns here
  const [open, setOpen] = useState<string | null>(null); // the folder that is open
  const [last, setLast] = useState(categories[0].id); // the last one opened, kept so a folder closes with its cards still in it

  const chosen: Chosen[] = items.flatMap((it) => {
    const o = byId(it.id);
    return o ? [{ ...o, qty: it.qty }] : [];
  });
  const qtyOf = (id: string) => items.find((i) => i.id === id)?.qty ?? 0;
  const listOpen = chosen.length > 0 || step !== "list"; // the list stays out of sight until the first thing is added
  const inCart = (catId: string) => chosen.filter((o) => o.cat === catId).reduce((t, o) => t + o.qty, 0);
  const rows = Array.from({ length: Math.ceil(categories.length / cols) }, (_, r) => categories.slice(r * cols, r * cols + cols));

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // the apps pop in one after another as the page loads
        gsap.utils.toArray<HTMLElement>(".pk-app").forEach((t, i) => {
          gsap.from(t, { opacity: 0, scale: 0.55, y: 26, duration: 0.9, delay: 0.5 + i * 0.07, ease: "back.out(1.8)", scrollTrigger: { trigger: t, start: "top 96%", once: true } });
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

  /** the Add button: the shutter clicks on the card's icon and a light flies to the list; adding again adds one more */
  const press = (o: CatalogueItem, tile: HTMLElement) => {
    click(tile);
    if (qtyOf(o.id) === 0) {
      fly(tile);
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
        @keyframes pk-rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
        .pk-item{animation:pk-in .5s var(--ease) both}
        .pk-card{animation:pk-rise .55s var(--ease) both}
                .pk-ico-on{animation:pk-bob .7s steps(2,end) infinite}
        .pk-card:hover .pk-ico{animation:pk-bob .7s steps(2,end) infinite}
                .pk-dots{background-image:radial-gradient(rgba(10,10,11,.09) 1px,transparent 1.2px);background-size:14px 14px}
        @media (prefers-reduced-motion:reduce){.pk-item,.pk-card,.pk-card:hover .pk-ico{animation:none}}
      `}</style>

      {/* the white page: a lens-curved top edge, sliding up over the hero */}
      <div className="relative overflow-hidden rounded-t-[50%_clamp(1.5rem,5vw,4.5rem)] bg-paper px-[var(--pad)] pb-[clamp(2rem,4vw,3.5rem)] pt-[clamp(3.6rem,6.2vw,6.2rem)] text-ink shadow-[0_-24px_70px_-24px_rgba(106,61,255,0.55)]">
        <div aria-hidden className="pk-dots pointer-events-none absolute inset-0" />

        <h2 id="pk-title" className="sr-only">
          Pick what you need
        </h2>

        <div className={`relative grid grid-cols-[minmax(0,1fr)] gap-10 transition-[grid-template-columns] duration-[900ms] ease-[var(--ease)] lg:gap-0 ${listOpen ? "lg:grid-cols-[minmax(0,1fr)_25.5rem]" : "lg:grid-cols-[minmax(0,1fr)_0px]"}`}>
          <div className="min-w-0">
            {rows.map((row, r) => (
              <div key={r}>
                <ul className="grid gap-x-3 gap-y-6 pb-6 sm:gap-x-6 sm:pb-8" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }} aria-label="Service categories">
                  {row.map((c, k) => {
                    const idx = r * cols + k;
                    const tone = TONES[idx % TONES.length];
                    const isOpen = open === c.id;
                    const n = inCart(c.id);
                    const count = catalogue.filter((i) => i.cat === c.id).length;
                    return (
                      <li key={c.id} className="pk-app flex justify-center">
                        <button
                          type="button"
                          aria-haspopup="dialog"
                          aria-expanded={isOpen}
                          aria-label={`${c.name}, ${count} services`}
                          onClick={(e) => {
                            trigger.current = e.currentTarget;
                            click(e.currentTarget.querySelector<HTMLElement>(".pk-tile")!);
                            setLast(c.id);
                            setOpen(c.id);
                          }}
                          className="pk-btn group flex w-full max-w-[9rem] flex-col items-center gap-2.5 text-center"
                        >
                          <span
                            className={`pk-tile relative grid aspect-square w-[clamp(3.9rem,6.6vw,6.2rem)] place-items-center rounded-[28%] border border-ink/10 bg-gradient-to-b ${tone.tile} ${tone.icon} shadow-[0_10px_24px_-14px_rgba(40,20,90,0.55)] transition-[border-color,box-shadow,transform] duration-300 group-hover:-translate-y-1 group-hover:border-signal/50 group-hover:shadow-[0_16px_30px_-14px_rgba(106,61,255,0.6)] group-focus-visible:border-signal`}
                          >
                            <PixelIcon name={c.icon} className="pk-ico h-[48%] w-[48%]" />
                            <span
                              aria-hidden
                              className={`mono absolute -right-1.5 -top-1.5 grid h-[1.45rem] min-w-[1.45rem] place-items-center rounded-full border px-1 text-[0.78rem] leading-none transition-colors duration-300 ${
                                n ? "border-signal bg-signal text-paper" : "border-ink/15 bg-paper text-ink/70 shadow-sm group-hover:border-signal group-hover:text-signal"
                              }`}
                            >
                              {n || count}
                            </span>
                          </span>
                          {/* the readable name, with a small palette accent */}
                          <span className={`h-[3px] w-5 rounded-full ${tone.bar}`} aria-hidden />
                          <span className="max-w-full text-[0.8rem] font-medium leading-[1.25] text-ink sm:text-[0.9rem]">{c.name}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>

          {/* the list: beside the store, following you down the page */}
          <aside aria-label="Your list" aria-hidden={!listOpen} inert={!listOpen} className="hidden self-start overflow-hidden lg:sticky lg:top-[6rem] lg:block">
            <div className={`w-[25.5rem] pl-14 transition-[opacity,transform] duration-[800ms] ease-[var(--ease)] ${listOpen ? "translate-x-0 opacity-100 delay-150" : "translate-x-12 opacity-0"}`}>{panel}</div>
          </aside>
        </div>
      </div>

      <CategoryPopup
        catId={last}
        open={open !== null}
        onClose={() => {
          setOpen(null);
          const t = trigger.current;
          window.setTimeout(() => t?.focus({ preventScroll: true }), 50);
        }}
        qtyOf={qtyOf}
        onAdd={press}
        onChange={change}
        count={chosen.reduce((t, o) => t + o.qty, 0)}
        total={chosen.reduce((t, o) => t + o.price * o.qty, 0)}
        onViewList={() => {
          setOpen(null);
          setSheet(true);
        }}
      />

      {/* phones: a bar that shows what is in the list, opening the list as a sheet. Both are drawn on <body>: inside this section the next
          section would paint over them */}
      {barOn && chosen.length > 0 && !sheet && createPortal(
        <div className="fixed inset-x-3 bottom-3 z-[90] lg:hidden">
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
        </div>,
        document.body
      )}
      {sheet && createPortal(
        <div className="fixed inset-0 z-[96] flex items-end lg:hidden" role="dialog" aria-modal="true" aria-label="Your list">
          <button type="button" aria-label="Close" className="absolute inset-0 bg-ink/60" onClick={() => setSheet(false)} />
          <div className="relative max-h-[88svh] w-full overflow-hidden bg-paper text-ink" data-lenis-prevent>
            {panel}
          </div>
        </div>,
        document.body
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
            {chosen.length === 0 && <li className="py-6 text-[0.95rem] leading-snug text-ink/50">Nothing here yet. Press Add on any service and it lands in this list.</li>}
            {chosen.map((o) => (
              <li key={o.id} className="pk-item flex items-center gap-3 border-b border-ink/10 py-3 last:border-b-0">
                <PixelIcon name={catOf(o.cat).icon} className="h-7 w-7 shrink-0 text-ink" />
                <span className="min-w-0 flex-1">
                  <span className="mono block text-ink/45">{catOf(o.cat).short}</span>
                  <span className="display block truncate text-[1.05rem] leading-tight">{o.title}</span>
                  <span className="mt-2 flex items-center justify-between gap-3">
                    <Stepper qty={o.qty} title={o.title} onChange={(d) => onChange(o.id, d)} small />
                    <span className="mono text-[0.68rem] text-ink/55">
                      {o.mode === "Fixed" ? "" : "from "}₹{(o.price * o.qty).toLocaleString("en-IN")}
                    </span>
                  </span>
                </span>
                <button type="button" onClick={() => onRemove(o.id)} aria-label={`Remove ${o.title}`} className="grid h-8 w-8 shrink-0 place-items-center border border-ink/20 text-ink/60 transition-colors hover:border-signal hover:text-signal">
                  ✕
                </button>
              </li>
            ))}
          </ul>
          <div className="border-t border-ink/10 px-5 py-4">
            {chosen.length > 0 && (
              <p className="mono mb-3 flex items-baseline justify-between text-ink/60">
                <span title="Indicative: the final fee is confirmed after we talk, and applicable tax is extra">Starting total</span>
                <span className="display text-[1.2rem] text-ink">₹{chosen.reduce((t, o) => t + o.price * o.qty, 0).toLocaleString("en-IN")}</span>
              </p>
            )}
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
