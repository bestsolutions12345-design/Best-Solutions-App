import { Body, Button, Center, Title, useAuth, useColors } from "@best/mobile"
import { Tabs } from "expo-router"
import { BriefcaseBusiness, House, UserRound } from "lucide-react-native"

export default function TabsLayout() {
  const { profile, signOut } = useAuth()
  const c = useColors()

  // Signed in with a customer account: this app is for service partners only.
  if (profile && profile.role !== "partner") {
    return (
      <Center>
        <Title>Customer account</Title>
        <Body style={{ textAlign: "center" }}>This email is registered as a customer. Use the Best Solutions app to book services, or create a partner account with a different email.</Body>
        <Button label="Sign out" variant="outline" onPress={signOut} />
      </Center>
    )
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.primary,
        tabBarInactiveTintColor: c.muted,
        tabBarStyle: { backgroundColor: c.card, borderTopColor: c.line },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Home", tabBarIcon: ({ color, size }) => <House color={color} size={size} /> }} />
      <Tabs.Screen name="jobs" options={{ title: "Jobs", tabBarIcon: ({ color, size }) => <BriefcaseBusiness color={color} size={size} /> }} />
      <Tabs.Screen name="profile" options={{ title: "Profile", tabBarIcon: ({ color, size }) => <UserRound color={color} size={size} /> }} />
    </Tabs>
  )
}
