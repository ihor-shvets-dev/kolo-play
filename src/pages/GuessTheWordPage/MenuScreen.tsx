import { useTranslation } from 'react-i18next'
import { THEMES, type ThemeId } from '../../games/guess-the-word/guessTheWord'
import styles from './GuessTheWordPage.module.css'
import { Logo } from './Logo'
import type { GuessTheWord } from './useGuessTheWord'

const THEME_EMOJI: Readonly<Record<ThemeId, string>> = {
  animals: '🐘',
  food: '🥟',
  home: '🛋️',
  nature: '🌈',
  transport: '🚲',
  jobs: '👩‍🚒',
  sport: '⚽',
  school: '🎒',
  clothes: '👕',
  space: '🚀',
}

/** Theme tiles: a random word, one theme, or a word the host types in. */
export function MenuScreen({ game, onOwnWord }: { game: GuessTheWord; onOwnWord: () => void }) {
  const { t } = useTranslation()
  return (
    <section className={styles.screen}>
      <div className={styles.menuHead}>
        <div>
          <Logo />
          <p className={styles.muted}>{t('guessTheWord.chooseTheme')}</p>
        </div>
        {game.round && (
          <button type="button" className={styles.resume} onClick={game.closeMenu}>
            {t('guessTheWord.backToGame')}
          </button>
        )}
      </div>
      <div className={styles.tiles}>
        <Tile
          wide
          accent
          emoji="🎲"
          name={t('guessTheWord.randomTheme.name')}
          note={t('guessTheWord.randomTheme.note')}
          onClick={() => game.play(null)}
        />
        {THEMES.map((theme) => (
          <Tile
            key={theme}
            emoji={THEME_EMOJI[theme]}
            name={t(`guessTheWord.themes.${theme}`)}
            note={t('guessTheWord.wordCount', { count: game.bank[theme].length })}
            onClick={() => game.play(theme)}
          />
        ))}
        <Tile
          wide
          emoji="✍️"
          name={t('guessTheWord.ownWord.name')}
          note={t('guessTheWord.ownWord.note')}
          onClick={onOwnWord}
        />
      </div>
    </section>
  )
}

interface TileProps {
  emoji: string
  name: string
  note: string
  wide?: boolean
  accent?: boolean
  onClick: () => void
}

function Tile({ emoji, name, note, wide = false, accent = false, onClick }: TileProps) {
  const classes = [styles.tile, wide ? styles.wide : '', accent ? styles.accentTile : '']
  return (
    <button type="button" className={classes.join(' ')} onClick={onClick}>
      <span className={styles.tileEmoji} aria-hidden="true">
        {emoji}
      </span>
      <span className={styles.tileText}>
        <span>{name}</span>
        <small>{note}</small>
      </span>
    </button>
  )
}
