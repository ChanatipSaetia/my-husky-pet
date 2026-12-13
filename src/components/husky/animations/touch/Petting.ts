import { HuskyAction } from '../HuskyAction'
import { HAPPY_TAIL, LEG_DOWN, PADS_HIDDEN, PRIORITY, calmTail, isPetting, spring } from '../shared'
import type { HuskyPose, MotionInput } from '../types'

/**
 * Being touched (any press, any body part): leans its head toward my hand,
 * eyes close happily, tail wags. Puts the paw down if it was begging.
 * More specific reactions layer on top of this.
 */
export class Petting extends HuskyAction {
  readonly id = 'petting'
  readonly priority = PRIORITY.petting
  override readonly soft = true

  matches(i: MotionInput) {
    return isPetting(i)
  }

  pose(i: MotionInput): Partial<HuskyPose> {
    return {
      head: { animate: { rotate: i.look.x * 8, x: 0, y: -3 }, transition: spring },
      // during the session, only a gentle wag
      tail: i.mood === 'breathing' ? calmTail(0.9, 6) : HAPPY_TAIL,
      leg: LEG_DOWN,
      pads: PADS_HIDDEN,
      eyes: 'happy',
    }
  }
}
