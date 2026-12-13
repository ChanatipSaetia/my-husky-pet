import type { Transition } from 'motion/react'
import type { BreathPhase } from '../../../hooks/useBreathingSession'

export type HuskyMood = 'idle' | 'inviting' | 'breathing' | 'celebrating' | 'resting'
export type EyeKind = 'open' | 'happy' | 'calm' | 'crossed' | 'squeeze'
export type MouthKind = 'smile' | 'tongue' | 'awoo' | 'sneeze'

/** Where on the husky I touch. */
export type Zone = 'head' | 'nose' | 'chin' | 'chest' | 'paw' | 'tail' | 'body'
/** How I touch it. */
export type Gesture = 'tap' | 'hold' | 'stroke' | 'rub'

export interface TouchInfo {
  zone: Zone
  gesture: Gesture
  /** stroking/holding has gone on for a while (the husky melts more) */
  long: boolean
}

export interface PartMotion {
  animate: Record<string, number | number[]>
  transition: Transition
}

/** The pointer over the husky, in the drawing's own (SVG) units, and the body part under it. */
export interface Pointer {
  x: number
  y: number
  zone: Zone
}

/** A point relative to the husky's face, each axis -1..1. */
export interface Look {
  x: number
  y: number
}

/** Everything the actions need to decide how to move. */
export interface MotionInput {
  mood: HuskyMood
  breathPhase: BreathPhase | null
  phaseDuration: number
  /** current touch (pressed, or a tap that is still playing); null = not touched */
  touch: TouchInfo | null
  /** I pressed "Let's play": it runs a lap */
  playing: boolean
  /** a mouse is over the husky without pressing */
  hovering: boolean
  /** where the pointer is, relative to the face */
  look: Look
  /** the pointer over the husky (pressed or hovering), in SVG units; null = not over it */
  pointer: Pointer | null
  /** mouth shape while a sound is playing; null = mouth closed */
  speaking: MouthKind | null
  /**
   * Random seeds per action group. Changing a group's seed makes the
   * registry pick another action from that group (e.g. a new invitation).
   */
  seeds: Record<string, number>
}

/** What each drawn part of the husky needs. */
export interface HuskyPose {
  /** the whole husky (hops, wiggles) */
  root: PartMotion
  /** torso: what breathes */
  body: PartMotion
  head: PartMotion
  earL: PartMotion
  earR: PartMotion
  tail: PartMotion
  /** the front leg that lifts (begging, shaking hands) */
  leg: PartMotion
  /** the other front leg (steps when running, lifts too) */
  leg2: PartMotion
  /** paw pads on the other front leg */
  pads2: PartMotion
  /** paw pads on the lifted leg: visible only while it is up */
  pads: PartMotion
  /** the right hind paw (thumps when scratched just right) */
  hind: PartMotion
  /** the left hind paw (steps when running) */
  hind2: PartMotion
  eyes: EyeKind
  /** where the pupils look */
  look: Look
  mouth: MouthKind
}

export type PartName = keyof HuskyPose
