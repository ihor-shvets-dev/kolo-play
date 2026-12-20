import { useTranslation } from 'react-i18next'
import { MAX_TARGET, MIN_TARGET, TARGET_PRESETS } from '../../games/shared/target'
import { SettingsSection } from '../SettingsSection/SettingsSection'
import { Stepper } from '../Stepper/Stepper'

interface TargetSettingProps {
  value: number
  onChange: (target: number) => void
  /** Quick picks; games scored a point at a time use the default. */
  presets?: readonly number[]
}

/** "Points to win": the same block in every game's settings. */
export function TargetSetting({ value, onChange, presets = TARGET_PRESETS }: TargetSettingProps) {
  const { t } = useTranslation()
  return (
    <SettingsSection title={t('ui.target')}>
      <Stepper
        label={t('ui.target')}
        value={value}
        min={MIN_TARGET}
        max={MAX_TARGET}
        presets={presets}
        onChange={onChange}
      />
    </SettingsSection>
  )
}
