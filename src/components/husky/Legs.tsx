import { motion } from 'motion/react'
import type { PartMotion } from './animations'
import { Shadow } from './Defs'
import { LINE, PINK, SHADE, WHITE, fillBox, outline } from './palette'

const LEG_TOP = 258
const PAW_Y = 332

/** Toe lines on the front of a paw (three chunky toes). */
function Toes({ cx, cy, spread = 8 }: { cx: number; cy: number; spread?: number }) {
  return (
    <path
      d={`M${cx - spread} ${cy - 1} v8 M${cx + spread} ${cy - 1} v8`}
      stroke={LINE}
      strokeWidth="2"
      strokeLinecap="round"
      opacity="0.8"
    />
  )
}

/** Pink paw pads ("toe beans"), shown while the paw is lifted. */
function Pads({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g fill={PINK}>
      <ellipse cx={cx} cy={cy + 4} rx="8.5" ry="6" />
      <circle cx={cx - 11} cy={cy - 5} r="3.6" />
      <circle cx={cx} cy={cy - 9} r="3.6" />
      <circle cx={cx + 11} cy={cy - 5} r="3.6" />
    </g>
  )
}

/**
 * Chunky puppy leg + big round paw as one soft shape: comes out of the chest
 * (no top edge) and widens into the paw.
 */
const legShape = (cx: number) =>
  `M${cx - 16} ${LEG_TOP} ` +
  `C${cx - 16} ${LEG_TOP + 26} ${cx - 19} ${PAW_Y - 24} ${cx - 24} ${PAW_Y - 6} ` +
  `C${cx - 29} ${PAW_Y + 10} ${cx + 29} ${PAW_Y + 10} ${cx + 24} ${PAW_Y - 6} ` +
  `C${cx + 19} ${PAW_Y - 24} ${cx + 16} ${LEG_TOP + 26} ${cx + 16} ${LEG_TOP}`

/** A white front leg coming down from the chest, ending in a big round paw. */
export function FrontLeg({ cx }: { cx: number }) {
  const d = legShape(cx)
  return (
    <g>
      <path d={`${d} Z`} fill={WHITE} />
      <path d={d} fill="none" stroke="url(#leg-fade)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {/* soft shading on the inner side of the leg */}
      <Shadow d={`M${cx + 4} ${LEG_TOP + 10} L${cx + 14} ${LEG_TOP + 10} L${cx + 18} ${PAW_Y - 8} L${cx + 6} ${PAW_Y - 8} Z`} opacity={0.12} />
      <path d={`M${cx - 10} ${PAW_Y - 4} q10 -5 20 0`} stroke={SHADE} strokeWidth="2" fill="none" strokeLinecap="round" />
      <Toes cx={cx} cy={PAW_Y} />
    </g>
  )
}

/** The front leg that lifts in place to beg (paw pads showing while up). */
export function RaisedFrontLeg({
  cx,
  motion: m,
  pads,
}: {
  cx: number
  motion: PartMotion
  /** pads show only while the paw is lifted */
  pads: PartMotion
}) {
  return (
    <motion.g style={{ ...fillBox, originX: 0.5, originY: 0 }} animate={m.animate} transition={m.transition}>
      <FrontLeg cx={cx} />
      <motion.g initial={{ opacity: 0 }} animate={pads.animate} transition={pads.transition}>
        <ellipse cx={cx} cy={PAW_Y - 2} rx="25" ry="17" fill={WHITE} {...outline} />
        <Pads cx={cx} cy={PAW_Y - 2} />
      </motion.g>
    </motion.g>
  )
}

/** Big back paw resting on the snow in front of a haunch. Can thump. */
export function HindPaw({ cx, motion: m }: { cx: number; motion?: PartMotion }) {
  return (
    <motion.g animate={m?.animate} transition={m?.transition}>
      <ellipse cx={cx} cy="338" rx="25" ry="12" fill={WHITE} {...outline} />
      <Toes cx={cx} cy={337} spread={7} />
    </motion.g>
  )
}
