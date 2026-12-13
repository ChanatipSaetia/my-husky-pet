import type { Zone } from './animations'

/** The SVG's viewBox: x, y, width, height (must match Husky.tsx). */
export const VIEWBOX = [-16, -36, 432, 408] as const

/** Where the eyes are, in SVG coordinates (head drawn 32 higher than its paths). */
const EYES = { x: 200, y: 99 }

/** A point in the husky's SVG coordinates. */
export interface SvgPoint {
  x: number
  y: number
}

/** Convert a point inside the husky's box (px) to SVG coordinates. */
export function toSvg(x: number, y: number, width: number, height: number): SvgPoint {
  return { x: VIEWBOX[0] + (x / width) * VIEWBOX[2], y: VIEWBOX[1] + (y / height) * VIEWBOX[3] }
}

const inEllipse = (p: SvgPoint, cx: number, cy: number, rx: number, ry: number) =>
  ((p.x - cx) / rx) ** 2 + ((p.y - cy) / ry) ** 2 <= 1

/**
 * Which body part is at this point (SVG coordinates, sitting pose).
 * Checked from the most specific (nose) to the most general (body).
 */
export function zoneAt(p: SvgPoint, current?: Zone | null): Zone {
  // once on a paw, it stays the paw while my hand moves up (the paw follows it)
  if (current === 'paw' && p.y >= 225 && p.x > 140 && p.x < 260) return 'paw'
  if (inEllipse(p, 200, 121, 26, 18)) return 'nose'
  if (p.x > 284 && p.y > 175) return 'tail'
  if (p.y < 140 && p.x > 100 && p.x < 300) return 'head'
  if (p.y < 215 && p.x > 130 && p.x < 270) return 'chin'
  if (p.y >= 282 && p.x > 148 && p.x < 252) return 'paw'
  if (p.y >= 205 && p.x > 140 && p.x < 260) return 'chest'
  return 'body'
}

/** Where the pointer is relative to the eyes, each axis -1..1 (for looking at it). */
export function lookAt(p: SvgPoint) {
  const clamp = (n: number) => Math.max(-1, Math.min(1, n))
  return { x: clamp((p.x - EYES.x) / 140), y: clamp((p.y - EYES.y) / 140) }
}
