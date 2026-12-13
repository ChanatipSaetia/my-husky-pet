import { HuskyAction } from '../HuskyAction'
import { PRIORITY } from '../shared'
import type { HuskyPose, MotionInput } from '../types'

/** After a session: head settles low, eyes softly closed. */
export class Resting extends HuskyAction {
  readonly id = 'resting'
  readonly priority = PRIORITY.resting
  override readonly soft = true

  matches(i: MotionInput) {
    return i.mood === 'resting'
  }

  pose(): Partial<HuskyPose> {
    return {
      head: { animate: { rotate: 0, x: 0, y: 5 }, transition: { duration: 1.6, ease: 'easeInOut' } },
      eyes: 'calm',
    }
  }
}
