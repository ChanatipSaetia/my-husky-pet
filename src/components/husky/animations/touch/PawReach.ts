import { HuskyAction } from '../HuskyAction'
import { HAPPY_TAIL, PRIORITY, earsPerked } from '../shared'
import type { HuskyPose, MotionInput, PartMotion } from '../types'

/** The two front legs: x of each leg, and where its paw rests (SVG units). */
const LEFT_LEG = 178
const RIGHT_LEG = 222
const PAW_Y = 332
/** How high the paw lifts (always enough to show its pads, never off the body). */
const MIN_LIFT = 26
const MAX_LIFT = 78

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n))
const follow = { type: 'spring' as const, stiffness: 170, damping: 18 }

/**
 * My hand over a front paw (mouse hovering or finger touching): the husky
 * lifts that paw and reaches it toward my hand, following it up and down and
 * a little side to side, pads showing, looking down at it.
 */
export class PawReach extends HuskyAction {
  readonly id = 'paw-reach'
  readonly priority = PRIORITY.pawReach

  matches(i: MotionInput) {
    return i.pointer?.zone === 'paw'
  }

  pose(i: MotionInput): Partial<HuskyPose> {
    const p = i.pointer!
    const left = p.x < (LEFT_LEG + RIGHT_LEG) / 2
    const cx = left ? LEFT_LEG : RIGHT_LEG
    const lift = clamp(PAW_Y - p.y, MIN_LIFT, MAX_LIFT)
    // rotating about the top of the leg: a negative angle swings the paw to the right
    const swing = -clamp((p.x - cx) * 0.4, -16, 16)
    const leg: PartMotion = { animate: { rotate: swing, scaleY: 1, y: -lift }, transition: follow }
    const pads: PartMotion = { animate: { opacity: 1 }, transition: { duration: 0.15 } }
    const down: PartMotion = { animate: { rotate: 0, scaleY: 1, y: 0 }, transition: follow }
    const hidden: PartMotion = { animate: { opacity: 0 }, transition: { duration: 0.15 } }
    return {
      ...(left ? { leg, pads, leg2: down, pads2: hidden } : { leg: down, pads: hidden, leg2: leg, pads2: pads }),
      // tilts its head and looks down at the paw
      head: { animate: { rotate: left ? -6 : 6, x: 0, y: 2 }, transition: follow },
      ...earsPerked(),
      tail: HAPPY_TAIL,
      eyes: 'open',
      look: { x: left ? -0.35 : 0.35, y: 1 },
    }
  }
}
