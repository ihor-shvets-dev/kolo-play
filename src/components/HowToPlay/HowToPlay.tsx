import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import styles from './HowToPlay.module.css'

export interface RuleStep {
  title?: ReactNode
  text: ReactNode
}

interface HowToPlayProps {
  steps: readonly RuleStep[]
  /** Extra content under the steps, such as a points table. */
  children?: ReactNode
}

/**
 * "How to play": the rules as numbered steps. Every game starts with them open, so a first
 * screen never looks empty; players who know the game can fold them away.
 */
export function HowToPlay({ steps, children }: HowToPlayProps) {
  const { t } = useTranslation()
  return (
    <details className={styles.rules} open>
      <summary className={styles.title}>{t('ui.howToPlay')}</summary>
      <ol className={styles.steps}>
        {steps.map((step, index) => (
          <li key={index}>
            {step.title && <strong>{step.title}</strong>}
            <span>{step.text}</span>
          </li>
        ))}
      </ol>
      {children}
    </details>
  )
}
