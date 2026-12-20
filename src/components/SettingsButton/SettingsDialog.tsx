import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { canVibrate } from '../../feedback/feedback'
import { SUPPORTED_LANGUAGES, type Language } from '../../i18n'
import { updateSettings, useSettings } from '../../settings/useSettings'
import type { Settings } from '../../settings/settings'
import { Icon } from '../Icon/Icon'
import { OptionGroup } from '../OptionGroup/OptionGroup'
import { colorToken } from '../../players/roster'
import { PlayerCircles } from '../PlayerCircles/PlayerCircles'
import { useRoster } from '../PlayerList/usePlayers'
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

      <RosterSection onOpen={() => dialog.current?.close()} />

      <p className={styles.about}>
        {t('settings.about')}{' '}
        <a href={REPO_URL} target="_blank" rel="noreferrer">
          {t('settings.source')}
        </a>
      </p>
    </dialog>
  )
}

/** Who is at the table, with a way into the players and teams screen. */
function RosterSection({ onOpen }: { onOpen: () => void }) {
  const { t } = useTranslation()
  const { players, teams } = useRoster()
  const named = players.filter((player) => player.name.trim() !== '')

  return (
    <SettingsSection
      title={t('settings.players.title')}
      hint={
        named.length > 0
          ? t('settings.players.summary', { players: named.length, teams: teams.length })
          : t('settings.players.none')
      }
    >
      {named.length > 0 && (
        <PlayerCircles
          className={styles.circles}
          colors={named.map((player) => colorToken(player.color))}
        />
      )}
      <Link to="/players" className={styles.link} onClick={onOpen}>
        {t('settings.players.edit')}
      </Link>
    </SettingsSection>
  )
}
