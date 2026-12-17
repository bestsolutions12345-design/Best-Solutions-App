import { Body, Button, Center, Title, useAuth, useColors } from "@best/mobile"
import { Tabs } from "expo-router"
import { CalendarCheck, House, UserRound } from "lucide-react-native"

export default function TabsLayout() {
  const { profile, signOut } = useAuth()
  const c = useColors()

  // Signed in with a partner / staff account: this app is for customers only.
  if (profile && profile.role !== "customer") {
    return (
      <Center>
        <Title>Partner account</Title>
        <Body style={{ textAlign: "center" }}>This email is registered as a service partner. Use the Best Solutions Partner app, or sign in with a customer account.</Body>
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
      <Tabs.Screen name="bookings" options={{ title: "Bookings", tabBarIcon: ({ color, size }) => <CalendarCheck color={color} size={size} /> }} />
      <Tabs.Screen name="profile" options={{ title: "Profile", tabBarIcon: ({ color, size }) => <UserRound color={color} size={size} /> }} />
    </Tabs>
  )
}
