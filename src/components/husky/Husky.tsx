import {
  bodyMotion,
  eyeKind,
  headMotion,
  mouthKind,
  padsMotion,
  ruffMotion,
  raisedLegMotion,
  tailMotion,
  type MotionInput,
} from './animations'
import { Body, Ruff } from './Body'
import { Head } from './Head'
import { FrontLeg, HindPaw, LegDefs, RaisedFrontLeg } from './Legs'
import { Tail } from './Tail'

export type HuskyProps = MotionInput

/** How far the head sits below its drawn position. */
const HEAD_DROP = 12

/**
 * The husky, put together from its parts (back to front).
 * How each part moves for a given mood lives in animations.ts.
 */
export function Husky(props: HuskyProps) {
  return (
    <svg
      viewBox="0 0 400 372"
      className="h-full w-full overflow-visible"
      role="img"
      aria-label="A cute husky sitting in the snow"
    >
      <LegDefs />
      {/* soft shadow on the snow */}
      <ellipse cx="200" cy="350" rx="165" ry="14" fill="#b9c8dc" opacity="0.55" />

      <Body motion={bodyMotion(props)} />
      <HindPaw cx={126} />
      <HindPaw cx={274} />
      <FrontLeg cx={220} />
      <RaisedFrontLeg cx={180} motion={raisedLegMotion(props)} pads={padsMotion(props)} />
      <Ruff motion={ruffMotion(props)} />
      {/* tail curls around in front of the paws */}
      <Tail motion={tailMotion(props)} />
      {/* head sits a little low, nestled into the ruff */}
      <g transform={`translate(0 ${HEAD_DROP})`}>
        <Head motion={headMotion(props)} eyes={eyeKind(props)} mouth={mouthKind(props)} />
      </g>
    </svg>
  )
}
