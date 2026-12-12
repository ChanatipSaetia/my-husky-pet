/** Shared colours and SVG helpers for every husky part. */

// Black-and-white coat with soft painted shading (gradients live in Defs.tsx).
export const COAT = 'url(#husky-coat)'
export const COAT_FLAT = '#3a3337' // for small details
export const WHITE = '#fdfbf8' // warm white fur
export const SHADE = '#d9d2dc' // soft shading on white fur
export const LINE = '#2a2428' // thin outline
export const PINK = '#f7a1a8'
export const EAR_INNER = 'url(#husky-ear)'
export const TONGUE = '#ee5a66'
export const MOUTH_DARK = '#6b1f2a'
export const NOSE = '#1d191c'
export const EYE_DARK = '#16202e'
export const IRIS = 'url(#husky-iris)'

/** Thin outline: shapes are defined by colour and shading, not thick lines. */
export const OUTLINE_WIDTH = 2
export const outline = { stroke: LINE, strokeWidth: OUTLINE_WIDTH, strokeLinejoin: 'round' as const }

/** Make transform origins relative to the shape itself (needed for SVG). */
export const fillBox = { transformBox: 'fill-box' as const }
