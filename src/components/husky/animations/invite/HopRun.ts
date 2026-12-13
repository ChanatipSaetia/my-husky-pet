import type { Transition } from 'motion/react'
import { playYip } from '../../../../audio/sound'
import { HuskyAction } from '../HuskyAction'
import { HAPPY_TAIL, PADS_HIDDEN, PRIORITY, beingHandled, earsBack } from '../shared'
import type { HuskyPose, MotionInput } from '../types'

/** One lap: out to the left, across to the right, back to the middle. */
export const RUN_SECONDS = 5
/**
 * How far it runs to each side (SVG units). Less to the right, where the
 * tail already sticks out, so it stays on a phone screen.
 */
const LEFT = -95
const RIGHT = 55
/** One step of the trot (seconds): a front leg and the opposite hind paw lift together. */
const STEP = 0.2
/** It stands up off its haunches to run: the body rises this much (SVG units). */
const RISE = 18
/** Front leg length from the chest to the snow, so legs can stretch to stay on the ground. */
const FRONT_LEG = 74

/** The lap's runs as [start time, end time, from x, to x]; the gaps are quick turns. */
const RUNS: [number, number, number, number][] = [
  [0.07, 0.31, 0, LEFT],
  [0.37, 0.69, LEFT, RIGHT],
  [0.75, 0.97, RIGHT, 0],
]

/** Sampled finely enough (50 per second) for the stepping legs. */
const STEPS = RUN_SECONDS * 50
const TIMES = Array.from({ length: STEPS + 1 }, (_, k) => k / STEPS)

interface State {
  x: number
  /** running direction: -1 left, 1 right, 0 standing */
  dir: number
  /** how fast, 0..1: speeds up out of a start, slows into a turn */
  speed: number
  /** a little crouch before setting off, 0..1 */
  crouch: number
  /** standing up off its haunches, 0 (sitting) .. 1 (standing) */
  stand: number
}

/** Stands up just before the first run and sits back down after the last. */
function standAt(t: number) {
  const up = Math.min(1, Math.max(0, (t - 0.03) / 0.05))
  const down = Math.min(1, Math.max(0, (1 - t) / 0.04))
  const s = Math.min(up, down)
  return s * s * (3 - 2 * s)
}

function stateAt(t: number): State {
  for (const [t0, t1, x0, x1] of RUNS) {
    if (t >= t0 && t <= t1) {
      const u = (t - t0) / (t1 - t0)
      const eased = u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2
      return { x: x0 + (x1 - x0) * eased, dir: Math.sign(x1 - x0), speed: Math.sin(Math.PI * u), crouch: 0, stand: standAt(t) }
    }
  }
  const done = RUNS.filter(([, t1]) => t1 < t)
  const x = done.length ? done[done.length - 1][3] : 0
  // crouch just before the first run
  const crouch = t < 0.04 ? Math.sin((Math.PI * t) / 0.04) : 0
  return { x, dir: 0, speed: 0, crouch, stand: standAt(t) }
}

const round = (n: number) => Math.round(n * 100) / 100
const STATES = TIMES.map(stateAt)
/** Step wave: the lift of one diagonal pair (0..1), the other pair is half a step later. */
const lift = (t: number, offset: number) => Math.max(0, Math.sin(Math.PI * ((t * RUN_SECONDS) / STEP + offset)))
/** Legs step a little even when slow, so it never glides. */
const stepAmp = (s: State) => (s.dir === 0 ? 0 : Math.min(1, 0.35 + s.speed))
const sample = (f: (s: State, t: number) => number) => STATES.map((s, k) => round(f(s, TIMES[k])))

const X = sample((s) => s.x)
/** stands up, and the body bobs up on every step */
const BOB = sample(
  (s, t) => -s.stand * RISE - Math.abs(Math.sin((Math.PI * t * RUN_SECONDS) / STEP)) * 9 * stepAmp(s) + s.crouch * 6,
)
/** leans into the run */
const LEAN = sample((s) => s.dir * 7 * s.speed)
/** front legs stretch down to the snow as it stands, and step: left with the right hind paw */
const FRONT_STRETCH = sample((s) => round(1 + (s.stand * RISE) / FRONT_LEG))
const FRONT_A = sample((s, t) => -lift(t, 0) * 26 * stepAmp(s))
const FRONT_B = sample((s, t) => -lift(t, 1) * 26 * stepAmp(s))
/**
 * hind paws reach down toward the snow under the raised body (only as far as
 * they still overlap the haunch, so they never come loose), and step too
 */
const HIND_REACH = 12
const HIND_A = sample((s, t) => s.stand * HIND_REACH - lift(t, 0) * 14 * stepAmp(s))
const HIND_B = sample((s, t) => s.stand * HIND_REACH - lift(t, 1) * 14 * stepAmp(s))
/** head leads the way, nodding a little with the steps */
const HEAD_TURN = sample((s) => s.dir * 10 * Math.min(1, s.speed * 1.5))
const HEAD_X = sample((s) => s.dir * 8 * Math.min(1, s.speed * 1.5))
const HEAD_Y = sample((s, t) => Math.abs(Math.sin((Math.PI * t * RUN_SECONDS) / STEP)) * 3 * stepAmp(s) + s.crouch * 3)
/** squashes a little in the crouch, stretches a little when standing */
const SQUASH = sample((s) => 1 - s.crouch * 0.05 + s.stand * 0.03)

/**
 * Zoomies! It stands up off its haunches and trots around the snow: out to
 * the left, a quick turn, across to the right, back to the middle, then sits
 * down again. Legs step in a trot, the body bobs and leans into the run,
 * the head leads the way.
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
    // stops to enjoy it while I'm touching it
    return i.mood === 'inviting' && !beingHandled(i)
  }

  pose(): Partial<HuskyPose> {
    const lap = this.lap()
    return {
      root: { animate: { x: X, y: BOB, rotate: LEAN }, transition: lap },
      body: { animate: { scaleY: SQUASH, scaleX: 1 }, transition: lap },
      head: { animate: { rotate: HEAD_TURN, x: HEAD_X, y: HEAD_Y }, transition: lap },
      ...earsBack(0.7),
      tail: HAPPY_TAIL,
      leg: { animate: { rotate: 0, scaleY: FRONT_STRETCH, y: FRONT_A }, transition: lap },
      leg2: { animate: { scaleY: FRONT_STRETCH, y: FRONT_B }, transition: lap },
      hind: { animate: { y: HIND_A }, transition: lap },
      hind2: { animate: { y: HIND_B }, transition: lap },
      // set every part, so nothing from an invitation underneath shows through
      pads: PADS_HIDDEN,
      pads2: PADS_HIDDEN,
      eyes: 'happy',
      look: { x: 0, y: 0 },
    }
  }

  override onStart() {
    playYip()
  }
}
