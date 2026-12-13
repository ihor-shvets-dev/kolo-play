import '@/polyfills'
import '@/i18n'

import { Stack } from 'expo-router'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { colors } from '@/theme/tokens'

export default function RootLayout() {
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
        {/* Games draw their own header: iOS paints the system back button as a white pill. */}
        <Stack.Screen name="games/[id]" options={{ headerShown: false }} />
      </Stack>
    </SafeAreaProvider>
  )
}
