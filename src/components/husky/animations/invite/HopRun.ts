import type { Transition } from 'motion/react'
import { playYip } from '../../../../audio/sound'
import { HuskyAction } from '../HuskyAction'
import { HAPPY_TAIL, PADS_HIDDEN, PRIORITY, earsBack } from '../shared'
import type { HuskyPose, MotionInput } from '../types'

/** One lap: out to the left, across to the right, back to the middle. */
export const RUN_SECONDS = 4.4
/**
 * How far it runs to each side (SVG units). Less to the right, where the
 * tail already sticks out, so it stays on a phone screen.
 */
const LEFT = -95
const RIGHT = 65
const HOP = 16

/** The lap's legs as [start time, end time, from x, to x]; gaps are little pauses to turn. */
const LEGS: [number, number, number, number][] = [
  [0.06, 0.3, 0, LEFT],
  [0.36, 0.7, LEFT, RIGHT],
  [0.76, 1, RIGHT, 0],
]

const STEPS = 66
const TIMES = Array.from({ length: STEPS + 1 }, (_, k) => k / STEPS)

/** Where in the lap we are at time t: x, running direction (-1, 0, 1) and hop height (0..1). */
function at(t: number) {
  for (const [t0, t1, x0, x1] of LEGS) {
    if (t >= t0 && t <= t1) {
      const u = (t - t0) / (t1 - t0)
      const eased = u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2
      const hops = Math.round(((t1 - t0) * STEPS) / 3.5)
      return { x: x0 + (x1 - x0) * eased, dir: Math.sign(x1 - x0), hop: Math.abs(Math.sin(Math.PI * hops * u)) }
    }
  }
  // pausing to turn: stay where the last leg ended
  const done = LEGS.filter(([, t1]) => t1 < t)
  return { x: done.length ? done[done.length - 1][3] : 0, dir: 0, hop: 0 }
}

const sample = (f: (s: ReturnType<typeof at>) => number) => TIMES.map((t) => Math.round(f(at(t)) * 100) / 100)

const X = sample((s) => s.x)
const Y = sample((s) => -s.hop * HOP)
const LEAN = sample((s) => s.dir * 6 * Math.min(1, s.hop * 3 + 0.4))
const HEAD_TURN = sample((s) => s.dir * 9)
const STRETCH = sample((s) => 1 + s.hop * 0.05 - (s.dir !== 0 && s.hop < 0.25 ? 0.04 : 0))
const PAW = sample((s) => -s.hop * 9)

/**
 * Zoomies! A bouncy hop-run across the snow: out to one side, across to the
 * other and back to the middle, leaning into each turn, ears back, tail going.
 * Runs as one of the invitations (repeating).
 */
export class HopRun extends HuskyAction {
  readonly id: string = 'hop-run'
  readonly priority: number = PRIORITY.inviting
  override readonly group: string | undefined = 'invite'

  /** One lap, or repeating with a rest in between. */
  protected lap(): Transition {
    return { duration: RUN_SECONDS, times: TIMES, ease: 'linear', repeat: Infinity, repeatDelay: 1.6 }
  }

  matches(i: MotionInput) {
    return i.mood === 'inviting'
  }

  pose(): Partial<HuskyPose> {
    const lap = this.lap()
    return {
      root: { animate: { x: X, y: Y, rotate: LEAN }, transition: lap },
      body: { animate: { scaleY: STRETCH, scaleX: 1 }, transition: lap },
      head: { animate: { rotate: HEAD_TURN, x: HEAD_TURN.map((r) => r * 0.6), y: 0 }, transition: lap },
      ...earsBack(0.8),
      tail: HAPPY_TAIL,
      leg: { animate: { rotate: 0, scaleY: 1, y: PAW }, transition: lap },
      // set every part, so nothing from an invitation underneath shows through
      pads: PADS_HIDDEN,
      eyes: 'happy',
      look: { x: 0, y: 0 },
    }
  }

  override onStart() {
    playYip()
  }
}
