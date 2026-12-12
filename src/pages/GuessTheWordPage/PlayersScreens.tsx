import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../../components/Button/Button'
import { FormError } from '../../components/FormError/FormError'
import { GameResults } from '../../components/GameResults/GameResults'
import { HowToPlay } from '../../components/HowToPlay/HowToPlay'
import { PlayerList } from '../../components/PlayerList/PlayerList'
import { ScreenLayout } from '../../components/ScreenLayout/ScreenLayout'
import { SettingsSection } from '../../components/SettingsSection/SettingsSection'
import { MIN_PLAYERS } from '../../games/guess-the-word/guessTheWord'
import { MAX_PLAYERS, type PlayersError } from '../../players/players'
import styles from './GuessTheWordPage.module.css'
import { Logo } from './Logo'
import type { GuessTheWord } from './useGuessTheWord'

const RULES = ['theme', 'letters', 'score'] as const

/** Who's playing, from the shared player list. */
export function SetupScreen({ game }: { game: GuessTheWord }) {
  const { t } = useTranslation()
  const [error, setError] = useState<PlayersError | null>(null)

  return (
    <ScreenLayout
      footer={
        <>
          {error && <FormError>{t(`players.errors.${error}`, { max: MAX_PLAYERS })}</FormError>}
          <Button onClick={() => setError(game.start())}>{t('guessTheWord.players.start')}</Button>
        </>
      }
    >
      <Logo />
      <HowToPlay
        defaultOpen
        steps={RULES.map((rule) => ({ text: t(`guessTheWord.rules.${rule}`) }))}
      />
      <SettingsSection title={t('guessTheWord.players.title')}>
        <PlayerList
          minPlayers={MIN_PLAYERS}
          maxPlayers={MAX_PLAYERS}
          onEdit={() => setError(null)}
        />
      </SettingsSection>
    </ScreenLayout>
  )
}

/** The winner and the final table. */
export function ResultsScreen({ game }: { game: GuessTheWord }) {
  const { t } = useTranslation()
  return (
    <ScreenLayout
      footer={
        <>
          <Button onClick={game.playAgain}>{t('guessTheWord.players.playAgain')}</Button>
          <Button variant="secondary" onClick={game.changePlayers}>
            {t('guessTheWord.players.change')}
          </Button>
        </>
      }
    >
      <GameResults players={game.players} />
    </ScreenLayout>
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
