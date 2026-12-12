import { useTranslation } from 'react-i18next'
import {
  CATEGORIES,
  questionCount,
  toggleAll,
  toggleCategory,
  type Category,
  type QuestionBank,
} from '../../games/would-you-rather/wouldYouRather'
import styles from './WouldYouRatherPage.module.css'

interface MenuScreenProps {
  bank: QuestionBank
  categories: Category[]
  onChange: (categories: Category[]) => void
  onStart: () => void
}

export function MenuScreen({ bank, categories, onChange, onStart }: MenuScreenProps) {
  const { t } = useTranslation()
  const total = questionCount(bank, categories)
  const allSelected = categories.length === CATEGORIES.length

  return (
    <section className={styles.screen}>
      <h1 className={styles.title}>
        {t('wouldYouRather.titleTop')}
        <span className={styles.titleBottom}>{t('wouldYouRather.titleBottom')}</span>
      </h1>
      <p className={styles.lead}>{t('wouldYouRather.tagline')}</p>

      <div className={styles.row}>
        <h2 className={styles.sectionTitle}>{t('wouldYouRather.categoriesTitle')}</h2>
        <button
          type="button"
          className={styles.link}
          onClick={() => onChange(toggleAll(categories))}
        >
          {allSelected ? t('wouldYouRather.clearAll') : t('wouldYouRather.selectAll')}
        </button>
      </div>
      <div className={styles.chips}>
        {CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            className={styles.chip}
            aria-pressed={categories.includes(category)}
            onClick={() => onChange(toggleCategory(categories, category))}
          >
            {t(`wouldYouRather.categories.${category}`)}
            <small>{bank[category].length}</small>
          </button>
        ))}
      </div>

      <div className={styles.startBar}>
        <button type="button" className={styles.start} disabled={total === 0} onClick={onStart}>
          {total === 0 ? t('wouldYouRather.noCategories') : t('wouldYouRather.start')}
        </button>
        {total > 0 && (
          <p className={styles.count}>{t('wouldYouRather.questionCount', { count: total })}</p>
        )}
      </div>
    </section>
  )
}
