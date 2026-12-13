import type { Transition } from 'motion/react'
import type { BreathPhase } from '../../../hooks/useBreathingSession'
import type { Gesture, MotionInput, PartMotion, Zone } from './types'

/** Layers, low to high. A higher layer wins the parts it sets. */
export const PRIORITY = {
  idle: 0,
  resting: 10,
  inviting: 20,
  notice: 25,
  breathing: 30,
  /** "Let's play" button: a lap of zoomies */
  play: 35,
  /** generic "being touched" */
  petting: 40,
  /** depends on how I touch (stroke, hold, rub) */
  gesture: 42,
  /** depends on where I touch */
  zone: 44,
  /** a paw following my hand */
  pawReach: 45,
  /** short reactions to a tap */
  tap: 46,
  /** boop on the nose: wins over the other tap reactions */
  boop: 47,
  celebrating: 50,
} as const

/** How long a tap reaction plays (App clears the tap after this). */
export const TAP_SECONDS = 1.4

export const isInhaled = (p: BreathPhase | null) => p === 'in' || p === 'hold'

/** Hold keeps the pose; in/out move over the whole phase. */
export const breathTransition = (i: MotionInput): Transition => ({
  duration: i.breathPhase === 'hold' ? 0.3 : i.phaseDuration,
  ease: 'easeInOut',
})

/** I'm touching or petting it, or my hand is on a paw: it stops what it's doing for me. */
export const beingHandled = (i: MotionInput) => i.touch !== null || i.pointer?.zone === 'paw'

/** Pressed and moving or holding (not a tap). */
export const isPetting = (i: MotionInput) => i.touch !== null && i.touch.gesture !== 'tap'

export const touching = (i: MotionInput, zones: Zone[] | null, gestures: Gesture[]) =>
  i.touch !== null && (zones === null || zones.includes(i.touch.zone)) && gestures.includes(i.touch.gesture)

export const loop = (duration: number, extra: Transition = {}): Transition => ({
  duration,
  repeat: Infinity,
  ease: 'easeInOut',
  ...extra,
})

/** Fast happy tail wag. */
export const HAPPY_TAIL: PartMotion = {
  animate: { rotate: [-10, 8] },
  transition: loop(0.22, { repeatType: 'mirror' }),
}

/** Slow, small tail sway (calm). */
export const calmTail = (duration: number, swing = 3): PartMotion => ({
  animate: { rotate: [-swing, swing] },
  transition: loop(duration, { repeatType: 'mirror' }),
})

export const spring: Transition = { type: 'spring', stiffness: 120, damping: 14 }

/**
 * How the body and all four legs settle back to sitting. They must share one
 * timing: after a run, the legs un-stretch exactly as fast as the body drops,
 * so the paws stay on the snow (different timings made a leg poke down).
 */
export const SETTLE: Transition = { duration: 0.6, ease: 'easeInOut' }

/** Front leg down on the snow. */
export const LEG_DOWN: PartMotion = {
  animate: { rotate: 0, scaleY: 1, y: 0 },
  transition: SETTLE,
}

/** Paw pads hidden (the paw is on the ground). */
export const PADS_HIDDEN: PartMotion = { animate: { opacity: 0 }, transition: { duration: 0.2 } }

/** Ears at rest. */
export const EAR_REST: PartMotion = { animate: { rotate: 0, scaleY: 1 }, transition: { duration: 0.5, ease: 'easeOut' } }

/**
 * Ears flattened back in happiness (left ear tips out to the left, right to
 * the right). amount 0..1.
 */
export const earsBack = (amount = 1) => ({
  earL: { animate: { rotate: -22 * amount, scaleY: 1 - 0.12 * amount }, transition: spring },
  earR: { animate: { rotate: 22 * amount, scaleY: 1 - 0.12 * amount }, transition: spring },
})

/** Ears perked up, alert and curious. */
export const earsPerked = () => ({
  earL: { animate: { rotate: 4, scaleY: 1.07 }, transition: spring },
  earR: { animate: { rotate: -4, scaleY: 1.07 }, transition: spring },
})

/** Leg pose that lifts the front paw and shows its pads, sharing keyframe times. */
export function pawLift(y: number[], times: number[], transition: Transition) {
  const pads = y.map((v) => (v <= -20 ? 1 : 0))
  return {
    leg: { animate: { rotate: 0, scaleY: 1, y }, transition: { ...transition, times } },
    pads: { animate: { opacity: pads }, transition: { ...transition, times } },
  }
}
