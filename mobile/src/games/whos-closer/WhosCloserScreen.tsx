import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ScrollView, StyleSheet, View } from 'react-native'
import { Button } from '@/components/Button/Button'
import { ConfirmSheet } from '@/components/ConfirmSheet/ConfirmSheet'
import { GameResults } from '@/components/GameResults/GameResults'
import { GameTopBar } from '@/components/GameTopBar/GameTopBar'
import { Screen } from '@/components/Screen/Screen'
import { ScoreBoard } from '@/components/ScoreBoard/ScoreBoard'
import { space } from '@/theme/tokens'
import { AnswerScreen, AuthorScreen, JudgeScreen } from './AnswerScreens'
import { RevealScreen } from './RevealScreen'
import { SetupScreen } from './SetupScreen'
import { useWhosCloser } from './useWhosCloser'

/** Who's Closer: setup, then rounds of answering and revealing until someone wins. */
export function WhosCloserScreen() {
  const { t } = useTranslation()
  const actions = useWhosCloser()
  const [confirmingEnd, setConfirmingEnd] = useState(false)
  const { game } = actions

  if (!game) return <SetupScreen game={actions} />

  if (game.phase === 'end') {
    return (
      <Screen>
        <ScrollView contentContainerStyle={styles.scroll}>
          <GameResults players={game.players} note={t('results.rounds', { count: game.round })} />
        </ScrollView>
        <View style={styles.footer}>
          <Button label={t('whosCloser.end.playAgain')} onPress={actions.playAgain} />
          <Button
            label={t('whosCloser.end.changeSettings')}
            variant="secondary"
            onPress={actions.backToSetup}
          />
        </View>
      </Screen>
    )
  }

  const askEnd = () => setConfirmingEnd(true)
  const turnKey = `${game.round}-${game.turn}`

  return (
    <Screen>
      <GameTopBar
        title={t('ui.round', { round: game.round })}
        subtitle={t('ui.playTo', { target: game.target })}
        endLabel={t('whosCloser.quit')}
        onEnd={askEnd}
      />
      <ScoreBoard label={t('ui.scores')} players={game.players} target={game.target} />
      {game.phase === 'author' && <AuthorScreen key={turnKey} game={game} actions={actions} />}
      {game.phase === 'answer' && <AnswerScreen key={turnKey} game={game} actions={actions} />}
      {game.phase === 'judge' && <JudgeScreen game={game} actions={actions} />}
      {game.phase === 'reveal' && <RevealScreen game={game} actions={actions} onAskEnd={askEnd} />}

      {confirmingEnd && (
        <ConfirmSheet
          title={t('whosCloser.confirmEnd.title')}
          text={
            game.phase === 'reveal'
              ? t('whosCloser.confirmEnd.afterRound')
              : t('whosCloser.confirmEnd.midRound')
          }
          confirmLabel={t('whosCloser.confirmEnd.confirm')}
          cancelLabel={t('whosCloser.confirmEnd.cancel')}
          onConfirm={() => {
            setConfirmingEnd(false)
            actions.endGame()
          }}
          onCancel={() => setConfirmingEnd(false)}
        />
      )}
    </Screen>
  )
}

const styles = StyleSheet.create({
  scroll: { paddingBottom: space[4] },
  footer: { gap: space[2] },
})
