import { PIXEL_ICONS } from "@/content/pixelIcons";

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

/** A pixel icon from content/pixelIcons.ts, drawn in the current text colour. */
export function PixelIcon({ name, className }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden className={className}>
      <path d={pixelPath(name)} fill="currentColor" />
    </svg>
  );
}
