import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { MAX_NAME_LENGTH, MAX_PLAYERS } from '../../players/players'
import {
  addPlayer,
  COLOR_COUNT,
  colorToken,
  recolorPlayer,
  removePlayer,
  renamePlayer,
  type Roster,
} from '../../players/roster'
import { Icon } from '../Icon/Icon'
import { PlayerCircles } from '../PlayerCircles/PlayerCircles'
import styles from './PlayerList.module.css'
import { setRoster, useRoster } from './usePlayers'

interface PlayerListProps {
  minPlayers: number
  maxPlayers: number
  /** The line above the list. By default: how many players the game takes. */
  lead?: ReactNode
  /** Called on every change, so the screen can clear an old error. */
  onEdit?: () => void
}

/**
 * Edits the shared player list: names and colours. Every game shows this same
 * list, so the names typed for one game are already there for the next.
 */
export function PlayerList({ minPlayers, maxPlayers, lead, onEdit }: PlayerListProps) {
  const { t } = useTranslation()
  const roster = useRoster(minPlayers)
  const [picking, setPicking] = useState<number | null>(null)
  const update = (next: Roster) => {
    onEdit?.()
    setRoster(next)
  }

  return (
    <>
      <PlayerCircles
        className={styles.circles}
        colors={roster.players.map((player) => colorToken(player.color))}
      />
      <p className={styles.lead}>
        {lead ??
          `${t('players.lead', { min: minPlayers, max: maxPlayers })} ${t('players.shared')}`}
      </p>
      <ul className={styles.list}>
        {roster.players.map((player, index) => {
          const number = index + 1
          const open = picking === player.id
          return (
            <li key={player.id} className={styles.player}>
              <div className={styles.row}>
                <button
                  type="button"
                  className={styles.color}
                  style={{ background: colorToken(player.color) }}
                  aria-label={t('players.color', { number })}
                  aria-expanded={open}
                  onClick={() => setPicking(open ? null : player.id)}
                />
                <input
                  className={styles.input}
                  value={player.name}
                  maxLength={MAX_NAME_LENGTH}
                  autoComplete="off"
                  placeholder={t('players.placeholder', { number })}
                  aria-label={t('players.label', { number })}
                  onChange={(event) => update(renamePlayer(roster, player.id, event.target.value))}
                />
                {roster.players.length > minPlayers && (
                  <button
                    type="button"
                    className={styles.remove}
                    aria-label={t('players.remove', { number })}
                    onClick={() => update(removePlayer(roster, player.id))}
                  >
                    <Icon name="close" size={20} />
                  </button>
                )}
              </div>
              {open && (
                <fieldset className={styles.palette} aria-label={t('players.color', { number })}>
                  {Array.from({ length: COLOR_COUNT }, (_, color) => (
                    <button
                      key={color}
                      type="button"
                      aria-pressed={player.color === color}
                      aria-label={t('players.colorOption', { number: color + 1 })}
                      className={styles.swatch}
                      style={{ background: colorToken(color) }}
                      onClick={() => {
                        update(recolorPlayer(roster, player.id, color))
                        setPicking(null)
                      }}
                    />
                  ))}
                </fieldset>
              )}
            </li>
          )
        })}
      </ul>
      {roster.players.length < Math.min(maxPlayers, MAX_PLAYERS) && (
        <button type="button" className={styles.add} onClick={() => update(addPlayer(roster))}>
          + {t('players.add')}
        </button>
      )}
    </>
  )
}
