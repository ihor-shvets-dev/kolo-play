import { useTranslation } from 'react-i18next'
import { Button } from '../../components/Button/Button'
import { CategoryPicker } from '../../components/CategoryPicker/CategoryPicker'
import { FormError } from '../../components/FormError/FormError'
import { GameArt } from '../../components/GameArt/GameArt'
import { GameIntro } from '../../components/GameIntro/GameIntro'
import { ModePicker } from '../../components/ModePicker/ModePicker'
import { PlayerList } from '../../components/PlayerList/PlayerList'
import { ScreenLayout } from '../../components/ScreenLayout/ScreenLayout'
import { SettingsSection } from '../../components/SettingsSection/SettingsSection'
import { StepHeader } from '../../components/StepHeader/StepHeader'
import { Stepper } from '../../components/Stepper/Stepper'
import { useSplitSettings } from '../../hooks/useSplitSettings'
import type { PlayersError } from '../../players/players'
import { CATEGORY_EMOJI, LOCATION_CATEGORIES } from '../../games/spy/locations/bank'
import {
  locationPool,
  MAX_PLAYERS,
  maxSpies,
  MIN_PLAYERS,
  SPY_MODES,
  type SpyMode,
  type SpySettings,
} from '../../games/spy/spy'

const MODE_EMOJI: Readonly<Record<SpyMode, string>> = { classic: '🕵️', hidden: '🎭' }

export type SetupStep = 'intro' | 'players' | 'settings'

interface SetupScreenProps {
  step: SetupStep
  settings: SpySettings
  error: PlayersError | null
  onChange: (settings: SpySettings) => void
  onEditPlayers: () => void
  /** Moves between steps; leaving the players step checks the names first. */
  onStep: (step: SetupStep) => void
  onStart: () => void
}

/** The opening screen with the mode, then players, then spies and locations (two steps on a phone). */
export function SetupScreen(props: SetupScreenProps) {
  const { step, settings, error, onChange, onEditPlayers, onStep, onStart } = props
  const { t } = useTranslation()
  const split = useSplitSettings()
  const total = split.separate ? 3 : 2

  if (step === 'intro') {
    return (
      <ScreenLayout footer={<Button onClick={() => onStep('players')}>{t('ui.newGame')}</Button>}>
        <GameIntro
          art={<GameArt game="spy" />}
          title={t('games.spy.name')}
          tagline={t('spy.tagline')}
        />
        <ModePicker
          label={t('spy.modeLabel')}
          value={settings.mode}
          modes={SPY_MODES.map((mode) => ({
            value: mode,
            emoji: MODE_EMOJI[mode],
            title: t(`spy.modes.${mode}.name`),
            description: t(`spy.modes.${mode}.description`),
          }))}
          onChange={(mode) => onChange({ ...settings, mode })}
        />
      </ScreenLayout>
    )
  }

  const errorText = error && (
    <FormError>{t(`players.errors.${error}`, { max: MAX_PLAYERS })}</FormError>
  )

  if (step === 'players') {
    return (
      <ScreenLayout
        header={
          <StepHeader
            title={t('ui.players')}
            step={{ current: 1, total }}
            onBack={() => onStep('intro')}
          />
        }
        footer={
          <>
            {errorText}
            <Button onClick={() => onStep('settings')}>{t('ui.next')}</Button>
          </>
        }
      >
        <PlayerList minPlayers={MIN_PLAYERS} maxPlayers={MAX_PLAYERS} onEdit={onEditPlayers} />
      </ScreenLayout>
    )
  }

  const empty = locationPool(settings.categories).length === 0
  const spyLimit = maxSpies(settings.players)
  const { showFirst, showSecond } = split
  const onCategories = split.separate && showSecond

  return (
    <ScreenLayout
      header={
        <StepHeader
          title={onCategories ? t('ui.categories') : t('ui.settings')}
          step={{ current: onCategories ? 3 : 2, total }}
          onBack={onCategories ? split.close : () => onStep('players')}
        />
      }
      footer={
        <>
          {errorText}
          {showSecond && empty && <FormError>{t('spy.noCategories')}</FormError>}
          {showSecond ? (
            <Button disabled={empty} onClick={onStart}>
              {t('spy.deal')}
            </Button>
          ) : (
            <Button onClick={split.open}>{t('ui.next')}</Button>
          )}
        </>
      }
    >
      {showFirst && (
        <SettingsSection
          title={t('spy.spies')}
          hint={spyLimit === 1 ? t('spy.spiesOnlyOne') : t('spy.spiesMax', { max: spyLimit })}
        >
          <Stepper
            label={t('spy.spies')}
            value={settings.spies}
            min={1}
            max={spyLimit}
            onChange={(spies) => onChange({ ...settings, spies })}
          />
        </SettingsSection>
      )}

      {showSecond && (
        <CategoryPicker
          title={t('spy.categoriesTitle')}
          items={LOCATION_CATEGORIES.map((category) => ({
            id: category,
            name: t(`spy.categories.${category}`),
            emoji: CATEGORY_EMOJI[category],
          }))}
          selected={settings.categories}
          onChange={(categories) => onChange({ ...settings, categories })}
        />
      )}
    </ScreenLayout>
  )
}
