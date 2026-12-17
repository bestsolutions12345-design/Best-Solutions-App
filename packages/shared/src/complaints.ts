export type TicketStatus = "open" | "in_progress" | "resolved"
export type Priority = "high" | "medium" | "low"

/** Topics the customer picks from; the priority comes from the topic. */
export const TOPICS: { label: string; priority: Priority }[] = [
  { label: "Professional didn't come", priority: "high" },
  { label: "Rude or unsafe behaviour", priority: "high" },
  { label: "Damage to my home or things", priority: "high" },
  { label: "Professional came very late", priority: "medium" },
  { label: "Asked for more money than agreed", priority: "medium" },
  { label: "Work not done well / problem came back", priority: "medium" },
  { label: "Payment or charge problem", priority: "medium" },
  { label: "Something else", priority: "low" },
]

export const REPLY_PROMISE = "Our team will call you within 2 hours (8 AM – 10 PM)."
