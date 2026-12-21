import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../../components/Button/Button'
import { CardWord } from '../../components/CardWord/CardWord'
import { FormError } from '../../components/FormError/FormError'
import { GameArt } from '../../components/GameArt/GameArt'
import { GameIntro } from '../../components/GameIntro/GameIntro'
import { GameTopBar } from '../../components/GameTopBar/GameTopBar'
import { GameResults } from '../../components/GameResults/GameResults'
import { KeyboardHints } from '../../components/KeyboardHints/KeyboardHints'
import { ModePicker } from '../../components/ModePicker/ModePicker'
import { OptionGroup } from '../../components/OptionGroup/OptionGroup'
import { PickPlayerSheet } from '../../components/PickPlayerSheet/PickPlayerSheet'
import { PlayerList } from '../../components/PlayerList/PlayerList'
import { ScreenLayout } from '../../components/ScreenLayout/ScreenLayout'
import { ScoreBoard } from '../../components/ScoreBoard/ScoreBoard'
import { SettingsSection } from '../../components/SettingsSection/SettingsSection'
import { StepHeader } from '../../components/StepHeader/StepHeader'
import { TargetSetting } from '../../components/TargetSetting/TargetSetting'
import { DIFFICULTIES, MIN_PLAYERS, type Mode } from '../../games/crocodile/crocodile'
import { useKeyboard } from '../../hooks/useKeyboard'
import { MAX_PLAYERS, type PlayersError } from '../../players/players'
import { TeamRounds } from '../AliasPage/AliasPage'
import { CROCODILE_TEAMS } from '../../games/alias/teamGame'
import { useAlias } from '../AliasPage/useAlias'
import styles from './CrocodilePage.module.css'
import { useCrocodile, type Crocodile } from './useCrocodile'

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
    // Crocodile has two modes, so changing the settings starts from its first screen.
    const changeSettings = () => {
      setStep('intro')
      game.changePlayers()
    }
    return <ResultsScreen game={game} onChangeSettings={changeSettings} />
  }
  return <PlayScreen game={game} />
}

const MODES = [
  { value: 'players', emoji: '🙋‍♂️' },
  { value: 'teams', emoji: '⏱️' },
] as const satisfies readonly { value: Mode; emoji: string }[]

function TeamsGame({ game }: { game: Crocodile }) {
  const alias = useAlias(CROCODILE_TEAMS)
  return <TeamRounds alias={alias} intro={<Intro game={game} />} />
}

/** The title and the choice between playing alone or in teams. */
function Intro({ game }: { game: Crocodile }) {
  const { t } = useTranslation()
  return (
    <>
      <GameIntro
        art={<GameArt game="crocodile" />}
        title={t('games.crocodile.name')}
        tagline={t('crocodile.tagline')}
      />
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

/** The opening screen, then the players, then the word difficulty. */
function SetupScreen({ game, step, onStep }: SetupScreenProps) {
  const { t } = useTranslation()
  const [error, setError] = useState<PlayersError | null>(null)

  if (step === 'intro') {
    return (
      <ScreenLayout footer={<Button onClick={() => onStep('players')}>{t('ui.newGame')}</Button>}>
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
        <TargetSetting value={game.state.target} onChange={game.setTarget} />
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
  onChangeSettings,
}: {
  game: Crocodile
  onChangeSettings: () => void
}) {
  const { t } = useTranslation()
  return (
    <section className={styles.end}>
      <GameResults
        players={game.state.players}
        actions={
          <>
            <Button onClick={game.playAgain}>{t('ui.playAgain')}</Button>
            <Button variant="secondary" onClick={onChangeSettings}>
              {t('ui.changeSettings')}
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
  const { current, open, players, actor } = game.state
  const { level } = game
  /** A word is in play, even while its card lies face down. */
  const hasWord = current !== null
  const actorName = players[actor]?.name ?? ''

  // Laptops: Space turns the card over, ↑ and ↓ answer, like the buttons under it.
  useKeyboard((event) => {
    if (event.key === ' ') game.flip()
    else if (event.key === 'ArrowUp' && hasWord) setPicking(true)
    else if (event.key === 'ArrowDown' && hasWord) game.skip()
    else return false
  }, !picking)

  return (
    <section className={styles.page}>
      <GameTopBar
        title={t('games.crocodile.name')}
        subtitle={`${t('crocodile.actor', { name: actorName })} · ${t('ui.playTo', { target: game.state.target })}`}
        endLabel={t('crocodile.end.button')}
        onEnd={game.endGame}
      />
      <div className={styles.side}>
        <ScoreBoard label={t('ui.scores')} players={players} target={game.state.target} side />
      </div>

      <button
        type="button"
        className={open ? `${styles.card} ${styles.open}` : styles.card}
        aria-label={
          open && current !== null
            ? t('crocodile.card.wordLabel', { word: current })
            : `${t('crocodile.card.closedLabel')}. ${t(hasWord ? 'crocodile.card.hiddenHint' : 'crocodile.card.hint')}. ${t('crocodile.card.note')}`
        }
        aria-live="polite"
        onClick={game.flip}
      >
        <span className={styles.flipper} aria-hidden="true">
          <span className={`${styles.face} ${styles.back}`}>
            <span className={styles.frame}>
              <span className={styles.croc}>🐊</span>
              <span className={styles.hint}>
                {t(hasWord ? 'crocodile.card.hiddenHint' : 'crocodile.card.hint')}
              </span>
              <span className={styles.note}>{t('crocodile.card.note')}</span>
            </span>
          </span>
          <span className={`${styles.face} ${styles.front}`}>
            {level && <span className={styles.levelName}>{t(`crocodile.levelName.${level}`)}</span>}
            {current !== null && (
              // A new key restarts the pop animation each time the word changes.
              <span key={current} className={styles.word}>
                <CardWord word={current} />
              </span>
            )}
            <span className={styles.hideHint}>{t('crocodile.card.hideHint')}</span>
          </span>
        </span>
      </button>

      <div className={styles.actions}>
        {hasWord && (
          <>
            <button type="button" className={styles.skip} onClick={game.skip}>
              {t('crocodile.skip')}
            </button>
            <button type="button" className={styles.guessed} onClick={() => setPicking(true)}>
              {t('crocodile.guessed')}
            </button>
          </>
        )}
      </div>

      <KeyboardHints
        hints={[
          {
            keys: [t('keyboard.keys.space')],
            label: t(open ? 'keyboard.actions.closeCard' : 'keyboard.actions.openCard'),
          },
          ...(hasWord
            ? [
                { keys: ['↑'], label: t('keyboard.actions.guessed') },
                { keys: ['↓'], label: t('keyboard.actions.skip') },
              ]
            : []),
        ]}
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
