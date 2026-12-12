import { useTranslation } from 'react-i18next'
import styles from './KeyboardHints.module.css'

export interface KeyboardHint {
  /** Keys that do the same thing, e.g. ['↑', '1']. */
  keys: readonly string[]
  label: string
}

/**
 * A quiet line of shortcuts under a game screen. Shown only with a mouse or trackpad,
 * since a phone has no keyboard to press.
 */
export function KeyboardHints({ hints }: { hints: readonly KeyboardHint[] }) {
  const { t } = useTranslation()
  if (hints.length === 0) return null

  return (
    <ul className={styles.hints} aria-label={t('keyboard.label')}>
      {hints.map(({ keys, label }) => (
        <li key={label} className={styles.hint}>
          {keys.map((key) => (
            <kbd key={key} className={styles.key}>
              {key}
            </kbd>
          ))}
          <span>{label}</span>
        </li>
      ))}
    </ul>
  )
}
