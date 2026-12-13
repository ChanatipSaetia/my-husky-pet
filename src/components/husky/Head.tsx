import { motion } from 'motion/react'
import type { EyeKind, Look, MouthKind, PartMotion } from './animations'
import { Highlight, Shadow } from './Defs'
import { Eyes } from './Eyes'
import { Fluff } from './Fluff'
import { Mouth } from './Mouth'
import { COAT, EAR_INNER, NOSE, PINK, SHADE, WHITE, fillBox, outline } from './palette'
import { both, mirrorPath, spike } from './tufts'

/** Big upright puppy ears set wide at the top corners (left ear; mirrored). */
const EAR = 'M124 118 C114 80 122 40 144 12 C163 28 182 54 192 82 Z'
/** White fluffy inner fur, then the warm peach inside. */
const EAR_FUR = 'M136 104 C130 78 136 50 148 30 C163 44 175 64 183 84 Z'
const EAR_IN = 'M145 92 C142 74 146 56 152 44 C161 56 169 70 175 86 Z'

/**
 * Head silhouette with real structure: rounded cranium, temples, cheeks that
 * flare out wide with fur lower down, and a jaw tapering to the chin.
 */
const SKULL =
  'M200 60 C224 58 244 72 254 94 C264 112 276 130 284 146 C288 168 280 184 268 196 C252 210 236 216 220 220 Q200 225 180 220 C164 216 148 210 132 196 C120 184 112 168 116 146 C124 130 136 112 146 94 C156 72 176 58 200 60 Z'

/** Cheek fluff: dark pointed tufts sweeping out and down. */
const CHEEK_DARK = [
  spike([120, 150], 168, 15, 20, -0.3),
  spike([118, 170], 148, 18, 22, -0.3),
  spike([127, 189], 128, 15, 20, -0.3),
]
/** Short fur strokes on the cheeks and forehead (light lines on the dark coat). */
const FUR_STROKES = both([
  'M128 118 Q133 110 140 108',
  'M122 140 Q127 132 134 130',
  'M160 84 Q167 78 176 77',
])

/**
 * Throat: soft white fur under the chin that hides the jaw line and flows
 * down into the white chest, so head and body are one piece. No outline.
 */
const THROAT = 'M144 196 C164 211 184 217 200 217 C216 217 236 211 256 196 C262 216 256 238 244 252 L156 252 C144 238 138 216 144 196 Z'
const THROAT_TUFTS = [
  ...both([
    spike([162, 248], 104, 16, 18, 0.15),
    spike([180, 251], 96, 16, 18, 0.1),
  ]),
  spike([200, 252], 90, 15, 16, 0),
]
/** Fine fur lines suggesting the fluff under the chin (no hard border). */
const THROAT_FUR = both(['M168 226 Q172 234 170 242', 'M184 230 Q187 238 185 244'])

/** Little tuft of fur on top of the head. */
const TOP_TUFT = [
  spike([193, 62], -112, 12, 12, 0),
  spike([200, 60], -90, 15, 12, 0),
  spike([207, 62], -68, 12, 12, 0),
]

/**
 * White face: lower face and cheeks, around the inner corners of the eyes,
 * leaving the dark band across the eyes like a real husky's mask.
 */
const MASK =
  'M200 116 C207 120 211 128 212 136 C222 144 238 144 250 132 C262 132 274 140 280 152 C282 172 274 188 262 198 C248 210 236 215 220 218 Q200 222 180 218 C164 215 152 210 138 198 C126 188 118 172 120 152 C126 140 138 132 150 132 C162 144 178 144 188 136 C189 128 193 120 200 116 Z'

/** White blaze up the middle of the forehead. */
const BLAZE = 'M195 66 Q200 61 205 66 L211 104 Q207 116 200 121 Q193 116 189 104 Z'

/** One ear (left ear's paths, or their mirror for the right), moving from its base. */
function Ear({ side, motion: m }: { side: 'left' | 'right'; motion: PartMotion }) {
  const paths = side === 'left' ? [EAR, EAR_FUR, EAR_IN] : [EAR, EAR_FUR, EAR_IN].map(mirrorPath)
  return (
    <motion.g
      // pivot near the base of the ear, where it meets the head
      style={{ ...fillBox, originX: side === 'left' ? 0.59 : 0.41, originY: 0.92 }}
      animate={m.animate}
      transition={m.transition}
    >
      <path d={paths[0]} fill={COAT} {...outline} />
      <path d={paths[1]} fill={WHITE} />
      <path d={paths[2]} fill={EAR_INNER} />
    </motion.g>
  )
}

function Markings() {
  return (
    <g>
      <path d={BLAZE} fill={WHITE} />
      {/* white eyebrow spots */}
      <ellipse cx="168" cy="102" rx="12" ry="7.5" fill={WHITE} transform="rotate(-12 168 102)" />
      <ellipse cx="232" cy="102" rx="12" ry="7.5" fill={WHITE} transform="rotate(12 232 102)" />
    </g>
  )
}

/** Short, wide white snout with a big shiny nose. */
function Muzzle({ blush }: { blush: boolean }) {
  return (
    <g>
      <ellipse cx="156" cy="172" rx="12" ry="7" fill={PINK} opacity={blush ? 0.8 : 0.5} filter="url(#husky-soft-sm)" />
      <ellipse cx="244" cy="172" rx="12" ry="7" fill={PINK} opacity={blush ? 0.8 : 0.5} filter="url(#husky-soft-sm)" />
      <path d="M168 162 C168 140 232 140 232 162 C236 192 222 213 200 213 C178 213 164 192 168 162 Z" fill={WHITE} stroke={SHADE} strokeWidth="1.5" />
      <path d="M185 154 Q200 146 215 154 Q213 168 200 171 Q187 168 185 154 Z" fill={NOSE} />
      <ellipse cx="194" cy="153" rx="4.5" ry="2.2" fill="white" opacity="0.8" />
    </g>
  )
}

interface HeadProps {
  motion: PartMotion
  earL: PartMotion
  earR: PartMotion
  eyes: EyeKind
  look: Look
  mouth: MouthKind
}

export function Head({ motion: m, earL, earR, eyes, look, mouth }: HeadProps) {
  return (
    <motion.g style={{ ...fillBox, originX: 0.5, originY: 0.85 }} animate={m.animate} transition={m.transition}>
      <Ear side="left" motion={earL} />
      <Ear side="right" motion={earR} />
      <Fluff paths={[SKULL, ...both(CHEEK_DARK), ...TOP_TUFT]} fill={COAT} />
      {/* soft light on the top of the head */}
      <Highlight d="M162 84 C182 72 218 72 238 84 C222 94 178 94 162 84 Z" opacity={0.2} />
      <path d={MASK} fill={WHITE} />
      {/* white throat over the jaw line, flowing into the chest */}
      <Fluff paths={[THROAT, ...THROAT_TUFTS]} fill={WHITE} outlined={false} />
      <g stroke={SHADE} strokeWidth="2" strokeLinecap="round" fill="none">
        {THROAT_FUR.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      {/* soft shading: under the cheeks, and brows above the eyes */}
      <Shadow d="M150 222 C170 236 230 236 250 222 C236 244 164 244 150 222 Z" opacity={0.1} />
      <Highlight d="M150 112 C160 104 176 104 186 110 C176 114 162 116 150 112 Z" opacity={0.16} />
      <Highlight d="M250 112 C240 104 224 104 214 110 C224 114 238 116 250 112 Z" opacity={0.16} />
      <g stroke="#8a7f86" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.7">
        {FUR_STROKES.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <Markings />
      <Eyes kind={eyes} look={look} />
      <Muzzle blush={eyes === 'happy'} />
      <Mouth kind={mouth} />
    </motion.g>
  )
}
