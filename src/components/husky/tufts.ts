/**
 * Shape helpers for husky fur. Husky fur grows in soft *pointed* tufts that
 * sweep in one direction (not round puffs, which look like sheep's wool).
 */

type Pt = [number, number]

const r1 = (n: number) => Math.round(n * 10) / 10
const pt = (p: Pt) => `${r1(p[0])} ${r1(p[1])}`

/**
 * One pointed tuft of fur growing from `base` in direction `angle`
 * (degrees, 0 = right, 90 = down). `bend` sweeps the tip sideways.
 */
export function spike(base: Pt, angle: number, length: number, width: number, bend = 0.25): string {
  const a = (angle * Math.PI) / 180
  const d: Pt = [Math.cos(a), Math.sin(a)]
  const n: Pt = [-d[1], d[0]]
  const half = width / 2
  const left: Pt = [base[0] + n[0] * half, base[1] + n[1] * half]
  const right: Pt = [base[0] - n[0] * half, base[1] - n[1] * half]
  const tip: Pt = [
    base[0] + d[0] * length - n[0] * length * bend,
    base[1] + d[1] * length - n[1] * length * bend,
  ]
  const c1: Pt = [left[0] + d[0] * length * 0.6, left[1] + d[1] * length * 0.6]
  const c2: Pt = [right[0] + d[0] * length * 0.35, right[1] + d[1] * length * 0.35]
  return `M${pt(left)} Q${pt(c1)} ${pt(tip)} Q${pt(c2)} ${pt(right)} Z`
}

/** Mirror a path's x coordinates across the husky's centre line (x = 200). */
export function mirrorPath(d: string): string {
  if (/[a-z]/.test(d.replace(/e-?\d/g, ''))) {
    throw new Error(`mirrorPath needs absolute path commands only: ${d}`)
  }
  // Paths here are absolute "M/Q/C/L x y" pairs only, so every even number is an x.
  let i = 0
  return d.replace(/-?\d+(\.\d+)?/g, (num) => (i++ % 2 === 0 ? String(r1(400 - Number(num))) : num))
}

/** The path plus its mirror image. */
export const both = (paths: string[]) => [...paths, ...paths.map(mirrorPath)]

function bezier(p: Pt[], t: number): Pt {
  const u = 1 - t
  const [p0, p1, p2, p3] = p
  return [
    u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
    u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
  ]
}

function normalAt(p: Pt[], t: number): Pt {
  const a = bezier(p, Math.max(0, t - 0.01))
  const b = bezier(p, Math.min(1, t + 0.01))
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const len = Math.hypot(dx, dy) || 1
  return [-dy / len, dx / len]
}

/**
 * A plume (like a feather) along a cubic Bézier spine, between t0 and t1,
 * with half-width given by `width(t)`.
 */
export function plume(spine: Pt[], width: (t: number) => number, t0 = 0, t1 = 1, steps = 28): string {
  const left: Pt[] = []
  const right: Pt[] = []
  for (let i = 0; i <= steps; i++) {
    const t = t0 + ((t1 - t0) * i) / steps
    const c = bezier(spine, t)
    const n = normalAt(spine, t)
    const w = width(t)
    left.push([c[0] + n[0] * w, c[1] + n[1] * w])
    right.push([c[0] - n[0] * w, c[1] - n[1] * w])
  }
  const pts = [...left, ...right.reverse()]
  return `M${pts.map(pt).join(' L')} Z`
}

/** A pointed tuft sticking out from the side of a plume at t. side: 1 or -1. */
export function plumeSpike(
  spine: Pt[],
  width: (t: number) => number,
  t: number,
  side: 1 | -1,
  length: number,
  sweep = 35,
  tuftWidth = 16,
  /** where the tuft grows from, as a fraction of the half-width (0 = spine) */
  baseFrac = 0.75,
  /** curl of the tuft's tip (see spike) */
  bend = 0,
): string {
  const c = bezier(spine, t)
  const n = normalAt(spine, t)
  const w = width(t) * baseFrac
  const base: Pt = [c[0] + n[0] * w * side, c[1] + n[1] * w * side]
  const outAngle = (Math.atan2(n[1] * side, n[0] * side) * 180) / Math.PI
  // lean the tuft toward the tip of the plume
  const a = bezier(spine, Math.max(0, t - 0.01))
  const b = bezier(spine, Math.min(1, t + 0.01))
  const along = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI
  const diff = ((along - outAngle + 540) % 360) - 180
  return spike(base, outAngle + Math.sign(diff) * sweep, length, tuftWidth, bend * Math.sign(diff) * side)
}

/**
 * A line running alongside the spine at `offset(t)` from it (for long, flowing
 * fur strands that follow the curve of a tail).
 */
export function alongCurve(spine: Pt[], offset: (t: number) => number, t0: number, t1: number, steps = 16): string {
  const pts: Pt[] = []
  for (let i = 0; i <= steps; i++) {
    const t = t0 + ((t1 - t0) * i) / steps
    const c = bezier(spine, t)
    const n = normalAt(spine, t)
    const o = offset(t)
    pts.push([c[0] + n[0] * o, c[1] + n[1] * o])
  }
  return `M${pts.map(pt).join(' L')}`
}

/** Small deterministic random numbers, so organic shapes look the same every load. */
export function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}
