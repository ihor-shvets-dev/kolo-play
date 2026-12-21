import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePlayers } from '../../components/PlayerList/usePlayers'
import { QUESTIONS } from '../../games/would-you-rather/questions'
import {
  loadGame,
  loadSettings,
  saveGame,
  saveSettings,
} from '../../games/would-you-rather/storage'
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
  const [game, setGame] = useState<Game | null>(loadGame)
  const [step, setStep] = useState<MenuStep>('intro')

  useEffect(() => saveSettings(settings), [settings])
  useEffect(() => saveGame(game), [game])

  const names = resolveNames(roster.names, (number) => t('players.placeholder', { number }))

  const start = () =>
    setGame(startGame(bank, settings.categories, names, settings.rounds, settings.shuffleOrder))
  /** After a game, a new one starts from its first step. */
  const toMenu = () => {
    setStep('players')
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
  if (isOver(game)) return <DoneScreen game={game} onAgain={start} onMenu={toMenu} />
  return <PlayScreen game={game} onChange={setGame} />
}
