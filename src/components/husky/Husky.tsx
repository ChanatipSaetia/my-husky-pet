import {
  bodyMotion,
  eyeKind,
  headMotion,
  mouthKind,
  padsMotion,
  raisedLegMotion,
  tailMotion,
  type MotionInput,
} from './animations'
import { Body } from './Body'
import { Head } from './Head'
import { Defs } from './Defs'
import { FrontLeg, HindPaw, RaisedFrontLeg } from './Legs'
import { Tail } from './Tail'

export type HuskyProps = MotionInput

/** How far the head sits below its drawn position (negative = higher). */
const HEAD_DROP = -32

/**
 * The husky, put together from its parts (back to front).
 * How each part moves for a given mood lives in animations.ts.
 */
export function Husky(props: HuskyProps) {
  return (
    <svg
      viewBox="-16 -36 432 408"
      className="h-full w-full overflow-visible"
      role="img"
      aria-label="A cute husky sitting in the snow"
    >
      <Defs />
      {/* soft shadow on the snow */}
      <ellipse cx="200" cy="352" rx="170" ry="15" fill="#9fb1c8" opacity="0.5" filter="url(#husky-soft-sm)" />

      {/* tail first: its base tucks in behind the hip */}
      <Tail motion={tailMotion(props)} />
      <Body motion={bodyMotion(props)} />
      <HindPaw cx={118} />
      <HindPaw cx={282} />
      <FrontLeg cx={222} />
      <RaisedFrontLeg cx={178} motion={raisedLegMotion(props)} pads={padsMotion(props)} />
      {/* head sits a little low, nestled into the ruff */}
      <g transform={`translate(0 ${HEAD_DROP})`}>
        <Head motion={headMotion(props)} eyes={eyeKind(props)} mouth={mouthKind(props)} />
      </g>
    </svg>
  )
}
