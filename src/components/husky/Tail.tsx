import { motion } from 'motion/react'
import type { PartMotion } from './animations'
import { Fluff } from './Fluff'
import { FUR, LINE, WHITE, fillBox } from './palette'
import { plume, plumeSpike } from './tufts'

/** From the right haunch, down to the snow and around in front of the paws. */
const SPINE: [number, number][] = [
  [290, 316],
  [338, 346],
  [244, 354],
  [162, 344],
]

/** Thick near the body, tapering to a soft point at the tip. */
const width = (t: number) => 15 * Math.sin(Math.PI * (0.3 + 0.7 * t))

const TAIL = plume(SPINE, width)
const TUFTS = [0.32, 0.52].map((t) => plumeSpike(SPINE, width, t, -1, 10))
/** White fluffy tip, resting by the front paws. */
const TIP = plume(SPINE, width, 0.74, 1)

/**
 * Big fluffy "brush" tail curled around the front paws, grey with a white
 * tip. It wags gently from where it leaves the body.
 */
export function Tail({ motion: m }: { motion: PartMotion }) {
  return (
    <motion.g style={{ ...fillBox, originX: 0.9, originY: 0.1 }} animate={m.animate} transition={m.transition}>
      <Fluff paths={[TAIL, ...TUFTS]} fill={FUR} />
      <Fluff paths={[TIP]} fill={WHITE} outlined={false} />
      <path
        d="M300 342 q-10 4 -20 4"
        fill="none"
        stroke={LINE}
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.35"
      />
    </motion.g>
  )
}
