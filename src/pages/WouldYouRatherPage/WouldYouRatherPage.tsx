import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePlayers } from '../../components/PlayerList/usePlayers'
import { QUESTIONS } from '../../games/would-you-rather/questions'
import { loadSettings, saveSettings } from '../../games/would-you-rather/storage'
import { isOver, startGame, type Game } from '../../games/would-you-rather/wouldYouRather'
import { DEFAULT_LANGUAGE, isSupportedLanguage } from '../../i18n/language'
import { resolveNames } from '../../players/players'
import { DoneScreen } from './DoneScreen'
import { MenuScreen, MIN_PLAYERS, type MenuStep } from './MenuScreen'
import { PlayScreen } from './PlayScreen'

/**
 * «Те чи те»: players and settings first, then every player picks a side on
 * every question, and the game shows who answered alike.
 */
export function WouldYouRatherPage() {
  const { t, i18n } = useTranslation()
  const language = isSupportedLanguage(i18n.language) ? i18n.language : DEFAULT_LANGUAGE
  const bank = QUESTIONS[language]
  const roster = usePlayers(MIN_PLAYERS)
  const [settings, setSettings] = useState(loadSettings)
  const [game, setGame] = useState<Game | null>(null)
  const [step, setStep] = useState<MenuStep>('intro')

  useEffect(() => saveSettings(settings), [settings])

  const names = resolveNames(roster.names, (number) => t('players.placeholder', { number }))

  const start = () =>
    setGame(startGame(bank, settings.categories, names, settings.rounds, settings.shuffleOrder))
  /** Leaving a game goes back to the settings; after one, a new game starts from its first step. */
  const toMenu = (to: MenuStep = 'settings') => {
    setStep(to)
    setGame(null)
  }

  if (game === null) {
    return (
      <MenuScreen
        step={step}
        onStep={setStep}
        bank={bank}
        names={names}
        settings={settings}
        onChange={setSettings}
        onStart={start}
      />
    )
  }
  if (isOver(game))
    return <DoneScreen game={game} onAgain={start} onMenu={() => toMenu('players')} />
  return <PlayScreen game={game} onChange={setGame} onExit={() => toMenu()} />
}
