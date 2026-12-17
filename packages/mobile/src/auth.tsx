import type { Session, SupabaseClient } from "@supabase/supabase-js"
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react"

export type AppKind = "customer" | "partner"
export type Role = "customer" | "partner" | "staff" | "admin"
export type Profile = { id: string; role: Role; full_name: string; phone: string | null; email: string | null }

type AuthValue = {
  supabase: SupabaseClient
  app: AppKind
  session: Session | null
  profile: Profile | null
  /** True until the saved session (and profile) have been read at start-up. */
  loading: boolean
  signIn: (email: string, password: string) => Promise<string | null>
  /** Returns an error message, or null. `needsConfirm` is true when Supabase wants the email confirmed first. */
  signUp: (input: { email: string; password: string; fullName: string; phone: string }) => Promise<{ error: string | null; needsConfirm: boolean }>
  resetPassword: (email: string) => Promise<string | null>
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
}

const AuthCtx = createContext<AuthValue | null>(null)

export function AuthProvider({ supabase, app, children }: { supabase: SupabaseClient; app: AppKind; children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  const loadProfile = useCallback(
    async (userId: string | undefined) => {
      if (!userId) return setProfile(null)
      const { data } = await supabase.from("profiles").select("id, role, full_name, phone, email").eq("id", userId).maybeSingle()
      setProfile((data as Profile | null) ?? null)
    },
    [supabase],
  )

  useEffect(() => {
    let alive = true
    supabase.auth.getSession().then(async ({ data }) => {
      if (!alive) return
      setSession(data.session)
      await loadProfile(data.session?.user.id)
      if (alive) setLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next)
      // Don't await inside the callback (Supabase docs): load the profile on the next tick.
      setTimeout(() => loadProfile(next?.user.id), 0)
    })
    return () => {
      alive = false
      sub.subscription.unsubscribe()
    }
  }, [supabase, loadProfile])

  const value = useMemo<AuthValue>(
    () => ({
      supabase,
      app,
      session,
      profile,
      loading,
      async signIn(email, password) {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
        return error ? friendly(error.message) : null
      },
      async signUp({ email, password, fullName, phone }) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          // Read by the database trigger that creates the profile. The role comes from `app`,
          // and the database never lets anyone sign themselves up as admin.
          options: { data: { full_name: fullName.trim(), phone: phone.trim(), app } },
        })
        if (error) return { error: friendly(error.message), needsConfirm: false }
        return { error: null, needsConfirm: !data.session }
      },
      async resetPassword(email) {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim())
        return error ? friendly(error.message) : null
      },
      async signOut() {
        await supabase.auth.signOut()
        setProfile(null)
      },
      refreshProfile: () => loadProfile(session?.user.id),
    }),
    [supabase, app, session, profile, loading, loadProfile],
  )

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}

export function useAuth() {
  const value = useContext(AuthCtx)
  if (!value) throw new Error("useAuth must be used inside <AuthProvider>")
  return value
}

/** Plain-language versions of common Supabase auth errors. */
function friendly(message: string) {
  if (/invalid login credentials/i.test(message)) return "Wrong email or password."
  if (/already registered/i.test(message)) return "An account with this email already exists. Sign in instead."
  if (/email not confirmed/i.test(message)) return "Please confirm your email first. Check your inbox."
  if (/password should be/i.test(message)) return "Password must be at least 8 characters."
  if (/network|fetch/i.test(message)) return "No internet connection. Please try again."
  return message
}
