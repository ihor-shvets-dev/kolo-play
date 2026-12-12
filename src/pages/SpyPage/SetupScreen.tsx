import { useTranslation } from 'react-i18next'
import { Button } from '../../components/Button/Button'
import { CategoryPicker } from '../../components/CategoryPicker/CategoryPicker'
import { FormError } from '../../components/FormError/FormError'
import { GameIntro } from '../../components/GameIntro/GameIntro'
import { HowToPlay } from '../../components/HowToPlay/HowToPlay'
import { PlayerList } from '../../components/PlayerList/PlayerList'
import { ScreenLayout } from '../../components/ScreenLayout/ScreenLayout'
import { SettingsSection } from '../../components/SettingsSection/SettingsSection'
import { Stepper } from '../../components/Stepper/Stepper'
import type { PlayersError } from '../../players/players'
import { LOCATION_CATEGORIES, LOCATIONS } from '../../games/spy/locations/bank'
import {
  locationPool,
  MAX_PLAYERS,
  maxSpies,
  MIN_PLAYERS,
  type SpySettings,
} from '../../games/spy/spy'

const RULES = ['deal', 'ask', 'vote', 'spy'] as const

interface SetupScreenProps {
  settings: SpySettings
  error: PlayersError | null
  onChange: (settings: SpySettings) => void
  onEditPlayers: () => void
  onStart: () => void
}

export function SetupScreen({
  settings,
  error,
  onChange,
  onEditPlayers,
  onStart,
}: SetupScreenProps) {
  const { t } = useTranslation()
  const poolSize = locationPool(settings.categories).length
  const spyLimit = maxSpies(settings.players)

  return (
    <ScreenLayout
      footer={
        <>
          {(poolSize === 0 || error) && (
            <FormError>
              {error ? t(`players.errors.${error}`, { max: MAX_PLAYERS }) : t('spy.noCategories')}
            </FormError>
          )}
          <Button disabled={poolSize === 0} onClick={onStart}>
            {t('spy.deal')}
          </Button>
        </>
      }
    >
      <GameIntro art="🕵️" title={t('games.spy.name')} tagline={t('spy.tagline')} />
      <HowToPlay steps={RULES.map((rule) => ({ text: t(`spy.rules.${rule}`) }))} />

      <SettingsSection title={t('spy.players')}>
        <PlayerList minPlayers={MIN_PLAYERS} maxPlayers={MAX_PLAYERS} onEdit={onEditPlayers} />
      </SettingsSection>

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
          count: LOCATIONS[category].length,
        }))}
        selected={settings.categories}
        summary={poolSize > 0 ? t('spy.locationCount', { count: poolSize }) : undefined}
        onChange={(categories) => onChange({ ...settings, categories })}
      />
    </ScreenLayout>
  )
}
