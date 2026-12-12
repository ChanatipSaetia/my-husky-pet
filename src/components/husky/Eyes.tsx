import { motion } from 'motion/react'
import type { EyeKind } from './animations'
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

function OpenEye({ id, d, cx }: { id: string; d: string; cx: number }) {
  return (
    <g>
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      <path d={d} fill="white" />
      <g clipPath={`url(#${id})`}>
        <circle cx={cx} cy="131" r="13" fill={IRIS} />
        <circle cx={cx} cy="131" r="6.5" fill={EYE_DARK} />
        <circle cx={cx - 4.5} cy="125.5" r="4" fill="white" />
        <circle cx={cx + 4.5} cy="135.5" r="1.8" fill="white" opacity="0.9" />
      </g>
      <path d={d} fill="none" stroke={EYE_DARK} strokeWidth="2.5" strokeLinejoin="round" />
    </g>
  )
}

export function Eyes({ kind }: { kind: EyeKind }) {
  let inner
  if (kind === 'happy') {
    // smiling eyes: ^ ^ following the almond slant
    inner = <ClosedEyes left="M150 130 Q168 114 186 134" right="M214 134 Q232 114 250 130" width={4.5} />
  } else if (kind === 'calm') {
    // peaceful closed eyes
    inner = <ClosedEyes left="M149 127 Q166 142 187 135" right="M213 135 Q234 142 251 127" width={4} />
  } else {
    // open blue eyes with a slow blink
    inner = (
      <motion.g
        style={{ transformBox: 'fill-box', originY: 0.5 }}
        animate={{ scaleY: [1, 1, 0.1, 1] }}
        transition={{ duration: 4.5, times: [0, 0.92, 0.96, 1], repeat: Infinity }}
      >
        <OpenEye id="husky-eye-l" d={LEFT_EYE} cx={LEFT_CX} />
        <OpenEye id="husky-eye-r" d={RIGHT_EYE} cx={RIGHT_CX} />
      </motion.g>
    )
  }
  return inner
}
