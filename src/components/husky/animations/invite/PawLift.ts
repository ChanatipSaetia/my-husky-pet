import type { Transition } from 'motion/react'
import { HuskyAction } from '../HuskyAction'
import { HAPPY_TAIL, PRIORITY } from '../shared'
import type { MotionInput, PartMotion } from '../types'

/**
 * Begging paw lift. The leg and its pads share these keyframe times, so the
 * pads appear only once the paw is up and vanish before it touches down.
 */
const LIFT_TIMES = [0, 0.14, 0.22, 0.4, 0.6, 0.78, 0.86, 1]
const LIFT_Y = [0, -28, -34, -30, -34, -30, -28, 0]
const LIFT_PADS = [0, 0, 1, 1, 1, 1, 0, 0]
const LIFT_TRANSITION: Transition = {
  duration: 3,
  times: LIFT_TIMES,
  ease: 'easeInOut',
  repeat: Infinity,
  repeatDelay: 1.5,
}

/** Joyful invitation: head tilt, wagging tail, and a paw lifted toward me. */
export class PawLift extends HuskyAction {
  readonly id = 'paw-lift'
  readonly priority = PRIORITY.inviting

  matches(i: MotionInput) {
    return i.mood === 'inviting'
  }

  override head(): PartMotion {
    return {
      animate: { rotate: [0, 12, 12, 10, 12, 0], y: [0, -4, -4, -4, -4, 0] },
      transition: { duration: 3, ease: 'easeInOut', repeat: Infinity, repeatDelay: 1.5 },
    }
  }

  override tail(): PartMotion {
    return HAPPY_TAIL
  }

  /** Lift straight up in place, hold it up (a little bob), then put it back down. */
  override leg(): PartMotion {
    return { animate: { rotate: 0, scaleY: 1, y: LIFT_Y }, transition: LIFT_TRANSITION }
  }

  override pads(): PartMotion {
    return { animate: { opacity: LIFT_PADS }, transition: LIFT_TRANSITION }
  }
}
