export type Gender = "" | "male" | "female" | "other"
export type PartnerStatus = "draft" | "submitted" | "approved" | "rejected"
export type DocKey = "aadhaar" | "pan" | "bank" | "address" | "skill" | "police" | "photos"

export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const
export type Availability = {
  /** Which weekdays they work (index 0 = Monday). */
  days: boolean[]
  /** "09:00" style 24-hour times. */
  from: string
  to: string
  /** Dates off, "2026-12-05" style. */
  off: string[]
}
export const DEFAULT_AVAILABILITY: Availability = {
  days: [true, true, true, true, true, true, false],
  from: "09:00",
  to: "20:00",
  off: [],
}

/** Documents partners upload. `optional` ones are not needed to submit. */
export const DOCUMENTS: { key: DocKey; title: string; hint: string; count?: number; optional?: boolean }[] = [
  { key: "aadhaar", title: "Aadhaar card", hint: "Front and back", count: 2 },
  { key: "pan", title: "PAN card", hint: "Clear photo of the front" },
  { key: "bank", title: "Bank proof", hint: "Cancelled cheque or passbook first page" },
  { key: "address", title: "Address proof", hint: "Electricity bill, rent agreement or ration card" },
  { key: "skill", title: "Skill certificate", hint: "ITI or training certificate, if you have one", optional: true },
  { key: "police", title: "Police verification", hint: "Certificate from your police station" },
  { key: "photos", title: "Passport-size photos", hint: "2 recent photos, plain background", count: 2 },
]

/** Short training before the first job. */
export const TRAINING: { id: string; title: string; minutes: number; points: string[] }[] = [
  { id: "app", title: "Using the partner app", minutes: 3, points: ["Go online to get requests", "Accept within 5 minutes or the job goes to someone else", "Use On my way and I've arrived so the customer knows"] },
  { id: "otp", title: "OTP: start & finish safely", minutes: 2, points: ["Start only with the customer's start OTP", "Finish only with the completion OTP, after the work is done", "Never ask for an OTP on a phone call"] },
  { id: "manners", title: "Customer manners", minutes: 3, points: ["Wear your ID card and greet the customer", "Explain the work and price before you start", "Clean up the work area before leaving"] },
  { id: "safety", title: "Electrical safety", minutes: 4, points: ["Switch off the main before any wiring work", "Use insulated tools and footwear", "Unsafe situation? Stop and call support or 112"] },
  { id: "money", title: "Payment & app fee", minutes: 2, points: ["Collect the exact amount shown, by cash or UPI", "Agree your service charge with the customer and collect it directly: it's all yours", "Pay ₹50 per job to Best Solutions as a monthly bill"] },
]
