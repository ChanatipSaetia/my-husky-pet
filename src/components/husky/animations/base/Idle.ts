import { HuskyAction } from '../HuskyAction'
import { LEG_DOWN, PADS_HIDDEN, PRIORITY, calmTail } from '../shared'
import type { EyeKind, MotionInput, MouthKind, PartMotion } from '../types'

/**
 * The bottom layer: always active and sets every part, so the husky always
 * has a pose. Sitting calmly, breathing gently, eyes open, little smile.
 */
export class Idle extends HuskyAction {
  readonly id = 'idle'
  readonly priority = PRIORITY.idle

  matches() {
    return true
  }

  override body(): PartMotion {
    // gentle natural breathing when not in a session
    return {
      animate: { scaleY: [1, 1.025, 1], scaleX: [1, 1.01, 1] },
      transition: { duration: 4.5, repeat: Infinity, ease: 'easeInOut' },
    }
  }

  override head(): PartMotion {
    return { animate: { rotate: 0, y: 0 }, transition: { duration: 0.6, ease: 'easeOut' } }
  }

  override tail(): PartMotion {
    return calmTail(1.8)
  }

  override leg(): PartMotion {
    return LEG_DOWN
  }

  override pads(): PartMotion {
    return PADS_HIDDEN
  }

  override eyes(): EyeKind {
    return 'open'
  }

  /** The mouth only opens while the husky is actually making a sound. */
  override mouth(i: MotionInput): MouthKind {
    return i.speaking ?? 'smile'
  }
}
