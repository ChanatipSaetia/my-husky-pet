import { playYip } from '../../../../audio/sound'
import { HuskyAction } from '../HuskyAction'
import { HAPPY_TAIL, PRIORITY, earsBack, loop, touching } from '../shared'
import type { HuskyPose, MotionInput } from '../types'

/** Fast rubbing: gets playful and excited, wiggling all over. */
export class PlayfulWiggle extends HuskyAction {
  readonly id = 'playful-wiggle'
  readonly priority = PRIORITY.gesture

  matches(i: MotionInput) {
    return touching(i, null, ['rub'])
  }

  pose(): Partial<HuskyPose> {
    return {
      root: { animate: { x: 0, y: 0, rotate: [-3, 3] }, transition: loop(0.18, { repeatType: 'mirror' }) },
      head: { animate: { rotate: [-5, 5], x: 0, y: [-2, -6] }, transition: loop(0.25, { repeatType: 'mirror' }) },
      ...earsBack(1),
      tail: HAPPY_TAIL,
      eyes: 'happy',
    }
  }

  override onStart() {
    playYip()
  }
}
