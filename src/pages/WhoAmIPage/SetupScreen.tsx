import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Icon } from '../../components/Icon/Icon'
import { PlayerList } from '../../components/PlayerList/PlayerList'
import { MAX_PLAYERS, type PlayersError } from '../../players/players'
import {
  DURATIONS,
  MAX_CUSTOM_LENGTH,
  parseCustom,
  toggleTopic,
  TOPICS,
  type Mode,
  type SetupError,
} from '../../games/who-am-i/whoAmI'
import styles from './WhoAmIPage.module.css'
import type { WhoAmI } from './useWhoAmI'

interface SetupScreenProps {
  game: WhoAmI
  mode: Mode
  error: SetupError | PlayersError | null
}

export function SetupScreen({ game, mode, error }: SetupScreenProps) {
  const { t } = useTranslation()
  const { settings, lists, update } = game
  const hasCustom = settings.topics.includes('custom')
  const [editingPlayers, setEditingPlayers] = useState(false)
  const errorText = (code: SetupError | PlayersError) =>
    code === 'duplicateNames' || code === 'tooMany'
      ? t(`players.errors.${code}`, { max: MAX_PLAYERS })
      : t(`whoAmI.setup.${code}`)

  return (
    <section className={styles.screen}>
      <button type="button" className={styles.back} onClick={game.home}>
        <Icon name="back" size={20} />
        {t('whoAmI.setup.back')}
      </button>
      <h1 className={styles.setupTitle}>{t(`whoAmI.modes.${mode}.title`)}</h1>
      <p className={styles.lead}>{t(`whoAmI.modes.${mode}.intro`)}</p>

      <fieldset className={styles.fieldset}>
        <legend className={styles.label}>{t('whoAmI.setup.name')}</legend>
        <div className={styles.chips}>
          {game.names.map((name, index) => (
            <button
              key={index}
              type="button"
              className={styles.chip}
              aria-pressed={name === game.guesser}
              onClick={() => game.pickGuesser(name)}
            >
              {name}
            </button>
          ))}
        </div>
        <button
          type="button"
          className={styles.link}
          aria-expanded={editingPlayers}
          onClick={() => setEditingPlayers(!editingPlayers)}
        >
          {t('whoAmI.setup.editPlayers')}
        </button>
        {editingPlayers && <PlayerList minPlayers={2} maxPlayers={MAX_PLAYERS} />}
      </fieldset>

      <fieldset className={styles.fieldset}>
        <legend className={styles.label}>{t('whoAmI.setup.topics')}</legend>
        <div className={styles.chips}>
          {TOPICS.map((topic) => (
            <button
              key={topic}
              type="button"
              className={styles.chip}
              aria-pressed={settings.topics.includes(topic)}
              onClick={() => update(toggleTopic(settings, topic))}
            >
              {t(`whoAmI.topics.${topic}`)}
              <small>
                {topic === 'custom' ? parseCustom(settings.custom).length : lists[topic].length}
              </small>
            </button>
          ))}
        </div>
        {hasCustom && (
          <>
            <label htmlFor="who-am-i-custom" className={styles.srOnly}>
              {t('whoAmI.setup.customLabel')}
            </label>
            <textarea
              id="who-am-i-custom"
              className={`${styles.input} ${styles.textarea}`}
              maxLength={MAX_CUSTOM_LENGTH}
              placeholder={t('whoAmI.setup.customPlaceholder')}
              value={settings.custom}
              aria-describedby="who-am-i-custom-hint"
              onChange={(event) => update({ ...settings, custom: event.target.value })}
            />
            <p id="who-am-i-custom-hint" className={styles.muted}>
              {t('whoAmI.setup.customHint')}
            </p>
          </>
        )}
      </fieldset>

      {mode === 'fast' && (
        <fieldset className={styles.fieldset}>
          <legend className={styles.label}>{t('whoAmI.setup.duration')}</legend>
          <div className={styles.chips}>
            {DURATIONS.map((seconds) => (
              <button
                key={seconds}
                type="button"
                className={styles.chip}
                aria-pressed={settings.duration === seconds}
                onClick={() => update({ ...settings, duration: seconds })}
              >
                {t('whoAmI.setup.seconds', { seconds })}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <button
        type="button"
        className={mode === 'fast' ? styles.primary : `${styles.primary} ${styles.primarySun}`}
        onClick={() => game.start(mode)}
      >
        {t('whoAmI.setup.start')}
      </button>
      {error && (
        <p className={styles.error} role="alert">
          {errorText(error)}
        </p>
      )}
    </section>
  )
}
