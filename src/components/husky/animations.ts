import type { Transition } from 'motion/react'
import type { BreathPhase } from '../../hooks/useBreathingSession'

export type HuskyMood = 'idle' | 'inviting' | 'breathing' | 'celebrating' | 'resting'
export type EyeKind = 'open' | 'happy' | 'calm'
export type MouthKind = 'smile' | 'tongue' | 'awoo'

export interface PartMotion {
  animate: Record<string, number | number[]>
  transition: Transition
}

/** Everything the parts need to decide how to move. */
export interface MotionInput {
  mood: HuskyMood
  breathPhase: BreathPhase | null
  phaseDuration: number
  petting: boolean
  lookX: number
  /** mouth shape while a sound is playing; null = mouth closed */
  speaking: MouthKind | null
}

const isInhaled = (p: BreathPhase | null) => p === 'in' || p === 'hold'

/** Hold keeps the pose; in/out move over the whole phase. */
const breathTransition = (i: MotionInput): Transition => ({
  duration: i.breathPhase === 'hold' ? 0.3 : i.phaseDuration,
  ease: 'easeInOut',
})

export const isInviting = (i: MotionInput) => i.mood === 'inviting' && !i.petting

export function bodyMotion(i: MotionInput): PartMotion {
  if (i.mood === 'breathing') {
    const up = isInhaled(i.breathPhase)
    return {
      animate: { scaleY: up ? 1.08 : 1, scaleX: up ? 1.05 : 1 },
      transition: breathTransition(i),
    }
  }
  // gentle natural breathing when not in a session
  return {
    animate: { scaleY: [1, 1.025, 1], scaleX: [1, 1.01, 1] },
    transition: { duration: 4.5, repeat: Infinity, ease: 'easeInOut' },
  }
}

export function headMotion(i: MotionInput): PartMotion {
  if (i.mood === 'celebrating') {
    return {
      animate: { rotate: [0, -9, 9, -9, 9, -4, 0], y: [0, -16, -16, -16, -16, -10, 0] },
      transition: { duration: 2.2, ease: 'easeInOut' },
    }
  }
  if (i.petting) {
    return {
      animate: { rotate: i.lookX * 8, y: -3 },
      transition: { type: 'spring', stiffness: 120, damping: 14 },
    }
  }
  if (i.mood === 'breathing') {
    return { animate: { rotate: 0, y: isInhaled(i.breathPhase) ? -14 : 0 }, transition: breathTransition(i) }
  }
  if (isInviting(i)) {
    return {
      animate: { rotate: [0, 12, 12, 10, 12, 0], y: [0, -4, -4, -4, -4, 0] },
      transition: { duration: 3, ease: 'easeInOut', repeat: Infinity, repeatDelay: 1.5 },
    }
  }
  if (i.mood === 'resting') {
    return { animate: { rotate: 0, y: 5 }, transition: { duration: 1.6, ease: 'easeInOut' } }
  }
  return { animate: { rotate: 0, y: 0 }, transition: { duration: 0.6, ease: 'easeOut' } }
}

export function tailMotion(i: MotionInput): PartMotion {
  const happy = i.petting || isInviting(i) || i.mood === 'celebrating'
  return {
    animate: { rotate: happy ? [-7, 7] : [-2, 2] },
    transition: {
      duration: happy ? 0.22 : i.mood === 'breathing' ? 3 : 1.8,
      repeat: Infinity,
      repeatType: 'mirror',
      ease: 'easeInOut',
    },
  }
}

/**
 * Begging paw lift. The leg and its pads share these keyframe times, so the
 * pads appear only once the paw is up and vanish before it touches down.
 */
const LIFT_TIMES = [0, 0.14, 0.22, 0.4, 0.6, 0.78, 0.86, 1]
const LIFT_Y = [0, -28, -34, -30, -34, -30, -28, 0]
const LIFT_PADS = [0, 0, 1, 1, 1, 1, 0, 0]
const LIFT_TRANSITION: Transition = {
  duration: 3,
  times: LIFT_TIMES,
  ease: 'easeInOut',
  repeat: Infinity,
  repeatDelay: 1.5,
}

/** The front leg that lifts in place to beg (paw pads showing while up). */
export function raisedLegMotion(i: MotionInput): PartMotion {
  if (isInviting(i)) {
    return {
      // lift straight up in place, hold it up (a little bob), then put it back down
      animate: { rotate: 0, scaleY: 1, y: LIFT_Y },
      transition: LIFT_TRANSITION,
    }
  }
  if (i.mood === 'celebrating') {
    return {
      animate: { rotate: 0, scaleY: 1, y: [0, -26, 0, -26, 0] },
      transition: { duration: 1.2, ease: 'easeInOut' },
    }
  }
  return { animate: { rotate: 0, scaleY: 1, y: 0 }, transition: { duration: 0.8, ease: 'easeInOut' } }
}

/**
 * Paw pads show only while the paw is in the air: same keyframes and timing
 * as raisedLegMotion, so they appear as it lifts and hide as it touches down.
 */
export function padsMotion(i: MotionInput): PartMotion {
  if (isInviting(i)) {
    return {
      animate: { opacity: LIFT_PADS },
      transition: LIFT_TRANSITION,
    }
  }
  if (i.mood === 'celebrating') {
    return { animate: { opacity: [0, 1, 0, 1, 0] }, transition: { duration: 1.2, ease: 'easeInOut' } }
  }
  return { animate: { opacity: 0 }, transition: { duration: 0.2 } }
}

export function eyeKind(i: MotionInput): EyeKind {
  if (i.petting || i.mood === 'celebrating') return 'happy'
  if (i.mood === 'breathing' || i.mood === 'resting') return 'calm'
  return 'open'
}

/** The mouth only opens while the husky is actually making a sound. */
export function mouthKind(i: MotionInput): MouthKind {
  return i.speaking ?? 'smile'
}

/** The neck ruff rises and falls with the chest when breathing. */
export function ruffMotion(i: MotionInput): PartMotion {
  if (i.mood === 'breathing') {
    return { animate: { y: isInhaled(i.breathPhase) ? -9 : 0 }, transition: breathTransition(i) }
  }
  return {
    animate: { y: [0, -2, 0] },
    transition: { duration: 4.5, repeat: Infinity, ease: 'easeInOut' },
  }
}
