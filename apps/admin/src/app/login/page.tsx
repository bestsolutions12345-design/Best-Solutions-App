"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { createClient } from "@/lib/supabase/client"

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    const { error } = await createClient().auth.signInWithPassword({ email: email.trim(), password })
    setBusy(false)
    if (error) return setError(/invalid login/i.test(error.message) ? "Wrong email or password." : error.message)
    router.replace("/")
    router.refresh()
  }

  return (
    <main className="min-h-screen grid place-items-center p-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-2xl border border-line bg-card p-6 space-y-4 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold">Best Solutions</h1>
          <p className="text-sm text-muted">Admin dashboard · staff sign in</p>
        </div>
        <label className="block space-y-1">
          <span className="text-sm font-semibold">Email</span>
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full min-h-11 rounded-xl border border-line bg-card px-3 outline-none focus:border-primary"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-sm font-semibold">Password</span>
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full min-h-11 rounded-xl border border-line bg-card px-3 outline-none focus:border-primary"
          />
        </label>
        {error && <p className="rounded-lg bg-tint p-3 text-sm text-err">{error}</p>}
        <button disabled={busy} className="w-full min-h-11 rounded-xl bg-primary-fill font-semibold text-white disabled:opacity-60">
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </main>
  )
}
