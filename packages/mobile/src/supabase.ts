import "expo-sqlite/localStorage/install"
import { createClient, type SupabaseClient } from "@supabase/supabase-js"
import { AppState } from "react-native"

/**
 * Supabase client for the mobile apps. The session is kept in expo-sqlite's localStorage
 * (Expo's recommended storage), and token refresh pauses while the app is in the background.
 * Only the PUBLISHABLE key is used here: never put a secret key in an app.
 */
export function createMobileClient(url: string | undefined, publishableKey: string | undefined): SupabaseClient {
  if (!url || !publishableKey) {
    throw new Error("Missing EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY in the app's .env file")
  }
  const client = createClient(url, publishableKey, {
    auth: { storage: localStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
  })
  AppState.addEventListener("change", (state) => {
    if (state === "active") client.auth.startAutoRefresh()
    else client.auth.stopAutoRefresh()
  })
  return client
}
