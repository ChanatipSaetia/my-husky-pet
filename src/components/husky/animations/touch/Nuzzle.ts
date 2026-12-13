import { playSigh } from '../../../../audio/sound'
import { HuskyAction } from '../HuskyAction'
import { PRIORITY, calmTail, earsBack, touching } from '../shared'
import type { HuskyPose, MotionInput } from '../types'

/**
 * Press and hold still: nuzzles its head into my hand and goes quiet and
 * content, with a happy sigh.
 */
export class Nuzzle extends HuskyAction {
  readonly id = 'nuzzle'
  readonly priority = PRIORITY.gesture
  override readonly soft = true

  matches(i: MotionInput) {
    return touching(i, null, ['hold'])
  }

  pose(i: MotionInput): Partial<HuskyPose> {
    const side = i.look.x >= 0 ? 1 : -1
    return {
      head: {
        animate: { rotate: side * 12, x: side * 8, y: 6 },
        transition: { type: 'spring', stiffness: 50, damping: 14 },
      },
      ...earsBack(0.8),
      tail: calmTail(1.2, 5),
      eyes: 'calm',
    }
  }

  override onStart() {
    playSigh()
  }
}
