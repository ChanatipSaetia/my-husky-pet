import { HuskyAction } from '../HuskyAction'
import { PRIORITY, calmTail, earsPerked } from '../shared'
import type { HuskyPose, MotionInput } from '../types'

/**
 * A mouse is over the husky (not pressing): it notices me. Eyes and head
 * follow the cursor, ears perk up, the tail sways a little faster.
 */
export class Notice extends HuskyAction {
  readonly id = 'notice'
  readonly priority = PRIORITY.notice
  override readonly soft = true

  matches(i: MotionInput) {
    return i.hovering && i.touch === null
  }

  pose(i: MotionInput): Partial<HuskyPose> {
    return {
      head: {
        animate: { rotate: i.look.x * 6, x: i.look.x * 4, y: -2 + i.look.y * 3 },
        transition: { type: 'spring', stiffness: 90, damping: 16 },
      },
      ...earsPerked(),
      tail: calmTail(0.6, 6),
      eyes: 'open',
      look: i.look,
    }
  }
}
