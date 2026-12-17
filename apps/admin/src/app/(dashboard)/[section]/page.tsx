"use client"

import { useParams } from "next/navigation"
import { NAV } from "@/components/nav"

/** Placeholder for pages built later in the plan. */
export default function ComingSoon() {
  const { section } = useParams<{ section: string }>()
  const item = NAV.find((nav) => nav.href === `/${section}`)
  return (
    <div className="space-y-2">
      <h1 className="text-2xl font-bold">{item?.label ?? "Page not found"}</h1>
      <p className="text-sm text-muted">{item?.day ? `This page is built on day ${item.day} of the plan.` : "There is no page here."}</p>
    </div>
  )
}
