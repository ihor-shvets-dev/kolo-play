import { useTranslation } from 'react-i18next'
import { Icon } from '../Icon/Icon'
import styles from './Stepper.module.css'

interface StepperProps {
  /** What the number counts, for screen readers ("Spies", "Points to win"). */
  label: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
  /** Quick picks shown under the stepper. */
  presets?: readonly number[]
  /** How to show the value, e.g. "60 s". */
  format?: (value: number) => string
}

/** A number picked with − and + buttons, plus optional quick picks. */
export function Stepper({
  label,
  value,
  min,
  max,
  onChange,
  presets,
  format = String,
}: StepperProps) {
  const { t } = useTranslation()
  const set = (next: number) => onChange(Math.min(max, Math.max(min, next)))

  return (
    <div className={styles.stepper}>
      <div className={styles.controls}>
        <button
          type="button"
          className={styles.button}
          aria-label={t('ui.decrease', { label })}
          disabled={value <= min}
          onClick={() => set(value - 1)}
        >
          <Icon name="minus" />
        </button>
        <output className={styles.value} aria-label={label} aria-live="polite">
          {format(value)}
        </output>
        <button
          type="button"
          className={styles.button}
          aria-label={t('ui.increase', { label })}
          disabled={value >= max}
          onClick={() => set(value + 1)}
        >
          <Icon name="plus" />
        </button>
      </div>
      {presets && (
        <fieldset className={styles.presets} aria-label={label}>
          {presets.map((preset) => (
            <button
              key={preset}
              type="button"
              className={styles.preset}
              aria-pressed={preset === value}
              onClick={() => set(preset)}
            >
              {format(preset)}
            </button>
          ))}
        </fieldset>
      )}
    </div>
  )
}
