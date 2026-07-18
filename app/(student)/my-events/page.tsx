import { requireAuth } from "@/actions/auth";
import { PageHeader } from "@/components/shared/page-header";
import { MyEventsList } from "@/features/registrations/components/my-events-list";
import { createClient } from "@/lib/supabase/server";
import { getUserRegistrations } from "@/services/registrations.service";

export const metadata = { title: "My Events" };

export default async function MyEventsPage() {
  const profile = await requireAuth();
  const supabase = await createClient();
  const registrations = await getUserRegistrations(supabase, profile.id);

  return (
    <div>
      <PageHeader
        title="My events"
        description="Your active registrations and check-in QR codes."
      />
      <MyEventsList registrations={registrations} />
    </div>
  );
}
