import type { Transition } from 'motion/react'
import { HuskyAction } from '../HuskyAction'
import { HAPPY_TAIL, PRIORITY, beingHandled, pawLift } from '../shared'
import type { HuskyPose, MotionInput } from '../types'

const CYCLE: Transition = { duration: 3, ease: 'easeInOut', repeat: Infinity, repeatDelay: 1.5 }

/** Joyful invitation: head tilt, wagging tail, and a paw lifted toward me. */
export class PawLift extends HuskyAction {
  readonly id = 'paw-lift'
  readonly priority = PRIORITY.inviting
  override readonly group = 'invite'

  matches(i: MotionInput) {
    // stops to enjoy it while I'm touching it
    return i.mood === 'inviting' && !beingHandled(i)
  }

  pose(): Partial<HuskyPose> {
    return {
      head: { animate: { rotate: [0, 12, 12, 10, 12, 0], x: 0, y: [0, -4, -4, -4, -4, 0] }, transition: CYCLE },
      tail: HAPPY_TAIL,
      // lift straight up in place, hold it up (a little bob), then put it back down;
      // the pads show only while the paw is up
      ...pawLift([0, -28, -34, -30, -34, -30, -28, 0], [0, 0.14, 0.22, 0.4, 0.6, 0.78, 0.86, 1], CYCLE),
    }
  }
}
