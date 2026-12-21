import { useTranslation } from 'react-i18next'
import { Button } from '../../components/Button/Button'
import { CategoryPicker } from '../../components/CategoryPicker/CategoryPicker'
import { FormError } from '../../components/FormError/FormError'
import { ScreenLayout } from '../../components/ScreenLayout/ScreenLayout'
import { SettingsSection } from '../../components/SettingsSection/SettingsSection'
import { StepHeader } from '../../components/StepHeader/StepHeader'
import { TargetSetting } from '../../components/TargetSetting/TargetSetting'
import { THEME_EMOJI, THEMES } from '../../games/guess-the-word/guessTheWord'
import { useSplitSettings } from '../../hooks/useSplitSettings'
import styles from './GuessTheWordPage.module.css'
import type { GuessTheWord } from './useGuessTheWord'

interface ThemesScreenProps {
  game: GuessTheWord
  onBack: () => void
  onOwnWord: () => void
}

/**
 * The game settings: points to win, a word the host types in, and the themes the words
 * come from. A phone shows the themes as a step of their own.
 */
export function ThemesScreen({ game, onBack, onOwnWord }: ThemesScreenProps) {
  const { t } = useTranslation()
  const split = useSplitSettings()
  const empty = game.themes.length === 0
  const onThemes = split.separate && split.showSecond
  const last = split.showSecond

  return (
    <ScreenLayout
      width="wide"
      header={
        <StepHeader
          title={onThemes ? t('guessTheWord.categoriesTitle') : t('ui.settings')}
          step={{ current: onThemes ? 3 : 2, total: split.separate ? 3 : 2 }}
          onBack={onThemes ? split.close : onBack}
        />
      }
      footer={
        <>
          {last && empty && <FormError>{t('guessTheWord.noCategories')}</FormError>}
          <Button disabled={last && empty} onClick={last ? game.start : split.open}>
            {last ? t('guessTheWord.players.start') : t('ui.next')}
          </Button>
        </>
      }
    >
      {split.showFirst && (
        <div className={styles.settingsRow}>
          <TargetSetting value={game.target} onChange={game.setTarget} />
          <SettingsSection title={t('guessTheWord.ownWord.title')}>
            <Button variant="secondary" onClick={onOwnWord}>
              ✍️ {t('guessTheWord.ownWord.name')}
            </Button>
          </SettingsSection>
        </div>
      )}
      {split.showSecond && (
        <CategoryPicker
          title={t('guessTheWord.categoriesTitle')}
          items={THEMES.map((theme) => ({
            id: theme,
            name: t(`guessTheWord.themes.${theme}`),
            emoji: THEME_EMOJI[theme],
          }))}
          selected={game.themes}
          onChange={(themes) => game.setThemes(THEMES.filter((theme) => themes.includes(theme)))}
        />
      )}
    </ScreenLayout>
  )
}
