import { notFound, redirect } from "next/navigation";
import { requireAuth } from "@/actions/auth";
import { EventPaymentForm } from "@/features/registrations/components/event-payment-form";
import { createClient } from "@/lib/supabase/server";
import { getEventById } from "@/services/events.service";
import { getRegistrationForEvent } from "@/services/registrations.service";

export const metadata = { title: "Payment" };

function isPaidEvent(event: {
  is_free?: boolean | null;
  price_amount?: number | null;
}) {
  return event.is_free === false && Number(event.price_amount ?? 0) > 0;
}

export default async function EventPaymentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await requireAuth();
  const supabase = await createClient();

  let event;
  try {
    event = await getEventById(supabase, id);
  } catch {
    notFound();
  }

  if (!isPaidEvent(event)) {
    redirect(`/events/${id}`);
  }

  const registration = await getRegistrationForEvent(
    supabase,
    id,
    profile.id
  );

  if (!registration || registration.status !== "registered") {
    redirect(`/events/${id}/register`);
  }

  return <EventPaymentForm event={event} registration={registration} />;
}
