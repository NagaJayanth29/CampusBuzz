import { requireAuth } from "@/actions/auth";
import { PageHeader } from "@/components/shared/page-header";
import { EventsCalendar } from "@/features/calendar/components/events-calendar";
import { createClient } from "@/lib/supabase/server";
import { listEvents } from "@/services/events.service";
import { getUserRegistrations } from "@/services/registrations.service";

export const metadata = { title: "Calendar" };

export default async function CalendarPage() {
  const profile = await requireAuth();
  const supabase = await createClient();

  const [{ events }, registrations] = await Promise.all([
    listEvents(supabase, { status: "published", pageSize: 100 }),
    getUserRegistrations(supabase, profile.id),
  ]);

  const registeredIds = new Set(registrations.map((r) => r.event_id));
  const calendarEvents = events.filter(
    (e) => registeredIds.has(e.id) || new Date(e.starts_at) > new Date()
  );

  return (
    <div>
      <PageHeader
        title="Calendar"
        description="Your registered and upcoming campus events at a glance."
      />
      <EventsCalendar events={calendarEvents} />
    </div>
  );
}
