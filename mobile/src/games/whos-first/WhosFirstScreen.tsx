import { useTranslation } from 'react-i18next'
import { roundsPlayed } from '@shared/games/whos-first/whosFirst'
import { Button } from '@/components/Button/Button'
import { GameResults } from '@/components/GameResults/GameResults'
import { ScreenLayout } from '@/components/ScreenLayout/ScreenLayout'
import { GameScreen } from './GameScreen'
import { SetupScreen } from './SetupScreen'
import { useWhosFirst } from './useWhosFirst'

/** Who's First: set up players, then race to name words until someone reaches the target. */
export function WhosFirstScreen() {
  const { t } = useTranslation()
  const whosFirst = useWhosFirst()
  const { game } = whosFirst

  if (!game) return <SetupScreen whosFirst={whosFirst} />
  if (!game.over) return <GameScreen game={game} whosFirst={whosFirst} />

  const rounds = t('results.rounds', { count: roundsPlayed(game) })
  return (
    <ScreenLayout
      footer={
        <>
          <Button label={t('whosFirst.end.rematch')} onPress={whosFirst.rematch} />
          <Button
            label={t('whosFirst.end.newGame')}
            variant="secondary"
            onPress={whosFirst.newGame}
          />
          <Button
            label={game.endedEarly ? t('whosFirst.end.backToGame') : t('whosFirst.end.undoLast')}
            variant="ghost"
            onPress={game.endedEarly ? whosFirst.resume : whosFirst.undo}
          />
        </>
      }
    >
      <GameResults
        players={game.players}
        note={game.endedEarly ? `${rounds} · ${t('results.endedEarly')}` : rounds}
      />
    </ScreenLayout>
  )
}
