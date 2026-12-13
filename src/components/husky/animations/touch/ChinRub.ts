import { playSigh } from '../../../../audio/sound'
import { HuskyAction } from '../HuskyAction'
import { PRIORITY, earsBack, spring, touching } from '../shared'
import type { HuskyPose, MotionInput } from '../types'

/** Chin and cheek rubs: lifts its chin up in bliss, eyes closed, a contented sigh. */
export class ChinRub extends HuskyAction {
  readonly id = 'chin-rub'
  readonly priority = PRIORITY.zone
  override readonly soft = true

  matches(i: MotionInput) {
    return touching(i, ['chin'], ['stroke', 'rub', 'hold'])
  }

  pose(i: MotionInput): Partial<HuskyPose> {
    return {
      head: { animate: { rotate: i.look.x * 5, x: 0, y: -12 }, transition: spring },
      ...earsBack(0.5),
      eyes: 'calm',
    }
  }

  override onStart() {
    playSigh()
  }
}
