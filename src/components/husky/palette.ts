/** Shared colours and SVG helpers for every husky part. */
export const FUR = '#7f8ea8' // grey coat
export const FUR_DARK = '#5d6b84' // cap, saddle, goggle markings
export const WHITE = '#fbfdff'
export const SHADE = '#dfe6f0' // soft shading on white fur
export const LINE = '#3f4b63'
export const PINK = '#f6a8b8'
export const EAR_INNER = '#f3e3ea'
export const TONGUE = '#ef7f97'
export const NOSE = '#262433'
export const EYE_DARK = '#1c2a3d'
export const IRIS = '#5b9bd8'

/** How wide the head is (1 = original). Lower = slimmer face. */
export const FACE_WIDTH = 0.8

/** How far each eye moves toward the centre to fit the narrower face. */
export const EYE_SHIFT = (233 - 200) * (1 - FACE_WIDTH)

/** Outline used on every main shape, for the soft "sticker" look. */
export const outline = { stroke: LINE, strokeWidth: 3, strokeLinejoin: 'round' as const }

/** Make transform origins relative to the shape itself (needed for SVG). */
export const fillBox = { transformBox: 'fill-box' as const }
