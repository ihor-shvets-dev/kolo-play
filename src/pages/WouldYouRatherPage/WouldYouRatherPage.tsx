import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { QUESTIONS } from '../../games/would-you-rather/questions'
import { loadCategories, saveCategories } from '../../games/would-you-rather/storage'
import { isOver, startGame, type Game } from '../../games/would-you-rather/wouldYouRather'
import { DEFAULT_LANGUAGE, isSupportedLanguage } from '../../i18n/language'
import { DoneScreen } from './DoneScreen'
import { MenuScreen, type MenuStep } from './MenuScreen'
import { PlayScreen } from './PlayScreen'

/**
 * «Те чи те»: pick categories, then tap one of two options, question after
 * question. Ported from the original prototype.
 */
export function WouldYouRatherPage() {
  const { i18n } = useTranslation()
  const language = isSupportedLanguage(i18n.language) ? i18n.language : DEFAULT_LANGUAGE
  const bank = QUESTIONS[language]
  const [categories, setCategories] = useState(loadCategories)
  const [game, setGame] = useState<Game | null>(null)
  const [step, setStep] = useState<MenuStep>('intro')

  useEffect(() => saveCategories(categories), [categories])

  const start = () => setGame(startGame(bank, categories))
  const toMenu = () => {
    setStep('categories')
    setGame(null)
  }

  if (game === null) {
    return (
      <MenuScreen
        step={step}
        onStep={setStep}
        bank={bank}
        categories={categories}
        onChange={setCategories}
        onStart={start}
      />
    )
  }
  if (isOver(game)) return <DoneScreen game={game} onAgain={start} onMenu={toMenu} />
  return <PlayScreen game={game} onChange={setGame} onExit={toMenu} />
}
