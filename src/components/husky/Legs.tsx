import { motion } from 'motion/react'
import type { PartMotion } from './animations'
import { LINE, PINK, SHADE, WHITE, fillBox, outline } from './palette'

const LEG_TOP = 262
const PAW_Y = 332

/** Three toes, drawn as two little lines on the top of the paw. */
function Toes({ cx, cy }: { cx: number; cy: number }) {
  return (
    <path
      d={`M${cx - 7} ${cy - 2} v7 M${cx + 7} ${cy - 2} v7`}
      stroke={LINE}
      strokeWidth="2.5"
      strokeLinecap="round"
    />
  )
}

/** Pink paw pads ("toe beans"), shown when the paw is lifted toward me. */
function Pads({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g fill={PINK}>
      <ellipse cx={cx} cy={cy + 3} rx="7" ry="5" />
      <circle cx={cx - 9} cy={cy - 5} r="3" />
      <circle cx={cx} cy={cy - 8} r="3" />
      <circle cx={cx + 9} cy={cy - 5} r="3" />
    </g>
  )
}

/**
 * Leg + paw as one soft shape: comes out of the chest (no top edge),
 * widens gently and ends in a round paw.
 */
const legShape = (cx: number) =>
  `M${cx - 13} ${LEG_TOP} ` +
  `C${cx - 13} ${LEG_TOP + 22} ${cx - 15} ${PAW_Y - 22} ${cx - 19} ${PAW_Y - 6} ` +
  `C${cx - 23} ${PAW_Y + 8} ${cx + 23} ${PAW_Y + 8} ${cx + 19} ${PAW_Y - 6} ` +
  `C${cx + 15} ${PAW_Y - 22} ${cx + 13} ${LEG_TOP + 22} ${cx + 13} ${LEG_TOP}`

/** A white front leg coming down from the chest, ending in a big round paw. */
export function FrontLeg({ cx }: { cx: number }) {
  const d = legShape(cx)
  return (
    <g>
      <path d={`${d} Z`} fill={WHITE} />
      {/* outline on the sides and paw only, fading into the chest at the top */}
      <path
        d={d}
        fill="none"
        stroke={`url(#leg-fade)`}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* soft fur shading down the inside of the leg */}
      <path
        d={`M${cx + 6} ${LEG_TOP + 14} C${cx + 7} ${LEG_TOP + 28} ${cx + 8} ${PAW_Y - 20} ${cx + 9} ${PAW_Y - 8}`}
        stroke={SHADE}
        strokeWidth="3.5"
        fill="none"
        strokeLinecap="round"
      />
      <Toes cx={cx} cy={PAW_Y - 1} />
    </g>
  )
}

/** Vertical fade for the leg outline (transparent at the chest, solid at the paw). */
export function LegDefs() {
  return (
    <defs>
      <linearGradient id="leg-fade" gradientUnits="userSpaceOnUse" x1="0" y1={LEG_TOP} x2="0" y2={LEG_TOP + 22}>
        <stop offset="0" stopColor={LINE} stopOpacity="0" />
        <stop offset="1" stopColor={LINE} stopOpacity="1" />
      </linearGradient>
    </defs>
  )
}

/** The front leg that lifts up toward me to beg, showing its pink paw pads. */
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
        <ellipse cx={cx} cy={PAW_Y - 2} rx="21" ry="15" fill={WHITE} {...outline} />
        <Pads cx={cx} cy={PAW_Y - 2} />
      </motion.g>
    </motion.g>
  )
}

/** Back paw resting on the snow in front of a haunch. */
export function HindPaw({ cx }: { cx: number }) {
  return (
    <g>
      <ellipse cx={cx} cy="336" rx="20" ry="10" fill={WHITE} {...outline} />
      <Toes cx={cx} cy={336} />
    </g>
  )
}
