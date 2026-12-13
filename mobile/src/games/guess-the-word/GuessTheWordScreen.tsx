import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet, Text, View } from 'react-native'
import { MIN_PLAYERS, THEME_EMOJI, THEMES } from '@shared/games/guess-the-word/guessTheWord'
import { MAX_PLAYERS, type PlayersError } from '@shared/players/players'
import { Button } from '@/components/Button/Button'
import { CategoryPicker } from '@/components/CategoryPicker/CategoryPicker'
import { FormError } from '@/components/FormError/FormError'
import { GameResults } from '@/components/GameResults/GameResults'
import { HowToPlay } from '@/components/HowToPlay/HowToPlay'
import { PickPlayerSheet } from '@/components/PickPlayerSheet/PickPlayerSheet'
import { PlayerList } from '@/components/PlayerList/PlayerList'
import { ScreenLayout } from '@/components/ScreenLayout/ScreenLayout'
import { StepHeader } from '@/components/StepHeader/StepHeader'
import { useGameTheme } from '@/theme/themeContext'
import { colors, radius, space } from '@/theme/tokens'
import { GameScreen } from './GameScreen'
import { HostSheet, OwnWordSheet } from './Sheets'
import { useGuessTheWord, type GuessTheWord } from './useGuessTheWord'

type SetupStep = 'intro' | 'players' | 'themes'
type Sheet = 'own' | 'host' | 'award' | null
const RULES = ['theme', 'letters', 'score'] as const

/**
 * Guess the Word: pick players and themes (or type a word in), then guess
 * it letter by letter. Whoever guesses the word gets a point.
 */
export function GuessTheWordScreen() {
  const { t } = useTranslation()
  const game = useGuessTheWord()
  const [sheet, setSheet] = useState<Sheet>(null)
  const [step, setStep] = useState<SetupStep>('intro')
  const { round } = game

  const ownWordSheet = sheet === 'own' && (
    <OwnWordSheet game={game} onClose={() => setSheet(null)} />
  )

  if (game.phase === 'over') {
    return (
      <ScreenLayout
        footer={
          <>
            <Button label={t('guessTheWord.players.playAgain')} onPress={game.playAgain} />
            <Button
              label={t('guessTheWord.players.change')}
              variant="secondary"
              onPress={() => {
                setStep('players')
                game.changePlayers()
              }}
            />
          </>
        }
      >
        <GameResults players={game.players} />
      </ScreenLayout>
    )
  }
  if (game.phase === 'setup' && step !== 'themes') {
    return <SetupScreen game={game} step={step} onStep={setStep} />
  }
  if (game.phase === 'setup' || game.menuOpen || !round) {
    const inGame = game.phase === 'play'
    return (
      <>
        <ThemesScreen
          game={game}
          inGame={inGame}
          onBack={
            inGame && round
              ? game.closeMenu
              : () => {
                  // No word on the table (a new game, or after a reload): back to the players.
                  if (inGame) game.changePlayers()
                  setStep('players')
                }
          }
          onOwnWord={() => setSheet('own')}
        />
        {ownWordSheet}
      </>
    )
  }

  return (
    <>
      <GameScreen
        game={game}
        round={round}
        onHost={() => setSheet('host')}
        onAward={() => setSheet('award')}
      />
      {ownWordSheet}
      {sheet === 'host' && <HostSheet round={round} onClose={() => setSheet(null)} />}
      {sheet === 'award' && (
        <PickPlayerSheet
          title={t('guessTheWord.players.whoGuessed')}
          players={game.players}
          onPick={(player) => {
            setSheet(null)
            game.award(player)
          }}
          onCancel={() => setSheet(null)}
        />
      )}
    </>
  )
}

interface SetupScreenProps {
  game: GuessTheWord
  step: Exclude<SetupStep, 'themes'>
  onStep: (step: SetupStep) => void
}

/** The opening screen with the rules, then who's playing, from the shared player list. */
function SetupScreen({ game, step, onStep }: SetupScreenProps) {
  const { t } = useTranslation()
  const [error, setError] = useState<PlayersError | null>(null)

  if (step === 'intro') {
    return (
      <ScreenLayout footer={<Button label={t('ui.newGame')} onPress={() => onStep('players')} />}>
        <Logo />
        <HowToPlay defaultOpen steps={RULES.map((rule) => t(`guessTheWord.rules.${rule}`))} />
      </ScreenLayout>
    )
  }

  const next = () => {
    const nameError = game.checkNames()
    setError(nameError)
    if (!nameError) onStep('themes')
  }

  return (
    <ScreenLayout
      header={
        <StepHeader
          title={t('ui.players')}
          step={{ current: 1, total: 2 }}
          onBack={() => onStep('intro')}
        />
      }
      footer={
        <>
          {error && <FormError>{t(`players.errors.${error}`, { max: MAX_PLAYERS })}</FormError>}
          <Button label={t('ui.next')} onPress={next} />
        </>
      }
    >
      <PlayerList minPlayers={MIN_PLAYERS} maxPlayers={MAX_PLAYERS} onEdit={() => setError(null)} />
    </ScreenLayout>
  )
}

interface ThemesScreenProps {
  game: GuessTheWord
  /** Setup shows this as step 2 of 2; mid-game it changes the themes for the next words. */
  inGame: boolean
  onBack: () => void
  onOwnWord: () => void
}

/** Which themes the words come from, or a word the host types in. */
function ThemesScreen({ game, inGame, onBack, onOwnWord }: ThemesScreenProps) {
  const { t } = useTranslation()
  const empty = game.themes.length === 0

  return (
    <ScreenLayout
      header={
        <StepHeader
          title={inGame ? t('guessTheWord.categoriesTitle') : t('ui.settings')}
          step={inGame ? undefined : { current: 2, total: 2 }}
          onBack={onBack}
        />
      }
      footer={
        <>
          {empty && <FormError>{t('guessTheWord.noCategories')}</FormError>}
          <Button
            label={inGame ? t('ui.next') : t('guessTheWord.players.start')}
            disabled={empty}
            onPress={inGame ? game.play : game.start}
          />
          <Button
            label={`✍️ ${t('guessTheWord.ownWord.name')}`}
            variant="secondary"
            onPress={onOwnWord}
          />
        </>
      }
    >
      <CategoryPicker
        title={t('guessTheWord.categoriesTitle')}
        items={THEMES.map((theme) => ({
          id: theme,
          name: t(`guessTheWord.themes.${theme}`),
          emoji: THEME_EMOJI[theme],
        }))}
        selected={game.themes}
        onChange={(themes) => game.setThemes(THEMES.filter((theme) => themes.includes(theme)))}
      />
    </ScreenLayout>
  )
}

/** The name shown like a word mid-game: green letters guessed, gray hidden, red missed. */
function Logo() {
  const { t } = useTranslation()
  const theme = useGameTheme()
  const name = t('games.guess-the-word.name')
  const tones = [
    theme.accent,
    colors.textMuted,
    theme.accent,
    theme.accent2,
    theme.accent,
    colors.textMuted,
  ]
  let at = 0
  return (
    <View style={styles.logo}>
      <Text accessibilityRole="header" style={styles.srOnly}>
        {name}
      </Text>
      {name.split(' ').map((word, wordIndex) => (
        <View key={wordIndex} style={styles.logoWord} aria-hidden>
          {[...word].map((letter) => {
            const color = tones[at++ % tones.length]
            return (
              <Text key={at} style={[styles.logoLetter, { color }]}>
                {letter.toLocaleUpperCase()}
              </Text>
            )
          })}
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  logo: { alignItems: 'center', gap: space[2], paddingVertical: space[6] },
  logoWord: { flexDirection: 'row', gap: 4 },
  logoLetter: {
    width: 38,
    height: 46,
    lineHeight: 46,
    borderRadius: radius.md - 4,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    fontSize: 26,
    fontWeight: '900',
    textAlign: 'center',
  },
  srOnly: { position: 'absolute', width: 1, height: 1, opacity: 0 },
})
