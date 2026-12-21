import { useTranslation } from 'react-i18next'
import { colorToken } from '../../players/roster'
import styles from './ColorPalette.module.css'

/** Every colour index, shown around the colour wheel: reds, purples, blues, greens, yellows, then brown and grey. */
const BY_HUE = [1, 15, 5, 13, 3, 12, 7, 9, 4, 2, 6, 10, 0, 8, 11, 14] as const

interface ColorPaletteProps {
  /** Names the palette for screen readers, e.g. "Player 2 colour". */
  label: string
  value: number
  onChange: (color: number) => void
}

/** Every player colour as a round swatch. Players and teams pick their colour here. */
export function ColorPalette({ label, value, onChange }: ColorPaletteProps) {
  const { t } = useTranslation()
  return (
    <fieldset className={styles.palette} aria-label={label}>
      {BY_HUE.map((color) => (
        <button
          key={color}
          type="button"
          aria-pressed={value === color}
          aria-label={t('players.colorOption', { number: color + 1 })}
          className={styles.swatch}
          style={{ background: colorToken(color) }}
          onClick={() => onChange(color)}
        />
      ))}
    </fieldset>
  )
}
