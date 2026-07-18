import { requireAdmin } from "@/actions/auth";
import { PageHeader } from "@/components/shared/page-header";
import {
  AdminEventsTable,
  CreateEventButton,
} from "@/features/events/components/admin-events-table";
import { createClient } from "@/lib/supabase/server";
import { listAdminEvents } from "@/services/events.service";

export const metadata = { title: "Manage Events" };

export default async function AdminEventsPage() {
  await requireAdmin();
  const supabase = await createClient();
  const events = await listAdminEvents(supabase);

  return (
    <div>
      <PageHeader
        title="Events"
        description="Create, publish, and manage campus events."
        actions={<CreateEventButton />}
      />
      <AdminEventsTable events={events} />
    </div>
  );
}
