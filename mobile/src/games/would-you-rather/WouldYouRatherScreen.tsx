import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { QUESTIONS } from '@shared/games/would-you-rather/questions'
import { loadCategories, saveCategories } from '@shared/games/would-you-rather/storage'
import {
  CATEGORIES,
  CATEGORY_EMOJI,
  isOver,
  questionCount,
  startGame,
  type Game,
} from '@shared/games/would-you-rather/wouldYouRather'
import { Button } from '@/components/Button/Button'
import { CategoryPicker } from '@/components/CategoryPicker/CategoryPicker'
import { FormError } from '@/components/FormError/FormError'
import { GameIntro } from '@/components/GameIntro/GameIntro'
import { HowToPlay } from '@/components/HowToPlay/HowToPlay'
import { ScreenLayout } from '@/components/ScreenLayout/ScreenLayout'
import { StepHeader } from '@/components/StepHeader/StepHeader'
import { useLanguage } from '@/i18n/useLanguage'
import { DoneScreen } from './DoneScreen'
import { PlayScreen } from './PlayScreen'

const RULES = ['read', 'pick', 'argue'] as const

/** «Те чи те»: pick categories, then tap one of two options, question after question. */
export function WouldYouRatherScreen() {
  const { t } = useTranslation()
  const bank = QUESTIONS[useLanguage()]
  const [categories, setCategories] = useState(() => loadCategories())
  const [game, setGame] = useState<Game | null>(null)
  const [step, setStep] = useState<'intro' | 'categories'>('intro')

  useEffect(() => saveCategories(categories), [categories])

  const start = () => setGame(startGame(bank, categories))
  const toMenu = () => {
    setStep('categories')
    setGame(null)
  }

  if (game !== null) {
    if (isOver(game)) return <DoneScreen game={game} onAgain={start} onMenu={toMenu} />
    return <PlayScreen game={game} onChange={setGame} onExit={toMenu} />
  }

  if (step === 'intro') {
    return (
      <ScreenLayout
        footer={<Button label={t('ui.newGame')} onPress={() => setStep('categories')} />}
      >
        <GameIntro
          art="⚖️"
          title={t('games.would-you-rather.name')}
          tagline={t('wouldYouRather.tagline')}
        />
        <HowToPlay steps={RULES.map((rule) => t(`wouldYouRather.rules.${rule}`))} />
      </ScreenLayout>
    )
  }

  const empty = questionCount(bank, categories) === 0
  return (
    <ScreenLayout
      header={
        <StepHeader
          title={t('ui.settings')}
          step={{ current: 1, total: 1 }}
          onBack={() => setStep('intro')}
        />
      }
      footer={
        <>
          {empty && <FormError>{t('wouldYouRather.noCategories')}</FormError>}
          <Button label={t('wouldYouRather.start')} disabled={empty} onPress={start} />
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
        onChange={(next) => setCategories(CATEGORIES.filter((category) => next.includes(category)))}
      />
    </ScreenLayout>
  )
}
