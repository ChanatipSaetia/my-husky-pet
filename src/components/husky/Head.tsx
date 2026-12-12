import { motion } from 'motion/react'
import type { EyeKind, MouthKind, PartMotion } from './animations'
import { Eyes } from './Eyes'
import { Fluff } from './Fluff'
import { both, mirrorPath, narrow, narrowX, spike } from './tufts'
import { Mouth } from './Mouth'
import {
  EAR_INNER,
  FACE_WIDTH,
  FUR,
  NOSE,
  PINK,
  SHADE,
  WHITE,
  fillBox,
  outline,
} from './palette'

/** Shape points narrowed to the slimmer face (outlines keep their thickness). */
const n = (d: string) => narrow(d, FACE_WIDTH)
const nx = (x: number) => narrowX(x, FACE_WIDTH)

/** High, thick, upright triangle ears with fluffy light insides. */
const EAR = 'M126 106 C122 72 130 42 144 22 C160 34 178 56 188 80 Z'
const EAR_IN = 'M140 90 C138 68 143 48 150 36 C160 48 170 62 177 80 Z'
const EAR_FUR = 'M146 86 L152 74 M156 84 L160 70'

function Ears() {
  return (
    <g>
      {both([EAR]).map((d) => (
        <path key={d} d={n(d)} fill={FUR} {...outline} />
      ))}
      {both([EAR_IN]).map((d) => (
        <path key={d} d={n(d)} fill={EAR_INNER} />
      ))}
      {both([EAR_FUR]).map((d) => (
        <path key={d} d={n(d)} stroke={SHADE} strokeWidth="2.5" strokeLinecap="round" />
      ))}
    </g>
  )
}

/** Smooth skull; the fluffy cheeks and top tuft are added as tufts. */
const SKULL =
  'M200 52 C250 52 288 84 290 126 C292 170 258 206 224 210 Q200 216 176 210 C142 206 108 170 110 126 C112 84 150 52 200 52 Z'

/** Cheek fluff: pointed tufts sweeping out and down on both sides. */
const CHEEK_UPPER = [spike([116, 128], 188, 20, 24, -0.3), spike([111, 150], 165, 24, 26, -0.3)]
/** The lower cheek tufts are white, like a real husky's face. */
const CHEEK_LOWER = [spike([118, 172], 142, 24, 26, -0.3), spike([134, 191], 118, 20, 24, -0.3)]

/** Little tuft of fur on top of the head, between the ears. */
const TOP_TUFT = [
  spike([193, 58], -112, 12, 12, 0),
  spike([200, 56], -90, 15, 12, 0),
  spike([207, 58], -68, 12, 12, 0),
]

/** White face: cheeks, around the eyes and the lower face. */
const MASK =
  'M200 90 C212 98 224 100 238 98 C262 96 282 112 288 136 L287 160 C280 186 252 204 224 210 Q200 216 176 210 C148 204 120 186 113 160 L112 136 C118 112 138 96 162 98 C176 100 188 98 200 90 Z'

/** Goggle mark at the outer corner of the right eye (mirrored for the left). */
const GOGGLE = 'M247 117 C256 111 265 113 271 124 C264 123 257 124 251 127 Z'

/** Classic husky markings: forehead stripe, eyebrow spots, goggles. */
function Markings() {
  return (
    <g>
      {/* grey stripe down the forehead */}
      <path d="M192 58 L208 58 L205.5 102 Q200 110 194.5 102 Z" fill={FUR} />
      {/* white eyebrow spots */}
      <ellipse cx={nx(168)} cy="84" rx="8" ry="5" fill={WHITE} transform={`rotate(-14 ${nx(168)} 84)`} />
      <ellipse cx={nx(232)} cy="84" rx="8" ry="5" fill={WHITE} transform={`rotate(14 ${nx(232)} 84)`} />
      {/* soft "goggle" marks at the outer corners of the eyes */}
      <path d={GOGGLE} fill={FUR} />
      <path d={mirrorPath(GOGGLE)} fill={FUR} />
    </g>
  )
}

/** The white snout sticking out toward me, with a big black nose. */
function Muzzle({ blush }: { blush: boolean }) {
  return (
    <g>
      <ellipse cx={nx(150)} cy="168" rx="11" ry="7" fill={PINK} opacity={blush ? 0.85 : 0.5} />
      <ellipse cx={nx(250)} cy="168" rx="11" ry="7" fill={PINK} opacity={blush ? 0.85 : 0.5} />
      <path
        d="M172 158 C172 140 228 140 228 158 C232 182 218 198 200 198 C182 198 168 182 172 158 Z"
        fill={WHITE}
        stroke={SHADE}
        strokeWidth="2"
        opacity="0.95"
      />
      <path d="M187 152 Q200 145 213 152 Q211 164 200 167 Q189 164 187 152 Z" fill={NOSE} />
      <ellipse cx="195" cy="151" rx="4" ry="2" fill="white" opacity="0.75" />
    </g>
  )
}

interface HeadProps {
  motion: PartMotion
  eyes: EyeKind
  mouth: MouthKind
}

export function Head({ motion: m, eyes, mouth }: HeadProps) {
  return (
    <motion.g style={{ ...fillBox, originX: 0.5, originY: 0.85 }} animate={m.animate} transition={m.transition}>
      <Ears />
      <Fluff paths={[SKULL, ...both([...CHEEK_UPPER, ...CHEEK_LOWER]), ...TOP_TUFT].map(n)} fill={FUR} />
      <path d={n(MASK)} fill={WHITE} />
      <Fluff paths={both(CHEEK_LOWER).map(n)} fill={WHITE} outlined={false} />
      <Markings />
      <Eyes kind={eyes} />
      <Muzzle blush={eyes === 'happy'} />
      <Mouth kind={mouth} />
    </motion.g>
  )
}
