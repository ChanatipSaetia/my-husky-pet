import { motion } from 'motion/react'
import type { HuskyPose } from './animations'
import { Body } from './Body'
import { Head } from './Head'
import { Defs } from './Defs'
import { FrontLeg, HindPaw, RaisedFrontLeg } from './Legs'
import { fillBox } from './palette'
import { Tail } from './Tail'

export interface HuskyProps {
  pose: HuskyPose
}

/** How far the head sits below its drawn position (negative = higher). */
const HEAD_DROP = -32

/**
 * The husky, put together from its parts (back to front).
 * The pose comes from the actions in animations/ (see registry.ts).
 */
export function Husky({ pose }: HuskyProps) {
  return (
    <svg
      viewBox="-16 -36 432 408"
      className="h-full w-full overflow-visible"
      role="img"
      aria-label="A cute husky sitting in the snow"
    >
      <Defs />
      {/* soft shadow on the snow */}
      {/* (it follows the husky sideways when it runs, but stays on the ground) */}
      <motion.ellipse
        cx="200"
        cy="352"
        rx="170"
        ry="15"
        fill="#9fb1c8"
        opacity="0.5"
        filter="url(#husky-soft-sm)"
        animate={{ x: pose.root.animate.x ?? 0 }}
        transition={pose.root.transition}
      />

      {/* the whole husky: hops and wiggles from where it sits */}
      <motion.g style={{ ...fillBox, originX: 0.5, originY: 1 }} animate={pose.root.animate} transition={pose.root.transition}>
        {/* tail first: its base tucks in behind the hip */}
        <Tail motion={pose.tail} />
        <Body motion={pose.body} />
        <HindPaw cx={118} motion={pose.hind2} />
        <HindPaw cx={282} motion={pose.hind} />
        <motion.g style={{ ...fillBox, originX: 0.5, originY: 0 }} animate={pose.leg2.animate} transition={pose.leg2.transition}>
          <FrontLeg cx={222} />
        </motion.g>
        <RaisedFrontLeg cx={178} motion={pose.leg} pads={pose.pads} />
        {/* head sits a little low, nestled into the ruff */}
        <g transform={`translate(0 ${HEAD_DROP})`}>
          <Head
            motion={pose.head}
            earL={pose.earL}
            earR={pose.earR}
            eyes={pose.eyes}
            look={pose.look}
            mouth={pose.mouth}
          />
        </g>
      </motion.g>
    </svg>
  )
}
