import { createClient } from "@/lib/supabase/server";
import { SuperAdminDashboard } from "@/components/admin/super-admin-dashboard";

export default async function SuperAdminPage() {
  const supabase = await createClient();

  // Fetch all events with their participants and assignments
  const { data: events } = await supabase
    .from("events")
    .select("*")
    .order("created_at", { ascending: false });

  // Fetch all participants
  const { data: participants } = await supabase
    .from("participants")
    .select("*")
    .order("created_at", { ascending: true });

  // Fetch all assignments
  const { data: assignments } = await supabase.from("assignments").select("*");

  // Fetch all gifts
  const { data: gifts } = await supabase
    .from("gifts")
    .select("*")
    .order("created_at", { ascending: true });

  return (
    <SuperAdminDashboard
      events={events || []}
      participants={participants || []}
      assignments={assignments || []}
      gifts={gifts || []}
    />
  );
}
