import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePlayers } from '../../components/PlayerList/usePlayers'
import { ALPHABETS } from '../../games/guess-the-word/alphabets'
import {
  checkOwnWord,
  drawFromThemes,
  guess,
  guessWhole,
  MIN_PLAYERS,
  startRound,
  type Alphabet,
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
 * local storage.
 */
export function useGuessTheWord() {
  const { t, i18n } = useTranslation()
  const language = isSupportedLanguage(i18n.language) ? i18n.language : DEFAULT_LANGUAGE
  const alphabet = ALPHABETS[language]
  const bank = WORDS[language]
  const [saved, setSaved] = useState<Saved>(() => resume(loadGuessTheWord(), bank, alphabet))
  const { round } = saved
  const roster = usePlayers(MIN_PLAYERS)

  useEffect(() => saveGuessTheWord(saved), [saved])
  const phase: 'setup' | 'play' | 'over' =
    saved.players === null ? 'setup' : saved.over ? 'over' : 'play'

  /** Deals a new word from the chosen themes. */
  const play = () => {
    const drawn = drawFromThemes(saved.decks, saved.themes, bank)
    setSaved((current) => ({ ...current, ...drawn }))
  }
  /** Moves the word on, and celebrates when that solves it: by the last letter or out loud. */
  const update = (next: Round) => {
    if (next.over && !round?.over) sounds.cheer()
    setSaved((current) => ({ ...current, round: next }))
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
      setSaved((current) => ({
        ...current,
        players: current.players ?? newScoreboard(names()),
        round: startRound(word, 'own'),
      }))
    },
    guess: (letter: string) => round && update(guess(round, letter, alphabet)),
    guessWhole: () => round && update(guessWhole(round)),
    /** `player` guessed the word: a point, then the next word, or the results at the target. */
    award: (player: number) => {
      sounds.point()
      const players = saved.players && addPoint(saved.players, player)
      const won = (players?.[player]?.score ?? 0) >= saved.target
      setSaved((current) => ({ ...current, players, over: won, round: null }))
      if (!won) play()
    },
    endGame: () => setSaved((current) => ({ ...current, over: true, round: null })),
    /** Same players and settings, scores back to zero, and straight to the first word. */
    playAgain: () => {
      setSaved((current) => ({
        ...current,
        players: current.players && newScoreboard(current.players.map((player) => player.name)),
        over: false,
      }))
      play()
    },
    changePlayers: () =>
      setSaved((current) => ({ ...current, players: null, over: false, round: null })),
  }
}

export type GuessTheWord = ReturnType<typeof useGuessTheWord>

/**
 * A game in progress goes on with the word on the table. If there is none, or it can't be
 * typed since the language changed, a new one is dealt.
 */
function resume(saved: Saved, bank: WordBank, alphabet: Alphabet): Saved {
  const { players, round } = saved
  if (players === null || (round && checkOwnWord(round.word, alphabet) === null)) return saved
  return { ...saved, ...drawFromThemes(saved.decks, saved.themes, bank) }
}
