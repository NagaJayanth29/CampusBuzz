import { PageHeader } from "@/components/shared/page-header";
import { EventsBrowser } from "@/features/events/components/events-browser";
import { requireAuth } from "@/actions/auth";
import { createClient } from "@/lib/supabase/server";
import { listEvents } from "@/services/events.service";

export const metadata = { title: "Events" };

export default async function EventsPage() {
  await requireAuth();
  const supabase = await createClient();
  const { events } = await listEvents(supabase, {
    status: "published",
    pageSize: 100,
  });

  return (
    <div>
      <PageHeader
        title="Campus events"
        description="Discover workshops, fests, seminars, and more."
      />
      <EventsBrowser events={events} />
    </div>
  );
}
