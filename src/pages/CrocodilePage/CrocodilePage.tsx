import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../../components/Button/Button'
import { FormError } from '../../components/FormError/FormError'
import { GameIntro } from '../../components/GameIntro/GameIntro'
import { GameTopBar } from '../../components/GameTopBar/GameTopBar'
import { GameResults } from '../../components/GameResults/GameResults'
import { HowToPlay } from '../../components/HowToPlay/HowToPlay'
import { KeyboardHints } from '../../components/KeyboardHints/KeyboardHints'
import { ModePicker } from '../../components/ModePicker/ModePicker'
import { OptionGroup } from '../../components/OptionGroup/OptionGroup'
import { PickPlayerSheet } from '../../components/PickPlayerSheet/PickPlayerSheet'
import { PlayerList } from '../../components/PlayerList/PlayerList'
import { ScreenLayout } from '../../components/ScreenLayout/ScreenLayout'
import { ScoreBoard } from '../../components/ScoreBoard/ScoreBoard'
import { SettingsSection } from '../../components/SettingsSection/SettingsSection'
import { StepHeader } from '../../components/StepHeader/StepHeader'
import { DIFFICULTIES, MIN_PLAYERS, type Mode } from '../../games/crocodile/crocodile'
import { useKeyboard } from '../../hooks/useKeyboard'
import { MAX_PLAYERS, type PlayersError } from '../../players/players'
import { TeamRounds } from '../AliasPage/AliasPage'
import { CROCODILE_TEAMS } from '../../games/alias/teamGame'
import { useAlias } from '../AliasPage/useAlias'
import styles from './CrocodilePage.module.css'
import { useCrocodile, type Crocodile } from './useCrocodile'

/** Long words get a smaller font so they always fit on the card. */
function wordSize(word: string): string {
  if (word.length <= 6) return styles.wordXl
  if (word.length <= 10) return styles.wordLg
  if (word.length <= 18) return styles.wordMd
  return styles.wordSm
}

type SetupStep = 'intro' | 'players' | 'settings'

/**
 * Crocodile: act out the word without a sound. Everyone for themselves (whoever
 * guesses acts next), or in teams against the clock, which plays Alias's rounds.
 */
export function CrocodilePage() {
  const game = useCrocodile()
  const [step, setStep] = useState<SetupStep>('intro')
  if (game.state.mode === 'teams') return <TeamsGame game={game} />
  if (game.state.phase === 'setup') return <SetupScreen game={game} step={step} onStep={setStep} />
  if (game.state.phase === 'over') {
    const changePlayers = () => {
      setStep('players')
      game.changePlayers()
    }
    return <ResultsScreen game={game} onChangePlayers={changePlayers} />
  }
  return <PlayScreen game={game} />
}

const RULES = ['act', 'guess', 'skip'] as const
const TEAM_RULES = ['teams', 'act', 'clock', 'win'] as const
const MODES = [
  { value: 'players', emoji: '🎭' },
  { value: 'teams', emoji: '⏱️' },
] as const satisfies readonly { value: Mode; emoji: string }[]

function TeamsGame({ game }: { game: Crocodile }) {
  const { t } = useTranslation()
  const alias = useAlias(CROCODILE_TEAMS)
  return (
    <TeamRounds
      alias={alias}
      intro={<Intro game={game} />}
      rules={
        <HowToPlay
          defaultOpen
          steps={TEAM_RULES.map((rule) => ({ text: t(`crocodile.teamRules.${rule}`) }))}
        />
      }
    />
  )
}

/** The title and the choice between playing alone or in teams. */
function Intro({ game }: { game: Crocodile }) {
  const { t } = useTranslation()
  return (
    <>
      <GameIntro art="🐊" title={t('games.crocodile.name')} />
      <ModePicker
        label={t('crocodile.modeLabel')}
        value={game.state.mode}
        modes={MODES.map(({ value, emoji }) => ({
          value,
          emoji,
          title: t(`crocodile.modes.${value}.title`),
          description: t(`crocodile.modes.${value}.description`),
        }))}
        onChange={game.setMode}
      />
    </>
  )
}

interface SetupScreenProps {
  game: Crocodile
  step: SetupStep
  onStep: (step: SetupStep) => void
}

/** The opening screen with the rules, then the players, then the word difficulty. */
function SetupScreen({ game, step, onStep }: SetupScreenProps) {
  const { t } = useTranslation()
  const [error, setError] = useState<PlayersError | null>(null)

  if (step === 'intro') {
    return (
      <ScreenLayout
        footer={<Button onClick={() => onStep('players')}>{t('ui.newGame')}</Button>}
        aside={
          <HowToPlay
            defaultOpen
            steps={RULES.map((rule) => ({ text: t(`crocodile.rules.${rule}`) }))}
          />
        }
      >
        <Intro game={game} />
      </ScreenLayout>
    )
  }

  if (step === 'settings') {
    return (
      <ScreenLayout
        header={
          <StepHeader
            title={t('ui.settings')}
            step={{ current: 2, total: 2 }}
            onBack={() => onStep('players')}
          />
        }
        footer={
          <>
            {error && <FormError>{t(`players.errors.${error}`, { max: MAX_PLAYERS })}</FormError>}
            <Button
              onClick={() => {
                const playersError = game.start()
                setError(playersError)
                if (playersError) onStep('players')
              }}
            >
              {t('crocodile.setup.start')}
            </Button>
          </>
        }
      >
        <SettingsSection title={t('crocodile.difficulty')}>
          <OptionGroup
            label={t('crocodile.difficulty')}
            value={game.state.difficulty}
            options={DIFFICULTIES.map((difficulty) => ({
              value: difficulty,
              label: t(`crocodile.difficulties.${difficulty}.name`),
              note: t(`crocodile.difficulties.${difficulty}.example`),
            }))}
            onChange={game.setDifficulty}
          />
        </SettingsSection>
      </ScreenLayout>
    )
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
          <Button
            onClick={() => {
              const playersError = game.checkPlayers()
              setError(playersError)
              if (!playersError) onStep('settings')
            }}
          >
            {t('ui.next')}
          </Button>
        </>
      }
    >
      <PlayerList minPlayers={MIN_PLAYERS} maxPlayers={MAX_PLAYERS} onEdit={() => setError(null)} />
    </ScreenLayout>
  )
}

function ResultsScreen({
  game,
  onChangePlayers,
}: {
  game: Crocodile
  onChangePlayers: () => void
}) {
  const { t } = useTranslation()
  return (
    <section className={styles.end}>
      <GameResults
        players={game.state.players}
        actions={
          <>
            <Button onClick={game.playAgain}>{t('crocodile.end.playAgain')}</Button>
            <Button variant="secondary" onClick={onChangePlayers}>
              {t('crocodile.end.changePlayers')}
            </Button>
          </>
        }
      />
    </section>
  )
}

function PlayScreen({ game }: { game: Crocodile }) {
  const { t } = useTranslation()
  const [picking, setPicking] = useState(false)
  const { current, players, actor } = game.state
  const { level } = game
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
      <GameTopBar
        title={t('games.crocodile.name')}
        subtitle={t('crocodile.actor', { name: actorName })}
        endLabel={t('crocodile.end.button')}
        onEnd={game.endGame}
      />
      <div className={styles.side}>
        <ScoreBoard label={t('ui.scores')} players={players} side />
      </div>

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
            {level && <span className={styles.levelName}>{t(`crocodile.levelName.${level}`)}</span>}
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
