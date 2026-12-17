import { useState } from "react"
import { View } from "react-native"
import { MIN_PASSWORD, validEmail, validPhone } from "@best/shared"
import { useAuth } from "./auth"
import { Body, Button, Field, Muted, Notice, Screen, Title } from "./ui"

/**
 * Email sign-in / create account, used by both apps.
 * Google sign-in is added once the first Android build exists (it needs the app's SHA-1 key).
 */
export function SignInScreen({ title, subtitle }: { title: string; subtitle: string }) {
  const { signIn, signUp, resetPassword } = useAuth()
  const [mode, setMode] = useState<"signin" | "signup">("signin")
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [tried, setTried] = useState(false)

  const signup = mode === "signup"
  const errors = {
    name: signup && name.trim().length < 2 ? "Enter your full name" : null,
    phone: signup && !validPhone(phone) ? "Enter a 10-digit mobile number" : null,
    email: !validEmail(email) ? "Enter a valid email" : null,
    password: password.length < MIN_PASSWORD ? `At least ${MIN_PASSWORD} characters` : null,
  }
  const valid = Object.values(errors).every((e) => !e)
  const show = (e: string | null) => (tried ? e : null)

  async function submit() {
    setTried(true)
    setError(null)
    setInfo(null)
    if (!valid) return
    setBusy(true)
    if (signup) {
      const result = await signUp({ email, password, fullName: name, phone })
      if (result.error) setError(result.error)
      else if (result.needsConfirm) setInfo("Account created. We sent you an email: tap the link in it, then sign in here.")
    } else {
      const message = await signIn(email, password)
      if (message) setError(message)
    }
    setBusy(false)
  }

  async function forgot() {
    setError(null)
    if (!validEmail(email)) return setError("Type your email above first.")
    const message = await resetPassword(email)
    setInfo(message ?? "We sent a password reset link to your email.")
  }

  return (
    <Screen>
      <View style={{ gap: 6, marginTop: 24 }}>
        <Title>{title}</Title>
        <Muted>{subtitle}</Muted>
      </View>

      {signup && (
        <>
          <Field label="Full name" value={name} onChangeText={setName} autoComplete="name" error={show(errors.name)} />
          <Field
            label="Mobile number"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            autoComplete="tel"
            maxLength={14}
            placeholder="98765 43210"
            hint="We'll confirm this number on WhatsApp later."
            error={show(errors.phone)}
          />
        </>
      )}
      <Field
        label="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        error={show(errors.email)}
      />
      <Field
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete={signup ? "new-password" : "current-password"}
        error={show(errors.password)}
      />

      {error && <Notice tone="error">{error}</Notice>}
      {info && <Notice tone="ok">{info}</Notice>}

      <Button label={signup ? "Create account" : "Sign in"} onPress={submit} loading={busy} />
      {!signup && <Button label="Forgot password?" variant="ghost" onPress={forgot} />}

      <View style={{ alignItems: "center", gap: 4 }}>
        <Body>{signup ? "Already have an account?" : "New here?"}</Body>
        <Button
          label={signup ? "Sign in" : "Create an account"}
          variant="outline"
          onPress={() => {
            setMode(signup ? "signin" : "signup")
            setTried(false)
            setError(null)
            setInfo(null)
          }}
        />
      </View>
      {signup && <Muted style={{ textAlign: "center" }}>By creating an account you agree to our Terms of Service and Privacy Policy.</Muted>}
    </Screen>
  )
}
