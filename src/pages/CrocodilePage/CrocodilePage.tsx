import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../../components/Button/Button'
import { FormError } from '../../components/FormError/FormError'
import { GameIntro } from '../../components/GameIntro/GameIntro'
import { GameResults } from '../../components/GameResults/GameResults'
import { HowToPlay } from '../../components/HowToPlay/HowToPlay'
import { KeyboardHints } from '../../components/KeyboardHints/KeyboardHints'
import { PickPlayerSheet } from '../../components/PickPlayerSheet/PickPlayerSheet'
import { PlayerList } from '../../components/PlayerList/PlayerList'
import { ScreenLayout } from '../../components/ScreenLayout/ScreenLayout'
import { SettingsSection } from '../../components/SettingsSection/SettingsSection'
import { LEVELS, MIN_PLAYERS } from '../../games/crocodile/crocodile'
import { useKeyboard } from '../../hooks/useKeyboard'
import { MAX_PLAYERS, type PlayersError } from '../../players/players'
import styles from './CrocodilePage.module.css'
import { useCrocodile, type Crocodile } from './useCrocodile'

/** Long words get a smaller font so they always fit on the card. */
function wordSize(word: string): string {
  if (word.length <= 6) return styles.wordXl
  if (word.length <= 10) return styles.wordLg
  if (word.length <= 18) return styles.wordMd
  return styles.wordSm
}

export function CrocodilePage() {
  const game = useCrocodile()
  if (game.state.phase === 'setup') return <SetupScreen game={game} />
  if (game.state.phase === 'over') return <ResultsScreen game={game} />
  return <PlayScreen game={game} />
}

const RULES = ['act', 'guess', 'skip'] as const

function SetupScreen({ game }: { game: Crocodile }) {
  const { t } = useTranslation()
  const [error, setError] = useState<PlayersError | null>(null)

  return (
    <ScreenLayout
      footer={
        <>
          {error && <FormError>{t(`players.errors.${error}`, { max: MAX_PLAYERS })}</FormError>}
          <Button onClick={() => setError(game.start())}>{t('crocodile.setup.start')}</Button>
        </>
      }
    >
      <GameIntro art="🐊" title={t('games.crocodile.name')} />
      <HowToPlay
        defaultOpen
        steps={RULES.map((rule) => ({ text: t(`crocodile.rules.${rule}`) }))}
      />
      <SettingsSection title={t('crocodile.setup.title')}>
        <PlayerList
          minPlayers={MIN_PLAYERS}
          maxPlayers={MAX_PLAYERS}
          onEdit={() => setError(null)}
        />
      </SettingsSection>
    </ScreenLayout>
  )
}

function ResultsScreen({ game }: { game: Crocodile }) {
  const { t } = useTranslation()
  return (
    <ScreenLayout
      footer={
        <>
          <Button onClick={game.playAgain}>{t('crocodile.end.playAgain')}</Button>
          <Button variant="secondary" onClick={game.changePlayers}>
            {t('crocodile.end.changePlayers')}
          </Button>
        </>
      }
    >
      <GameResults players={game.state.players} />
    </ScreenLayout>
  )
}

function PlayScreen({ game }: { game: Crocodile }) {
  const { t } = useTranslation()
  const [picking, setPicking] = useState(false)
  const { level, current, players, actor } = game.state
  const isOpen = current !== null
  const actorName = players[actor]?.name ?? ''

  // Laptops: Space opens the card, ↑ and ↓ answer, like the buttons under it.
  useKeyboard((event) => {
    if (event.key === ' ' && !isOpen) game.reveal()
    else if (event.key === 'ArrowUp' && isOpen) setPicking(true)
    else if (event.key === 'ArrowDown' && isOpen) game.skip()
    else return false
  }, !picking)

  return (
    <section className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>{t('games.crocodile.name')}</h1>
        <fieldset className={styles.levels} aria-label={t('crocodile.levels.label')}>
          {LEVELS.map((option) => (
            <button
              key={option}
              type="button"
              className={styles.level}
              aria-pressed={option === level}
              onClick={() => game.chooseLevel(option)}
            >
              {t(`crocodile.levels.${option}`)}
            </button>
          ))}
        </fieldset>
      </header>

      <p className={styles.actor}>{t('crocodile.actor', { name: actorName })}</p>

      <button
        type="button"
        className={isOpen ? `${styles.card} ${styles.open}` : styles.card}
        aria-label={
          isOpen
            ? t('crocodile.card.wordLabel', { word: current })
            : t('crocodile.card.closedLabel')
        }
        aria-live="polite"
        onClick={game.reveal}
      >
        <span className={styles.flipper} aria-hidden="true">
          <span className={`${styles.face} ${styles.back}`}>
            <span className={styles.frame}>
              <span className={styles.croc}>🐊</span>
              <span className={styles.hint}>{t('crocodile.card.hint')}</span>
              <span className={styles.note}>{t('crocodile.card.note')}</span>
            </span>
          </span>
          <span className={`${styles.face} ${styles.front}`}>
            <span className={styles.levelName}>{t(`crocodile.levelName.${level}`)}</span>
            {current !== null && (
              // A new key restarts the pop animation each time the word changes.
              <span key={current} className={`${styles.word} ${wordSize(current)}`}>
                {current}
              </span>
            )}
          </span>
        </span>
      </button>

      <div className={styles.actions}>
        {isOpen && (
          <>
            <button type="button" className={styles.guessed} onClick={() => setPicking(true)}>
              {t('crocodile.guessed')}
            </button>
            <button type="button" className={styles.skip} onClick={game.skip}>
              {t('crocodile.skip')}
            </button>
          </>
        )}
      </div>

      <KeyboardHints
        hints={
          isOpen
            ? [
                { keys: ['↑'], label: t('keyboard.actions.guessed') },
                { keys: ['↓'], label: t('keyboard.actions.skip') },
              ]
            : [{ keys: [t('keyboard.keys.space')], label: t('keyboard.actions.openCard') }]
        }
      />

      <footer className={styles.footer}>
        <ul className={styles.scores} aria-label={t('crocodile.scores')}>
          {players.map((player, index) => (
            <li key={index}>
              {player.name} <strong>{player.score}</strong>
            </li>
          ))}
        </ul>
        <button type="button" className={styles.end} onClick={game.endGame}>
          {t('crocodile.end.button')}
        </button>
      </footer>

      {picking && (
        <PickPlayerSheet
          title={t('crocodile.whoGuessed')}
          players={players}
          exclude={actor}
          onPick={(player) => {
            setPicking(false)
            game.markGuessed(player)
          }}
          onCancel={() => setPicking(false)}
        />
      )}
    </section>
  )
}
