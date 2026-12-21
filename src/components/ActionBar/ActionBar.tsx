import type { ReactNode } from 'react'
import styles from './ActionBar.module.css'

interface ActionBarProps {
  className?: string
  children: ReactNode
}

/**
 * A screen's main buttons (Start, Next, Play again…), at the very bottom of the screen, after
 * the content. Every setup, results and between-turns screen uses it.
 */
export function ActionBar({ className, children }: ActionBarProps) {
  return <div className={className ? `${styles.bar} ${className}` : styles.bar}>{children}</div>
}
