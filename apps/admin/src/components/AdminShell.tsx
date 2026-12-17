"use client"

import { LogOut, Menu, X } from "lucide-react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import type { SupabaseClient } from "@supabase/supabase-js"
import { createClient } from "@/lib/supabase/client"
import { SECTIONS } from "./nav"

type Staff = { id: string; full_name: string; email: string | null; role: string }
const Ctx = createContext<{ supabase: SupabaseClient; staff: Staff } | null>(null)

/** Supabase client + the signed-in staff member, for dashboard pages. */
export function useAdmin() {
  const value = useContext(Ctx)
  if (!value) throw new Error("useAdmin must be used inside <AdminShell>")
  return value
}

export function AdminShell({ children }: { children: ReactNode }) {
  const supabase = useMemo(() => createClient(), [])
  const router = useRouter()
  const path = usePathname()
  const [staff, setStaff] = useState<Staff | null | "none">(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    let alive = true
    ;(async () => {
      const { data: auth } = await supabase.auth.getUser()
      if (!auth.user) return router.replace("/login")
      const { data } = await supabase.from("profiles").select("id, full_name, email, role").eq("id", auth.user.id).maybeSingle()
      if (alive) setStaff(data && (data.role === "admin" || data.role === "staff") ? (data as Staff) : "none")
    })()
    return () => {
      alive = false
    }
  }, [supabase, router])

  async function signOut() {
    await supabase.auth.signOut()
    router.replace("/login")
    router.refresh()
  }

  if (staff === null) return <div className="min-h-screen grid place-items-center text-muted">Loading…</div>
  if (staff === "none")
    return (
      <div className="min-h-screen grid place-items-center p-4">
        <div className="max-w-md rounded-2xl border border-line bg-card p-6 space-y-3">
          <h1 className="text-xl font-bold">No admin access</h1>
          <p className="text-sm text-muted">
            This account is not staff. Ask the owner to give you access (they set your role to <b>staff</b> or <b>admin</b> in Supabase).
          </p>
          <button onClick={signOut} className="min-h-11 rounded-xl border border-line px-4 font-semibold">
            Sign out
          </button>
        </div>
      </div>
    )

  return (
    <Ctx.Provider value={{ supabase, staff }}>
      <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
        <aside
          className={`${open ? "fixed inset-0 z-40 block" : "hidden"} lg:sticky lg:top-0 lg:block lg:h-screen overflow-y-auto border-r border-line bg-card p-3`}
        >
          <div className="flex items-center justify-between px-3 py-2">
            <div>
              <p className="font-heading text-lg font-bold text-primary">Best Solutions</p>
              <p className="text-xs text-muted">Admin · Anand</p>
            </div>
            <button className="lg:hidden p-2" onClick={() => setOpen(false)} aria-label="Close menu">
              <X size={20} />
            </button>
          </div>
          <nav className="mt-2">
            {SECTIONS.map(([title, items]) => (
              <div key={title} className="mt-3">
                <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wide text-muted">{title}</p>
                {items.map(({ href, label, icon: Icon }) => {
                  const active = href === "/" ? path === "/" : path.startsWith(href)
                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setOpen(false)}
                      className={`flex min-h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium ${active ? "bg-tint text-primary" : "text-fg hover:bg-tint/60"}`}
                    >
                      <Icon size={18} /> {label}
                    </Link>
                  )
                })}
              </div>
            ))}
          </nav>
          <div className="mt-6 border-t border-line pt-3 px-3">
            <p className="text-sm font-semibold">{staff.full_name || staff.email}</p>
            <p className="text-xs text-muted capitalize">{staff.role}</p>
            <button onClick={signOut} className="mt-2 flex items-center gap-2 text-sm text-err">
              <LogOut size={16} /> Sign out
            </button>
          </div>
        </aside>
        <div className="min-w-0">
          <header className="lg:hidden sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-card px-4 py-3">
            <button onClick={() => setOpen(true)} aria-label="Open menu">
              <Menu size={22} />
            </button>
            <p className="font-heading font-bold text-primary">Best Solutions Admin</p>
          </header>
          <main className="p-4 lg:p-8 max-w-7xl">{children}</main>
        </div>
      </div>
    </Ctx.Provider>
  )
}
