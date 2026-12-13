import { useId, type CSSProperties, type ReactNode } from 'react'
import styles from './SettingsSection.module.css'

interface SettingsSectionProps {
  title: string
  /** Right side of the heading: a count, or a small action like "Select all". */
  aside?: ReactNode
  hint?: ReactNode
  className?: string
  style?: CSSProperties
  children: ReactNode
}

/** A titled group of settings on a card. Every game's setup is built from these. */
export function SettingsSection({
  title,
  aside,
  hint,
  className,
  style,
  children,
}: SettingsSectionProps) {
  const id = useId()
  return (
    <section
      className={className ? `${styles.section} ${className}` : styles.section}
      style={style}
      aria-labelledby={id}
    >
      <div className={styles.head}>
        <h2 className={styles.title} id={id}>
          {title}
        </h2>
        {aside && <div className={styles.aside}>{aside}</div>}
      </div>
      {hint && <p className={styles.hint}>{hint}</p>}
      {children}
    </section>
  )
}
