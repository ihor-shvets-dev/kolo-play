import { useTranslation } from 'react-i18next'
import { Button } from '../../components/Button/Button'
import { GameResults } from '../../components/GameResults/GameResults'
import type { Game } from '../../games/whos-closer/whosCloser'
import type { WhosCloser } from './useWhosCloser'
import styles from './WhosCloserPage.module.css'

export function EndScreen({ game, actions }: { game: Game; actions: WhosCloser }) {
  const { t } = useTranslation()
  return (
    <section className={styles.screen} style={actions.seatColors}>
      <GameResults
        players={game.players}
        note={t('results.rounds', { count: game.round })}
        actions={
          <>
            <Button onClick={actions.playAgain}>{t('ui.playAgain')}</Button>
            <Button variant="secondary" onClick={actions.backToSetup}>
              {t('ui.changeSettings')}
            </Button>
          </>
        }
      />
    </section>
  )
}
