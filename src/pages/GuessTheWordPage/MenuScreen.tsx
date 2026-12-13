import { useTranslation } from 'react-i18next'
import { Button } from '../../components/Button/Button'
import { CategoryPicker } from '../../components/CategoryPicker/CategoryPicker'
import { FormError } from '../../components/FormError/FormError'
import { ScreenLayout } from '../../components/ScreenLayout/ScreenLayout'
import { StepHeader } from '../../components/StepHeader/StepHeader'
import { THEME_EMOJI, THEMES } from '../../games/guess-the-word/guessTheWord'
import type { GuessTheWord } from './useGuessTheWord'

interface ThemesScreenProps {
  game: GuessTheWord
  /** Setup shows this as step 2 of 2; mid-game it changes the themes for the next words. */
  inGame: boolean
  onBack: () => void
  onOwnWord: () => void
}

/** Which themes the words come from, or a word the host types in. */
export function ThemesScreen({ game, inGame, onBack, onOwnWord }: ThemesScreenProps) {
  const { t } = useTranslation()
  const empty = game.themes.length === 0

  return (
    <ScreenLayout
      width="wide"
      header={
        <StepHeader
          title={inGame ? t('guessTheWord.themesTitle') : t('ui.settings')}
          step={inGame ? undefined : { current: 2, total: 2 }}
          onBack={onBack}
        />
      }
      footer={
        <>
          {empty && <FormError>{t('guessTheWord.noThemes')}</FormError>}
          <Button disabled={empty} onClick={inGame ? game.play : game.start}>
            {inGame ? t('guessTheWord.newWord') : t('guessTheWord.players.start')}
          </Button>
          <Button variant="secondary" onClick={onOwnWord}>
            ✍️ {t('guessTheWord.ownWord.name')}
          </Button>
        </>
      }
    >
      <CategoryPicker
        title={t('guessTheWord.themesTitle')}
        items={THEMES.map((theme) => ({
          id: theme,
          name: t(`guessTheWord.themes.${theme}`),
          emoji: THEME_EMOJI[theme],
        }))}
        selected={game.themes}
        onChange={(themes) => game.setThemes(THEMES.filter((theme) => themes.includes(theme)))}
      />
    </ScreenLayout>
  )
}
