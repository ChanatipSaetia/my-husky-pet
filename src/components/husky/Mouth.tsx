import type { MouthKind } from './animations'
import { LINE, TONGUE } from './palette'

/** Mouth on the muzzle, under the nose. */
export function Mouth({ kind }: { kind: MouthKind }) {
  if (kind === 'awoo') {
    return (
      <g>
        <path d="M200 167 v4" stroke={LINE} strokeWidth="3" strokeLinecap="round" />
        <ellipse cx="200" cy="183" rx="8.5" ry="10.5" fill="#5a2b3a" stroke={LINE} strokeWidth="2.5" />
        <ellipse cx="200" cy="188" rx="5" ry="4" fill={TONGUE} />
      </g>
    )
  }
  return (
    <g>
      {kind === 'tongue' && (
        <path
          d="M193 178 Q193 197 200 197 Q207 197 207 178 Z"
          fill={TONGUE}
          stroke={LINE}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      )}
      <path
        d="M200 167 v6 M187 175 Q194 183 200 173 Q206 183 213 175"
        stroke={LINE}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </g>
  )
}
