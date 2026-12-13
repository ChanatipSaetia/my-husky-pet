import type { EyeKind, MotionInput, MouthKind, PartMotion } from './types'

/**
 * Parent class for everything the husky does.
 *
 * Actions are stacked: for each body part, the highest-priority action that
 * matches and returns something for that part wins. Returning `undefined`
 * (the default) means "I don't move this part; leave it to the actions below".
 * The bottom action, Idle, sets every part, so the husky always has a pose.
 *
 * To add an action: extend this class, set `id`, `priority` and `matches()`,
 * override only the parts it moves, then add it to `registry.ts`.
 */
export abstract class HuskyAction {
  abstract readonly id: string
  /** Higher wins. See PRIORITY in registry.ts for the existing layers. */
  abstract readonly priority: number

  /** Whether this action is active for this input. */
  abstract matches(i: MotionInput): boolean

  body(_i: MotionInput): PartMotion | undefined {
    return undefined
  }
  head(_i: MotionInput): PartMotion | undefined {
    return undefined
  }
  tail(_i: MotionInput): PartMotion | undefined {
    return undefined
  }
  leg(_i: MotionInput): PartMotion | undefined {
    return undefined
  }
  pads(_i: MotionInput): PartMotion | undefined {
    return undefined
  }
  eyes(_i: MotionInput): EyeKind | undefined {
    return undefined
  }
  mouth(_i: MotionInput): MouthKind | undefined {
    return undefined
  }
}
