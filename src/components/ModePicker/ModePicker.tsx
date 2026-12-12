import styles from './ModePicker.module.css'

export interface Mode<T> {
  value: T
  emoji: string
  title: string
  description: string
}

interface ModePickerProps<T> {
  /** Names the group for screen readers, e.g. "Game mode". */
  label: string
  modes: readonly Mode<T>[]
  value: T
  onChange: (value: T) => void
}

/** Choose how to play: large cards, one per game mode. Every game with modes uses this. */
export function ModePicker<T extends string>({
  label,
  modes,
  value,
  onChange,
}: ModePickerProps<T>) {
  return (
    <fieldset className={styles.modes} aria-label={label}>
      {modes.map((mode) => (
        <button
          key={mode.value}
          type="button"
          className={styles.mode}
          aria-pressed={mode.value === value}
          onClick={() => onChange(mode.value)}
        >
          <span className={styles.emoji} aria-hidden="true">
            {mode.emoji}
          </span>
          <span className={styles.text}>
            <strong>{mode.title}</strong>
            <span>{mode.description}</span>
          </span>
        </button>
      ))}
    </fieldset>
  )
}
