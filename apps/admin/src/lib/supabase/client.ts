import { createBrowserClient } from "@supabase/ssr"

/** Supabase client for client components. Uses the publishable key; RLS decides what staff can see. */
export const createClient = () =>
  createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!)
