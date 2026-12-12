import { motion } from 'motion/react'
import type { PartMotion } from './animations'
import { COAT, LINE, OUTLINE_WIDTH, WHITE, fillBox } from './palette'

/**
 * Thick crescent tail: from behind the right hip it sweeps out along the
 * snow, then curls up and over with the tip pointing back toward the body.
 * Clean outline, like the head: the shape does the work, not lots of detail.
 */
const CRESCENT =
  'M286 336 C330 352 392 342 404 296 C414 258 392 222 356 214 C340 211 326 218 320 228 ' +
  'C338 226 356 236 362 256 C368 282 352 302 322 306 C306 308 294 306 286 302 Z'

/** White end of the curl, with a soft wavy edge where it meets the dark coat. */
const WHITE_TIP =
  'M290 150 L440 150 L440 274 C424 266 414 276 402 268 C390 258 380 262 370 254 C362 246 354 244 344 240 L290 236 Z'

/** Two short fur strokes, like the ones on the head. */
const FUR_STROKES = ['M332 322 Q348 324 360 316', 'M378 300 Q388 292 390 280']

/** Big fluffy crescent tail beside the hip. Wags from its base. */
export function Tail({ motion: m }: { motion: PartMotion }) {
  return (
    <motion.g style={{ ...fillBox, originX: 0.05, originY: 0.9 }} animate={m.animate} transition={m.transition}>
      <defs>
        <clipPath id="tail-clip">
          <path d={CRESCENT} />
        </clipPath>
      </defs>
      <path d={CRESCENT} fill={COAT} />
      <path d={WHITE_TIP} fill={WHITE} clipPath="url(#tail-clip)" />
      <g stroke="#8a7f86" strokeWidth="2" strokeLinecap="round" fill="none">
        {FUR_STROKES.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <path d={CRESCENT} fill="none" stroke={LINE} strokeWidth={OUTLINE_WIDTH * 1.25} strokeLinejoin="round" />
    </motion.g>
  )
}
