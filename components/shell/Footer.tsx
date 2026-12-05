"use client";

/**
 * Footer — fixed underneath the page and uncovered as <main> scrolls away
 * (the "curtain" reveal). Height is driven by --footer-h (globals.css), which <main> also uses as its bottom margin,
 * so the two always match. Compact: the headline, one clear contact action, the email, the socials and the small print.
 */

import Link from "next/link";
import { SOCIALS, EMAIL } from "@/lib/site";
import { Clock } from "./Clock";

export function Footer() {
  return (
    <footer
      className="footer-curtain fixed inset-x-0 bottom-0 z-0 flex flex-col justify-between overflow-hidden bg-deep px-[var(--pad)] pb-14 pt-10 text-paper md:pb-14 md:pt-14"
      style={{ height: "var(--footer-h)" }}
    >
      <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end md:gap-10">
        <div className="min-w-0">
          <p className="mono mb-3 flex items-center gap-3 text-dim md:mb-4">
            <i className="rec" /> Next frame is yours
          </p>
          <Link href="/contact" data-cursor="Talk" className="group block">
            <h2 className="display text-[clamp(2.2rem,6.6vw,6.6rem)] leading-[0.95]">
              Let&apos;s make something <span className="serif-i whitespace-nowrap text-lilac">unforgettable</span>
            </h2>
          </Link>
        </div>

        {/* one clear contact action: a plain button, no spinning badge */}
        <Link
          href="/contact"
          data-cursor="Talk"
          className="mono group inline-flex shrink-0 items-center gap-3 rounded-full bg-signal px-8 py-4 text-[0.78rem] transition-[background-color,transform] duration-300 hover:-translate-y-0.5 hover:bg-lilac hover:text-ink"
        >
          Start a project <span aria-hidden className="transition-transform duration-500 group-hover:rotate-45">↗</span>
        </Link>
      </div>

      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="mono mb-2 text-dim">Email</p>
          <a href={`mailto:${EMAIL}`} className="serif-i u-link text-[1.5rem] md:text-[1.9rem]">
            {EMAIL}
          </a>
        </div>
        <ul className="mono flex flex-wrap gap-x-6 gap-y-2">
          {SOCIALS.map((s) => (
            <li key={s.href}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" className="u-link">
                {s.label} ↗
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="mono flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-paper/15 pt-4 text-dim">
        <span>© {new Date().getFullYear()} CREOIT. All frames reserved.</span>
        <span>
          Bhopal <Clock seconds />
        </span>
        <span className="max-md:hidden">We create what people remember.</span>
      </div>
      {/* the credit: centred on its own line at the very bottom */}
      <p className="mono absolute inset-x-0 bottom-3 text-center text-dim md:bottom-4">
        Powered by{" "}
        <a href="https://ariyan-0p.github.io/Ariyan-portlio/" target="_blank" rel="noopener noreferrer" data-cursor="Visit" className="u-link text-paper">
          Ariyan Samal ↗
        </a>
      </p>
    </footer>
  );
}
