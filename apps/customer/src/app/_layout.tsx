import { AuthProvider, Loading, useAuth, useColors } from "@best/mobile"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { Stack } from "expo-router"
import * as SplashScreen from "expo-splash-screen"
import { StatusBar } from "expo-status-bar"
import { useEffect } from "react"
import { supabase } from "@/lib/supabase"

SplashScreen.preventAutoHideAsync()
const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1, staleTime: 60_000 } } })

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider supabase={supabase} app="customer">
        <RootStack />
      </AuthProvider>
    </QueryClientProvider>
  )
}

function RootStack() {
  const { session, loading } = useAuth()
  const c = useColors()
  useEffect(() => {
    if (!loading) SplashScreen.hideAsync()
  }, [loading])
  if (loading) return <Loading />
  return (
    <>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }}>
        <Stack.Protected guard={!!session}>
          <Stack.Screen name="(tabs)" />
        </Stack.Protected>
        <Stack.Protected guard={!session}>
          <Stack.Screen name="sign-in" />
        </Stack.Protected>
      </Stack>
    </>
  )
}
