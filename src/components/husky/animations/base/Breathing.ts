import { HuskyAction } from '../HuskyAction'
import { PRIORITY, breathTransition, calmTail, isInhaled } from '../shared'
import type { HuskyPose, MotionInput, PartName } from '../types'

/**
 * 4-7-8 breathing guide: the chest fills and the head rises on the in-breath.
 * The body is locked so no touch reaction can break the breathing rhythm.
 */
export class Breathing extends HuskyAction {
  readonly id = 'breathing'
  readonly priority = PRIORITY.breathing
  override readonly soft = true
  override readonly locks: readonly PartName[] = ['body', 'root']

  matches(i: MotionInput) {
    return i.mood === 'breathing'
  }

  pose(i: MotionInput): Partial<HuskyPose> {
    const up = isInhaled(i.breathPhase)
    return {
      root: { animate: { x: 0, y: 0, rotate: 0 }, transition: { duration: 0.5 } },
      body: { animate: { scaleY: up ? 1.08 : 1, scaleX: up ? 1.05 : 1 }, transition: breathTransition(i) },
      head: { animate: { rotate: 0, x: 0, y: up ? -14 : 0 }, transition: breathTransition(i) },
      tail: calmTail(3),
      eyes: 'calm',
    }
  }
}
