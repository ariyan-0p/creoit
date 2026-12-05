"use client";

/**
 * Is WebGL usable here? Some browsers, locked-down devices and old phones have it switched off or cannot create a context,
 * and a thrown error while building the renderer used to take the whole page down. The effects ask this first and, if the
 * answer is no (now, or later when the context is lost), the page shows a plain local fallback for that visual instead.
 */

import { useSyncExternalStore } from "react";

let failed = false;
const subs = new Set<() => void>();

/** a renderer could not be created (or was lost): every effect that needs WebGL switches to its fallback */
export function markWebGLFailed() {
  if (failed) return;
  failed = true;
  subs.forEach((f) => f());
}

function probe(): boolean {
  if (failed) return false;
  try {
    if (new URLSearchParams(location.search).get("webgl") === "off") return false; // a QA switch: ?webgl=off shows the fallbacks
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") ?? c.getContext("webgl");
    if (!gl) return false;
    (gl as WebGLRenderingContext).getExtension("WEBGL_lose_context")?.loseContext(); // do not hold a context open just to ask
    return true;
  } catch {
    return false;
  }
}

let cached: boolean | null = null;
const supported = () => {
  if (failed) return false;
  if (cached === null) cached = probe();
  return cached;
};

/** true when WebGL works; false on the server's first pass is avoided by assuming true until the browser says otherwise */
export function useWebGL(): boolean {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => void subs.delete(cb);
    },
    supported,
    () => true
  );
}
