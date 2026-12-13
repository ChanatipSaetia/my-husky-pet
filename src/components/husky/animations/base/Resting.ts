import { HuskyAction } from '../HuskyAction'
import { PRIORITY } from '../shared'
import type { EyeKind, MotionInput, PartMotion } from '../types'

/** After a session: head settles low, eyes softly closed. */
export class Resting extends HuskyAction {
  readonly id = 'resting'
  readonly priority = PRIORITY.resting

  matches(i: MotionInput) {
    return i.mood === 'resting'
  }

  override head(): PartMotion {
    return { animate: { rotate: 0, y: 5 }, transition: { duration: 1.6, ease: 'easeInOut' } }
  }

  override eyes(): EyeKind {
    return 'calm'
  }
}
