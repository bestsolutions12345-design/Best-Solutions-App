import { colors, type Palette } from "@best/shared"
import { useColorScheme } from "react-native"

/** Current palette (light or dark, follows the phone setting). */
export function useColors(): Palette {
  return colors[useColorScheme() === "dark" ? "dark" : "light"]
}

export const fonts = {
  regular: undefined,
  /** Bold headings. Custom fonts (Poppins / Inter) are added with expo-font later. */
  heading: undefined,
} as const
