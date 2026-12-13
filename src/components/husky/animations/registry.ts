import type { HuskyAction } from './HuskyAction'
import { Breathing } from './base/Breathing'
import { Celebrating } from './base/Celebrating'
import { Idle } from './base/Idle'
import { Resting } from './base/Resting'
import { Notice } from './hover/Notice'
import { Bounce } from './invite/Bounce'
import { HeadTiltWoo } from './invite/HeadTiltWoo'
import { HopRun } from './invite/HopRun'
import { PawLift } from './invite/PawLift'
import { PlayBow } from './invite/PlayBow'
import { PlayRun } from './invite/PlayRun'
import { BellyWiggle } from './touch/BellyWiggle'
import { Boop } from './touch/Boop'
import { ChinRub } from './touch/ChinRub'
import { EarTwitch } from './touch/EarTwitch'
import { HappyBlink } from './touch/HappyBlink'
import { HeadBob } from './touch/HeadBob'
import { HeadScratch } from './touch/HeadScratch'
import { Melt } from './touch/Melt'
import { Nuzzle } from './touch/Nuzzle'
import { PawReach } from './touch/PawReach'
import { PawShake } from './touch/PawShake'
import { Petting } from './touch/Petting'
import { PlayfulWiggle } from './touch/PlayfulWiggle'
import { TailLook } from './touch/TailLook'
import type { HuskyPose, MotionInput } from './types'

const IDLE = new Idle()

/** Every action the husky knows (besides Idle). Add new ones here. */
const ACTIONS: HuskyAction[] = [
  // moods
  new Breathing(),
  new Resting(),
  new Celebrating(),
  // invitations (group "invite": one at a time, rotating)
  new PawLift(),
  new PlayBow(),
  new HeadTiltWoo(),
  new Bounce(),
  new HopRun(),
  // "Let's play" button
  new PlayRun(),
  // a mouse over the husky
  new Notice(),
  // being touched: generic, then by gesture, then by body part
  new Petting(),
  new Melt(),
  new Nuzzle(),
  new PlayfulWiggle(),
  new HeadScratch(),
  new ChinRub(),
  new BellyWiggle(),
  new PawShake(),
  new PawReach(),
  new TailLook(),
  // tap reactions (group "tap": one per tap)
  new Boop(),
  new EarTwitch(),
  new HeadBob(),
  new HappyBlink(),
]

/** Lowest priority first, so higher ones overwrite when merging. */
const ASCENDING = [...ACTIONS].sort((a, b) => a.priority - b.priority)

/** Small deterministic random number in [0, 1) from a seed and a group name. */
function rand(seed: number, group: string) {
  let h = Math.imul(seed + 0x9e3779b9, 0x85ebca6b)
  for (let k = 0; k < group.length; k++) h = Math.imul(h ^ group.charCodeAt(k), 0xc2b2ae35)
  h ^= h >>> 13
  h = Math.imul(h, 0x27d4eb2d)
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296
}

/**
 * Pick one action from a group with a "shuffle bag": each action goes in the
 * bag `weight` times, the bag is shuffled once per round, and the seed walks
 * through it. So every action in the group gets its turn before any repeats.
 */
function pickFromGroup(candidates: HuskyAction[], group: string, seed: number) {
  const bag = candidates.flatMap((a) => Array.from({ length: a.weight }, () => a))
  const round = Math.floor(seed / bag.length)
  for (let k = bag.length - 1; k > 0; k--) {
    const j = Math.floor(rand(round * 31 + k, group) * (k + 1))
    ;[bag[k], bag[j]] = [bag[j], bag[k]]
  }
  return bag[((seed % bag.length) + bag.length) % bag.length]
}

/** The actions active for this input, lowest priority first (Idle not included). */
export function activeActions(i: MotionInput): HuskyAction[] {
  const calmOnly = i.mood === 'breathing'
  const matching = ASCENDING.filter((a) => a.matches(i) && (!calmOnly || a.soft))

  const groups = new Map<string, HuskyAction[]>()
  for (const a of matching) {
    if (a.group) groups.set(a.group, [...(groups.get(a.group) ?? []), a])
  }
  const chosen = new Set<HuskyAction>()
  for (const [group, candidates] of groups) {
    chosen.add(pickFromGroup(candidates, group, i.seeds[group] ?? 0))
  }
  return matching.filter((a) => !a.group || chosen.has(a))
}

/**
 * Work out the whole pose: start from Idle, let each active action overwrite
 * the parts it sets (higher priority last), then apply locked parts.
 */
export function resolvePose(i: MotionInput, active = activeActions(i)): HuskyPose {
  const pose = IDLE.pose(i)
  const assign = (part: Partial<HuskyPose>) => {
    for (const [k, v] of Object.entries(part)) {
      if (v !== undefined) (pose as unknown as Record<string, unknown>)[k] = v
    }
  }
  for (const a of active) assign(a.pose(i))
  for (const a of active) {
    if (a.locks.length === 0) continue
    const own = a.pose(i)
    assign(Object.fromEntries(a.locks.map((k) => [k, own[k]])))
  }
  return pose
}
