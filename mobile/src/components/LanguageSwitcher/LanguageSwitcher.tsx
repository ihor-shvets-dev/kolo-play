import { useTranslation } from 'react-i18next'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { SUPPORTED_LANGUAGES } from '@shared/i18n/language'
import { colors, radius, space, tapTarget, text } from '@/theme/tokens'

const LABELS = { uk: 'УКР', en: 'EN' } as const

export function LanguageSwitcher() {
  const { i18n } = useTranslation()
  return (
    <View style={styles.row}>
      {SUPPORTED_LANGUAGES.map((language) => {
        const selected = i18n.language === language
        return (
          <Pressable
            key={language}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => void i18n.changeLanguage(language)}
            style={[styles.option, selected && styles.selected]}
          >
            <Text style={[styles.label, selected && styles.selectedLabel]}>{LABELS[language]}</Text>
          </Pressable>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: space[1],
    padding: space[1],
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    alignSelf: 'flex-start',
  },
  option: {
    minHeight: tapTarget,
    minWidth: tapTarget,
    paddingHorizontal: space[3],
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selected: { backgroundColor: colors.accent },
  label: { color: colors.textMuted, fontSize: text.sm, fontWeight: '700' },
  selectedLabel: { color: colors.onAccent },
})
