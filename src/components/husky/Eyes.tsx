import { motion } from 'motion/react'
import type { EyeKind } from './animations'
import { EYE_DARK, EYE_SHIFT, IRIS, LINE } from './palette'

/** Almond eye shapes: inner corner low, outer corner lifted (husky look). */
const RIGHT_EYE = 'M216 134 Q228 113 253 122 Q243 143 216 134 Z'
const LEFT_EYE = 'M184 134 Q172 113 147 122 Q157 143 184 134 Z'

/** Each eye is moved toward the centre to fit the narrower face. */
const LEFT = `translate(${EYE_SHIFT} 0)`
const RIGHT = `translate(${-EYE_SHIFT} 0)`

function OpenEye({ id, d, cx }: { id: string; d: string; cx: number }) {
  return (
    <g>
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      <path d={d} fill="white" />
      <g clipPath={`url(#${id})`}>
        <circle cx={cx} cy="129" r="11.5" fill={IRIS} />
        <circle cx={cx} cy="129" r="6" fill={EYE_DARK} />
        <circle cx={cx - 4} cy="124" r="3.4" fill="white" />
        <circle cx={cx + 4} cy="133" r="1.6" fill="white" opacity="0.9" />
      </g>
      <path d={d} fill="none" stroke={EYE_DARK} strokeWidth="3" strokeLinejoin="round" />
    </g>
  )
}

export function Eyes({ kind }: { kind: EyeKind }) {
  if (kind === 'happy') {
    // smiling eyes: ^ ^ following the almond slant
    return (
      <g stroke={LINE} strokeWidth="5" strokeLinecap="round" fill="none">
        <path d="M150 127 Q166 112 182 131" transform={LEFT} />
        <path d="M218 131 Q234 112 250 127" transform={RIGHT} />
      </g>
    )
  }
  if (kind === 'calm') {
    // peaceful closed eyes
    return (
      <g stroke={LINE} strokeWidth="4.5" strokeLinecap="round" fill="none">
        <path d="M149 123 Q164 138 183 131" transform={LEFT} />
        <path d="M217 131 Q236 138 251 123" transform={RIGHT} />
      </g>
    )
  }
  // open blue eyes with a slow blink
  return (
    <motion.g
      style={{ transformBox: 'fill-box', originY: 0.5 }}
      animate={{ scaleY: [1, 1, 0.1, 1] }}
      transition={{ duration: 4.5, times: [0, 0.92, 0.96, 1], repeat: Infinity }}
    >
      <g transform={LEFT}>
        <OpenEye id="husky-eye-l" d={LEFT_EYE} cx={167} />
      </g>
      <g transform={RIGHT}>
        <OpenEye id="husky-eye-r" d={RIGHT_EYE} cx={233} />
      </g>
    </motion.g>
  )
}
