import { Icon } from '../../components/Icon/Icon'
import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { CATEGORIES, CATEGORY_EMOJI } from '../../games/whos-closer/questions/bank'
import type { SetupStep } from '../../games/whos-closer/storage'
import {
  clampTarget,
  MAX_PLAYERS,
  MIN_PLAYERS,
  toggleCategory,
  usesOwnQuestions,
  type CategoryChoice,
  type SetupError,
} from '../../games/whos-closer/whosCloser'
import type { WhosCloser } from './useWhosCloser'
import styles from './WhosCloserPage.module.css'

const STEPS: readonly SetupStep[] = ['home', 'players', 'categories', 'options']

/** The four setup steps: mode and rules, players, categories, options. */
export function SetupScreen({ game }: { game: WhosCloser }) {
  const { t } = useTranslation()
  const [error, setError] = useState<SetupError | null>(null)
  const { step, settings } = game
  const isTeams = settings.mode === 'moreLess'

  const errorText = (code: SetupError) =>
    code === 'noCategories'
      ? t('whosCloser.errors.noCategories')
      : t(isTeams ? 'whosCloser.errors.duplicateTeams' : 'whosCloser.errors.duplicatePlayers')

  const goTo = (next: SetupStep) => {
    setError(null)
    game.goTo(next)
  }

  const goForward = () => {
    if (step === 'players') {
      const nameError = game.checkNames()
      if (nameError) return setError(nameError)
    }
    if (step === 'categories' && settings.categories.length === 0) {
      return setError('noCategories')
    }
    if (step === 'options') {
      const startError = game.start()
      if (startError) {
        setError(startError)
        if (startError === 'duplicateNames') game.goTo('players')
      }
      return
    }
    goTo(STEPS[STEPS.indexOf(step) + 1] ?? 'home')
  }

  return (
    <section className={styles.screen}>
      <div className={styles.scroll}>
        {step !== 'home' && (
          <div className={styles.stepHeader}>
            <button
              type="button"
              className={styles.iconButton}
              aria-label={t('whosCloser.back')}
              onClick={() => goTo(STEPS[STEPS.indexOf(step) - 1] ?? 'home')}
            >
              <Icon name="back" />
            </button>
            <h1 className={styles.stepTitle}>{stepTitle(step, isTeams, t)}</h1>
            <span className={styles.muted}>
              {t('whosCloser.stepCount', { current: STEPS.indexOf(step) })}
            </span>
          </div>
        )}
        {step === 'home' && <HomeStep game={game} />}
        {step === 'players' && <PlayersStep game={game} onEdit={() => setError(null)} />}
        {step === 'categories' && <CategoriesStep game={game} onEdit={() => setError(null)} />}
        {step === 'options' && <OptionsStep game={game} />}
      </div>

      <div className={styles.footer}>
        {error && (
          <p className={styles.error} role="alert">
            {errorText(error)}
          </p>
        )}
        <button type="button" className={styles.primary} onClick={goForward}>
          {step === 'options' ? t('whosCloser.options.start') : t('whosCloser.next')}
        </button>
      </div>
    </section>
  )
}

function stepTitle(step: SetupStep, isTeams: boolean, t: ReturnType<typeof useTranslation>['t']) {
  if (step === 'players')
    return isTeams ? t('whosCloser.teams.title') : t('whosCloser.players.title')
  if (step === 'categories') return t('whosCloser.categories.title')
  return t('whosCloser.options.title')
}

function HomeStep({ game }: { game: WhosCloser }) {
  const { t } = useTranslation()
  const isTeams = game.settings.mode === 'moreLess'
  const bold = { b: <strong /> }

  return (
    <>
      <h1 className={styles.logo}>
        {t('games.whos-closer.name')}
        <span className={styles.logoMark} aria-hidden="true">
          ?
        </span>
      </h1>
      <p className={styles.tagline}>{t('whosCloser.tagline')}</p>

      <div className={styles.modes}>
        {(['closest', 'moreLess'] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            className={styles.mode}
            aria-pressed={game.settings.mode === mode}
            onClick={() => game.updateSettings({ mode })}
          >
            <strong>{t(`whosCloser.modes.${mode}.name`)}</strong>
            <span>{t(`whosCloser.modes.${mode}.players`)}</span>
          </button>
        ))}
      </div>

      <div className={styles.rules}>
        <h2 className={styles.rulesTitle}>{t('whosCloser.howToPlay')}</h2>
        {isTeams ? (
          <>
            <ol className={styles.steps}>
              <li>
                <span>{t('whosCloser.moreLessRules.step1')}</span>
              </li>
              <li>
                <span>
                  <Trans i18nKey="whosCloser.moreLessRules.step2" components={bold} />
                </span>
              </li>
              <li>
                <span>{t('whosCloser.moreLessRules.step3')}</span>
              </li>
            </ol>
            <div className={styles.scoreTiles}>
              <ScoreTile
                tone="success"
                value="+1"
                label={t('whosCloser.moreLessRules.judgedRight')}
              />
              <ScoreTile
                tone="accent"
                value="+1"
                label={t('whosCloser.moreLessRules.judgedWrong')}
              />
            </div>
            <p className={styles.rulesNote}>{t('whosCloser.moreLessRules.note')}</p>
          </>
        ) : (
          <>
            <ol className={styles.steps}>
              <li>
                <span>
                  <Trans i18nKey="whosCloser.closestRules.step1" components={bold} />
                </span>
              </li>
              <li>
                <span>{t('whosCloser.closestRules.step2')}</span>
              </li>
              <li>
                <span>{t('whosCloser.closestRules.step3')}</span>
              </li>
            </ol>
            <div className={styles.scoreTiles}>
              <ScoreTile tone="accent" value="+2" label={t('whosCloser.closestRules.bullseye')} />
              <ScoreTile tone="success" value="+1" label={t('whosCloser.closestRules.closest')} />
              {game.settings.penalty && (
                <ScoreTile tone="danger" value="−1" label={t('whosCloser.closestRules.furthest')} />
              )}
            </div>
          </>
        )}
      </div>
    </>
  )
}

function ScoreTile(props: { tone: 'accent' | 'success' | 'danger'; value: string; label: string }) {
  return (
    <div className={`${styles.scoreTile} ${styles[props.tone]}`}>
      <strong>{props.value}</strong>
      <span>{props.label}</span>
    </div>
  )
}

function PlayersStep({ game, onEdit }: { game: WhosCloser; onEdit: () => void }) {
  const { t } = useTranslation()
  const isTeams = game.settings.mode === 'moreLess'
  const names = isTeams ? game.settings.teamNames : game.settings.playerNames
  const prefix = isTeams ? 'whosCloser.teams' : 'whosCloser.players'

  const setName = (index: number, name: string) => {
    onEdit()
    if (isTeams) {
      const teamNames: [string, string] = [...game.settings.teamNames]
      teamNames[index] = name
      game.updateSettings({ teamNames })
    } else {
      game.updateSettings({
        playerNames: names.map((current, i) => (i === index ? name : current)),
      })
    }
  }

  return (
    <>
      <ul className={styles.nameList}>
        {names.map((name, index) => (
          <li key={index} className={styles.nameRow}>
            <input
              className={styles.nameInput}
              value={name}
              maxLength={20}
              autoComplete="off"
              placeholder={t(`${prefix}.placeholder`, { number: index + 1 })}
              aria-label={t(`${prefix}.label`, { number: index + 1 })}
              onChange={(event) => setName(index, event.target.value)}
            />
            {!isTeams && names.length > MIN_PLAYERS && (
              <button
                type="button"
                className={styles.iconButton}
                aria-label={t('whosCloser.players.remove', { number: index + 1 })}
                onClick={() =>
                  game.updateSettings({ playerNames: names.filter((_, i) => i !== index) })
                }
              >
                <Icon name="close" size={20} />
              </button>
            )}
          </li>
        ))}
      </ul>
      {!isTeams && names.length < MAX_PLAYERS && (
        <button
          type="button"
          className={styles.addButton}
          onClick={() => game.updateSettings({ playerNames: [...names, ''] })}
        >
          + {t('whosCloser.players.add')}
        </button>
      )}
    </>
  )
}

function CategoriesStep({ game, onEdit }: { game: WhosCloser; onEdit: () => void }) {
  const { t } = useTranslation()
  const { categories } = game.settings
  const allSelected = CATEGORIES.every((category) => categories.includes(category))
  const choices: readonly CategoryChoice[] = [...CATEGORIES, 'own']

  const update = (next: CategoryChoice[]) => {
    onEdit()
    game.updateSettings({ categories: next })
  }

  return (
    <>
      <div className={styles.categoriesBar}>
        <span className={styles.muted}>
          {usesOwnQuestions(categories)
            ? t('whosCloser.categories.ownSelected')
            : t('whosCloser.categories.selected', {
                selected: categories.length,
                total: CATEGORIES.length,
              })}
        </span>
        <button
          type="button"
          className={styles.textButton}
          onClick={() => update(allSelected ? [] : [...CATEGORIES])}
        >
          {allSelected ? t('whosCloser.categories.clearAll') : t('whosCloser.categories.selectAll')}
        </button>
      </div>
      <div className={styles.tiles}>
        {choices.map((choice) => (
          <button
            key={choice}
            type="button"
            className={choice === 'own' ? `${styles.tile} ${styles.ownTile}` : styles.tile}
            aria-pressed={categories.includes(choice)}
            onClick={() => update(toggleCategory(categories, choice))}
          >
            <span className={styles.tileEmoji} aria-hidden="true">
              {choice === 'own' ? '✍️' : CATEGORY_EMOJI[choice]}
            </span>
            <span>{t(`whosCloser.categories.names.${choice}`)}</span>
          </button>
        ))}
      </div>
    </>
  )
}

function OptionsStep({ game }: { game: WhosCloser }) {
  const { t } = useTranslation()
  const { settings } = game
  const [draft, setDraft] = useState(String(settings.target))

  const setTarget = (value: number) => {
    const target = clampTarget(value)
    setDraft(String(target))
    game.updateSettings({ target })
  }

  return (
    <>
      <h2 className={styles.sectionTitle}>{t('whosCloser.options.target')}</h2>
      <div className={`${styles.card} ${styles.stepper}`}>
        <button
          type="button"
          className={styles.iconButton}
          aria-label={t('whosCloser.options.fewer')}
          onClick={() => setTarget(settings.target - 1)}
        >
          <Icon name="minus" size={26} />
        </button>
        <input
          className={styles.stepperValue}
          type="number"
          inputMode="numeric"
          min={1}
          max={50}
          value={draft}
          aria-label={t('whosCloser.options.target')}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={() => setTarget(Number(draft) || settings.target)}
        />
        <button
          type="button"
          className={styles.iconButton}
          aria-label={t('whosCloser.options.more')}
          onClick={() => setTarget(settings.target + 1)}
        >
          <Icon name="plus" size={26} />
        </button>
      </div>

      {settings.mode === 'moreLess' ? (
        <p className={styles.hint}>{t('whosCloser.options.teamsNote')}</p>
      ) : (
        <>
          <h2 className={styles.sectionTitle}>{t('whosCloser.options.order')}</h2>
          <Switch
            label={t('whosCloser.options.shuffle')}
            hint={
              settings.shuffleOrder
                ? t('whosCloser.options.shuffleOn')
                : t('whosCloser.options.shuffleOff')
            }
            checked={settings.shuffleOrder}
            onChange={(shuffleOrder) => game.updateSettings({ shuffleOrder })}
          />
          <h2 className={styles.sectionTitle}>{t('whosCloser.options.penaltyTitle')}</h2>
          <Switch
            label={t('whosCloser.options.penalty')}
            hint={
              settings.penalty
                ? t('whosCloser.options.penaltyOn')
                : t('whosCloser.options.penaltyOff')
            }
            checked={settings.penalty}
            onChange={(penalty) => game.updateSettings({ penalty })}
          />
        </>
      )}
    </>
  )
}

function Switch(props: {
  label: string
  hint: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <div className={`${styles.card} ${styles.switchRow}`}>
      <div>
        <strong>{props.label}</strong>
        <p className={styles.hint}>{props.hint}</p>
      </div>
      <button
        type="button"
        role="switch"
        className={styles.switch}
        aria-checked={props.checked}
        aria-label={props.label}
        onClick={() => props.onChange(!props.checked)}
      />
    </div>
  )
}
