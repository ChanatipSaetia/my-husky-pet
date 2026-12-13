import { HuskyAction } from '../HuskyAction'
import { HAPPY_TAIL, PRIORITY, earsBack } from '../shared'
import type { HuskyPose, MotionInput, PartMotion } from '../types'

const HOP: PartMotion['transition'] = { duration: 1.2, ease: 'easeInOut' }

/** After the 6th breath: happy head wiggle, paw hops, fast wag. */
export class Celebrating extends HuskyAction {
  readonly id = 'celebrating'
  readonly priority = PRIORITY.celebrating
  override readonly soft = true

  matches(i: MotionInput) {
    return i.mood === 'celebrating'
  }

  pose(): Partial<HuskyPose> {
    return {
      head: {
        animate: { rotate: [0, -9, 9, -9, 9, -4, 0], x: 0, y: [0, -16, -16, -16, -16, -10, 0] },
        transition: { duration: 2.2, ease: 'easeInOut' },
      },
      ...earsBack(0.6),
      tail: HAPPY_TAIL,
      leg: { animate: { rotate: 0, scaleY: 1, y: [0, -26, 0, -26, 0] }, transition: HOP },
      pads: { animate: { opacity: [0, 1, 0, 1, 0] }, transition: HOP },
      eyes: 'happy',
    }
  }
}
