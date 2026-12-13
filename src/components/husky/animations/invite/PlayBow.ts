import type { Transition } from 'motion/react'
import { playYip } from '../../../../audio/sound'
import { HuskyAction } from '../HuskyAction'
import { PRIORITY, beingHandled, earsPerked, loop } from '../shared'
import type { HuskyPose, MotionInput } from '../types'

const TIMES = [0, 0.15, 0.3, 0.5, 0.7, 0.85, 1]
const CYCLE: Transition = { duration: 3.2, times: TIMES, ease: 'easeInOut', repeat: Infinity, repeatDelay: 1.4 }

/**
 * The classic "let's play!" bow: front end drops low, head down between the
 * paws, tail up high and wagging, then pops back up.
 */
export class PlayBow extends HuskyAction {
  readonly id = 'play-bow'
  readonly priority = PRIORITY.inviting
  override readonly group = 'invite'

  matches(i: MotionInput) {
    // stops to enjoy it while I'm touching it
    return i.mood === 'inviting' && !beingHandled(i)
  }

  pose(): Partial<HuskyPose> {
    return {
      body: { animate: { scaleY: [1, 0.88, 0.88, 0.89, 0.88, 0.88, 1], scaleX: [1, 1.05, 1.05, 1.05, 1.05, 1.05, 1] }, transition: CYCLE },
      head: {
        animate: { rotate: [0, -4, -6, -2, -6, -4, 0], x: 0, y: [0, 36, 38, 34, 38, 36, 0] },
        transition: CYCLE,
      },
      ...earsPerked(),
      // tail raised high, wagging fast
      tail: { animate: { rotate: [-24, -10] }, transition: loop(0.2, { repeatType: 'mirror' }) },
      // eyes up at me from down low
      look: { x: 0, y: -0.8 },
    }
  }

  override onStart() {
    playYip()
  }
}
