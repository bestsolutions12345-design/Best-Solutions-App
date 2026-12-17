export const digits = (value: string) => value.replace(/\D/g, "")
/** Indian mobile number: 10 digits starting 6–9 (with or without +91). */
export const validPhone = (value: string) => /^[6-9]\d{9}$/.test(digits(value).replace(/^91(?=\d{10}$)/, ""))
export const validIfsc = (value: string) => /^[A-Z]{4}0[A-Z0-9]{6}$/.test(value.trim().toUpperCase())
export const validPincode = (value: string) => /^\d{6}$/.test(value.trim())
export const validEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
export const validUpi = (value: string) => /^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(value.trim())
export const MIN_PASSWORD = 8
