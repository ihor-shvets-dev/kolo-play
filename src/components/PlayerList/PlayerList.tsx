import { useTranslation } from 'react-i18next'
import {
  addPlayer,
  MAX_NAME_LENGTH,
  MAX_PLAYERS,
  playerColor,
  removePlayer,
  renamePlayer,
} from '../../players/players'
import { Icon } from '../Icon/Icon'
import styles from './PlayerList.module.css'
import { usePlayers } from './usePlayers'

interface PlayerListProps {
  minPlayers: number
  maxPlayers: number
  /** Called on every change, so the screen can clear an old error. */
  onEdit?: () => void
}

/**
 * Edits the shared player list. Every individual game shows this same list,
 * so the names typed for one game are already there for the next.
 */
export function PlayerList({ minPlayers, maxPlayers, onEdit }: PlayerListProps) {
  const { t } = useTranslation()
  const { names, setPlayers } = usePlayers(minPlayers)
  const update = (next: string[]) => {
    onEdit?.()
    setPlayers(next)
  }

  return (
    <>
      <p className={styles.lead}>
        {t('players.lead', { min: minPlayers, max: maxPlayers })} {t('players.shared')}
      </p>
      <ul className={styles.list}>
        {names.map((name, index) => {
          const number = index + 1
          return (
            <li key={index} className={styles.row}>
              <span
                className={styles.number}
                style={{ color: playerColor(index) }}
                aria-hidden="true"
              >
                {number}
              </span>
              <input
                className={styles.input}
                value={name}
                maxLength={MAX_NAME_LENGTH}
                autoComplete="off"
                placeholder={t('players.placeholder', { number })}
                aria-label={t('players.label', { number })}
                onChange={(event) => update(renamePlayer(names, index, event.target.value))}
              />
              {names.length > minPlayers && (
                <button
                  type="button"
                  className={styles.remove}
                  aria-label={t('players.remove', { number })}
                  onClick={() => update(removePlayer(names, index))}
                >
                  <Icon name="close" size={20} />
                </button>
              )}
            </li>
          )
        })}
      </ul>
      {names.length < Math.min(maxPlayers, MAX_PLAYERS) && (
        <button type="button" className={styles.add} onClick={() => update(addPlayer(names))}>
          + {t('players.add')}
        </button>
      )}
    </>
  )
}
