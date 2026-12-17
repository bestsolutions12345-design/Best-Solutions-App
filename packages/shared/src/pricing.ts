/**
 * Owner's money rules. The live values are stored in the `app_settings` table so the admin
 * can change them; these are the defaults (also used to seed the table).
 */

/** Visit fee inside Anand city. */
export const VISIT_CHARGE = 100
/** Visit fee for far areas outside the city. */
export const FAR_VISIT_CHARGE = 150
/** Extra visit fee for "Come now" (instant) bookings. */
export const INSTANT_FEE = 20
/** App owner's fee per completed job, billed to the partner monthly. */
export const OWNER_FEE = 50
/** Areas counted as "far" (outer villages). */
export const FAR_AREAS = ["Karamsad", "Mogri", "Lambhvel", "Jitodia", "Bakrol", "Gamdi", "Boriavi", "Vasad"]

/** Working hours: slots start 8 AM … 9 PM, so the last slot is 9–10 PM. */
export const FIRST_SLOT = 8
export const LAST_SLOT = 21

export type PricingSettings = {
  visitCharge: number
  farVisitCharge: number
  instantFee: number
  ownerFee: number
  farAreas: string[]
}

export const DEFAULT_PRICING: PricingSettings = {
  visitCharge: VISIT_CHARGE,
  farVisitCharge: FAR_VISIT_CHARGE,
  instantFee: INSTANT_FEE,
  ownerFee: OWNER_FEE,
  farAreas: FAR_AREAS,
}

export const isFarArea = (text: string, s: PricingSettings = DEFAULT_PRICING) =>
  s.farAreas.some((area) => text.toLowerCase().includes(area.toLowerCase()))

/** Visit fee the customer pays the professional (service charge is agreed on site). */
export const visitChargeFor = (addressText: string, instant: boolean, s: PricingSettings = DEFAULT_PRICING) =>
  (isFarArea(addressText, s) ? s.farVisitCharge : s.visitCharge) + (instant ? s.instantFee : 0)

/** "₹1,499" */
export const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`

/** Slot label for a start hour, e.g. 9 → "9–10 AM". */
export const slotLabel = (hour: number) => {
  const fmt = (h: number) => `${((h + 11) % 12) + 1}`
  const ampm = (h: number) => (h < 12 ? "AM" : "PM")
  return `${fmt(hour)}–${fmt(hour + 1)} ${ampm(hour + 1)}`
}
