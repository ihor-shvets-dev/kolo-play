import { useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { TEAM_NAMES } from '../../games/alias/teamNames'
import { DEFAULT_LANGUAGE, isSupportedLanguage } from '../../i18n/language'
import { MAX_NAME_LENGTH } from '../../players/players'
import {
  benchedPlayers,
  clearTeams,
  colorToken,
  MAX_TEAMS,
  MIN_TEAMS,
  movePlayer,
  nameTeamsAtRandom,
  recolorTeam,
  renameTeam,
  splitIntoTeams,
  type Player,
  type Roster,
} from '../../players/roster'
import { Button } from '../Button/Button'
import { ColorPalette } from '../ColorPalette/ColorPalette'
import { Icon } from '../Icon/Icon'
import { OptionGroup } from '../OptionGroup/OptionGroup'
import { PlayerCircles } from '../PlayerCircles/PlayerCircles'
import { setRoster } from '../PlayerList/usePlayers'
import { SettingsSection } from '../SettingsSection/SettingsSection'
import styles from './TeamsEditor.module.css'

/** Where a player can be dropped: a team's index, or the bench (no team). */
type Target = number | 'bench'

/** Icon size (px) on the shuffle and random names buttons. */
const ACTION_ICON = 26

/** A finger has to travel this far (px) before a press becomes a drag. */
const DRAG_START = 8

interface Drag {
  id: number
  pointer: number
  startX: number
  startY: number
  x: number
  y: number
  moving: boolean
  over: Target | null
}

interface TeamsEditorProps {
  roster: Roster
  /**
   * A game that always plays this many teams, inside its own setup: the count can't
   * change, the teams can't be cleared, and the header circles are left out.
   */
  fixedCount?: number
}

/**
 * Splits the players into teams: pick how many, deal them at random, then move
 * people around by dragging them, or by tapping a player and then "Move here".
 */
export function TeamsEditor({ roster, fixedCount }: TeamsEditorProps) {
  const { t, i18n } = useTranslation()
  const language = isSupportedLanguage(i18n.language) ? i18n.language : DEFAULT_LANGUAGE
  const [count, setCount] = useState(fixedCount ?? Math.max(MIN_TEAMS, roster.teams.length))
  const [selected, setSelected] = useState<number | null>(null)
  // The team whose colour palette is open.
  const [picking, setPicking] = useState<number | null>(null)
  const [drag, setDrag] = useState<Drag | null>(null)
  // A drag ends with a click on the same chip: this swallows it.
  const dragged = useRef(false)

  const { players, teams } = roster
  const maxTeams = Math.max(MIN_TEAMS, Math.min(MAX_TEAMS, players.length))
  const bench = benchedPlayers(roster)
  const seat = new Map(players.map((player, index) => [player.id, index]))
  const byId = new Map(players.map((player) => [player.id, player]))
  const dragging = drag?.moving ? byId.get(drag.id) : undefined
  const nameOf = (player: Player) =>
    player.name.trim() || t('players.placeholder', { number: (seat.get(player.id) ?? 0) + 1 })

  const split = (size: number) => {
    setSelected(null)
    setRoster(splitIntoTeams(roster, size, TEAM_NAMES[language]))
  }
  const randomNames = () => setRoster(nameTeamsAtRandom(roster, TEAM_NAMES[language]))
  const move = (id: number, target: Target) => {
    setSelected(null)
    setRoster(movePlayer(roster, id, target === 'bench' ? null : target))
  }

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>, id: number) => {
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture?.(event.pointerId)
    const { clientX: x, clientY: y } = event
    setDrag({ id, pointer: event.pointerId, startX: x, startY: y, x, y, moving: false, over: null })
  }
  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (!drag || drag.pointer !== event.pointerId) return
    const { clientX: x, clientY: y } = event
    const moving = drag.moving || Math.hypot(x - drag.startX, y - drag.startY) > DRAG_START
    setDrag({ ...drag, x, y, moving, over: moving ? targetAt(x, y) : null })
  }
  const onPointerUp = () => {
    if (drag?.moving) {
      dragged.current = true
      if (drag.over !== null) move(drag.id, drag.over)
    }
    setDrag(null)
  }
  const onChipClick = (id: number) => {
    if (dragged.current) {
      dragged.current = false
      return
    }
    setSelected(selected === id ? null : id)
  }

  const chip = (player: Player) => (
    <li key={player.id}>
      <button
        type="button"
        className={styles.chip}
        style={{ '--chip': colorToken(player.color) } as CSSProperties}
        aria-pressed={selected === player.id}
        data-dragging={drag?.moving && drag.id === player.id ? '' : undefined}
        onPointerDown={(event) => onPointerDown(event, player.id)}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => setDrag(null)}
        onClick={() => onChipClick(player.id)}
      >
        <span className={styles.dot} aria-hidden="true" />
        {nameOf(player)}
      </button>
    </li>
  )

  const moveHere = (target: Target, label: string) => {
    const player = selected === null ? undefined : byId.get(selected)
    if (!player) return null
    const inside =
      target === 'bench'
        ? bench.includes(player)
        : (teams[target]?.members.includes(player.id) ?? false)
    if (inside) return null
    return (
      <button type="button" className={styles.moveHere} onClick={() => move(player.id, target)}>
        {t('teams.moveHere', { player: nameOf(player), team: label })}
      </button>
    )
  }

  if (players.length < MIN_TEAMS) {
    return <p className={styles.hint}>{t('teams.needPlayers', { count: MIN_TEAMS })}</p>
  }

  return (
    <>
      {teams.length > 0 && fixedCount === undefined && (
        <PlayerCircles
          className={styles.circles}
          colors={teams.map((team) => colorToken(team.color))}
        />
      )}

      {fixedCount === undefined && (
        <SettingsSection title={t('teams.count')}>
          <OptionGroup
            label={t('teams.count')}
            value={Math.min(count, maxTeams)}
            options={Array.from({ length: maxTeams - MIN_TEAMS + 1 }, (_, index) => ({
              value: MIN_TEAMS + index,
              label: String(MIN_TEAMS + index),
            }))}
            onChange={(next) => {
              setCount(next)
              if (teams.length > 0) split(next)
            }}
          />
        </SettingsSection>
      )}

      <div className={styles.actions}>
        <div className={styles.actionRow}>
          <Button variant="secondary" onClick={() => split(Math.min(count, maxTeams))}>
            <Icon name={teams.length > 0 ? 'refresh' : 'dice'} size={ACTION_ICON} />
            {teams.length > 0 ? t('teams.reshuffle') : t('teams.split')}
          </Button>
          {teams.length > 0 && (
            <Button variant="secondary" onClick={randomNames}>
              <Icon name="dice" size={ACTION_ICON} />
              {t('teams.randomNames')}
            </Button>
          )}
        </div>
      </div>

      {teams.length > 0 && (
        <>
          <p className={styles.hint}>{t('teams.dragHint')}</p>
          <div className={styles.teams}>
            {teams.map((team, index) => {
              const number = index + 1
              const label = team.name.trim() || t('teams.placeholder', { number })
              const open = picking === index
              return (
                <section
                  key={index}
                  className={styles.team}
                  style={{ '--team': colorToken(team.color) } as CSSProperties}
                  data-target={index}
                  data-over={drag?.over === index ? '' : undefined}
                  aria-label={label}
                >
                  <div className={styles.teamHead}>
                    <button
                      type="button"
                      className={styles.teamColor}
                      aria-label={t('teams.color', { number })}
                      aria-expanded={open}
                      onClick={() => setPicking(open ? null : index)}
                    />
                    <input
                      className={styles.teamName}
                      value={team.name}
                      maxLength={MAX_NAME_LENGTH}
                      autoComplete="off"
                      placeholder={t('teams.placeholder', { number })}
                      aria-label={t('teams.label', { number })}
                      onChange={(event) => setRoster(renameTeam(roster, index, event.target.value))}
                    />
                    <span className={styles.size}>{team.members.length}</span>
                  </div>
                  {open && (
                    <ColorPalette
                      label={t('teams.color', { number })}
                      value={team.color}
                      onChange={(color) => {
                        setRoster(recolorTeam(roster, index, color))
                        setPicking(null)
                      }}
                    />
                  )}
                  <ul className={styles.members}>
                    {team.members.flatMap((id) => {
                      const player = byId.get(id)
                      return player ? [chip(player)] : []
                    })}
                  </ul>
                  {team.members.length === 0 && <p className={styles.empty}>{t('teams.empty')}</p>}
                  {moveHere(index, label)}
                </section>
              )
            })}
            {bench.length > 0 && (
              <section
                className={`${styles.team} ${styles.bench}`}
                data-target="bench"
                data-over={drag?.over === 'bench' ? '' : undefined}
                aria-label={t('teams.bench')}
              >
                <div className={styles.teamHead}>
                  <span className={styles.benchTitle}>{t('teams.bench')}</span>
                  <span className={styles.size}>{bench.length}</span>
                </div>
                <ul className={styles.members}>{bench.map(chip)}</ul>
                {moveHere('bench', t('teams.bench'))}
              </section>
            )}
          </div>
          {fixedCount === undefined && (
            <Button variant="ghost" onClick={() => setRoster(clearTeams(roster))}>
              {t('teams.clear')}
            </Button>
          )}
        </>
      )}

      {dragging && (
        <span
          className={styles.ghost}
          style={
            {
              '--chip': colorToken(dragging.color),
              left: drag?.x,
              top: drag?.y,
            } as CSSProperties
          }
          aria-hidden="true"
        >
          <span className={styles.dot} />
          {nameOf(dragging)}
        </span>
      )}
    </>
  )
}

/** The team box under the finger, if any. */
function targetAt(x: number, y: number): Target | null {
  const box = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-target]')
  const target = box?.dataset.target
  if (target === undefined) return null
  return target === 'bench' ? 'bench' : Number(target)
}
