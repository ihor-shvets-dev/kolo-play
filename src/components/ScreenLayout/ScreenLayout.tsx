import type { ReactNode } from 'react'
import { ActionBar } from '../ActionBar/ActionBar'
import styles from './ScreenLayout.module.css'

interface ScreenLayoutProps {
  /** Usually a `StepHeader`, above the content. */
  header?: ReactNode
  /** Main actions, pinned to the bottom of the screen (see `ActionBar`). */
  footer?: ReactNode
  /**
   * Desktop width. `wide` gives room to a grid of tiles (categories, themes);
   * `columns` also flows the blocks into two columns, for a long list of settings.
   */
  width?: 'column' | 'wide' | 'columns'
  children: ReactNode
}

/** The frame of every setup and menu screen: header, content, actions at the bottom. */
export function ScreenLayout({ header, footer, width = 'column', children }: ScreenLayoutProps) {
  const layout = { column: '', wide: styles.wide, columns: `${styles.wide} ${styles.columns}` }[
    width
  ]
  // A game's first screen has no step header; on desktop it sits in the middle of the screen.
  const intro = header ? '' : styles.intro
  return (
    <section className={[styles.screen, layout, intro].filter(Boolean).join(' ')}>
      {header}
      <div className={styles.content}>{children}</div>
      {footer && <ActionBar className={styles.footer}>{footer}</ActionBar>}
    </section>
  )
}
