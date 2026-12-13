import { useTranslation } from 'react-i18next'
import { CATEGORY_EMOJI, LOCATION_CATEGORIES } from '@shared/games/spy/locations/bank'
import {
  locationPool,
  MAX_PLAYERS,
  maxSpies,
  MIN_PLAYERS,
  type SpySettings,
} from '@shared/games/spy/spy'
import type { PlayersError } from '@shared/players/players'
import { Button } from '@/components/Button/Button'
import { CategoryPicker } from '@/components/CategoryPicker/CategoryPicker'
import { FormError } from '@/components/FormError/FormError'
import { GameIntro } from '@/components/GameIntro/GameIntro'
import { HowToPlay } from '@/components/HowToPlay/HowToPlay'
import { PlayerList } from '@/components/PlayerList/PlayerList'
import { ScreenLayout } from '@/components/ScreenLayout/ScreenLayout'
import { SettingsSection } from '@/components/SettingsSection/SettingsSection'
import { StepHeader } from '@/components/StepHeader/StepHeader'
import { Stepper } from '@/components/Stepper/Stepper'

const RULES = ['deal', 'ask', 'vote', 'spy'] as const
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

/** The opening screen with the rules, then players, then spies and locations. */
export function SetupScreen(props: SetupScreenProps) {
  const { step, settings, error, onChange, onEditPlayers, onStep, onStart } = props
  const { t } = useTranslation()

  if (step === 'intro') {
    return (
      <ScreenLayout footer={<Button label={t('ui.newGame')} onPress={() => onStep('players')} />}>
        <GameIntro art="🕵️" title={t('games.spy.name')} tagline={t('spy.tagline')} />
        <HowToPlay steps={RULES.map((rule) => t(`spy.rules.${rule}`))} />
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
            step={{ current: 1, total: 2 }}
            onBack={() => onStep('intro')}
          />
        }
        footer={
          <>
            {errorText}
            <Button label={t('ui.next')} onPress={() => onStep('settings')} />
          </>
        }
      >
        <PlayerList minPlayers={MIN_PLAYERS} maxPlayers={MAX_PLAYERS} onEdit={onEditPlayers} />
      </ScreenLayout>
    )
  }

  const empty = locationPool(settings.categories).length === 0
  const spyLimit = maxSpies(settings.players)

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
          {errorText}
          {empty && <FormError>{t('spy.noCategories')}</FormError>}
          <Button label={t('spy.deal')} disabled={empty} onPress={onStart} />
        </>
      }
    >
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
    </ScreenLayout>
  )
}
