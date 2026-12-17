"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { useAdmin } from "@/components/AdminShell"

type Counts = { bookingsToday: number; openBookings: number; applications: number; numberChecks: number; services: number; customers: number }

export default function Overview() {
  const { supabase, staff } = useAdmin()
  const [counts, setCounts] = useState<Counts | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const count = async (query: PromiseLike<{ count: number | null; error: { message: string } | null }>) => {
      const { count, error } = await query
      if (error) throw new Error(error.message)
      return count ?? 0
    }
    const head = { count: "exact" as const, head: true }
    Promise.all([
      count(supabase.from("bookings").select("id", head).gte("booked_at", today.toISOString())),
      count(supabase.from("bookings").select("id", head).in("status", ["requested", "accepted"])),
      count(supabase.from("partners").select("id", head).eq("status", "submitted")),
      count(supabase.from("number_checks").select("id", head).eq("status", "pending")),
      count(supabase.from("services").select("id", head).eq("active", true)),
      count(supabase.from("customers").select("id", head)),
    ])
      .then(([bookingsToday, openBookings, applications, numberChecks, services, customers]) =>
        setCounts({ bookingsToday, openBookings, applications, numberChecks, services, customers }),
      )
      .catch((e: Error) => setError(e.message))
  }, [supabase])

  const tiles: [string, keyof Counts, string][] = [
    ["Bookings today", "bookingsToday", "/bookings"],
    ["Open bookings", "openBookings", "/bookings"],
    ["Partner applications", "applications", "/applications"],
    ["Numbers to verify", "numberChecks", "/customers"],
    ["Customers", "customers", "/customers"],
    ["Active services", "services", "/services"],
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Good day, {staff.full_name.split(" ")[0] || "team"}</h1>
        <p className="text-sm text-muted">Here&apos;s what is happening at Best Solutions today.</p>
      </div>
      {error && <p className="rounded-xl border border-err bg-card p-4 text-sm text-err">Couldn&apos;t load numbers: {error}</p>}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {tiles.map(([label, key, href]) => (
          <Link key={key} href={href} className="rounded-2xl border border-line bg-card p-4 hover:border-primary">
            <p className="text-sm text-muted">{label}</p>
            <p className="mt-1 text-3xl font-bold tabular-nums">{counts ? counts[key] : "–"}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
