import { useId } from 'react'
import styles from './Toggle.module.css'

interface ToggleProps {
  label: string
  note?: string
  checked: boolean
  onChange: (checked: boolean) => void
}

/** An on/off setting: a switch with its name and a short explanation. */
export function Toggle({ label, note, checked, onChange }: ToggleProps) {
  const id = useId()
  return (
    <div className={styles.toggle}>
      <label htmlFor={id} className={styles.text}>
        <strong>{label}</strong>
        {note && <span id={`${id}-note`}>{note}</span>}
      </label>
      <input
        id={id}
        type="checkbox"
        role="switch"
        className={styles.switch}
        checked={checked}
        aria-checked={checked}
        aria-describedby={note ? `${id}-note` : undefined}
        onChange={(event) => onChange(event.target.checked)}
      />
    </div>
  )
}
