import { useTranslation } from 'react-i18next'
import { Pressable, StyleSheet, Text, View } from 'react-native'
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
      <View style={styles.grid}>
        {[...items, ...extras].map((item) => {
          const on = selected.includes(item.id)
          return (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              onPress={() => onChange(toggle(selected, item.id))}
              style={[
                styles.tile,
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
    width: '48%',
    flexGrow: 1,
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
