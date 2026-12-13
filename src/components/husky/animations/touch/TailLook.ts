import { HuskyAction } from '../HuskyAction'
import { PRIORITY, loop, spring, touching } from '../shared'
import type { HuskyPose, MotionInput } from '../types'

/** Touching near the tail: looks back at it, delighted, and wags extra hard. */
export class TailLook extends HuskyAction {
  readonly id = 'tail-look'
  readonly priority = PRIORITY.zone

  matches(i: MotionInput) {
    return touching(i, ['tail'], ['tap', 'hold', 'stroke', 'rub'])
  }

  pose(): Partial<HuskyPose> {
    return {
      head: { animate: { rotate: 13, x: 12, y: 2 }, transition: spring },
      tail: { animate: { rotate: [-18, 14] }, transition: loop(0.16, { repeatType: 'mirror' }) },
      eyes: 'open',
      look: { x: 1, y: 0.8 },
    }
  }
}
