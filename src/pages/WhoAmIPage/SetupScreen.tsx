import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../../components/Button/Button'
import { CategoryPicker } from '../../components/CategoryPicker/CategoryPicker'
import { FormError } from '../../components/FormError/FormError'
import { OptionGroup } from '../../components/OptionGroup/OptionGroup'
import { PlayerList } from '../../components/PlayerList/PlayerList'
import { ScreenLayout } from '../../components/ScreenLayout/ScreenLayout'
import { SettingsSection } from '../../components/SettingsSection/SettingsSection'
import { StepHeader } from '../../components/StepHeader/StepHeader'
import { TextField } from '../../components/TextField/TextField'
import { MAX_PLAYERS, type PlayersError } from '../../players/players'
import {
  CATEGORIES,
  DURATIONS,
  MAX_CUSTOM_LENGTH,
  TOPICS,
  type Category,
  type Mode,
  type SetupError,
} from '../../games/who-am-i/whoAmI'
import styles from './WhoAmIPage.module.css'
import type { WhoAmI } from './useWhoAmI'

const TOPIC_EMOJI: Readonly<Record<Category, string>> = {
  animals: '🦒',
  countries: '🌍',
  famous: '⭐',
  food: '🍔',
  heroes: '🦸',
  jobs: '👩‍🚒',
  sports: '⚽',
  things: '🧸',
}

interface SetupScreenProps {
  game: WhoAmI
  mode: Mode
  error: SetupError | PlayersError | null
}

export function SetupScreen({ game, mode, error }: SetupScreenProps) {
  const { t } = useTranslation()
  const { settings, update } = game
  const hasCustom = settings.topics.includes('custom')
  const [editingPlayers, setEditingPlayers] = useState(false)
  const errorText = (code: SetupError | PlayersError) =>
    code === 'duplicateNames' || code === 'tooMany'
      ? t(`players.errors.${code}`, { max: MAX_PLAYERS })
      : t(`whoAmI.setup.${code}`)

  return (
    <ScreenLayout
      header={<StepHeader title={t(`whoAmI.modes.${mode}.title`)} onBack={game.home} />}
      footer={
        <>
          {error && <FormError>{errorText(error)}</FormError>}
          <Button
            className={mode === 'fast' ? undefined : styles.primarySun}
            onClick={() => game.start(mode)}
          >
            {t('whoAmI.setup.start')}
          </Button>
        </>
      }
    >
      <p className={styles.lead}>{t(`whoAmI.modes.${mode}.intro`)}</p>

      <SettingsSection
        title={t('whoAmI.setup.name')}
        aside={
          <button
            type="button"
            className={styles.link}
            aria-expanded={editingPlayers}
            onClick={() => setEditingPlayers(!editingPlayers)}
          >
            {t('whoAmI.setup.editPlayers')}
          </button>
        }
      >
        <OptionGroup
          label={t('whoAmI.setup.name')}
          value={game.guesser}
          options={game.names.map((name) => ({ value: name, label: name }))}
          onChange={game.pickGuesser}
        />
        {editingPlayers && <PlayerList minPlayers={2} maxPlayers={MAX_PLAYERS} />}
      </SettingsSection>

      <CategoryPicker
        title={t('whoAmI.setup.topics')}
        items={CATEGORIES.map((topic) => ({
          id: topic,
          name: t(`whoAmI.topics.${topic}`),
          emoji: TOPIC_EMOJI[topic],
        }))}
        extras={[
          {
            id: 'custom',
            name: t('whoAmI.topics.custom'),
            emoji: '✍️',
          },
        ]}
        selected={settings.topics}
        onChange={(topics) =>
          update({ ...settings, topics: TOPICS.filter((topic) => topics.includes(topic)) })
        }
      />
      {hasCustom && (
        <TextField
          multiline
          label={t('whoAmI.setup.customLabel')}
          hint={t('whoAmI.setup.customHint')}
          maxLength={MAX_CUSTOM_LENGTH}
          placeholder={t('whoAmI.setup.customPlaceholder')}
          value={settings.custom}
          onChange={(event) => update({ ...settings, custom: event.target.value })}
        />
      )}

      {mode === 'fast' && (
        <SettingsSection title={t('whoAmI.setup.duration')}>
          <OptionGroup
            label={t('whoAmI.setup.duration')}
            value={settings.duration}
            options={DURATIONS.map((seconds) => ({
              value: seconds,
              label: t('whoAmI.setup.seconds', { seconds }),
            }))}
            onChange={(duration) => update({ ...settings, duration })}
          />
        </SettingsSection>
      )}
    </ScreenLayout>
  )
}
