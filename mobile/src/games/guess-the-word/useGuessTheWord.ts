import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ALPHABETS } from '@shared/games/guess-the-word/alphabets'
import {
  drawFromThemes,
  guess,
  guessWhole,
  MIN_PLAYERS,
  startRound,
  type Round,
  type ThemeId,
} from '@shared/games/guess-the-word/guessTheWord'
import {
  loadGuessTheWord,
  saveGuessTheWord,
  type Saved,
} from '@shared/games/guess-the-word/storage'
import { WORDS } from '@shared/games/guess-the-word/words'
import { checkPlayers, MAX_PLAYERS, resolveNames, type PlayersError } from '@shared/players/players'
import { addPoint, newScoreboard } from '@shared/players/scoring'
import { useLanguage } from '@/i18n/useLanguage'
import { usePlayers } from '@/players/usePlayers'

/**
 * Connects the shared Guess the Word rules to React state, the UI language and
 * storage. The word being guessed is kept in memory only.
 */
export function useGuessTheWord() {
  const { t } = useTranslation()
  const language = useLanguage()
  const alphabet = ALPHABETS[language]
  const bank = WORDS[language]
  const [saved, setSaved] = useState<Saved>(loadGuessTheWord)
  const [round, setRound] = useState<Round | null>(null)
  const [menuOpen, setMenuOpen] = useState(true)
  const roster = usePlayers(MIN_PLAYERS)

  useEffect(() => saveGuessTheWord(saved), [saved])
  const phase: 'setup' | 'play' | 'over' =
    saved.players === null ? 'setup' : saved.over ? 'over' : 'play'

  /** Deals a new word from the chosen themes. */
  const play = () => {
    const drawn = drawFromThemes(saved.decks, saved.themes, bank)
    setSaved((current) => ({ ...current, decks: drawn.decks }))
    setRound(drawn.round)
    setMenuOpen(false)
  }
  const names = () => resolveNames(roster.names, (number) => t('players.placeholder', { number }))

  return {
    alphabet,
    round,
    menuOpen,
    players: saved.players ?? [],
    themes: saved.themes,
    phase,
    setThemes: (themes: ThemeId[]) => setSaved((current) => ({ ...current, themes })),
    checkNames: (): PlayersError | null => checkPlayers(names(), MAX_PLAYERS),
    /** Starts scoring with the current players and deals the first word. */
    start: () => {
      setSaved((current) => ({ ...current, players: newScoreboard(names()) }))
      play()
    },
    openMenu: () => setMenuOpen(true),
    closeMenu: () => setMenuOpen(false),
    play,
    playOwn: (word: string) => {
      setSaved((current) => ({ ...current, players: current.players ?? newScoreboard(names()) }))
      setRound(startRound(word, 'own'))
      setMenuOpen(false)
    },
    guess: (letter: string) => setRound((current) => current && guess(current, letter, alphabet)),
    guessWhole: () => setRound((current) => current && guessWhole(current)),
    /** `player` guessed the word: a point, then the next word. */
    award: (player: number) => {
      setSaved((current) =>
        current.players ? { ...current, players: addPoint(current.players, player) } : current,
      )
      play()
    },
    endGame: () => {
      setSaved((current) => ({ ...current, over: true }))
      setRound(null)
      setMenuOpen(true)
    },
    playAgain: () =>
      setSaved((current) => ({
        ...current,
        players: current.players && newScoreboard(current.players.map((player) => player.name)),
        over: false,
      })),
    changePlayers: () => {
      setSaved((current) => ({ ...current, players: null, over: false }))
      setRound(null)
      setMenuOpen(true)
    },
  }
}

export type GuessTheWord = ReturnType<typeof useGuessTheWord>
