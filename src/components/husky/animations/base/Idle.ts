import { HuskyAction } from '../HuskyAction'
import { EAR_REST, LEG_DOWN, PADS_HIDDEN, PRIORITY, SETTLE, calmTail } from '../shared'
import type { HuskyPose, MotionInput } from '../types'

/**
 * The bottom layer: always active and sets every part, so the husky always
 * has a pose. Sitting calmly, breathing gently, eyes open, little smile.
 */
export class Idle extends HuskyAction {
  readonly id = 'idle'
  readonly priority = PRIORITY.idle
  override readonly soft = true

  matches() {
    return true
  }

  pose(i: MotionInput): HuskyPose {
    return {
      root: { animate: { x: 0, y: 0, rotate: 0 }, transition: SETTLE },
      // gentle natural breathing when not in a session
      body: {
        animate: { scaleY: [1, 1.025, 1], scaleX: [1, 1.01, 1] },
        transition: { duration: 4.5, repeat: Infinity, ease: 'easeInOut' },
      },
      head: { animate: { rotate: 0, x: 0, y: 0 }, transition: { duration: 0.6, ease: 'easeOut' } },
      earL: EAR_REST,
      earR: EAR_REST,
      tail: calmTail(1.8),
      leg: LEG_DOWN,
      pads: PADS_HIDDEN,
      leg2: { animate: { rotate: 0, y: 0, scaleY: 1 }, transition: SETTLE },
      pads2: PADS_HIDDEN,
      hind: { animate: { y: 0 }, transition: SETTLE },
      hind2: { animate: { y: 0 }, transition: SETTLE },
      eyes: 'open',
      look: { x: 0, y: 0 },
      // the mouth only opens while the husky is actually making a sound
      mouth: i.speaking ?? 'smile',
    }
  }
}
