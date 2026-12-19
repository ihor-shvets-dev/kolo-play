import type { ReactNode } from 'react'
import styles from './ScreenLayout.module.css'

interface ScreenLayoutProps {
  /** Usually a `StepHeader`, above the content. */
  header?: ReactNode
  /** Main actions, floating at the bottom of the viewport (no background, so the glow shows). */
  footer?: ReactNode
  /**
   * A second half for desktop, such as the rules beside a game's intro. On a phone it
   * simply follows the content; from 64rem wide it gets its own column on the right.
   */
  aside?: ReactNode
  /**
   * Desktop width. `wide` gives room to a grid of tiles (categories, themes);
   * `columns` also flows the blocks into two columns, for a long list of settings.
   */
  width?: 'column' | 'wide' | 'columns'
  children: ReactNode
}

/** The frame of every setup and menu screen: header, content, actions at the bottom. */
export function ScreenLayout({
  header,
  footer,
  aside,
  width = 'column',
  children,
}: ScreenLayoutProps) {
  const layout = aside
    ? styles.split
    : { column: '', wide: styles.wide, columns: `${styles.wide} ${styles.columns}` }[width]
  return (
    <section className={`${styles.screen} ${layout}`}>
      {header}
      <div className={styles.content}>{children}</div>
      {aside && <div className={styles.aside}>{aside}</div>}
      {footer && <div className={styles.footer}>{footer}</div>}
    </section>
  )
}
