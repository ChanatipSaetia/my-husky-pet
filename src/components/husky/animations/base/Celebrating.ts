import { HuskyAction } from '../HuskyAction'
import { HAPPY_TAIL, PRIORITY } from '../shared'
import type { EyeKind, MotionInput, PartMotion } from '../types'

const HOP: PartMotion['transition'] = { duration: 1.2, ease: 'easeInOut' }

/** After the 6th breath: happy head wiggle, paw hops, fast wag. */
export class Celebrating extends HuskyAction {
  readonly id = 'celebrating'
  readonly priority = PRIORITY.celebrating

  matches(i: MotionInput) {
    return i.mood === 'celebrating'
  }

  override head(): PartMotion {
    return {
      animate: { rotate: [0, -9, 9, -9, 9, -4, 0], y: [0, -16, -16, -16, -16, -10, 0] },
      transition: { duration: 2.2, ease: 'easeInOut' },
    }
  }

  override tail(): PartMotion {
    return HAPPY_TAIL
  }

  override leg(): PartMotion {
    return { animate: { rotate: 0, scaleY: 1, y: [0, -26, 0, -26, 0] }, transition: HOP }
  }

  override pads(): PartMotion {
    return { animate: { opacity: [0, 1, 0, 1, 0] }, transition: HOP }
  }

  override eyes(): EyeKind {
    return 'happy'
  }
}
