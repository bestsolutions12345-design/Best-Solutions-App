import { Body, Card, Heading, Muted, Notice, Screen, ServiceIcon, Title, useAuth, useColors } from "@best/mobile"
import { inr } from "@best/shared"
import { useQuery } from "@tanstack/react-query"
import { ActivityIndicator, View } from "react-native"
import { supabase } from "@/lib/supabase"

type CategoryRow = {
  id: string
  name: string
  description: string
  icon: string
  services: { id: string; name: string; price: number; duration: string; icon: string }[]
}

export default function Home() {
  const { profile } = useAuth()
  const c = useColors()
  const categories = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("categories")
        .select("id, name, description, icon, services(id, name, price, duration, icon)")
        .eq("active", true)
        .eq("services.active", true)
        .order("sort")
        .order("sort", { referencedTable: "services" })
      if (error) throw error
      return data as CategoryRow[]
    },
  })

  const first = profile?.full_name?.split(" ")[0]
  return (
    <Screen>
      <View style={{ gap: 4 }}>
        <Title>Kem Cho{first ? `, ${first}` : ""}!</Title>
        <Muted>What needs fixing today?</Muted>
      </View>

      {categories.isLoading && <ActivityIndicator color={c.primary} />}
      {categories.error && <Notice tone="error">Couldn't load services: {String((categories.error as Error).message)}</Notice>}

      {categories.data?.map((category) => (
        <Card key={category.id}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <View style={{ backgroundColor: c.tint, borderRadius: 12, padding: 10 }}>
              <ServiceIcon name={category.icon} color={c.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Heading>{category.name}</Heading>
              <Muted>{category.description}</Muted>
            </View>
          </View>
          {category.services.map((service) => (
            <View key={service.id} style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 6, borderTopWidth: 1, borderTopColor: c.line }}>
              <Body style={{ flex: 1 }}>{service.name}</Body>
              <Muted>{service.price ? `from ${inr(service.price)}` : "Free"}</Muted>
            </View>
          ))}
        </Card>
      ))}
    </Screen>
  )
}
