import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../../components/Button/Button'
import { CategoryPicker } from '../../components/CategoryPicker/CategoryPicker'
import { FormError } from '../../components/FormError/FormError'
import { GameIntro } from '../../components/GameIntro/GameIntro'
import { HowToPlay } from '../../components/HowToPlay/HowToPlay'
import { OptionGroup } from '../../components/OptionGroup/OptionGroup'
import { PlayerList } from '../../components/PlayerList/PlayerList'
import { ScreenLayout } from '../../components/ScreenLayout/ScreenLayout'
import { SettingsSection } from '../../components/SettingsSection/SettingsSection'
import { StepHeader } from '../../components/StepHeader/StepHeader'
import type { Settings } from '../../games/would-you-rather/storage'
import {
  CATEGORIES,
  CATEGORY_EMOJI,
  questionCount,
  ROUNDS,
  type QuestionBank,
} from '../../games/would-you-rather/wouldYouRather'
import { checkPlayers, MAX_PLAYERS, type PlayersError } from '../../players/players'
import styles from './WouldYouRatherPage.module.css'

const RULES = ['read', 'pick', 'argue'] as const
export const MIN_PLAYERS = 2
export type MenuStep = 'intro' | 'players' | 'settings'

interface MenuScreenProps {
  step: MenuStep
  onStep: (step: MenuStep) => void
  bank: QuestionBank
  /** The player names with defaults filled in, as the game will use them. */
  names: readonly string[]
  settings: Settings
  onChange: (settings: Settings) => void
  onStart: () => void
}

/** The game's opening screen with the rules, then players, then settings. */
export function MenuScreen({
  step,
  onStep,
  bank,
  names,
  settings,
  onChange,
  onStart,
}: MenuScreenProps) {
  const { t } = useTranslation()
  const [playersError, setPlayersError] = useState<PlayersError | null>(null)
  const empty = questionCount(bank, settings.categories) === 0

  if (step === 'intro') {
    return (
      <ScreenLayout
        footer={<Button onClick={() => onStep('players')}>{t('ui.newGame')}</Button>}
        aside={
          <HowToPlay steps={RULES.map((rule) => ({ text: t(`wouldYouRather.rules.${rule}`) }))} />
        }
      >
        <GameIntro
          title={
            <>
              {t('wouldYouRather.titleTop')}
              <span className={styles.titleBottom}>{t('wouldYouRather.titleBottom')}</span>
            </>
          }
          tagline={t('wouldYouRather.tagline')}
        />
      </ScreenLayout>
    )
  }

  if (step === 'players') {
    const next = () => {
      const error = checkPlayers(names, MAX_PLAYERS)
      setPlayersError(error)
      if (!error) onStep('settings')
    }
    return (
      <ScreenLayout
        header={
          <StepHeader
            title={t('ui.players')}
            step={{ current: 1, total: 2 }}
            onBack={() => onStep('intro')}
          />
        }
        footer={
          <>
            {playersError && (
              <FormError>{t(`players.errors.${playersError}`, { max: MAX_PLAYERS })}</FormError>
            )}
            <Button onClick={next}>{t('ui.next')}</Button>
          </>
        }
      >
        <PlayerList
          minPlayers={MIN_PLAYERS}
          maxPlayers={MAX_PLAYERS}
          onEdit={() => setPlayersError(null)}
        />
      </ScreenLayout>
    )
  }

  return (
    <ScreenLayout
      width="wide"
      header={
        <StepHeader
          title={t('ui.settings')}
          step={{ current: 2, total: 2 }}
          onBack={() => onStep('players')}
        />
      }
      footer={
        <>
          {empty && <FormError>{t('wouldYouRather.noCategories')}</FormError>}
          <Button disabled={empty} onClick={onStart}>
            {t('wouldYouRather.start')}
          </Button>
        </>
      }
    >
      <div className={styles.settings}>
        <SettingsSection title={t('wouldYouRather.rounds')}>
          <OptionGroup
            label={t('wouldYouRather.rounds')}
            value={settings.rounds}
            options={ROUNDS.map((rounds) => ({ value: rounds, label: String(rounds) }))}
            onChange={(rounds) => onChange({ ...settings, rounds })}
          />
        </SettingsSection>
        <CategoryPicker
          title={t('wouldYouRather.categoriesTitle')}
          items={CATEGORIES.map((category) => ({
            id: category,
            name: t(`wouldYouRather.categories.${category}`),
            emoji: CATEGORY_EMOJI[category],
          }))}
          selected={settings.categories}
          onChange={(next) =>
            onChange({
              ...settings,
              categories: CATEGORIES.filter((category) => next.includes(category)),
            })
          }
        />
      </div>
    </ScreenLayout>
  )
}
