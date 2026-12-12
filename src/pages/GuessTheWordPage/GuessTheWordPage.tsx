import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PickPlayerSheet } from '../../components/PickPlayerSheet/PickPlayerSheet'
import { GameScreen } from './GameScreen'
import { HostSheet } from './HostSheet'
import { MenuScreen } from './MenuScreen'
import { OwnWordSheet } from './OwnWordSheet'
import { ResultsScreen, SetupScreen } from './PlayersScreens'
import { useGuessTheWord } from './useGuessTheWord'

type Sheet = 'own' | 'host' | 'award' | null

/**
 * Guess the Word: pick players, then a theme (or type a word in), then guess
 * it letter by letter. Whoever guesses the word gets a point.
 */
export function GuessTheWordPage() {
  const { t } = useTranslation()
  const game = useGuessTheWord()
  const [sheet, setSheet] = useState<Sheet>(null)
  const { round } = game

  if (game.phase === 'setup') return <SetupScreen game={game} />
  if (game.phase === 'over') return <ResultsScreen game={game} />

  return (
    <>
      {game.menuOpen || !round ? (
        <MenuScreen game={game} onOwnWord={() => setSheet('own')} />
      ) : (
        <GameScreen
          game={game}
          round={round}
          paused={sheet !== null}
          onHost={() => setSheet('host')}
          onAward={() => setSheet('award')}
        />
      )}
      {sheet === 'own' && <OwnWordSheet game={game} onClose={() => setSheet(null)} />}
      {sheet === 'host' && round && (
        <HostSheet game={game} round={round} onClose={() => setSheet(null)} />
      )}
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
