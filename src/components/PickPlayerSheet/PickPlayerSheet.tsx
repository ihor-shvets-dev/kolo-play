import { useTranslation } from 'react-i18next'
import { useKeyboard } from '../../hooks/useKeyboard'
import { playerColor } from '../../players/players'
import styles from './PickPlayerSheet.module.css'

interface PickPlayerSheetProps {
  title: string
  players: readonly { name: string; score: number }[]
  /** A player who can't be picked, such as the one acting out the word. */
  exclude?: number
  onPick: (player: number) => void
  onCancel: () => void
}

/** A bottom sheet that asks who gets the point. */
export function PickPlayerSheet({
  title,
  players,
  exclude,
  onPick,
  onCancel,
}: PickPlayerSheetProps) {
  const { t } = useTranslation()

  useKeyboard((event) => {
    if (event.key === 'Escape') onCancel()
    else return false
  })

  return (
    <div className={styles.backdrop}>
      <dialog open className={styles.sheet} aria-labelledby="pick-player-title">
        <h2 id="pick-player-title" className={styles.title}>
          {title}
        </h2>
        <ul className={styles.list}>
          {players.map((player, index) =>
            index === exclude ? null : (
              <li key={index}>
                <button type="button" className={styles.pick} onClick={() => onPick(index)}>
                  <span
                    className={styles.avatar}
                    style={{ background: playerColor(index) }}
                    aria-hidden="true"
                  >
                    {player.name.charAt(0).toLocaleUpperCase()}
                  </span>
                  <span className={styles.name}>{player.name}</span>
                  <span className={styles.score}>{player.score}</span>
                  <span className={styles.plus}>+1</span>
                </button>
              </li>
            ),
          )}
        </ul>
        <button type="button" className={styles.cancel} onClick={onCancel}>
          {t('players.cancel')}
        </button>
      </dialog>
    </div>
  )
}
