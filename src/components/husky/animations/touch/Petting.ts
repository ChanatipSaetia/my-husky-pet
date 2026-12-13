import { HuskyAction } from '../HuskyAction'
import { HAPPY_TAIL, LEG_DOWN, PADS_HIDDEN, PRIORITY } from '../shared'
import type { EyeKind, MotionInput, PartMotion } from '../types'

/**
 * Being stroked: leans its head toward my hand, eyes close happily, fast wag.
 * Puts the paw down if it was begging.
 */
export class Petting extends HuskyAction {
  readonly id = 'petting'
  readonly priority = PRIORITY.petting

  matches(i: MotionInput) {
    return i.petting
  }

  override head(i: MotionInput): PartMotion {
    return {
      animate: { rotate: i.lookX * 8, y: -3 },
      transition: { type: 'spring', stiffness: 120, damping: 14 },
    }
  }

  override tail(): PartMotion {
    return HAPPY_TAIL
  }

  override leg(): PartMotion {
    return LEG_DOWN
  }

  override pads(): PartMotion {
    return PADS_HIDDEN
  }

  override eyes(): EyeKind {
    return 'happy'
  }
}
