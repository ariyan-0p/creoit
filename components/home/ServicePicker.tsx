"use client";

/**
 * ServicePicker — "Pick what you need".
 *
 * The first page to slide up over the hero. It teases four services; as you scroll the rest
 * come in. Every card has an Add button, like adding to a cart: the choice flies into a list
 * that stays beside the cards (a bar and a sheet on a phone), and an Enquire button at the
 * bottom of that list sends the whole list to the studio through /api/contact.
 */

import { useRef, useState, type FormEvent } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { offerings, type Offering } from "@/content/offerings";

const TEASED = 4;
type Step = "list" | "form" | "sent";

const field =
  "w-full border-0 border-b border-paper/25 bg-transparent px-0 py-3 text-[1rem] text-paper placeholder:text-paper/35 transition-colors duration-500 focus:border-lilac focus:outline-none";

export function ServicePicker() {
  const root = useRef<HTMLElement>(null);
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
        // the first four are the tease; the rest arrive as you scroll down to them
        gsap.utils.toArray<HTMLElement>(".pk-card").forEach((c, i) => {
          gsap.from(c, {
            opacity: 0,
            y: i < TEASED ? 90 : 60,
            scale: 0.97,
            duration: 1,
            delay: i < TEASED ? i * 0.09 : 0,
            ease: "expo.out",
            scrollTrigger: { trigger: c, start: "top 94%", once: true },
          });
        });
        gsap.from(".pk-head > *", { opacity: 0, y: 40, duration: 1, ease: "expo.out", stagger: 0.08, scrollTrigger: { trigger: ".pk-head", start: "top 92%", once: true } });
      });
      ScrollTrigger.create({ trigger: root.current, start: "top 55%", end: "bottom 35%", onToggle: (s) => setBarOn(s.isActive) });
    },
    { scope: root }
  );

  /** a small light flies from the Add button to the list, like dropping something in a basket */
  const fly = (from: HTMLElement) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const to = Array.from(document.querySelectorAll<HTMLElement>("[data-pk-target]")).find((t) => t.offsetParent !== null);
    if (!to) return;
    const a = from.getBoundingClientRect();
    const b = to.getBoundingClientRect();
    const dot = document.createElement("span");
    dot.setAttribute("aria-hidden", "true");
    dot.style.cssText = `position:fixed;z-index:90;left:${a.left + a.width / 2 - 7}px;top:${a.top + a.height / 2 - 7}px;width:14px;height:14px;border-radius:999px;background:#a48bff;box-shadow:0 0 18px 6px rgba(164,139,255,.6);pointer-events:none`;
    document.body.appendChild(dot);
    gsap.to(dot, {
      x: b.left + b.width / 2 - (a.left + a.width / 2),
      y: b.top + b.height / 2 - (a.top + a.height / 2),
      scale: 0.5,
      duration: 0.75,
      ease: "power3.inOut",
      onComplete: () => {
        dot.remove();
        gsap.fromTo(to, { scale: 1.45 }, { scale: 1, duration: 0.5, ease: "back.out(3)" });
      },
    });
  };

  const toggle = (o: Offering, el: HTMLElement) => {
    if (picked.includes(o.id)) {
      setPicked(picked.filter((id) => id !== o.id));
      return;
    }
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
      className="relative z-10 rounded-t-[1.75rem] bg-deep px-[var(--pad)] pb-[clamp(4rem,9vw,8rem)] pt-[clamp(4.5rem,8vw,7rem)] text-paper"
    >
      <style>{`
        @keyframes pk-in{from{opacity:0;transform:translateX(18px) scale(.96)}to{opacity:1;transform:none}}
        .pk-item{animation:pk-in .5s var(--ease) both}
        @media (prefers-reduced-motion:reduce){.pk-item{animation:none}}
      `}</style>

      <div className="pk-head mb-[clamp(2rem,4vw,3.5rem)] grid gap-6 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <p className="mono mb-6 flex items-center gap-3 text-paper/55">
            <span className="h-px w-8 bg-lilac" /> Build your brief
          </p>
          <h2 id="pk-title" className="display text-[clamp(2.6rem,7vw,7rem)] leading-[0.95]">
            Pick what you <span className="serif-i text-lilac">need.</span>
          </h2>
        </div>
        <p className="max-w-sm text-paper/65 lg:col-span-4 lg:justify-self-end">
          Add the things you are curious about. We will come back with a plan, not a pitch.
          <span className="mono mt-4 block text-lilac">{offerings.length} ways we can help ↓</span>
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(19rem,24rem)] lg:gap-10">
        <ul className="grid grid-cols-2 gap-2.5 md:gap-4" aria-label="Services">
          {offerings.map((o, i) => {
            const on = picked.includes(o.id);
            return (
              <li key={o.id} className="pk-card">
                <article
                  className={`group relative flex h-full flex-col justify-between gap-4 overflow-hidden rounded-[1.1rem] border p-3.5 transition-[border-color,background-color,transform] duration-500 sm:gap-6 sm:rounded-[1.4rem] sm:p-5 md:p-6 ${
                    on ? "border-signal bg-signal/15" : "border-paper/12 bg-paper/[0.035] hover:-translate-y-1 hover:border-lilac/50"
                  }`}
                >
                  <div>
                    <p className="mono flex items-center justify-between text-paper/50">
                      <span>{o.group}</span>
                      <span>{String(i + 1).padStart(2, "0")}</span>
                    </p>
                    <h3 className="display mt-3 text-[clamp(1.05rem,2.3vw,2.1rem)] leading-[0.98] sm:mt-5 max-sm:text-[1.15rem]">{o.title}</h3>
                    <p className="mt-3 hidden max-w-[34ch] text-[0.95rem] leading-snug text-paper/60 sm:block">{o.blurb}</p>
                  </div>
                  <button
                    type="button"
                    aria-pressed={on}
                    aria-label={`${on ? "Remove" : "Add"} ${o.title} ${on ? "from" : "to"} your list`}
                    onClick={(e) => toggle(o, e.currentTarget)}
                    className={`mono inline-flex w-fit items-center gap-2 rounded-full border px-4 py-2.5 transition-colors duration-300 sm:gap-2.5 sm:px-5 sm:py-3 ${
                      on ? "border-signal bg-signal text-paper" : "border-paper/40 text-paper hover:border-lilac hover:bg-lilac hover:text-ink"
                    }`}
                  >
                    <span aria-hidden className={`inline-block text-base leading-none transition-transform duration-500 ${on ? "rotate-[135deg]" : ""}`}>
                      +
                    </span>
                    {on ? "Added" : "Add"}
                  </button>
                </article>
              </li>
            );
          })}
        </ul>

        {/* the list: beside the cards, following you down the page */}
        <aside aria-label="Your list" className="hidden lg:block">
          <div className="sticky top-[6rem]">{panel}</div>
        </aside>
      </div>

      {/* phones: a bar that shows what is in the list, opening the list as a sheet */}
      {barOn && chosen.length > 0 && !sheet && (
        <div className="fixed inset-x-3 bottom-3 z-40 lg:hidden">
          <button
            type="button"
            onClick={() => setSheet(true)}
            className="flex w-full items-center justify-between gap-3 rounded-full bg-signal px-5 py-4 text-paper shadow-[0_18px_40px_-12px_rgba(106,61,255,0.8)]"
          >
            <span className="mono flex items-center gap-3">
              <span data-pk-target className="grid h-7 min-w-7 place-items-center rounded-full bg-paper px-2 text-ink">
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
          <div className="relative max-h-[88svh] w-full overflow-hidden rounded-t-[1.75rem] bg-deep" data-lenis-prevent>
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
    <div className="flex max-h-[calc(100svh-8rem)] flex-col rounded-[1.4rem] border border-paper/15 bg-ink/60 backdrop-blur-xl max-lg:max-h-[88svh] max-lg:rounded-none max-lg:border-0 max-lg:bg-transparent">
      <div className="flex items-center justify-between gap-3 border-b border-paper/12 px-5 py-4">
        <p className="mono flex items-center gap-3 text-paper">
          <span data-pk-target className="grid h-7 min-w-7 place-items-center rounded-full bg-signal px-2">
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
          <div className="flex items-center justify-between gap-3 border-t border-paper/12 px-5 py-4">
            <button type="button" onClick={() => onStep("list")} className="mono u-link text-paper/70">
              ← Back
            </button>
            <button type="submit" disabled={sending} className="mono rounded-full bg-signal px-7 py-4 text-paper transition-opacity hover:brightness-110 disabled:opacity-60">
              {sending ? "Sending…" : "Send enquiry →"}
            </button>
          </div>
        </form>
      ) : (
        <>
          <ul className="min-h-[7rem] flex-1 overflow-y-auto px-5 py-3" data-lenis-prevent aria-live="polite">
            {chosen.length === 0 && <li className="py-6 text-[0.95rem] leading-snug text-paper/50">Nothing here yet. Tap Add on anything you would like us to help with.</li>}
            {chosen.map((o) => (
              <li key={o.id} className="pk-item flex items-center justify-between gap-3 border-b border-paper/10 py-3 last:border-b-0">
                <span className="min-w-0">
                  <span className="mono block text-paper/45">{o.group}</span>
                  <span className="display block truncate text-[1.2rem] leading-tight">{o.title}</span>
                </span>
                <button type="button" onClick={() => onRemove(o.id)} aria-label={`Remove ${o.title}`} className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-paper/25 text-paper/70 transition-colors hover:border-signal hover:text-signal">
                  ✕
                </button>
              </li>
            ))}
          </ul>
          <div className="border-t border-paper/12 px-5 py-4">
            <button
              type="button"
              disabled={chosen.length === 0}
              onClick={() => onStep("form")}
              className="mono flex w-full items-center justify-center gap-3 rounded-full bg-signal px-7 py-4 text-paper transition-[filter,opacity] hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Enquire{chosen.length ? ` · ${chosen.length}` : ""} <span aria-hidden>→</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
