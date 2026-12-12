import { useId, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import styles from './TextField.module.css'

interface BaseProps {
  label: string
  /** Hide the label visually when the screen already says what to type. */
  hideLabel?: boolean
  hint?: string
}

type InputProps = BaseProps & { multiline?: false } & InputHTMLAttributes<HTMLInputElement>
type AreaProps = BaseProps & { multiline: true } & TextareaHTMLAttributes<HTMLTextAreaElement>

/** A labelled text box (one line or several) with an optional hint under it. */
export function TextField(props: InputProps | AreaProps) {
  const id = useId()
  const hintId = props.hint ? `${id}-hint` : undefined
  const label = (
    <label htmlFor={id} className={props.hideLabel ? styles.srOnly : styles.label}>
      {props.label}
    </label>
  )
  const hint = props.hint && (
    <p id={hintId} className={styles.hint}>
      {props.hint}
    </p>
  )

  if (props.multiline) {
    const { label: _label, hideLabel: _hide, hint: _hint, multiline: _multi, ...rest } = props
    return (
      <div className={styles.field}>
        {label}
        <textarea
          id={id}
          className={`${styles.input} ${styles.area}`}
          aria-describedby={hintId}
          {...rest}
        />
        {hint}
      </div>
    )
  }

  const { label: _label, hideLabel: _hide, hint: _hint, multiline: _multi, ...rest } = props
  return (
    <div className={styles.field}>
      {label}
      <input
        id={id}
        className={styles.input}
        autoComplete="off"
        aria-describedby={hintId}
        {...rest}
      />
      {hint}
    </div>
  )
}
