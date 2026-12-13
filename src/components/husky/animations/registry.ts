import type { HuskyAction } from './HuskyAction'
import { Breathing } from './base/Breathing'
import { Celebrating } from './base/Celebrating'
import { Idle } from './base/Idle'
import { Resting } from './base/Resting'
import { PawLift } from './invite/PawLift'
import { Petting } from './touch/Petting'
import type { HuskyPose, MotionInput, PartName } from './types'

const IDLE = new Idle()

/** Every action the husky knows. Add new ones here. */
const ACTIONS: HuskyAction[] = [new Celebrating(), new Petting(), new Breathing(), new PawLift(), new Resting()]

/** Highest priority first. */
const ORDERED = [...ACTIONS].sort((a, b) => b.priority - a.priority)

const PARTS: PartName[] = ['body', 'head', 'tail', 'leg', 'pads', 'eyes', 'mouth']

/** The actions active for this input, highest priority first (Idle not included). */
export function activeActions(i: MotionInput): HuskyAction[] {
  return ORDERED.filter((a) => a.matches(i))
}

/**
 * Work out the whole pose: each part comes from the highest-priority active
 * action that sets it, falling back to Idle.
 */
export function resolvePose(i: MotionInput): HuskyPose {
  const active = activeActions(i)
  const pick = <K extends PartName>(part: K): HuskyPose[K] => {
    for (const a of active) {
      const value = a[part](i) as HuskyPose[K] | undefined
      if (value !== undefined) return value
    }
    return IDLE[part](i) as HuskyPose[K]
  }
  return Object.fromEntries(PARTS.map((p) => [p, pick(p)])) as unknown as HuskyPose
}
