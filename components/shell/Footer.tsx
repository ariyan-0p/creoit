"use client";

/**
 * Footer — the end of every page. A calm, light block after the dark closing scene: where to go, who to write to, and a wordmark
 * cropped by the bottom edge. (It is an ordinary footer at the end of the page, not a curtain.)
 */

import Link from "next/link";
import { SOCIALS, EMAIL, NAV_LINKS } from "@/lib/site";
import { Clock } from "./Clock";

const WHAT = ["Branding", "Content", "Performance", "Digital"];
const COMPANY = NAV_LINKS.filter((l) => !["What We Do", "Contact"].includes(l.label));
const head = "mono mb-5 text-[0.7rem] text-signal";
const link = "u-link text-[1.05rem] leading-tight";

export function Footer() {
  return (
    <footer data-nav="light" className="relative z-10 overflow-hidden bg-[#ece6ff] text-ink">
      <div className="px-[var(--pad)] pt-[clamp(3.5rem,6vw,5.5rem)]">
        <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.1fr_1.3fr]">
          <nav aria-label="What we do">
            <p className={head}>What we do</p>
            <ul className="grid gap-3">
              {WHAT.map((w) => (
                <li key={w}>
                  <Link href="/what-we-do" className={link}>
                    {w}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/#packages" className={link}>
                  Monthly packages
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-label="Company">
            <p className={head}>Company</p>
            <ul className="grid gap-3">
              {COMPANY.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={link}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className={head}>Contact us</p>
            <ul className="grid gap-3">
              <li>
                <a href={`mailto:${EMAIL}`} className="serif-i u-link text-[1.5rem] leading-tight">
                  {EMAIL}
                </a>
              </li>
              {SOCIALS.map((s) => (
                <li key={s.href}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className={link}>
                    {s.label} <span aria-hidden>↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="max-w-[26rem] text-[0.95rem] leading-relaxed text-ink/70 sm:col-span-2 lg:col-span-1">
            <p>Planned, shot, edited and posted by one team in Bhopal. Write to us with a goal, a question, or just to say hello.</p>
            <Link href="/contact" className="mono mt-6 inline-flex min-h-11 items-center gap-3 rounded-full bg-signal px-7 text-[0.74rem] text-paper transition-[background-color,transform] duration-300 hover:-translate-y-0.5 hover:bg-ink">
              Start a project <span aria-hidden>↗</span>
            </Link>
          </div>
        </div>

        <div className="mono mt-[clamp(3rem,6vw,5rem)] flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-ink/15 pt-5 text-[0.66rem] text-ink/60">
          <span>© {new Date().getFullYear()} CREOIT. All frames reserved.</span>
          <span>
            Bhopal <Clock />
          </span>
          <span>
            Powered by{" "}
            <a href="https://ariyan-0p.github.io/Ariyan-portlio/" target="_blank" rel="noopener noreferrer" className="u-link text-ink">
              Ariyan Samal ↗
            </a>
          </span>
        </div>
      </div>

      {/* the wordmark, cropped by the bottom edge */}
      <p aria-hidden className="serif-i pointer-events-none mt-[clamp(1rem,3vw,2.5rem)] select-none whitespace-nowrap text-center text-[clamp(7rem,27vw,30rem)] leading-[0.72] text-signal/90">
        creoit.
      </p>
    </footer>
  );
}
