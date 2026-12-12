import type { ReactNode } from 'react'
import styles from './FormError.module.css'

/** A setup problem, read out as soon as it appears. */
export function FormError({ children }: { children: ReactNode }) {
  return (
    <p className={styles.error} role="alert">
      {children}
    </p>
  )
}
