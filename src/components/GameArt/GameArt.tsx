import { useTranslation } from 'react-i18next'
import type { GameId } from '../../games/registry'
import styles from './GameArt.module.css'

interface GameArtProps {
  game: GameId
  /** `card` fits the small tile on a home screen card; `intro` heads the game's first screen. */
  size?: 'intro' | 'card'
}

/**
 * A game's picture: two or three little playing cards that show how the game looks,
 * such as a letter and a category for Who's First. Its colours come from the game's
 * theme, so the same picture works on the home screen and on the game's own page.
 */
export function GameArt({ game, size = 'intro' }: GameArtProps) {
  const { t } = useTranslation()
  const faces = facesOf(game, t)
  return (
    <span
      className={`${styles.art} ${size === 'intro' ? styles.sizeIntro : styles.sizeCard}`}
      aria-hidden="true"
    >
      {faces.map((face, index) => (
        <span key={index} className={`${styles.card} ${styles[`card${index}`]}`}>
          {face}
        </span>
      ))}
    </span>
  )
}

/** What each card shows, kept to a symbol, an emoji or a letter of the UI language. */
function facesOf(game: GameId, t: (key: 'gameArt.word' | 'gameArt.letter') => string): string[] {
  const word = [...t('gameArt.word')]
  switch (game) {
    case 'crocodile':
      return ['🐊', '🎭']
    case 'alias':
      return ['💬', '⏱️']
    case 'who-am-i':
      return ['?', '🤔']
    case 'spy':
      return ['📍', '🕵️']
    case 'whos-first':
      return [t('gameArt.letter'), '🍳']
    case 'guess-the-word':
      return [word[0] ?? '', '_', word.at(-1) ?? '']
    case 'whos-closer':
      return ['42', '🎯']
    case 'would-you-rather':
      return ['🔥', '❄️']
  }
}
