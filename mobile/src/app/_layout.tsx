import '@/i18n'

import { Stack } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { colors } from '@/theme/tokens'

export default function RootLayout() {
  const { t } = useTranslation()
  return (
    <SafeAreaProvider>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.bg },
          headerTintColor: colors.text,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="games/crocodile" options={{ title: t('games.crocodile.name') }} />
      </Stack>
    </SafeAreaProvider>
  )
}
