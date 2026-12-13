import { HuskyAction } from '../HuskyAction'
import { PRIORITY, calmTail, earsPerked, touching } from '../shared'
import type { HuskyPose, MotionInput } from '../types'

/** Tap anywhere: a soft happy squint, ears up, a little faster wag. */
export class HappyBlink extends HuskyAction {
  readonly id = 'happy-blink'
  readonly priority = PRIORITY.tap
  override readonly group = 'tap'
  override readonly soft = true

  matches(i: MotionInput) {
    return touching(i, null, ['tap'])
  }

  pose(): Partial<HuskyPose> {
    return {
      ...earsPerked(),
      tail: calmTail(0.5, 6),
      eyes: 'happy',
    }
  }
}
