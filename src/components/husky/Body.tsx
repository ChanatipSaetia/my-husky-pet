import { motion } from 'motion/react'
import type { PartMotion } from './animations'
import { Fluff } from './Fluff'
import { FUR, FUR_DARK, SHADE, WHITE, fillBox, outline } from './palette'
import { both, mirrorPath, spike } from './tufts'

/** Folded back leg seen from the front: a rounded haunch at each side. */
const HAUNCH = 'M98 338 C88 300 104 262 140 258 C168 256 180 288 176 338 Z'
const HAUNCH_SHADE = 'M108 280 C118 264 138 258 156 262 C140 266 122 274 110 290 Z'

/** Upright torso, a little narrower at the shoulders than at the haunches. */
const TORSO = 'M148 200 C128 236 122 290 130 338 L270 338 C278 290 272 236 252 200 Z'

/** Deep white chest with soft pointed tufts at its edges. */
const CHEST = 'M166 206 C152 246 152 300 168 338 L232 338 C248 300 248 246 234 206 Z'
const CHEST_TUFTS = both([
  spike([160, 246], 125, 16, 14, -0.35),
  spike([158, 284], 118, 14, 12, -0.35),
])

/** Neck ruff: a soft white collar under the jaw, with tufts hanging down. */
const RUFF = 'M140 172 C136 206 160 222 200 224 C240 222 264 206 260 172 Z'
const RUFF_TUFTS = [
  ...both([
    spike([148, 204], 118, 20, 24, 0.15),
    spike([166, 216], 104, 20, 24, 0.15),
    spike([184, 222], 95, 18, 22, 0.1),
  ]),
  spike([200, 224], 90, 18, 20, 0),
]

/**
 * Sitting husky seen from the front: haunches at the sides, an upright
 * grey torso and a deep white chest. (The ruff is separate, see Ruff.)
 * This whole group is what breathes.
 */
export function Body({ motion: m }: { motion: PartMotion }) {
  return (
    <motion.g style={{ ...fillBox, originX: 0.5, originY: 1 }} animate={m.animate} transition={m.transition}>
      {[HAUNCH, mirrorPath(HAUNCH)].map((d) => (
        <path key={d} d={d} fill={FUR} {...outline} />
      ))}
      {[HAUNCH_SHADE, mirrorPath(HAUNCH_SHADE)].map((d) => (
        <path key={d} d={d} fill={FUR_DARK} />
      ))}
      <path d={TORSO} fill={FUR} {...outline} />
      <Fluff paths={[CHEST, ...CHEST_TUFTS]} fill={WHITE} outlined={false} />
      <path d="M200 246 C192 262 192 284 198 300" stroke={SHADE} strokeWidth="4" fill="none" strokeLinecap="round" />
    </motion.g>
  )
}

/**
 * Neck ruff, drawn in front of the legs so a raised paw tucks in behind it.
 * Moves with the chest when breathing.
 */
export function Ruff({ motion: m }: { motion: PartMotion }) {
  return (
    <motion.g animate={m.animate} transition={m.transition}>
      <Fluff paths={[RUFF, ...RUFF_TUFTS]} fill={WHITE} />
    </motion.g>
  )
}
