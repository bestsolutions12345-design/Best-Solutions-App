/**
 * WhatsApp number check: the customer sends US a WhatsApp message with a 4-digit code
 * (costs them nothing). The office checks it in WhatsApp Business and taps Verify in admin.
 * Later a WhatsApp Cloud API webhook does the same automatically.
 */
export type VerifyInfo = { name: string; customerCode: string; phone: string; code: string; businessWhatsapp: string }

export const CHECK_PROMISE = "usually within 5 minutes (8 AM – 10 PM)"

export const REJECT_REASONS = [
  "We didn't get your WhatsApp message",
  "The message came from a different number",
  "The code in the message was wrong",
] as const

export const verifyMessage = ({ name, customerCode, phone, code }: VerifyInfo) =>
  `Hi Best Solutions, please verify my number.\nName: ${name}\nCustomer ID: ${customerCode}\nNumber: +91 ${phone}\nCode: ${code}`

/** Opens WhatsApp with the message already typed; the customer only presses Send. */
export const verifyLink = (info: VerifyInfo) =>
  `https://wa.me/${info.businessWhatsapp}?text=${encodeURIComponent(verifyMessage(info))}`

/** UPI payment link: opens GPay / PhonePe / Paytm with amount and note filled in. */
export const upiLink = ({ upiId, name, amount, note }: { upiId: string; name: string; amount: number; note: string }) =>
  `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(name)}&am=${amount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(note)}`
