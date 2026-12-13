import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { QUESTIONS } from '@shared/games/would-you-rather/questions'
import { loadSettings, saveSettings } from '@shared/games/would-you-rather/storage'
import {
  CATEGORIES,
  CATEGORY_EMOJI,
  isOver,
  questionCount,
  ROUNDS,
  startGame,
  type Game,
} from '@shared/games/would-you-rather/wouldYouRather'
import { checkPlayers, MAX_PLAYERS, resolveNames, type PlayersError } from '@shared/players/players'
import { Button } from '@/components/Button/Button'
import { CategoryPicker } from '@/components/CategoryPicker/CategoryPicker'
import { FormError } from '@/components/FormError/FormError'
import { GameIntro } from '@/components/GameIntro/GameIntro'
import { HowToPlay } from '@/components/HowToPlay/HowToPlay'
import { OptionGroup } from '@/components/OptionGroup/OptionGroup'
import { PlayerList } from '@/components/PlayerList/PlayerList'
import { ScreenLayout } from '@/components/ScreenLayout/ScreenLayout'
import { SettingsSection } from '@/components/SettingsSection/SettingsSection'
import { StepHeader } from '@/components/StepHeader/StepHeader'
import { useLanguage } from '@/i18n/useLanguage'
import { usePlayers } from '@/players/usePlayers'
import { DoneScreen } from './DoneScreen'
import { PlayScreen } from './PlayScreen'

const RULES = ['read', 'pick', 'argue'] as const
const MIN_PLAYERS = 2

/**
 * «Те чи те»: players and settings first, then every player picks a side on
 * every question, and the game shows who answered alike.
 */
export function WouldYouRatherScreen() {
  const { t } = useTranslation()
  const bank = QUESTIONS[useLanguage()]
  const roster = usePlayers(MIN_PLAYERS)
  const names = resolveNames(roster.names, (number) => t('players.placeholder', { number }))
  const [settings, setSettings] = useState(() => loadSettings())
  const [game, setGame] = useState<Game | null>(null)
  const [step, setStep] = useState<'intro' | 'players' | 'settings'>('intro')
  const [playersError, setPlayersError] = useState<PlayersError | null>(null)

  useEffect(() => saveSettings(settings), [settings])

  const start = () => setGame(startGame(bank, settings.categories, names, settings.rounds))
  const toMenu = () => {
    setStep('settings')
    setGame(null)
  }

  if (game !== null) {
    if (isOver(game)) return <DoneScreen game={game} onAgain={start} onMenu={toMenu} />
    return <PlayScreen game={game} onChange={setGame} onExit={toMenu} />
  }

  if (step === 'intro') {
    return (
      <ScreenLayout footer={<Button label={t('ui.newGame')} onPress={() => setStep('players')} />}>
        <GameIntro
          art="⚖️"
          title={t('games.would-you-rather.name')}
          tagline={t('wouldYouRather.tagline')}
        />
        <HowToPlay steps={RULES.map((rule) => t(`wouldYouRather.rules.${rule}`))} />
      </ScreenLayout>
    )
  }

  if (step === 'players') {
    const next = () => {
      const error = checkPlayers(names, MAX_PLAYERS)
      setPlayersError(error)
      if (!error) setStep('settings')
    }
    return (
      <ScreenLayout
        header={
          <StepHeader
            title={t('ui.players')}
            step={{ current: 1, total: 2 }}
            onBack={() => setStep('intro')}
          />
        }
        footer={
          <>
            {playersError && (
              <FormError>{t(`players.errors.${playersError}`, { max: MAX_PLAYERS })}</FormError>
            )}
            <Button label={t('ui.next')} onPress={next} />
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

  const empty = questionCount(bank, settings.categories) === 0
  return (
    <ScreenLayout
      header={
        <StepHeader
          title={t('ui.settings')}
          step={{ current: 2, total: 2 }}
          onBack={() => setStep('players')}
        />
      }
      footer={
        <>
          {empty && <FormError>{t('wouldYouRather.noCategories')}</FormError>}
          <Button label={t('wouldYouRather.start')} disabled={empty} onPress={start} />
        </>
      }
    >
      <SettingsSection title={t('wouldYouRather.rounds')}>
        <OptionGroup
          label={t('wouldYouRather.rounds')}
          value={settings.rounds}
          options={ROUNDS.map((rounds) => ({ value: rounds, label: String(rounds) }))}
          onChange={(rounds) => setSettings({ ...settings, rounds })}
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
          setSettings({
            ...settings,
            categories: CATEGORIES.filter((category) => next.includes(category)),
          })
        }
      />
    </ScreenLayout>
  )
}
