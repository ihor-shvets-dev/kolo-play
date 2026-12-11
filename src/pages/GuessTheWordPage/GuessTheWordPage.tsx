import { useState } from 'react'
import { GameScreen } from './GameScreen'
import { HostSheet } from './HostSheet'
import { MenuScreen } from './MenuScreen'
import { OwnWordSheet } from './OwnWordSheet'
import { useGuessTheWord } from './useGuessTheWord'

type Sheet = 'own' | 'host' | null

/** Guess the Word: pick a theme (or type a word in), then guess it letter by letter. */
export function GuessTheWordPage() {
  const game = useGuessTheWord()
  const [sheet, setSheet] = useState<Sheet>(null)
  const { round } = game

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
        />
      )}
      {sheet === 'own' && <OwnWordSheet game={game} onClose={() => setSheet(null)} />}
      {sheet === 'host' && round && (
        <HostSheet game={game} round={round} onClose={() => setSheet(null)} />
      )}
    </>
  )
}
