import type { HuskyPose, MotionInput, PartName } from './types'

/**
 * Parent class for everything the husky does.
 *
 * Actions are stacked: every action that `matches()` contributes the parts it
 * returns from `pose()`, and for each part the highest `priority` wins. Idle,
 * at the bottom, sets every part, so the husky always has a whole pose.
 *
 * To add an action: extend this class, set `id`, `priority` and `matches()`,
 * return only the parts it moves from `pose()`, then add it to `registry.ts`.
 */
export abstract class HuskyAction {
  abstract readonly id: string
  /** Higher wins. See PRIORITY in shared.ts for the layers. */
  abstract readonly priority: number

  /**
   * Actions in the same group compete: only one of the matching ones runs,
   * picked at random by `weight` using the group's seed (MotionInput.seeds).
   * No group = always runs when it matches.
   */
  readonly group: string | undefined = undefined
  readonly weight: number = 1

  /** Calm enough to run during the breathing session. */
  readonly soft: boolean = false

  /** Parts this action keeps for itself while active, whatever the priority. */
  readonly locks: readonly PartName[] = []

  /** Whether this action is active for this input. */
  abstract matches(i: MotionInput): boolean

  /** The parts this action moves. Leave a part out to let lower actions decide. */
  abstract pose(i: MotionInput): Partial<HuskyPose>

  /** Called once when the action starts (e.g. to make a sound). */
  onStart(_i: MotionInput): void {}
}


