import { motion } from 'motion/react'
import type { EyeKind, MouthKind, PartMotion } from './animations'
import { Eyes } from './Eyes'
import { Fluff } from './Fluff'
import { both, spike } from './tufts'
import { Mouth } from './Mouth'
import {
  EAR_INNER,
  FUR,
  NOSE,
  PINK,
  SHADE,
  WHITE,
  fillBox,
  outline,
} from './palette'

/** High, thick, upright triangle ears with fluffy light insides. */
function Ears() {
  return (
    <g>
      <path d="M126 106 C122 72 130 42 144 22 C160 34 178 56 188 80 Z" fill={FUR} {...outline} />
      <path d="M140 90 C138 68 143 48 150 36 C160 48 170 62 177 80 Z" fill={EAR_INNER} />
      <path d="M146 86 l6 -12 M156 84 l4 -14" stroke={SHADE} strokeWidth="2.5" strokeLinecap="round" />

      <path d="M274 106 C278 72 270 42 256 22 C240 34 222 56 212 80 Z" fill={FUR} {...outline} />
      <path d="M260 90 C262 68 257 48 250 36 C240 48 230 62 223 80 Z" fill={EAR_INNER} />
      <path d="M254 86 l-6 -12 M244 84 l-4 -14" stroke={SHADE} strokeWidth="2.5" strokeLinecap="round" />
    </g>
  )
}

/** How wide the head is (1 = original). Lower = slimmer face. */
const FACE_WIDTH = 0.8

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

/** Classic husky markings: forehead stripe, eyebrow spots, goggles. */
function Markings() {
  return (
    <g>
      {/* grey stripe down the forehead */}
      <path d="M191 58 L209 58 L206 102 Q200 110 194 102 Z" fill={FUR} />
      {/* white eyebrow spots */}
      <ellipse cx="168" cy="84" rx="9" ry="5" fill={WHITE} transform="rotate(-14 168 84)" />
      <ellipse cx="232" cy="84" rx="9" ry="5" fill={WHITE} transform="rotate(14 232 84)" />
      {/* dark "goggle" marks at the outer corners of the eyes */}
      <path d="M250 116 C262 110 276 114 286 128 C276 126 266 126 256 128 Z" fill={FUR} />
      <path d="M150 116 C138 110 124 114 114 128 C124 126 134 126 144 128 Z" fill={FUR} />
    </g>
  )
}

/** The white snout sticking out toward me, with a big black nose. */
function Muzzle({ blush }: { blush: boolean }) {
  return (
    <g>
      <ellipse cx="150" cy="168" rx="12" ry="7" fill={PINK} opacity={blush ? 0.85 : 0.5} />
      <ellipse cx="250" cy="168" rx="12" ry="7" fill={PINK} opacity={blush ? 0.85 : 0.5} />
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
      {/* head shape and fur, narrowed for a slimmer face (eyes/nose keep their size) */}
      <g transform={`translate(200 0) scale(${FACE_WIDTH} 1) translate(-200 0)`}>
        <Ears />
        <Fluff paths={[SKULL, ...both([...CHEEK_UPPER, ...CHEEK_LOWER]), ...TOP_TUFT]} fill={FUR} />
        <path d={MASK} fill={WHITE} />
        <Fluff paths={both(CHEEK_LOWER)} fill={WHITE} outlined={false} />
        <Markings />
      </g>
      <Eyes kind={eyes} />
      <Muzzle blush={eyes === 'happy'} />
      <Mouth kind={mouth} />
    </motion.g>
  )
}
