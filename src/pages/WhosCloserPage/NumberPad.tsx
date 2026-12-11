import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import type { PadKey } from '../../games/whos-closer/numberInput'
import styles from './WhosCloserPage.module.css'

interface NumberPadProps {
  onKey: (key: PadKey) => void
  onConfirm: () => void
  confirmLabel: string
  canConfirm: boolean
  /** Shown in closest mode only: answering is optional there. */
  onPass?: () => void
}

const DIGIT_ROWS: readonly PadKey[][] = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
]

/** A phone-style keypad. Also listens to the physical keyboard on laptops. */
export function NumberPad({ onKey, onConfirm, confirmLabel, canConfirm, onPass }: NumberPadProps) {
  const { t, i18n } = useTranslation()
  const decimalSign = i18n.language === 'uk' ? ',' : '.'

  useEffect(() => {
    const handle = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLTextAreaElement || event.target instanceof HTMLInputElement)
        return
      if (/^\d$/.test(event.key)) onKey(event.key as PadKey)
      else if (event.key === ',' || event.key === '.') onKey('.')
      else if (event.key === '-') onKey('±')
      else if (event.key === 'Backspace') onKey('⌫')
      else if (event.key === 'Enter' && canConfirm) onConfirm()
      else if (event.key === ' ' && onPass && !event.repeat) onPass()
      else return
      event.preventDefault()
    }
    window.addEventListener('keydown', handle)
    return () => window.removeEventListener('keydown', handle)
  }, [onKey, onConfirm, canConfirm, onPass])

  const key = (value: PadKey, label: string, extra = '') => (
    <button
      type="button"
      className={`${styles.key} ${extra}`}
      aria-label={label}
      onClick={() => onKey(value)}
    >
      {value === '.' ? decimalSign : value}
    </button>
  )

  return (
    <div className={styles.pad}>
      {DIGIT_ROWS.map((row, index) => (
        <div key={index} className={styles.padRow}>
          {row.map((digit) => key(digit, digit))}
          {index === 0 && key('⌫', t('whosCloser.answer.erase'), styles.fnKey)}
          {index === 1 && key('±', t('whosCloser.answer.sign'), styles.fnKey)}
          {index === 2 && key('.', t('whosCloser.answer.decimal'), styles.fnKey)}
        </div>
      ))}
      <div className={styles.padRow}>
        {onPass ? (
          <>
            <button
              type="button"
              className={`${styles.key} ${styles.passKey}`}
              aria-label={t('whosCloser.answer.passLabel')}
              onClick={onPass}
            >
              {t('whosCloser.answer.pass')}
            </button>
            {key('0', '0')}
          </>
        ) : (
          key('0', '0', styles.wideKey)
        )}
        <button
          type="button"
          className={`${styles.key} ${styles.okKey}`}
          disabled={!canConfirm}
          onClick={onConfirm}
        >
          {confirmLabel} ✓
        </button>
      </div>
    </div>
  )
}
