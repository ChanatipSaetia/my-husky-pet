import type { Transition } from 'motion/react'
import { playWoo } from '../../../../audio/sound'
import { HuskyAction } from '../HuskyAction'
import { PRIORITY, beingHandled, calmTail } from '../shared'
import type { HuskyPose, MotionInput } from '../types'

const TIMES = [0, 0.15, 0.4, 0.55, 0.85, 1]
const CYCLE: Transition = { duration: 3.4, times: TIMES, ease: 'easeInOut', repeat: Infinity, repeatDelay: 1 }

/**
 * Curious head tilt, one way then the other, like asking a question
 * ("woo?"). The ear on the high side perks up.
 */
export class HeadTiltWoo extends HuskyAction {
  readonly id = 'head-tilt-woo'
  readonly priority = PRIORITY.inviting
  override readonly group = 'invite'

  matches(i: MotionInput) {
    // stops to enjoy it while I'm touching it
    return i.mood === 'inviting' && !beingHandled(i)
  }

  pose(): Partial<HuskyPose> {
    return {
      head: { animate: { rotate: [0, -15, -15, 0, 15, 0], x: 0, y: [0, -3, -3, 0, -3, 0] }, transition: CYCLE },
      earL: { animate: { rotate: [0, -6, -6, 0, 8, 0], scaleY: [1, 0.94, 0.94, 1, 1.1, 1] }, transition: CYCLE },
      earR: { animate: { rotate: [0, -8, -8, 0, 6, 0], scaleY: [1, 1.1, 1.1, 1, 0.94, 1] }, transition: CYCLE },
      tail: calmTail(0.45, 7),
      look: { x: 0, y: -0.3 },
    }
  }

  override onStart() {
    playWoo()
  }
}
