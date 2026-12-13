import type { Transition } from 'motion/react'
import type { BreathPhase } from '../../../hooks/useBreathingSession'

export type HuskyMood = 'idle' | 'inviting' | 'breathing' | 'celebrating' | 'resting'
export type EyeKind = 'open' | 'happy' | 'calm'
export type MouthKind = 'smile' | 'tongue' | 'awoo'

export interface PartMotion {
  animate: Record<string, number | number[]>
  transition: Transition
}

/** Everything the actions need to decide how to move. */
export interface MotionInput {
  mood: HuskyMood
  breathPhase: BreathPhase | null
  phaseDuration: number
  petting: boolean
  lookX: number
  /** mouth shape while a sound is playing; null = mouth closed */
  speaking: MouthKind | null
}

/** What each drawn part of the husky needs: a motion, or a shape for eyes/mouth. */
export interface HuskyPose {
  body: PartMotion
  head: PartMotion
  tail: PartMotion
  /** the front leg that lifts (begging, celebrating) */
  leg: PartMotion
  /** paw pads on the lifted leg: visible only while it is up */
  pads: PartMotion
  eyes: EyeKind
  mouth: MouthKind
}

export type PartName = keyof HuskyPose
