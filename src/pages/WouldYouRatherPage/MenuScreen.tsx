import { useTranslation } from 'react-i18next'
import { Button } from '../../components/Button/Button'
import { CategoryPicker } from '../../components/CategoryPicker/CategoryPicker'
import { GameIntro } from '../../components/GameIntro/GameIntro'
import { HowToPlay } from '../../components/HowToPlay/HowToPlay'
import { ScreenLayout } from '../../components/ScreenLayout/ScreenLayout'
import {
  CATEGORIES,
  questionCount,
  type Category,
  type QuestionBank,
} from '../../games/would-you-rather/wouldYouRather'
import styles from './WouldYouRatherPage.module.css'

const RULES = ['read', 'pick', 'argue'] as const

interface MenuScreenProps {
  bank: QuestionBank
  categories: Category[]
  onChange: (categories: Category[]) => void
  onStart: () => void
}

export function MenuScreen({ bank, categories, onChange, onStart }: MenuScreenProps) {
  const { t } = useTranslation()
  const total = questionCount(bank, categories)

  return (
    <ScreenLayout
      footer={
        <Button disabled={total === 0} onClick={onStart}>
          {total === 0 ? t('wouldYouRather.noCategories') : t('wouldYouRather.start')}
        </Button>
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
      <HowToPlay steps={RULES.map((rule) => ({ text: t(`wouldYouRather.rules.${rule}`) }))} />
      <CategoryPicker
        title={t('wouldYouRather.categoriesTitle')}
        items={CATEGORIES.map((category) => ({
          id: category,
          name: t(`wouldYouRather.categories.${category}`),
          count: bank[category].length,
        }))}
        selected={categories}
        summary={t('wouldYouRather.questionCount', { count: total })}
        onChange={(next) => onChange(CATEGORIES.filter((category) => next.includes(category)))}
      />
    </ScreenLayout>
  )
}
