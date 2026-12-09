"use client";

import type { ReactNode } from "react";
import { Preloader } from "./Preloader";
import { Nav } from "./Nav";
import { PausePaint } from "./PausePaint";

/**
 * Shell — persistent chrome: the preloader, the nav and <main>.
 * (There is no footer for now. components/shell/Footer.tsx and the --footer-* variables in globals.css are kept for when one returns.)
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
    </div>
  );
}
