import { HuskyAction } from '../HuskyAction'
import { PRIORITY, earsBack, spring, touching } from '../shared'
import type { HuskyPose, MotionInput } from '../types'

/**
 * Slow strokes: the husky melts into my hand. The longer I stroke, the
 * further it leans, ears go back and its eyes close peacefully.
 */
export class Melt extends HuskyAction {
  readonly id = 'melt'
  readonly priority = PRIORITY.gesture
  override readonly soft = true

  matches(i: MotionInput) {
    return touching(i, null, ['stroke'])
  }

  pose(i: MotionInput): Partial<HuskyPose> {
    const deep = i.touch?.long ?? false
    return {
      head: { animate: { rotate: i.look.x * (deep ? 14 : 10), x: i.look.x * 3, y: deep ? 5 : 0 }, transition: spring },
      ...earsBack(deep ? 1 : 0.6),
      body: { animate: { scaleY: deep ? 0.97 : 1, scaleX: deep ? 1.02 : 1 }, transition: { duration: 1.5, ease: 'easeInOut' } },
      eyes: deep ? ('calm') : ('happy'),
    }
  }
}
