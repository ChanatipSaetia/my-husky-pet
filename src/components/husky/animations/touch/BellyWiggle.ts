import { playWhine } from '../../../../audio/sound'
import { HuskyAction } from '../HuskyAction'
import { HAPPY_TAIL, PRIORITY, earsBack, loop, touching } from '../shared'
import type { HuskyPose, MotionInput } from '../types'

/**
 * Chest and belly rubs: a happy wiggle with a little whine.
 * (Rolling over onto its back is planned for later.)
 */
export class BellyWiggle extends HuskyAction {
  readonly id = 'belly-wiggle'
  readonly priority = PRIORITY.zone

  matches(i: MotionInput) {
    return touching(i, ['chest'], ['stroke', 'rub'])
  }

  pose(): Partial<HuskyPose> {
    return {
      // a happy wiggle of the chest and head (the whole husky stays in place)
      body: { animate: { scaleX: [1, 1.035], scaleY: [1, 0.98] }, transition: loop(0.34, { repeatType: 'mirror' }) },
      head: { animate: { rotate: [4, -4], x: 0, y: -4 }, transition: loop(0.34, { repeatType: 'mirror' }) },
      ...earsBack(0.7),
      tail: HAPPY_TAIL,
      eyes: 'happy',
    }
  }

  override onStart() {
    playWhine()
  }
}
