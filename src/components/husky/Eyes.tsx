import { motion } from 'motion/react'
import type { EyeKind, Look } from './animations'
import { EYE_DARK, IRIS, LINE } from './palette'
import { mirrorPath } from './tufts'

/** Big almond puppy eye (right eye; the left is its mirror image). */
const RIGHT_EYE = 'M212 137 Q223 114 252 124 Q245 149 212 137 Z'
const LEFT_EYE = mirrorPath(RIGHT_EYE)
const RIGHT_CX = 231
const LEFT_CX = 169

/**
 * Closed eye lines with a soft white edge underneath, so they stay visible
 * on the dark mask around the eyes.
 */
function ClosedEyes({ left, right, width }: { left: string; right: string; width: number }) {
  return (
    <g strokeLinecap="round" fill="none">
      <g stroke="#fdfbf8" strokeWidth={width + 5} opacity="0.9">
        <path d={left} />
        <path d={right} />
      </g>
      <g stroke={LINE} strokeWidth={width}>
        <path d={left} />
        <path d={right} />
      </g>
    </g>
  )
}

/** How far the pupils can move from the centre (px). */
const LOOK_X = 5
const LOOK_Y = 3.5

function OpenEye({ id, d, cx, look }: { id: string; d: string; cx: number; look: Look }) {
  return (
    <g>
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      <path d={d} fill="white" />
      <g clipPath={`url(#${id})`}>
        <motion.g
          animate={{ x: look.x * LOOK_X, y: look.y * LOOK_Y }}
          transition={{ type: 'spring', stiffness: 160, damping: 18 }}
        >
          <circle cx={cx} cy="131" r="13" fill={IRIS} />
          <circle cx={cx} cy="131" r="6.5" fill={EYE_DARK} />
          <circle cx={cx - 4.5} cy="125.5" r="4" fill="white" />
          <circle cx={cx + 4.5} cy="135.5" r="1.8" fill="white" opacity="0.9" />
        </motion.g>
      </g>
      <path d={d} fill="none" stroke={EYE_DARK} strokeWidth="2.5" strokeLinejoin="round" />
    </g>
  )
}

/** Open blue eyes with a slow blink. Each eye can look its own way (cross-eyed). */
function OpenEyes({ left, right }: { left: Look; right: Look }) {
  return (
    <motion.g
      style={{ transformBox: 'fill-box', originY: 0.5 }}
      animate={{ scaleY: [1, 1, 0.1, 1] }}
      transition={{ duration: 4.5, times: [0, 0.92, 0.96, 1], repeat: Infinity }}
    >
      <OpenEye id="husky-eye-l" d={LEFT_EYE} cx={LEFT_CX} look={left} />
      <OpenEye id="husky-eye-r" d={RIGHT_EYE} cx={RIGHT_CX} look={right} />
    </motion.g>
  )
}

export function Eyes({ kind, look }: { kind: EyeKind; look: Look }) {
  if (kind === 'happy') {
    // smiling eyes: ^ ^ following the almond slant
    return <ClosedEyes left="M150 130 Q168 114 186 134" right="M214 134 Q232 114 250 130" width={4.5} />
  }
  if (kind === 'calm') {
    // peaceful closed eyes
    return <ClosedEyes left="M149 127 Q166 142 187 135" right="M213 135 Q234 142 251 127" width={4} />
  }
  if (kind === 'squeeze') {
    // squeezed shut for a sneeze: > <
    return <ClosedEyes left="M154 120 L183 130 L156 140" right="M246 120 L217 130 L244 140" width={4.5} />
  }
  if (kind === 'crossed') {
    // a boop on the nose: both pupils look at it
    return <OpenEyes left={{ x: 1, y: 0.7 }} right={{ x: -1, y: 0.7 }} />
  }
  return <OpenEyes left={look} right={look} />
}
