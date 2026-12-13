import type { Transition } from 'motion/react'
import type { BreathPhase } from '../../../hooks/useBreathingSession'
import type { MotionInput, PartMotion } from './types'

/** Layers, low to high. A higher layer wins the parts it sets. */
export const PRIORITY = {
  idle: 0,
  resting: 10,
  inviting: 20,
  breathing: 30,
  petting: 40,
  celebrating: 50,
} as const

export const isInhaled = (p: BreathPhase | null) => p === 'in' || p === 'hold'

/** Hold keeps the pose; in/out move over the whole phase. */
export const breathTransition = (i: MotionInput): Transition => ({
  duration: i.breathPhase === 'hold' ? 0.3 : i.phaseDuration,
  ease: 'easeInOut',
})

/** Fast happy tail wag. */
export const HAPPY_TAIL: PartMotion = {
  animate: { rotate: [-10, 8] },
  transition: { duration: 0.22, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' },
}

/** Slow, small tail sway (calm). */
export const calmTail = (duration: number): PartMotion => ({
  animate: { rotate: [-3, 3] },
  transition: { duration, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' },
})

/** Front leg down on the snow. */
export const LEG_DOWN: PartMotion = {
  animate: { rotate: 0, scaleY: 1, y: 0 },
  transition: { duration: 0.8, ease: 'easeInOut' },
}

/** Paw pads hidden (the paw is on the ground). */
export const PADS_HIDDEN: PartMotion = { animate: { opacity: 0 }, transition: { duration: 0.2 } }
