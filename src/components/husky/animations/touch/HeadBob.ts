import { playYip } from '../../../../audio/sound'
import { HuskyAction } from '../HuskyAction'
import { HAPPY_TAIL, PRIORITY, touching } from '../shared'
import type { HuskyPose, MotionInput } from '../types'

/** Tap anywhere: a quick happy nod and a yip. */
export class HeadBob extends HuskyAction {
  readonly id = 'head-bob'
  readonly priority = PRIORITY.tap
  override readonly group = 'tap'

  matches(i: MotionInput) {
    return touching(i, null, ['tap'])
  }

  pose(): Partial<HuskyPose> {
    return {
      head: {
        animate: { rotate: [0, 4, 0, -3, 0], x: 0, y: [0, 8, 0, 5, 0] },
        transition: { duration: 0.8, ease: 'easeInOut' },
      },
      tail: HAPPY_TAIL,
      eyes: 'happy',
    }
  }

  override onStart() {
    playYip()
  }
}
