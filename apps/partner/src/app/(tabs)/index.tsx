import { Body, Card, Heading, Muted, Notice, Screen, Title, useAuth } from "@best/mobile"
import { useQuery } from "@tanstack/react-query"
import { View } from "react-native"
import { supabase } from "@/lib/supabase"

const STATUS_TEXT: Record<string, string> = {
  draft: "Complete your profile and upload documents to start getting jobs.",
  submitted: "Your profile is with our team for checking. We'll notify you when you're approved.",
  approved: "You're approved. Go online to receive job requests.",
  rejected: "Your profile needs changes. Check the reason in Profile.",
}

export default function Home() {
  const { profile, session } = useAuth()
  const partner = useQuery({
    queryKey: ["partner", session?.user.id],
    enabled: !!session,
    queryFn: async () => {
      const { data, error } = await supabase.from("partners").select("status, online, reject_reason").eq("id", session!.user.id).maybeSingle()
      if (error) throw error
      return data as { status: string; online: boolean; reject_reason: string | null } | null
    },
  })
  const first = profile?.full_name?.split(" ")[0]
  return (
    <Screen>
      <View style={{ gap: 4 }}>
        <Title>Namaste{first ? `, ${first}` : ""}!</Title>
        <Muted>Your work dashboard</Muted>
      </View>
      {partner.error && <Notice tone="error">{String((partner.error as Error).message)}</Notice>}
      {partner.data && (
        <Card>
          <Heading>Account status: {partner.data.status}</Heading>
          <Body>{STATUS_TEXT[partner.data.status] ?? ""}</Body>
        </Card>
      )}
    </Screen>
  )
}
