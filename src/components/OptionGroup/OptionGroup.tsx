import type { ReactNode } from 'react'
import styles from './OptionGroup.module.css'

export interface Option<T> {
  value: T
  label: ReactNode
  /** A second line under the label, e.g. an example or the player count. */
  note?: ReactNode
}

interface OptionGroupProps<T> {
  /** Names the group for screen readers; the visible title comes from the section. */
  label: string
  options: readonly Option<T>[]
  value: T
  onChange: (value: T) => void
}

/**
 * Pick one of a few options: a segmented row when the options are short,
 * stacked cards when they carry a note.
 */
export function OptionGroup<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: OptionGroupProps<T>) {
  const withNotes = options.some((option) => option.note)
  return (
    <fieldset
      className={withNotes ? `${styles.group} ${styles.cards}` : styles.group}
      aria-label={label}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={styles.option}
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          <strong>{option.label}</strong>
          {option.note && <span>{option.note}</span>}
        </button>
      ))}
    </fieldset>
  )
}
