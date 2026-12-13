import { HuskyAction } from '../HuskyAction'
import { PRIORITY, breathTransition, calmTail, isInhaled } from '../shared'
import type { EyeKind, MotionInput, PartMotion } from '../types'

/** 4-7-8 breathing guide: the chest fills and the head rises on the in-breath. */
export class Breathing extends HuskyAction {
  readonly id = 'breathing'
  readonly priority = PRIORITY.breathing

  matches(i: MotionInput) {
    return i.mood === 'breathing'
  }

  override body(i: MotionInput): PartMotion {
    const up = isInhaled(i.breathPhase)
    return {
      animate: { scaleY: up ? 1.08 : 1, scaleX: up ? 1.05 : 1 },
      transition: breathTransition(i),
    }
  }

  override head(i: MotionInput): PartMotion {
    return { animate: { rotate: 0, y: isInhaled(i.breathPhase) ? -14 : 0 }, transition: breathTransition(i) }
  }

  override tail(): PartMotion {
    return calmTail(3)
  }

  override eyes(): EyeKind {
    return 'calm'
  }
}
