/**
 * Booking life (same rules as the prototype):
 *  requested  → customer booked, sent to every matching online partner (first to accept wins)
 *  accepted   → a partner accepted; stage goes waiting → on_the_way → arrived → started
 *  completed / cancelled
 */
export type BookingStatus = "requested" | "accepted" | "completed" | "cancelled"
export type JobStage = "waiting" | "on_the_way" | "arrived" | "started"
export type PaymentMode = "cash" | "online"

/** A partner has this long to accept a request; after that the office assigns someone by phone. */
export const ACCEPT_MINUTES = 5
export const JOB_OTP_LENGTH = 4

export type BookingLike = {
  status: BookingStatus
  stage: JobStage
  verifying: boolean
  requested_at: string | null
  notified: string[] | null
  declined_by: string[] | null
}

export const msLeft = (b: BookingLike, now = Date.now()) =>
  b.status === "requested" && b.requested_at
    ? Math.max(0, new Date(b.requested_at).getTime() + ACCEPT_MINUTES * 60_000 - now)
    : null

export const allDeclined = (b: BookingLike) => !!b.notified && b.notified.every((id) => b.declined_by?.includes(id))

/** Nobody will accept: time ran out, nobody was notified, or all declined. */
export const isExpired = (b: BookingLike, now = Date.now()) =>
  b.status === "requested" &&
  !b.verifying &&
  (msLeft(b, now) === 0 || (!!b.notified && (b.notified.length === 0 || allDeclined(b))))

export type StatusLabel =
  | "Checking number"
  | "Requested"
  | "Needs assignment"
  | "Accepted"
  | "On the way"
  | "Arrived"
  | "In progress"
  | "Completed"
  | "Cancelled"

/** Status text shown in all apps. */
export const statusLabel = (b: BookingLike, now = Date.now()): StatusLabel => {
  if (b.status === "requested" && b.verifying) return "Checking number"
  if (isExpired(b, now)) return "Needs assignment"
  if (b.status === "requested") return "Requested"
  if (b.status === "accepted") {
    if (b.stage === "on_the_way") return "On the way"
    if (b.stage === "arrived") return "Arrived"
    if (b.stage === "started") return "In progress"
    return "Accepted"
  }
  return b.status === "completed" ? "Completed" : "Cancelled"
}

export const formatLeft = (ms: number) => {
  const s = Math.ceil(ms / 1000)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`
}
