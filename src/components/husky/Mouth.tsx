import type { MouthKind } from './animations'
import { LINE, MOUTH_DARK, TONGUE } from './palette'

const NOSE_LINE = <path d="M200 171 v13" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />

/**
 * Open mouths are rounded triangles: a wide top that follows the smile line,
 * narrowing down to a rounded bottom, with the tongue resting in the bottom.
 */
function OpenMouth({ id, shape, tongue }: { id: string; shape: string; tongue: string }) {
  return (
    <g>
      {NOSE_LINE}
      <defs>
        <clipPath id={id}>
          <path d={shape} />
        </clipPath>
      </defs>
      <path d={shape} fill={MOUTH_DARK} />
      <path d={tongue} fill={TONGUE} clipPath={`url(#${id})`} />
      <path d={shape} fill="none" stroke={LINE} strokeWidth="2.4" strokeLinejoin="round" />
    </g>
  )
}

/** Mouth low on the muzzle, below the nose. Opens only while making a sound. */
export function Mouth({ kind }: { kind: MouthKind }) {
  if (kind === 'awoo') {
    // howling: a narrower, taller triangle
    return (
      <OpenMouth
        id="mouth-awoo"
        shape="M185 183 Q200 189 215 183 C214 200 207 214 200 214 C193 214 186 200 185 183 Z"
        tongue="M188 214 C188 204 212 204 212 214 Z"
      />
    )
  }
  if (kind === 'sneeze') {
    // a tiny round "choo"
    return (
      <g>
        {NOSE_LINE}
        <ellipse cx="200" cy="191" rx="7" ry="6" fill={MOUTH_DARK} stroke={LINE} strokeWidth="2.4" />
      </g>
    )
  }
  if (kind === 'tongue') {
    // happy open smile: wide top following the smile, rounded bottom, tongue showing
    return (
      <OpenMouth
        id="mouth-smile"
        shape="M174 183 Q187 191 200 185 Q213 191 226 183 C224 200 212 213 200 213 C188 213 176 200 174 183 Z"
        tongue="M184 214 C184 200 216 200 216 214 Z"
      />
    )
  }
  // closed: a wide happy smile
  return (
    <path
      d="M200 171 v14 M176 186 Q188 200 200 185 Q212 200 224 186"
      stroke={LINE}
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  )
}
