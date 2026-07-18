import { requireAdmin } from "@/actions/auth";
import { PageHeader } from "@/components/shared/page-header";
import { EventForm } from "@/features/events/components/event-form";

export const metadata = { title: "Create Event" };

export default async function NewEventPage() {
  await requireAdmin();

  return (
    <div>
      <PageHeader
        title="Create event"
        description="Publish a new campus event with capacity and deadlines."
      />
      <EventForm />
    </div>
  );
}
