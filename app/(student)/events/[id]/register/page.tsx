import { notFound, redirect } from "next/navigation";
import { requireAuth } from "@/actions/auth";
import { EventRegistrationForm } from "@/features/registrations/components/event-registration-form";
import { createClient } from "@/lib/supabase/server";
import { getEventById } from "@/services/events.service";
import { getRegistrationForEvent } from "@/services/registrations.service";
import { seatsRemaining } from "@/lib/utils";

export const metadata = { title: "Register for event" };

export default async function EventRegisterPage({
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

  const registration = await getRegistrationForEvent(
    supabase,
    id,
    profile.id
  );

  if (registration?.status === "registered") {
    const needsPayment =
      event.is_free === false &&
      Number(event.price_amount ?? 0) > 0 &&
      registration.payment_status !== "paid" &&
      registration.payment_status !== "not_required";

    if (needsPayment || registration.payment_status === "pending") {
      redirect(`/events/${id}/payment`);
    }
    redirect("/my-events");
  }

  const remaining = seatsRemaining(event.capacity, event.seats_taken);
  const deadlinePassed = new Date(event.registration_deadline) < new Date();
  const isFull = remaining <= 0;
  const notOpen = event.status !== "published";

  let disabledReason = "";
  if (notOpen) disabledReason = "This event is not open for registration.";
  else if (deadlinePassed) disabledReason = "Registration deadline has passed.";
  else if (isFull) disabledReason = "This event is full.";

  return (
    <EventRegistrationForm
      event={event}
      disabled={notOpen || deadlinePassed || isFull}
      disabledReason={disabledReason}
    />
  );
}
