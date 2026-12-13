import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { balancedColumns } from '@shared/layout/balancedColumns'
import { SettingsSection } from '@/components/SettingsSection/SettingsSection'
import { useGameTheme } from '@/theme/themeContext'
import { colors, radius, space, tapTarget, text } from '@/theme/tokens'

export interface CategoryItem<T> {
  id: T
  name: string
  emoji: string
}

interface CategoryPickerProps<T> {
  title: string
  items: readonly CategoryItem<T>[]
  selected: readonly T[]
  onChange: (selected: T[]) => void
  /** Tiles after the categories that "Select all" leaves alone, like "Your own words". */
  extras?: readonly CategoryItem<T>[]
  /** Custom toggling, for games where some tiles exclude others. */
  toggle?: (selected: readonly T[], id: T) => T[]
}

/** About how wide a tile needs to be, and the most tiles a row holds (a tablet). */
const TILE_WIDTH = 150
const MAX_COLUMNS = 6

function toggleOne<T>(selected: readonly T[], id: T): T[] {
  return selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]
}

/** Choose any number of categories, with a "Select all" action. Every game uses this grid. */
export function CategoryPicker<T extends string>({
  title,
  items,
  selected,
  onChange,
  extras = [],
  toggle = toggleOne,
}: CategoryPickerProps<T>) {
  const { t } = useTranslation()
  const theme = useGameTheme()
  const allIds = items.map((item) => item.id)
  const allSelected = allIds.every((id) => selected.includes(id))
  const tiles = [...items, ...extras]
  const [gridWidth, setGridWidth] = useState(0)
  // Balanced rows: 9 tiles are 3×3 on a tablet rather than 6 + 3; two a row on a phone.
  const fits = Math.floor((gridWidth + space[2]) / (TILE_WIDTH + space[2]))
  const columns = balancedColumns(tiles.length, Math.min(MAX_COLUMNS, Math.max(2, fits)))
  const tileWidth = gridWidth ? (gridWidth - space[2] * (columns - 1)) / columns : '48%'

  return (
    <SettingsSection
      title={title}
      aside={
        <Pressable
          accessibilityRole="button"
          onPress={() => onChange(allSelected ? [] : allIds)}
          style={styles.all}
        >
          <Text style={[styles.allLabel, { color: theme.accent }]}>
            {allSelected ? t('ui.clearAll') : t('ui.selectAll')}
          </Text>
        </Pressable>
      }
      hint={t('ui.selectedCount', {
        selected: selected.filter((id) => allIds.includes(id)).length,
        total: items.length,
      })}
    >
      <View style={styles.grid} onLayout={(event) => setGridWidth(event.nativeEvent.layout.width)}>
        {tiles.map((item) => {
          const on = selected.includes(item.id)
          return (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              onPress={() => onChange(toggle(selected, item.id))}
              style={[
                styles.tile,
                { width: tileWidth },
                on && { borderColor: theme.accent, backgroundColor: colors.surfaceRaised },
              ]}
            >
              <Text style={styles.emoji} aria-hidden>
                {item.emoji}
              </Text>
              <Text style={[styles.name, on && styles.nameOn]} numberOfLines={2}>
                {item.name}
              </Text>
            </Pressable>
          )
        })}
      </View>
    </SettingsSection>
  )
}

const styles = StyleSheet.create({
  all: { minHeight: tapTarget, justifyContent: 'center', paddingLeft: space[2] },
  allLabel: { fontSize: text.sm, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  tile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    minHeight: tapTarget + 8,
    paddingHorizontal: space[3],
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: colors.bg,
  },
  emoji: { fontSize: 22 },
  name: { flex: 1, color: colors.textMuted, fontSize: text.sm, fontWeight: '600' },
  nameOn: { color: colors.text },
})
