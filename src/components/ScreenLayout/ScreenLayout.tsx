import type { ReactNode } from 'react'
import styles from './ScreenLayout.module.css'

interface ScreenLayoutProps {
  /** Usually a `StepHeader`, above the content. */
  header?: ReactNode
  /** Main actions, kept at the bottom of the screen (no background, so the glow shows). */
  footer?: ReactNode
  children: ReactNode
}

/** The frame of every setup and menu screen: header, content, actions at the bottom. */
export function ScreenLayout({ header, footer, children }: ScreenLayoutProps) {
  return (
    <section className={styles.screen}>
      {header}
      <div className={styles.content}>{children}</div>
      {footer && <div className={styles.footer}>{footer}</div>}
    </section>
  )
}
