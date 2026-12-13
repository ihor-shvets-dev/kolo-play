import { useRef, useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native'
import { categoryOf, isSpy, type Deal } from '@shared/games/spy/spy'
import { ConfirmSheet } from '@/components/ConfirmSheet/ConfirmSheet'
import { Screen } from '@/components/Screen/Screen'
import { useGameTheme } from '@/theme/themeContext'
import { gameTheme } from '@/theme/gameThemes'
import { colors, radius, space, tapTarget, text } from '@/theme/tokens'
import { useLocationName } from './useLocationName'

interface DealScreenProps {
  deal: Deal
  /** Player names, in dealing order. */
  names: readonly string[]
  onDone: () => void
  onExit: () => void
}

/** Ignores a second tap this soon after opening, so nobody flips past their card by accident. */
const OPEN_GUARD_MS = 450
const HALF_FLIP_MS = 140

/** Pass-the-phone dealing: each player opens their card, reads it and closes it. */
export function DealScreen({ deal, names, onDone, onExit }: DealScreenProps) {
  const { t } = useTranslation()
  const theme = useGameTheme()
  const { name } = useLocationName()
  const [player, setPlayer] = useState(0)
  const [open, setOpen] = useState(false)
  const [confirmingExit, setConfirmingExit] = useState(false)
  const openedAt = useRef(0)
  const [flip] = useState(() => new Animated.Value(1))

  /** Squeezes the card to its edge, swaps the face, then opens it out again. */
  const turnCard = (swap: () => void) => {
    Animated.timing(flip, { toValue: 0, duration: HALF_FLIP_MS, useNativeDriver: true }).start(
      () => {
        swap()
        Animated.timing(flip, { toValue: 1, duration: HALF_FLIP_MS, useNativeDriver: true }).start()
      },
    )
  }

  const tap = () => {
    if (!open) {
      openedAt.current = Date.now()
      turnCard(() => setOpen(true))
      return
    }
    if (Date.now() - openedAt.current < OPEN_GUARD_MS) return
    turnCard(() => {
      setOpen(false)
      if (player + 1 >= deal.players) onDone()
      else setPlayer(player + 1)
    })
  }

  const number = player + 1
  const playerName = names[player] ?? String(number)
  const spy = isSpy(deal, player)
  const category = categoryOf(deal.location)
  const label = !open
    ? t('spy.cardClosed', { name: playerName })
    : spy
      ? t('spy.openSpyLabel')
      : t('spy.openLocationLabel', { location: name(deal.location) })

  return (
    <Screen>
      <View style={styles.topbar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('spy.exit')}
          onPress={() => setConfirmingExit(true)}
          style={styles.exit}
        >
          <Text style={styles.exitIcon}>✕</Text>
        </Pressable>
        <Trans
          parent={Text}
          style={styles.who}
          i18nKey="spy.progress"
          values={{ name: playerName, current: number, total: deal.players }}
          components={{ b: <Text style={styles.whoName} /> }}
        />
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityLiveRegion="polite"
        onPress={tap}
        style={styles.table}
      >
        <Animated.View
          style={[
            styles.card,
            { backgroundColor: open ? theme.cardDeep : theme.card },
            { transform: [{ scaleX: flip }] },
          ]}
        >
          {!open ? (
            <>
              <View style={[styles.tab, { backgroundColor: theme.card }]} />
              <Text style={styles.owner}>{playerName}</Text>
              <Text style={styles.hint}>{t('spy.tapToOpen')}</Text>
            </>
          ) : spy ? (
            <>
              <Text style={styles.label}>{playerName}</Text>
              <View style={styles.stamp}>
                <Text style={styles.stampText}>{t('spy.spyStamp')}</Text>
                <Text style={styles.stampSmall}>{t('spy.spyUnknown')}</Text>
              </View>
              <Text style={styles.note}>{t('spy.spyNote')}</Text>
              <Text style={styles.hint}>{t('spy.tapToClose')}</Text>
            </>
          ) : (
            <>
              <Text style={styles.label}>{t('spy.yourLocation', { name: playerName })}</Text>
              <Text style={styles.place} adjustsFontSizeToFit numberOfLines={3}>
                {name(deal.location)}
              </Text>
              <Text style={styles.note}>
                {category
                  ? `${t('spy.category', { category: t(`spy.categories.${category}`) })}\n`
                  : ''}
                {t('spy.warning')}
              </Text>
              <Text style={styles.hint}>{t('spy.tapToClose')}</Text>
            </>
          )}
        </Animated.View>
      </Pressable>

      {confirmingExit && (
        <ConfirmSheet
          title={t('spy.exitTitle')}
          text={t('spy.exitText')}
          confirmLabel={t('spy.exitConfirm')}
          cancelLabel={t('spy.exitCancel')}
          onConfirm={onExit}
          onCancel={() => setConfirmingExit(false)}
        />
      )}
    </Screen>
  )
}

const ink = gameTheme('spy').onCard
const stampRed = colors.dangerFill

const styles = StyleSheet.create({
  topbar: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  exit: {
    width: tapTarget,
    height: tapTarget,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  exitIcon: { color: colors.textMuted, fontSize: text.md },
  who: { flex: 1, color: colors.textMuted, fontSize: text.md },
  whoName: { color: colors.text, fontWeight: '800' },
  table: { flex: 1, padding: space[2] },
  card: {
    flex: 1,
    borderRadius: radius.card,
    padding: space[6],
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[4],
  },
  tab: {
    position: 'absolute',
    top: -14,
    left: space[8],
    width: 110,
    height: 28,
    borderTopLeftRadius: radius.md,
    borderTopRightRadius: radius.md,
  },
  owner: { color: ink, fontSize: text.xxl, fontWeight: '900', textAlign: 'center' },
  hint: { color: ink, opacity: 0.7, fontSize: text.sm, fontWeight: '700', textAlign: 'center' },
  label: {
    color: ink,
    opacity: 0.75,
    fontSize: text.sm,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  place: { color: ink, fontSize: 40, fontWeight: '900', textAlign: 'center' },
  note: { color: ink, opacity: 0.8, fontSize: text.sm, textAlign: 'center', lineHeight: 20 },
  stamp: {
    paddingHorizontal: space[6],
    paddingVertical: space[3],
    borderWidth: 4,
    borderColor: stampRed,
    borderRadius: radius.md,
    alignItems: 'center',
    transform: [{ rotate: '-8deg' }],
  },
  stampText: { color: stampRed, fontSize: 44, fontWeight: '900', textTransform: 'uppercase' },
  stampSmall: { color: stampRed, fontSize: text.sm, fontWeight: '800', textTransform: 'uppercase' },
})
