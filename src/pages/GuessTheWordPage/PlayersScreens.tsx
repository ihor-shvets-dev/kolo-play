import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../../components/Button/Button'
import { FormError } from '../../components/FormError/FormError'
import { GameIntro } from '../../components/GameIntro/GameIntro'
import { GameResults } from '../../components/GameResults/GameResults'
import { HowToPlay } from '../../components/HowToPlay/HowToPlay'
import { PlayerList } from '../../components/PlayerList/PlayerList'
import { ScreenLayout } from '../../components/ScreenLayout/ScreenLayout'
import { StepHeader } from '../../components/StepHeader/StepHeader'
import { MIN_PLAYERS } from '../../games/guess-the-word/guessTheWord'
import { MAX_PLAYERS, type PlayersError } from '../../players/players'
import { Logo } from './Logo'
import styles from './GuessTheWordPage.module.css'
import type { GuessTheWord } from './useGuessTheWord'

const RULES = ['theme', 'letters', 'score'] as const
export type SetupStep = 'intro' | 'players' | 'themes'

interface SetupScreenProps {
  game: GuessTheWord
  step: Exclude<SetupStep, 'themes'>
  onStep: (step: SetupStep) => void
}

/** The opening screen with the rules, then who's playing, from the shared player list. */
export function SetupScreen({ game, step, onStep }: SetupScreenProps) {
  const { t } = useTranslation()
  const [error, setError] = useState<PlayersError | null>(null)

  if (step === 'intro') {
    return (
      <ScreenLayout
        footer={<Button onClick={() => onStep('players')}>{t('ui.newGame')}</Button>}
        aside={
          <HowToPlay steps={RULES.map((rule) => ({ text: t(`guessTheWord.rules.${rule}`) }))} />
        }
      >
        <GameIntro title={<Logo />} tagline={t('guessTheWord.tagline')} />
      </ScreenLayout>
    )
  }

  const next = () => {
    const nameError = game.checkNames()
    setError(nameError)
    if (!nameError) onStep('themes')
  }

  return (
    <ScreenLayout
      header={
        <StepHeader
          title={t('ui.players')}
          step={{ current: 1, total: 2 }}
          onBack={() => onStep('intro')}
        />
      }
      footer={
        <>
          {error && <FormError>{t(`players.errors.${error}`, { max: MAX_PLAYERS })}</FormError>}
          <Button onClick={next}>{t('ui.next')}</Button>
        </>
      }
    >
      <PlayerList minPlayers={MIN_PLAYERS} maxPlayers={MAX_PLAYERS} onEdit={() => setError(null)} />
    </ScreenLayout>
  )
}

/** The winner and the final table. */
export function ResultsScreen({
  game,
  onChangePlayers,
}: {
  game: GuessTheWord
  onChangePlayers: () => void
}) {
  const { t } = useTranslation()
  return (
    <section className={styles.screen}>
      <GameResults
        players={game.players}
        actions={
          <>
            <Button onClick={game.playAgain}>{t('guessTheWord.players.playAgain')}</Button>
            <Button variant="secondary" onClick={onChangePlayers}>
              {t('guessTheWord.players.change')}
            </Button>
          </>
        }
      />
    </section>
  )
}
