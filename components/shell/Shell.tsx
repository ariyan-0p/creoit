"use client";

import type { ReactNode } from "react";
import { Preloader } from "./Preloader";
import { Nav } from "./Nav";
import { Footer } from "./Footer";
import { PausePaint } from "./PausePaint";

/**
 * Shell — persistent chrome: the preloader, the nav, <main> and the footer (an ordinary footer at the end of every page).
 */
export function Shell({ children }: { children: ReactNode }) {
  return (
    <div>
      <style>{`@keyframes pl-failsafe{to{visibility:hidden}}#preloader{animation:pl-failsafe 0s 12s forwards}`}</style>
      <Preloader />
      <PausePaint />
      <Nav />
      <main id="main" className="relative z-10 bg-ink">
        {children}
      </main>
      <Footer />
    </div>
  );
}
