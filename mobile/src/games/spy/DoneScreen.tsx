import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { StyleSheet, Text, View } from 'react-native'
import type { Deal } from '@shared/games/spy/spy'
import { Button } from '@/components/Button/Button'
import { ScreenLayout } from '@/components/ScreenLayout/ScreenLayout'
import { useGameTheme } from '@/theme/themeContext'
import { colors, radius, space, text } from '@/theme/tokens'
import { useLocationName } from './useLocationName'

interface DoneScreenProps {
  deal: Deal
  names: readonly string[]
  onAgain: () => void
  onSettings: () => void
}

/** After the deal: who asks first, the location cheat sheet and the final reveal. */
export function DoneScreen({ deal, names, onAgain, onSettings }: DoneScreenProps) {
  const { t } = useTranslation()
  const theme = useGameTheme()
  const { name, locale } = useLocationName()
  const [reveal, setReveal] = useState<'hidden' | 'armed' | 'shown'>('hidden')
  const nameOf = (player: number) => names[player] ?? String(player + 1)
  const spies = deal.spies.map(nameOf).join(', ')
  const locations = deal.pool.map(name).sort((a, b) => a.localeCompare(b, locale))

  return (
    <ScreenLayout
      footer={
        <>
          {reveal !== 'shown' && (
            <Button
              label={reveal === 'hidden' ? t('spy.done.reveal') : t('spy.done.revealConfirm')}
              variant="secondary"
              onPress={() => setReveal(reveal === 'hidden' ? 'armed' : 'shown')}
            />
          )}
          <Button label={t('spy.done.again')} onPress={onAgain} />
          <Button label={t('spy.done.settings')} variant="ghost" onPress={onSettings} />
        </>
      }
    >
      <Text accessibilityRole="header" style={styles.title}>
        {t('spy.done.title')}
      </Text>
      <Text style={styles.muted}>{t('spy.done.text')}</Text>

      <View style={[styles.starter, { borderColor: theme.accent }]}>
        <Text style={styles.muted}>{t('spy.done.starter')}</Text>
        <Text style={styles.starterName}>{nameOf(deal.starter)}</Text>
      </View>

      {reveal === 'shown' && (
        <View
          accessibilityLiveRegion="polite"
          style={[styles.result, { backgroundColor: theme.card }]}
        >
          <Text style={[styles.resultLabel, { color: theme.onCard }]}>
            {t('spy.done.location')}
          </Text>
          <Text style={[styles.resultPlace, { color: theme.onCard }]}>{name(deal.location)}</Text>
          <Text style={[styles.resultLabel, { color: theme.onCard }]}>
            {deal.spies.length > 1
              ? t('spy.done.spiesAre', { players: spies })
              : t('spy.done.spyIs', { players: spies })}
          </Text>
        </View>
      )}

      <Text accessibilityRole="header" style={styles.rowTitle}>
        {t('spy.done.locationsTitle')}
      </Text>
      <Text style={styles.muted}>{t('spy.done.locationsNote')}</Text>
      <View style={styles.locations}>
        {locations.map((location) => (
          <Text key={location} style={styles.location}>
            {location}
          </Text>
        ))}
      </View>
    </ScreenLayout>
  )
}

const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: text.xl, fontWeight: '900', textAlign: 'center' },
  muted: { color: colors.textMuted, fontSize: text.sm, textAlign: 'center', lineHeight: 20 },
  starter: {
    alignItems: 'center',
    gap: space[1],
    padding: space[4],
    borderWidth: 2,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  starterName: { color: colors.text, fontSize: text.xl, fontWeight: '900' },
  rowTitle: { color: colors.text, fontSize: text.md, fontWeight: '800', textAlign: 'center' },
  locations: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space[2] },
  location: {
    color: colors.text,
    fontSize: text.sm,
    paddingHorizontal: space[3],
    paddingVertical: space[1] + 2,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  result: { alignItems: 'center', gap: space[1], padding: space[4], borderRadius: radius.lg },
  resultLabel: { fontSize: text.sm, fontWeight: '700' },
  resultPlace: { fontSize: text.xl, fontWeight: '900', textAlign: 'center' },
})
