import { notFound } from "next/navigation";
import { requireAdmin } from "@/actions/auth";
import { PageHeader } from "@/components/shared/page-header";
import { EventForm } from "@/features/events/components/event-form";
import { createClient } from "@/lib/supabase/server";
import { getEventById } from "@/services/events.service";

export const metadata = { title: "Edit Event" };

export default async function EditEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const supabase = await createClient();

  let event;
  try {
    event = await getEventById(supabase, id);
  } catch {
    notFound();
  }

  return (
    <div>
      <PageHeader
        title="Edit event"
        description="Update event details, capacity, and publishing status."
      />
      <EventForm event={event} />
    </div>
  );
}
