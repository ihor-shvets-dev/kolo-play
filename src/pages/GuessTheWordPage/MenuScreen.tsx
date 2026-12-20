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
  /** Setup shows this as step 2 of 2; mid-game it changes the themes for the next words. */
  inGame: boolean
  onBack: () => void
  onOwnWord: () => void
}

/**
 * The game settings: points to win, a word the host types in, and the themes the words
 * come from. A phone shows the themes as a step of their own. Mid-game, only the word
 * and the themes can change.
 */
export function ThemesScreen({ game, inGame, onBack, onOwnWord }: ThemesScreenProps) {
  const { t } = useTranslation()
  const split = useSplitSettings()
  const empty = game.themes.length === 0
  // Mid-game the screen is just the themes and the own word, on one step.
  const showFirst = inGame || split.showFirst
  const showThemes = inGame || split.showSecond
  const onThemes = !inGame && split.separate && split.showSecond
  const last = inGame || split.showSecond

  return (
    <ScreenLayout
      width="wide"
      header={
        <StepHeader
          title={inGame || onThemes ? t('guessTheWord.categoriesTitle') : t('ui.settings')}
          step={inGame ? undefined : { current: onThemes ? 3 : 2, total: split.separate ? 3 : 2 }}
          onBack={onThemes ? split.close : onBack}
        />
      }
      footer={
        <>
          {last && empty && <FormError>{t('guessTheWord.noCategories')}</FormError>}
          <Button
            disabled={last && empty}
            onClick={!last ? split.open : inGame ? game.play : game.start}
          >
            {last && !inGame ? t('guessTheWord.players.start') : t('ui.next')}
          </Button>
        </>
      }
    >
      {showFirst && (
        <div className={styles.settingsRow}>
          {!inGame && <TargetSetting value={game.target} onChange={game.setTarget} />}
          <SettingsSection title={t('guessTheWord.ownWord.title')}>
            <Button variant="secondary" onClick={onOwnWord}>
              ✍️ {t('guessTheWord.ownWord.name')}
            </Button>
          </SettingsSection>
        </div>
      )}
      {showThemes && (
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
