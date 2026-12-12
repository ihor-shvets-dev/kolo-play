import { useTranslation } from 'react-i18next'
import type { PadKey } from '../../games/whos-closer/numberInput'
import { useKeyboard } from '../../hooks/useKeyboard'
import { KeyboardHints } from '../../components/KeyboardHints/KeyboardHints'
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

  useKeyboard((event) => {
    if (/^\d$/.test(event.key)) onKey(event.key as PadKey)
    else if (event.key === ',' || event.key === '.') onKey('.')
    else if (event.key === '-') onKey('±')
    else if (event.key === 'Backspace') onKey('⌫')
    else if (event.key === 'Enter' && canConfirm) onConfirm()
    else if (event.key === ' ' && onPass && !event.repeat) onPass()
    else return false
  })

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
            <button type="button" className={`${styles.key} ${styles.passKey}`} onClick={onPass}>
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
      <KeyboardHints
        hints={[
          { keys: ['0–9'], label: t('keyboard.actions.typeNumber') },
          { keys: [t('keyboard.keys.enter')], label: t('keyboard.actions.confirm') },
          ...(onPass
            ? [{ keys: [t('keyboard.keys.space')], label: t('keyboard.actions.pass') }]
            : []),
        ]}
      />
    </div>
  )
}
