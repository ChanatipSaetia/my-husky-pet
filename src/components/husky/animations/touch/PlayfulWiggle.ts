import { playYip } from '../../../../audio/sound'
import { HuskyAction } from '../HuskyAction'
import { HAPPY_TAIL, PRIORITY, earsBack, loop, touching } from '../shared'
import type { HuskyPose, MotionInput } from '../types'

/** Fast rubbing: gets playful and excited: head bobbing, chest wiggling, tail going. */
export class PlayfulWiggle extends HuskyAction {
  readonly id = 'playful-wiggle'
  readonly priority = PRIORITY.gesture

  matches(i: MotionInput) {
    return touching(i, null, ['rub'])
  }

  pose(): Partial<HuskyPose> {
    return {
      // excited head bob and a wiggly chest (the whole husky stays in place)
      head: { animate: { rotate: [-5, 5], x: 0, y: [-2, -6] }, transition: loop(0.3, { repeatType: 'mirror' }) },
      body: { animate: { scaleX: [1, 1.03], scaleY: [1, 0.985] }, transition: loop(0.3, { repeatType: 'mirror' }) },
      ...earsBack(1),
      tail: HAPPY_TAIL,
      eyes: 'happy',
    }
  }

  override onStart() {
    playYip()
  }
}
