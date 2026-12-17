import { createMobileClient } from "@best/mobile"

export const supabase = createMobileClient(process.env.EXPO_PUBLIC_SUPABASE_URL, process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY)
