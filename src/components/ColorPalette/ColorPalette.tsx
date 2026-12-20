import { useTranslation } from 'react-i18next'
import { COLOR_COUNT, colorToken } from '../../players/roster'
import styles from './ColorPalette.module.css'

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
      {Array.from({ length: COLOR_COUNT }, (_, color) => (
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
