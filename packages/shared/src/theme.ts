/** Brand colors, same as the UI prototype (src/shared/index.css). Used by all three apps. */
export const colors = {
  light: {
    bg: "#f7f8fa",
    card: "#ffffff",
    fg: "#111827",
    muted: "#6b7280",
    line: "#e5e7eb",
    tint: "#eef3fe",
    primary: "#1a56db",
    primaryFill: "#1a56db",
    onPrimary: "#ffffff",
    sun: "#ffb800",
    ok: "#16a34a",
    warn: "#f59e0b",
    err: "#dc2626",
  },
  dark: {
    bg: "#0a0f1d",
    card: "#131a2e",
    fg: "#f3f4f6",
    muted: "#9ca3af",
    line: "#243049",
    tint: "#19284d",
    primary: "#5b8cff",
    /** Darker blue for filled areas so white text stays readable. */
    primaryFill: "#2f5fe0",
    onPrimary: "#ffffff",
    sun: "#ffb800",
    ok: "#22c55e",
    warn: "#f59e0b",
    err: "#ef4444",
  },
} as const

export type ColorScheme = keyof typeof colors
export type Palette = { [K in keyof (typeof colors)["light"]]: string }

export const radius = { sm: 8, md: 12, lg: 16, xl: 24, full: 999 } as const
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const
