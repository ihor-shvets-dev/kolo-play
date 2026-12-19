import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { canVibrate } from '../../feedback/feedback'
import { SUPPORTED_LANGUAGES, type Language } from '../../i18n'
import { updateSettings, useSettings } from '../../settings/useSettings'
import type { Settings } from '../../settings/settings'
import { Button } from '../Button/Button'
import { Icon } from '../Icon/Icon'
import { OptionGroup } from '../OptionGroup/OptionGroup'
import { forgetPlayers, usePlayers } from '../PlayerList/usePlayers'
import { SettingsSection } from '../SettingsSection/SettingsSection'
import { Toggle } from '../Toggle/Toggle'
import styles from './SettingsDialog.module.css'

const REPO_URL = 'https://github.com/ihor-shvets-dev/razom'

/**
 * A modal dialog with the app-wide preferences. It is a native <dialog>, so
 * the browser traps focus, closes it on Esc and hands focus back to the gear.
 */
export function SettingsDialog({ onClose }: { onClose: () => void }) {
  const { t, i18n } = useTranslation()
  const settings = useSettings()
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (!element.open) element.showModal()
    // A tap on the dimmed backdrop lands on the dialog itself. Esc is handled by the browser.
    const closeOnBackdrop = (event: MouseEvent) => event.target === element && element.close()
    element.addEventListener('click', closeOnBackdrop)
    return () => element.removeEventListener('click', closeOnBackdrop)
  }, [])

  const toggles: (keyof Settings)[] = canVibrate
    ? ['sound', 'vibration', 'keepScreenOn']
    : ['sound', 'keepScreenOn']

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby="settings-title"
      onClose={onClose}
    >
      <div className={styles.head}>
        <h2 id="settings-title" className={styles.title}>
          {t('settings.title')}
        </h2>
        <button
          type="button"
          className={styles.close}
          aria-label={t('settings.close')}
          onClick={() => dialog.current?.close()}
        >
          <Icon name="close" size={20} />
        </button>
      </div>

      <SettingsSection title={t('settings.language')}>
        <OptionGroup<Language>
          label={t('settings.language')}
          value={i18n.resolvedLanguage === 'en' ? 'en' : 'uk'}
          options={SUPPORTED_LANGUAGES.map((language) => ({
            value: language,
            label: <span lang={language}>{t(`language.${language}`)}</span>,
          }))}
          onChange={(language) => void i18n.changeLanguage(language)}
        />
      </SettingsSection>

      <SettingsSection title={t('settings.playTitle')}>
        {toggles.map((key) => (
          <Toggle
            key={key}
            label={t(`settings.${key}.name`)}
            note={t(`settings.${key}.note`)}
            checked={settings[key]}
            onChange={(checked) => updateSettings({ [key]: checked })}
          />
        ))}
      </SettingsSection>

      <SavedPlayers />

      <p className={styles.about}>
        {t('settings.about')}{' '}
        <a href={REPO_URL} target="_blank" rel="noreferrer">
          {t('settings.source')}
        </a>
      </p>
    </dialog>
  )
}

/** Lets a new group start from a clean list, with one confirm step first. */
function SavedPlayers() {
  const { t } = useTranslation()
  const { names } = usePlayers(0)
  const [confirming, setConfirming] = useState(false)
  const saved = names.filter((name) => name.trim() !== '').length

  return (
    <SettingsSection
      title={t('settings.players.title')}
      hint={saved > 0 ? t('settings.players.saved', { count: saved }) : t('settings.players.none')}
    >
      {confirming ? (
        <div className={styles.confirm}>
          <p>{t('settings.players.confirm')}</p>
          <div className={styles.actions}>
            <Button
              variant="secondary"
              className={styles.small}
              onClick={() => setConfirming(false)}
            >
              {t('settings.players.keep')}
            </Button>
            <Button
              className={`${styles.small} ${styles.danger}`}
              onClick={() => {
                forgetPlayers()
                setConfirming(false)
              }}
            >
              {t('settings.players.forget')}
            </Button>
          </div>
        </div>
      ) : (
        <Button
          variant="secondary"
          className={styles.small}
          disabled={saved === 0}
          onClick={() => setConfirming(true)}
        >
          {t('settings.players.forget')}
        </Button>
      )}
    </SettingsSection>
  )
}
