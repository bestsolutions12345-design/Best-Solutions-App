import type { ReactNode } from "react"
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { radius, space } from "@best/shared"
import { useColors } from "./theme"

/** Page wrapper: safe area + scrolling + page padding. */
export function Screen({ children, scroll = true, style }: { children: ReactNode; scroll?: boolean; style?: StyleProp<ViewStyle> }) {
  const c = useColors()
  const inner = <View style={[{ padding: space.lg, gap: space.lg }, style]}>{children}</View>
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }} edges={["top", "left", "right"]}>
      {scroll ? (
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1 }}>
          {inner}
        </ScrollView>
      ) : (
        inner
      )}
    </SafeAreaView>
  )
}

type TextProps = { children: ReactNode; style?: StyleProp<TextStyle>; numberOfLines?: number }

export function Title({ children, style }: TextProps) {
  const c = useColors()
  return <Text style={[styles.title, { color: c.fg }, style]}>{children}</Text>
}
export function Heading({ children, style }: TextProps) {
  const c = useColors()
  return <Text style={[styles.heading, { color: c.fg }, style]}>{children}</Text>
}
export function Body({ children, style, numberOfLines }: TextProps) {
  const c = useColors()
  return (
    <Text numberOfLines={numberOfLines} style={[styles.body, { color: c.fg }, style]}>
      {children}
    </Text>
  )
}
export function Muted({ children, style, numberOfLines }: TextProps) {
  const c = useColors()
  return (
    <Text numberOfLines={numberOfLines} style={[styles.small, { color: c.muted }, style]}>
      {children}
    </Text>
  )
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const c = useColors()
  return <View style={[styles.card, { backgroundColor: c.card, borderColor: c.line }, style]}>{children}</View>
}

export function Button({
  label,
  onPress,
  variant = "primary",
  loading,
  disabled,
  icon,
}: {
  label: string
  onPress: () => void
  variant?: "primary" | "outline" | "ghost" | "danger"
  loading?: boolean
  disabled?: boolean
  icon?: ReactNode
}) {
  const c = useColors()
  const filled = variant === "primary" || variant === "danger"
  const bg = variant === "primary" ? c.primaryFill : variant === "danger" ? c.err : "transparent"
  const fg = filled ? c.onPrimary : variant === "outline" ? c.primary : c.fg
  const off = disabled || loading
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      onPress={onPress}
      disabled={off}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, borderColor: variant === "outline" ? c.primary : "transparent", opacity: off ? 0.55 : pressed ? 0.85 : 1 },
      ]}
    >
      {loading ? <ActivityIndicator color={fg} /> : icon}
      <Text style={[styles.buttonText, { color: fg }]}>{label}</Text>
    </Pressable>
  )
}

export function Field({ label, error, hint, ...input }: TextInputProps & { label: string; error?: string | null; hint?: string }) {
  const c = useColors()
  return (
    <View style={{ gap: 6 }}>
      <Text style={[styles.label, { color: c.fg }]}>{label}</Text>
      <TextInput
        placeholderTextColor={c.muted}
        {...input}
        style={[styles.input, { backgroundColor: c.card, color: c.fg, borderColor: error ? c.err : c.line }]}
      />
      {error ? <Text style={[styles.small, { color: c.err }]}>{error}</Text> : hint ? <Muted>{hint}</Muted> : null}
    </View>
  )
}

export function Notice({ tone = "info", children }: { tone?: "info" | "error" | "ok"; children: ReactNode }) {
  const c = useColors()
  const color = tone === "error" ? c.err : tone === "ok" ? c.ok : c.primary
  return (
    <View style={[styles.notice, { backgroundColor: c.tint, borderColor: color }]}>
      <Text style={[styles.small, { color: c.fg }]}>{children}</Text>
    </View>
  )
}

export function Center({ children }: { children: ReactNode }) {
  const c = useColors()
  return <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: c.bg, padding: space.xl, gap: space.md }}>{children}</View>
}

export function Loading() {
  const c = useColors()
  return (
    <Center>
      <ActivityIndicator size="large" color={c.primary} />
    </Center>
  )
}

const styles = StyleSheet.create({
  title: { fontSize: 26, fontWeight: "700", letterSpacing: -0.3 },
  heading: { fontSize: 18, fontWeight: "700" },
  body: { fontSize: 15, lineHeight: 22 },
  small: { fontSize: 13, lineHeight: 18 },
  label: { fontSize: 14, fontWeight: "600" },
  card: { borderWidth: 1, borderRadius: radius.lg, padding: space.lg, gap: space.sm },
  button: {
    minHeight: 50,
    borderRadius: radius.md,
    borderWidth: 1.5,
    paddingHorizontal: space.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: space.sm,
  },
  buttonText: { fontSize: 16, fontWeight: "700" },
  input: { minHeight: 50, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: space.md, fontSize: 16 },
  notice: { borderLeftWidth: 4, borderRadius: radius.md, padding: space.md },
})
