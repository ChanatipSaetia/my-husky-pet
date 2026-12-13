import { LINE, OUTLINE_WIDTH } from './palette'

interface FluffProps {
  /** shapes merged into one furry silhouette */
  paths: string[]
  fill: string
  /** draw one shared outline around the whole shape */
  outlined?: boolean
}

/**
 * Fur made of several overlapping shapes (body + pointed tufts).
 * Outline layer first (thick stroke), fill layer on top, so the outline
 * only shows around the outside of the whole shape.
 */
export function Fluff({ paths, fill, outlined = true }: FluffProps) {
  return (
    <g>
      {outlined && (
        <g fill={LINE} stroke={LINE} strokeWidth={OUTLINE_WIDTH * 2} strokeLinejoin="round">
          {paths.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
      )}
      <g fill={fill}>
        {paths.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </g>
  )
}
