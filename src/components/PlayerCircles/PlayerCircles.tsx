import styles from './PlayerCircles.module.css'

interface PlayerCirclesProps {
  /** CSS colours, one circle each, e.g. from `colorToken`. */
  colors: readonly string[]
  className?: string
}

/** How big a circle is next to the ring it sits on: more circles, smaller petals. */
function petalSize(count: number): number {
  if (count <= 3) return 1.35
  if (count <= 5) return 1.15
  return 1.05
}

/**
 * The app icon's overlapping circles, drawn with the colours of the people at
 * the table: one circle per player (or team), brightest where they overlap.
 */
export function PlayerCircles({ colors, className }: PlayerCirclesProps) {
  if (colors.length === 0) return null
  const ring = colors.length === 1 ? 0 : 10
  const radius =
    colors.length === 1 ? 13 : colors.length === 2 ? 15 : ring * petalSize(colors.length)
  const extent = ring + radius + 1
  const circles = colors.map((color, index) => {
    // The first circle on top, like the icon; two circles side by side.
    const angle =
      colors.length === 2 ? Math.PI * index : -Math.PI / 2 + (2 * Math.PI * index) / colors.length
    return { color, x: ring * Math.cos(angle), y: ring * Math.sin(angle) }
  })

  return (
    <svg
      className={[styles.circles, className].filter(Boolean).join(' ')}
      viewBox={`${-extent} ${-extent} ${extent * 2} ${extent * 2}`}
      aria-hidden="true"
    >
      <g className={styles.group}>
        {circles.map(({ color, x, y }, index) => (
          <circle
            key={index}
            className={styles.circle}
            cx={x.toFixed(2)}
            cy={y.toFixed(2)}
            r={radius.toFixed(2)}
            style={{ fill: color }}
          />
        ))}
      </g>
    </svg>
  )
}
