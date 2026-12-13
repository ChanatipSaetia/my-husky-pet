import type { Transition } from 'motion/react'
import { HuskyAction } from '../HuskyAction'
import { PRIORITY, touching } from '../shared'
import type { HuskyPose, MotionInput } from '../types'

const TWITCH: Transition = { duration: 0.7, times: [0, 0.15, 0.35, 0.55, 1], ease: 'easeInOut' }

/** Tap on the head: the ear on that side twitches, flick-flick. */
export class EarTwitch extends HuskyAction {
  readonly id = 'ear-twitch'
  readonly priority = PRIORITY.tap
  override readonly group = 'tap'
  override readonly weight = 4
  override readonly soft = true

  matches(i: MotionInput) {
    return touching(i, ['head'], ['tap'])
  }

  pose(i: MotionInput): Partial<HuskyPose> {
    const left = i.look.x < 0
    const twitch = (dir: number) => ({
      animate: { rotate: [0, dir * 16, 0, dir * 10, 0], scaleY: [1, 0.9, 1, 0.94, 1] },
      transition: TWITCH,
    })
    return left ? { earL: twitch(-1) } : { earR: twitch(1) }
  }
}
