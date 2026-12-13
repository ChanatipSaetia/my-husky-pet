import type { Transition } from 'motion/react'
import { playYip } from '../../../../audio/sound'
import { HAPPY_TAIL, PRIORITY, beingHandled, earsBack, pawLift } from '../shared'
import { HuskyAction } from '../HuskyAction'
import type { HuskyPose, MotionInput } from '../types'

const TIMES = [0, 0.2, 0.4, 0.6, 0.8, 1]
const CYCLE: Transition = { duration: 1.3, times: TIMES, ease: 'easeInOut', repeat: Infinity, repeatDelay: 2.2 }

/** Two happy little hops in place, front paws bouncing, ears back with joy. */
export class Bounce extends HuskyAction {
  readonly id = 'bounce'
  readonly priority = PRIORITY.inviting
  override readonly group = 'invite'

  matches(i: MotionInput) {
    // stops to enjoy it while I'm touching it
    return i.mood === 'inviting' && !beingHandled(i)
  }

  pose(): Partial<HuskyPose> {
    return {
      root: { animate: { x: 0, rotate: 0, y: [0, -18, 0, -14, 0, 0] }, transition: CYCLE },
      body: { animate: { scaleY: [1, 1.03, 0.96, 1.03, 0.97, 1], scaleX: 1 }, transition: CYCLE },
      head: { animate: { rotate: 0, x: 0, y: [0, -4, 3, -4, 2, 0] }, transition: CYCLE },
      ...earsBack(0.5),
      tail: HAPPY_TAIL,
      ...pawLift([0, -8, 0, -6, 0, 0], TIMES, CYCLE),
      eyes: 'happy',
    }
  }

  override onStart() {
    playYip()
  }
}
