import { useTranslation } from 'react-i18next'
import { Button } from '../../components/Button/Button'
import { CategoryPicker } from '../../components/CategoryPicker/CategoryPicker'
import { FormError } from '../../components/FormError/FormError'
import { GameIntro } from '../../components/GameIntro/GameIntro'
import { HowToPlay } from '../../components/HowToPlay/HowToPlay'
import { ScreenLayout } from '../../components/ScreenLayout/ScreenLayout'
import { StepHeader } from '../../components/StepHeader/StepHeader'
import {
  CATEGORIES,
  CATEGORY_EMOJI,
  questionCount,
  type Category,
  type QuestionBank,
} from '../../games/would-you-rather/wouldYouRather'
import styles from './WouldYouRatherPage.module.css'

const RULES = ['read', 'pick', 'argue'] as const
export type MenuStep = 'intro' | 'categories'

interface MenuScreenProps {
  step: MenuStep
  onStep: (step: MenuStep) => void
  bank: QuestionBank
  categories: Category[]
  onChange: (categories: Category[]) => void
  onStart: () => void
}

/** The game's opening screen with the rules, then a separate step for categories. */
export function MenuScreen({ step, onStep, bank, categories, onChange, onStart }: MenuScreenProps) {
  const { t } = useTranslation()
  const empty = questionCount(bank, categories) === 0

  if (step === 'intro') {
    return (
      <ScreenLayout
        footer={<Button onClick={() => onStep('categories')}>{t('ui.newGame')}</Button>}
        aside={
          <HowToPlay steps={RULES.map((rule) => ({ text: t(`wouldYouRather.rules.${rule}`) }))} />
        }
      >
        <GameIntro
          title={
            <>
              {t('wouldYouRather.titleTop')}
              <span className={styles.titleBottom}>{t('wouldYouRather.titleBottom')}</span>
            </>
          }
          tagline={t('wouldYouRather.tagline')}
        />
      </ScreenLayout>
    )
  }

  return (
    <ScreenLayout
      width="wide"
      header={
        <StepHeader
          title={t('ui.settings')}
          step={{ current: 1, total: 1 }}
          onBack={() => onStep('intro')}
        />
      }
      footer={
        <>
          {empty && <FormError>{t('wouldYouRather.noCategories')}</FormError>}
          <Button disabled={empty} onClick={onStart}>
            {t('wouldYouRather.start')}
          </Button>
        </>
      }
    >
      <CategoryPicker
        title={t('wouldYouRather.categoriesTitle')}
        items={CATEGORIES.map((category) => ({
          id: category,
          name: t(`wouldYouRather.categories.${category}`),
          emoji: CATEGORY_EMOJI[category],
        }))}
        selected={categories}
        onChange={(next) => onChange(CATEGORIES.filter((category) => next.includes(category)))}
      />
    </ScreenLayout>
  )
}
