import type { CSSProperties, ReactNode } from 'react'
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
  /** Equal buttons, this many in a row, when the options need more than one row. */
  columns?: number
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
  columns,
}: OptionGroupProps<T>) {
  const withNotes = options.some((option) => option.note)
  const layout = withNotes ? styles.cards : columns ? styles.grid : ''
  return (
    <fieldset
      className={`${styles.group} ${layout}`}
      style={columns ? ({ '--columns': columns } as CSSProperties) : undefined}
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
