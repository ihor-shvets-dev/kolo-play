import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { GameResults } from '../../components/GameResults/GameResults'
import { PlayerList } from '../../components/PlayerList/PlayerList'
import { MIN_PLAYERS } from '../../games/guess-the-word/guessTheWord'
import { MAX_PLAYERS, type PlayersError } from '../../players/players'
import styles from './GuessTheWordPage.module.css'
import { Logo } from './Logo'
import type { GuessTheWord } from './useGuessTheWord'

/** Who's playing, from the shared player list. */
export function SetupScreen({ game }: { game: GuessTheWord }) {
  const { t } = useTranslation()
  const [error, setError] = useState<PlayersError | null>(null)

  return (
    <section className={styles.screen}>
      <Logo />
      <p className={styles.muted}>{t('guessTheWord.players.rules')}</p>
      <h2 className={styles.subtitle}>{t('guessTheWord.players.title')}</h2>
      <PlayerList minPlayers={MIN_PLAYERS} maxPlayers={MAX_PLAYERS} onEdit={() => setError(null)} />
      <div className={styles.bottom}>
        {error && (
          <p className={styles.error} role="alert">
            {t(`players.errors.${error}`, { max: MAX_PLAYERS })}
          </p>
        )}
        <button type="button" className={styles.primary} onClick={() => setError(game.start())}>
          {t('guessTheWord.players.start')}
        </button>
      </div>
    </section>
  )
}

/** The winner and the final table. */
export function ResultsScreen({ game }: { game: GuessTheWord }) {
  const { t } = useTranslation()
  return (
    <section className={styles.screen}>
      <GameResults players={game.players} />
      <div className={styles.bottom}>
        <button type="button" className={styles.primary} onClick={game.playAgain}>
          {t('guessTheWord.players.playAgain')}
        </button>
        <button type="button" className={styles.secondary} onClick={game.changePlayers}>
          {t('guessTheWord.players.change')}
        </button>
      </div>
    </section>
  )
}

/** Everyone's points, and a way to end the game. */
export function ScoreBar({ game }: { game: GuessTheWord }) {
  const { t } = useTranslation()
  return (
    <div className={styles.scoreBar}>
      <ul className={styles.scores} aria-label={t('guessTheWord.players.scores')}>
        {game.players.map((player, index) => (
          <li key={index}>
            {player.name} <strong>{player.score}</strong>
          </li>
        ))}
      </ul>
      <button type="button" className={styles.ghost} onClick={game.endGame}>
        {t('guessTheWord.players.end')}
      </button>
    </div>
  )
}
