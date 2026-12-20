import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  answer,
  applyRound,
  endGame,
  endRound,
  freeColor,
  MAX_NAME_LENGTH,
  MAX_TEAMS,
  MIN_TEAMS,
  pickTeamName,
  playAgain,
  setSharedTeam,
  startGame,
  startRound,
  timeUp,
  toggleWord,
  type Round,
  type Settings,
} from '../../games/alias/alias'
import { loadAlias, saveAlias, type Saved, type SetupStep } from '../../games/alias/storage'
import { TEAM_NAMES } from '../../games/alias/teamNames'
import { DEFAULT_LANGUAGE, isSupportedLanguage } from '../../i18n/language'
import { ALIAS, type TeamGame } from '../../games/alias/teamGame'
import { teamLineups, type Roster } from '../../players/roster'

/**
 * Connects the pure Alias rules to React state, the UI language and local
 * storage. The round being played is kept in memory only: after a reload the
 * same team starts its turn again. `config` picks the words and wording, so
 * Crocodile's team mode can play the same rounds.
 */
export function useAlias(config: TeamGame = ALIAS) {
  const { t, i18n } = useTranslation()
  const language = isSupportedLanguage(i18n.language) ? i18n.language : DEFAULT_LANGUAGE
  const words = config.words[language]
  const teamNames = TEAM_NAMES[language]
  const [saved, setSaved] = useState<Saved>(() =>
    loadAlias(
      teamNames.slice(0, MIN_TEAMS).map((name, color) => ({ name, color })),
      globalThis.localStorage,
      config.storageKey,
    ),
  )
  const [round, setRound] = useState<Round | null>(null)
  const { game } = saved
  // Stable, so the round clock can depend on it without restarting every render.
  const onTimeUp = useCallback(() => setRound((current) => current && timeUp(current)), [])

  useEffect(
    () => saveAlias(saved, globalThis.localStorage, config.storageKey),
    [saved, config.storageKey],
  )

  const defaultName = (number: number) => t('alias.teams.placeholder', { number })
  const update = (patch: Partial<Saved>) => setSaved((current) => ({ ...current, ...patch }))
  const setTeams = (teams: Saved['teams']) => update({ teams })

  return {
    ...saved,
    config,
    round,
    goTo: (step: SetupStep) => update({ step }),
    updateSettings: (patch: Partial<Settings>) =>
      update({ settings: { ...saved.settings, ...patch } }),

    renameTeam: (index: number, name: string) =>
      setTeams(
        saved.teams.map((team, i) =>
          i === index ? { ...team, name: name.slice(0, MAX_NAME_LENGTH) } : team,
        ),
      ),
    rollTeamName: (index: number) =>
      setTeams(
        saved.teams.map((team, i) =>
          i === index
            ? {
                ...team,
                name: pickTeamName(saved.teams, teamNames, defaultName, Math.random, team.name),
              }
            : team,
        ),
      ),
    addTeam: () => {
      if (saved.teams.length >= MAX_TEAMS) return
      const name = pickTeamName(saved.teams, teamNames, defaultName)
      setTeams([...saved.teams, { name, color: freeColor(saved.teams) }])
    },
    /** Plays with the teams from the players screen, names and players included. */
    takeSavedTeams: (roster: Roster) =>
      setTeams(
        teamLineups(roster, defaultName, (number) => t('players.placeholder', { number })).slice(
          0,
          MAX_TEAMS,
        ),
      ),
    removeTeam: (index: number) => {
      if (saved.teams.length <= MIN_TEAMS) return
      setTeams(saved.teams.filter((_, i) => i !== index))
    },

    start: () => update({ game: startGame(saved.teams, saved.settings, defaultName, saved.used) }),
    startRound: () => {
      if (!game) return
      const [nextGame, nextRound] = startRound(game, words)
      update({ game: nextGame })
      setRound(nextRound)
    },
    answer: (guessed: boolean) => {
      if (!game || !round) return
      const [nextGame, nextRound] = answer(game, round, guessed, words)
      update({ game: nextGame })
      setRound(nextRound)
    },
    timeUp: onTimeUp,
    endRound: () => setRound((current) => current && endRound(current)),
    toggleWord: (index: number) => setRound((current) => current && toggleWord(current, index)),
    setSharedTeam: (team: number | null) =>
      setRound((current) => current && setSharedTeam(current, team)),
    applyRound: () => {
      if (!game || !round) return
      update({ game: applyRound(game, round) })
      setRound(null)
    },
    endGame: () => game && update({ game: endGame(game) }),
    playAgain: () => game && update({ game: playAgain(game) }),
    /** Leaves the finished game for setup, keeping its teams and the words already played. */
    backToSetup: () =>
      update({
        teams: game
          ? game.teams.map(({ name, color, members }) => ({ name, color, members }))
          : saved.teams,
        used: game?.used ?? saved.used,
        step: config.changeSettingsStep,
        game: null,
      }),
  }
}

export type Alias = ReturnType<typeof useAlias>
