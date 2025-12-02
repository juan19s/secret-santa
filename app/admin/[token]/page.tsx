import { createClient } from "@/lib/supabase/server"
import { notFound, redirect } from "next/navigation"
import { AdminDashboard } from "@/components/admin/admin-dashboard"

interface PageProps {
  params: Promise<{ token: string }>
}

function isValidUUID(str: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
  return uuidRegex.test(str)
}

export default async function AdminPage({ params }: PageProps) {
  const { token } = await params

  if (token === "create") {
    redirect("/admin/new")
  }

  if (!isValidUUID(token)) {
    notFound()
  }

  const supabase = await createClient()

  const { data: event, error } = await supabase.from("events").select("*").eq("admin_token", token).single()

  if (error || !event) {
    notFound()
  }

  const { data: participants } = await supabase
    .from("participants")
    .select("*")
    .eq("event_id", event.id)
    .order("created_at", { ascending: true })

  const { data: assignments } = await supabase.from("assignments").select("*").eq("event_id", event.id)

  const { data: gifts } = await supabase
    .from("gifts")
    .select("*")
    .eq("event_id", event.id)
    .order("created_at", { ascending: true })

  return (
    <AdminDashboard
      event={event}
      initialParticipants={participants || []}
      initialAssignments={assignments || []}
      initialGifts={gifts || []}
      adminToken={token}
    />
  )
}
