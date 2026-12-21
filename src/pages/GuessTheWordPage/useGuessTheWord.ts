import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePlayers } from '../../components/PlayerList/usePlayers'
import { ALPHABETS } from '../../games/guess-the-word/alphabets'
import {
  drawFromThemes,
  guess,
  guessWhole,
  MIN_PLAYERS,
  startRound,
  type Round,
  type ThemeId,
  type WordBank,
} from '../../games/guess-the-word/guessTheWord'
import { loadGuessTheWord, saveGuessTheWord, type Saved } from '../../games/guess-the-word/storage'
import { WORDS } from '../../games/guess-the-word/words'
import { sounds } from '../../feedback/sounds'
import { DEFAULT_LANGUAGE, isSupportedLanguage } from '../../i18n/language'
import { checkPlayers, MAX_PLAYERS, resolveNames, type PlayersError } from '../../players/players'
import { addPoint, newScoreboard } from '../../players/scoring'
import { clampTarget } from '../../games/shared/target'

/**
 * Connects the pure Guess the Word rules to React state, the UI language and
 * local storage. The word being guessed is kept in memory only.
 */
export function useGuessTheWord() {
  const { t, i18n } = useTranslation()
  const language = isSupportedLanguage(i18n.language) ? i18n.language : DEFAULT_LANGUAGE
  const alphabet = ALPHABETS[language]
  const bank = WORDS[language]
  // The word on the table is never saved: a game picked up later starts on a fresh word.
  const [resumed] = useState(() => resume(loadGuessTheWord(), bank))
  const [saved, setSaved] = useState<Saved>(resumed.saved)
  const [round, setRound] = useState<Round | null>(resumed.round)
  const roster = usePlayers(MIN_PLAYERS)

  useEffect(() => saveGuessTheWord(saved), [saved])
  // The word is solved, by the last letter or by someone saying it: celebrate.
  const solved = round?.over ?? false
  useEffect(() => {
    if (solved) sounds.cheer()
  }, [solved])
  const phase: 'setup' | 'play' | 'over' =
    saved.players === null ? 'setup' : saved.over ? 'over' : 'play'

  /** Deals a new word from the chosen themes. */
  const play = () => {
    const drawn = drawFromThemes(saved.decks, saved.themes, bank)
    setSaved((current) => ({ ...current, decks: drawn.decks }))
    setRound(drawn.round)
  }
  const names = () => resolveNames(roster.names, (number) => t('players.placeholder', { number }))

  return {
    alphabet,
    language,
    bank,
    round,
    players: saved.players ?? [],
    themes: saved.themes,
    target: saved.target,
    phase,
    setTarget: (target: number) =>
      setSaved((current) => ({ ...current, target: clampTarget(target) })),
    setThemes: (themes: ThemeId[]) => setSaved((current) => ({ ...current, themes })),
    checkNames: (): PlayersError | null => checkPlayers(names(), MAX_PLAYERS),
    /** Starts scoring with the current players and deals the first word. */
    start: () => {
      setSaved((current) => ({ ...current, players: newScoreboard(names()) }))
      play()
    },
    nextWord: play,
    playOwn: (word: string) => {
      setSaved((current) => ({ ...current, players: current.players ?? newScoreboard(names()) }))
      setRound(startRound(word, 'own'))
    },
    guess: (letter: string) => setRound((current) => current && guess(current, letter, alphabet)),
    guessWhole: () => setRound((current) => current && guessWhole(current)),
    /** `player` guessed the word: a point, then the next word, or the results at the target. */
    award: (player: number) => {
      sounds.point()
      const players = saved.players && addPoint(saved.players, player)
      const won = (players?.[player]?.score ?? 0) >= saved.target
      setSaved((current) => ({ ...current, players, over: won }))
      if (won) setRound(null)
      else play()
    },
    endGame: () => {
      setSaved((current) => ({ ...current, over: true }))
      setRound(null)
    },
    /** Same players and settings, scores back to zero, and straight to the first word. */
    playAgain: () => {
      setSaved((current) => ({
        ...current,
        players: current.players && newScoreboard(current.players.map((player) => player.name)),
        over: false,
      }))
      play()
    },
    changePlayers: () => {
      setSaved((current) => ({ ...current, players: null, over: false }))
      setRound(null)
    },
  }
}

export type GuessTheWord = ReturnType<typeof useGuessTheWord>

/** A game in progress deals its next word straight away. */
function resume(saved: Saved, bank: WordBank): { saved: Saved; round: Round | null } {
  if (saved.players === null || saved.over) return { saved, round: null }
  const drawn = drawFromThemes(saved.decks, saved.themes, bank)
  return { saved: { ...saved, decks: drawn.decks }, round: drawn.round }
}
