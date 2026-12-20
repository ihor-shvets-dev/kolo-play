import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PickPlayerSheet } from '../../components/PickPlayerSheet/PickPlayerSheet'
import { GameScreen } from './GameScreen'
import { HostSheet } from './HostSheet'
import { ThemesScreen } from './MenuScreen'
import { OwnWordSheet } from './OwnWordSheet'
import { ResultsScreen, SetupScreen, type SetupStep } from './PlayersScreens'
import { useGuessTheWord } from './useGuessTheWord'

type Sheet = 'own' | 'host' | 'award' | null

/**
 * Guess the Word: pick players and themes (or type a word in), then guess
 * it letter by letter. Whoever guesses the word gets a point.
 */
export function GuessTheWordPage() {
  const { t } = useTranslation()
  const game = useGuessTheWord()
  const [sheet, setSheet] = useState<Sheet>(null)
  const [step, setStep] = useState<SetupStep>('intro')
  const { round } = game

  const ownWordSheet = sheet === 'own' && (
    <OwnWordSheet game={game} onClose={() => setSheet(null)} />
  )

  if (game.phase === 'over') {
    const changeSettings = () => {
      setStep('players')
      game.changePlayers()
    }
    return <ResultsScreen game={game} onChangeSettings={changeSettings} />
  }
  if (game.phase === 'setup' && step !== 'themes') {
    return <SetupScreen game={game} step={step} onStep={setStep} />
  }
  if (game.phase === 'setup' || game.menuOpen || !round) {
    const inGame = game.phase === 'play'
    return (
      <>
        <ThemesScreen
          game={game}
          inGame={inGame}
          onBack={
            inGame && round
              ? game.closeMenu
              : () => {
                  // No word on the table (a new game, or after a reload): back to the players.
                  if (inGame) game.changePlayers()
                  setStep('players')
                }
          }
          onOwnWord={() => setSheet('own')}
        />
        {ownWordSheet}
      </>
    )
  }

  return (
    <>
      <GameScreen
        game={game}
        round={round}
        paused={sheet !== null}
        onHost={() => setSheet('host')}
        onAward={() => setSheet('award')}
      />
      {ownWordSheet}
      {sheet === 'host' && <HostSheet round={round} onClose={() => setSheet(null)} />}
      {sheet === 'award' && (
        <PickPlayerSheet
          title={t('guessTheWord.players.whoGuessed')}
          players={game.players}
          onPick={(player) => {
            setSheet(null)
            game.award(player)
          }}
          onCancel={() => setSheet(null)}
        />
      )}
    </>
  )
}
