import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from '../Icon/Icon'
import styles from './SettingsButton.module.css'
import { SettingsDialog } from './SettingsDialog'

/** The gear in the header. It opens the settings: language, sound and the rest. */
export function SettingsButton() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        className={styles.button}
        aria-label={t('settings.open')}
        title={t('settings.open')}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <Icon name="settings" size={20} />
      </button>
      {open && <SettingsDialog onClose={() => setOpen(false)} />}
    </>
  )
}
