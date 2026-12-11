import type { ReactNode } from 'react'
import { Link, type To } from 'react-router'
import styles from './LinkButton.module.css'

interface LinkButtonProps {
  to: To
  children: ReactNode
}

/** A navigation link styled as the primary bonfire button. */
export function LinkButton({ to, children }: LinkButtonProps) {
  return (
    <Link to={to} className={styles.button}>
      {children}
    </Link>
  )
}
