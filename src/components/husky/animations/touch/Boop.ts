import { playSneeze } from '../../../../audio/sound'
import { HuskyAction } from '../HuskyAction'
import { PRIORITY, TAP_SECONDS, earsPerked, touching } from '../shared'
import type { HuskyPose, MotionInput } from '../types'

/**
 * Boop on the nose: goes cross-eyed, then a tiny sneeze. Always happens on a
 * nose tap (not part of the random "tap" group), above the other tap reactions.
 */
export class Boop extends HuskyAction {
  readonly id = 'boop'
  readonly priority = PRIORITY.boop

  matches(i: MotionInput) {
    return touching(i, ['nose'], ['tap'])
  }

  pose(i: MotionInput): Partial<HuskyPose> {
    return {
      head: {
        animate: { rotate: 0, x: 0, y: [0, -6, -6, 7, 0] },
        transition: { duration: TAP_SECONDS - 0.2, times: [0, 0.12, 0.36, 0.48, 1], ease: 'easeInOut' },
      },
      ...earsPerked(),
      eyes: i.speaking === 'sneeze' ? ('squeeze') : ('crossed'),
    }
  }

  override onStart() {
    window.setTimeout(playSneeze, 480)
  }
}
