import { HuskyAction } from '../HuskyAction'
import { PRIORITY, earsBack, loop, spring, touching } from '../shared'
import type { HuskyPose, MotionInput } from '../types'

/**
 * Scratching the head and behind the ears: leans into my hand, ears flat
 * with joy, eyes squeezed happy, and a back paw thumps the snow.
 */
export class HeadScratch extends HuskyAction {
  readonly id = 'head-scratch'
  readonly priority = PRIORITY.zone
  override readonly soft = true

  matches(i: MotionInput) {
    return touching(i, ['head'], ['stroke', 'rub', 'hold'])
  }

  pose(i: MotionInput): Partial<HuskyPose> {
    return {
      head: { animate: { rotate: i.look.x * 12, x: i.look.x * 4, y: 3 }, transition: spring },
      ...earsBack(1),
      // no thumping during the breathing session
      ...(i.mood === 'breathing' ? {} : { hind: { animate: { y: [0, -8, 0] }, transition: loop(0.3) } }),
      eyes: 'happy',
    }
  }
}
