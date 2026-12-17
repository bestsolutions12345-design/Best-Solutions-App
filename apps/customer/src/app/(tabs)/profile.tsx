import { Body, Button, Card, Muted, Screen, Title, useAuth } from "@best/mobile"

export default function Profile() {
  const { profile, session, signOut } = useAuth()
  return (
    <Screen>
      <Title>Profile</Title>
      <Card>
        <Body>{profile?.full_name || "—"}</Body>
        <Muted>{session?.user.email}</Muted>
        {profile?.phone ? <Muted>+91 {profile.phone}</Muted> : null}
      </Card>
      <Button label="Sign out" variant="outline" onPress={signOut} />
    </Screen>
  )
}
