import type { Transition } from 'motion/react'
import { HuskyAction } from '../HuskyAction'
import { PRIORITY, TAP_SECONDS, earsPerked, pawLift, spring, touching } from '../shared'
import type { HuskyPose, MotionInput } from '../types'

const Y = [0, -30, -22, -30, -22, -30, -30, 0]
const TIMES = [0, 0.18, 0.32, 0.46, 0.6, 0.74, 0.86, 1]

/**
 * Touching a paw: it gives me its paw, like shaking hands, with a few little
 * up-and-down shakes. Holding keeps the paw up in my hand.
 */
export class PawShake extends HuskyAction {
  readonly id = 'paw-shake'
  readonly priority = PRIORITY.zone

  matches(i: MotionInput) {
    return touching(i, ['paw'], ['tap', 'hold'])
  }

  pose(i: MotionInput): Partial<HuskyPose> {
    const holding = i.touch?.gesture === 'hold'
    const transition: Transition = holding
      ? { duration: 2.4, ease: 'easeInOut', repeat: Infinity }
      : { duration: TAP_SECONDS - 0.1, ease: 'easeInOut' }
    return {
      head: { animate: { rotate: -10, x: 0, y: -3 }, transition: spring },
      ...earsPerked(),
      ...(holding
        ? pawLift([-30, -22, -30, -26, -30], [0, 0.25, 0.5, 0.75, 1], transition)
        : pawLift(Y, TIMES, transition)),
      eyes: 'happy',
    }
  }
}
