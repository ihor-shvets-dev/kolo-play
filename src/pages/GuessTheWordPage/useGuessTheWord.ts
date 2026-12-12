import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ALPHABETS } from '../../games/guess-the-word/alphabets'
import {
  drawWord,
  guess,
  guessWhole,
  startRound,
  type Round,
  type ThemeChoice,
} from '../../games/guess-the-word/guessTheWord'
import { loadGuessTheWord, saveGuessTheWord, type Saved } from '../../games/guess-the-word/storage'
import { WORDS } from '../../games/guess-the-word/words'
import { DEFAULT_LANGUAGE, isSupportedLanguage } from '../../i18n/language'

/**
 * Connects the pure Guess the Word rules to React state, the UI language and
 * local storage. The word being guessed is kept in memory only.
 */
export function useGuessTheWord() {
  const { i18n } = useTranslation()
  const language = isSupportedLanguage(i18n.language) ? i18n.language : DEFAULT_LANGUAGE
  const alphabet = ALPHABETS[language]
  const bank = WORDS[language]
  const [saved, setSaved] = useState<Saved>(loadGuessTheWord)
  const [round, setRound] = useState<Round | null>(null)
  const [menuOpen, setMenuOpen] = useState(true)

  useEffect(() => saveGuessTheWord(saved), [saved])

  const play = (theme: ThemeChoice) => {
    const drawn = drawWord(saved.decks, theme, bank)
    setSaved({ theme, decks: drawn.decks })
    setRound(drawn.round)
    setMenuOpen(false)
  }

  return {
    alphabet,
    language,
    bank,
    round,
    menuOpen,
    openMenu: () => setMenuOpen(true),
    closeMenu: () => setMenuOpen(false),
    play,
    nextWord: () => play(saved.theme),
    playOwn: (word: string) => {
      setRound(startRound(word, 'own'))
      setMenuOpen(false)
    },
    guess: (letter: string) => setRound((current) => current && guess(current, letter, alphabet)),
    guessWhole: () => setRound((current) => current && guessWhole(current)),
  }
}

export type GuessTheWord = ReturnType<typeof useGuessTheWord>
