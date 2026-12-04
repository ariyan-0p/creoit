"use client";

/**
 * PausePaint — nothing animates while it is off screen.
 *
 * Several sections have endless CSS animations (spinning rings, bobbing icons, drifting lights). They are cheap alone, but all of
 * them running at once, whether seen or not, is what makes a phone stutter. This marks every section that is far off screen with
 * data-off, and globals.css pauses every animation inside it. The footer sits fixed behind the page, so it is paused until you are near the bottom.
 */

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function PausePaint() {
  const path = usePathname();

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) e.target.removeAttribute("data-off");
          else e.target.setAttribute("data-off", "");
        }
      },
      { rootMargin: "150px 0px" }
    );
    let raf = 0;
    const watch = () => document.querySelectorAll("main section").forEach((el) => io.observe(el));
    raf = requestAnimationFrame(watch);

    const foot = document.querySelector("footer");
    const check = () => {
      if (!foot) return;
      const near = window.scrollY + window.innerHeight * 2 > document.documentElement.scrollHeight - 40;
      if (near) foot.removeAttribute("data-off");
      else foot.setAttribute("data-off", "");
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [path]);

  return null;
}
