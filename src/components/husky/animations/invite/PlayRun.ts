import type { Transition } from 'motion/react'
import { PRIORITY, beingHandled } from '../shared'
import type { MotionInput } from '../types'
import { HopRun, RUN_SECONDS } from './HopRun'

/**
 * The same hop-run, when I press "Let's play": one lap, above the
 * invitations and moods (touch reactions can still join in).
 */
export class PlayRun extends HopRun {
  override readonly id = 'play-run'
  override readonly priority = PRIORITY.play
  override readonly group = undefined

  protected override lap(): Transition {
    return { ...super.lap(), repeat: 0, repeatDelay: 0, duration: RUN_SECONDS }
  }

  override matches(i: MotionInput) {
    return i.playing && i.mood !== 'breathing' && !beingHandled(i)
  }
}
