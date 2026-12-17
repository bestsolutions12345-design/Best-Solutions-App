import { Suspense } from "react"
import { AdminShell } from "@/components/AdminShell"

/** Everything inside is per-user and live, so it streams in after the static shell. */
export default function DashboardLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense fallback={<div className="min-h-screen grid place-items-center text-muted">Loading…</div>}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  )
}
