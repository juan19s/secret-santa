import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { ParticipantView } from "@/components/participant/participant-view"

interface PageProps {
  params: Promise<{ token: string }>
}

export default async function ParticipantPage({ params }: PageProps) {
  const { token } = await params
  const supabase = await createClient()

  const { data: participant, error } = await supabase.from("participants").select("*").eq("token", token).single()

  if (error || !participant) {
    notFound()
  }

  const { data: event } = await supabase.from("events").select("*").eq("id", participant.event_id).single()

  if (!event) {
    notFound()
  }

  // Get assignments where this participant is the giver
  const { data: assignments } = await supabase
    .from("assignments")
    .select("*")
    .eq("event_id", participant.event_id)
    .eq("giver_id", participant.id)

  // Get total participants count for this event
  const { count: participantsCount } = await supabase
    .from("participants")
    .select("*", { count: "exact", head: true })
    .eq("event_id", participant.event_id)

  return (
    <ParticipantView
      participant={participant}
      event={event}
      token={token}
      assignments={assignments || []}
      totalParticipants={participantsCount || 0}
    />
  )
}
