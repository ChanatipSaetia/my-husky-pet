import { motion } from 'motion/react'
import type { PartMotion } from './animations'
import { Highlight, Shadow } from './Defs'
import { COAT, WHITE, fillBox, outline } from './palette'
import { both, mirrorPath } from './tufts'

/** Folded back leg seen from the front: a chunky rounded haunch at each side. */
const HAUNCH = 'M88 340 C76 296 94 254 136 250 C170 248 184 290 180 340 Z'

/** Chunky puppy torso, sitting upright. */
/** Chunky puppy torso; its top rises up behind the head as the neck, so the
 * dark coat flows from the cheeks into the shoulders without a seam. */
const TORSO = 'M148 142 C118 186 110 296 122 340 L278 340 C290 296 282 186 252 142 Z'

/** Deep white chest, reaching up under the chin so face and chest are one white bib. */
const CHEST =
  'M158 150 C144 192 150 244 146 274 C142 300 152 322 164 340 L236 340 C248 322 258 300 254 274 C250 244 256 192 242 150 Z'

/**
 * Sitting puppy seen from the front: haunches at the sides, a chunky dark
 * torso with the neck behind the head, and a deep white chest.
 * This whole group is what breathes.
 */
export function Body({ motion: m }: { motion: PartMotion }) {
  return (
    <motion.g style={{ ...fillBox, originX: 0.5, originY: 1 }} animate={m.animate} transition={m.transition}>
      {[HAUNCH, mirrorPath(HAUNCH)].map((d) => (
        <path key={d} d={d} fill={COAT} {...outline} />
      ))}
      {/* soft light on top of the haunches */}
      {both(['M112 272 C122 260 142 256 158 262 C146 272 128 280 116 290 Z']).map((d) => (
        <Highlight key={d} d={d} opacity={0.18} />
      ))}
      <path d={TORSO} fill={COAT} {...outline} />
      <Highlight d="M150 214 C140 236 136 260 136 280 L150 280 C152 256 158 232 166 214 Z" opacity={0.14} />
      <path d={CHEST} fill={WHITE} />
      {/* shading down the middle and sides of the chest */}
      <Shadow d="M196 246 C188 266 188 296 196 320 L206 320 C212 296 212 266 206 246 Z" opacity={0.12} />
      <Shadow d="M162 222 C152 250 154 290 166 330 L176 330 C168 290 166 250 172 222 Z" opacity={0.1} />
      <Shadow d={mirrorPath('M162 222 C152 250 154 290 166 330 L176 330 C168 290 166 250 172 222 Z')} opacity={0.1} />
    </motion.g>
  )
}
