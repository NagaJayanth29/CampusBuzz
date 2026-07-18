"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, requireAuth } from "@/actions/auth";
import { fail, getErrorMessage, ok } from "@/lib/errors";
import { sendRegistrationConfirmationEmail } from "@/lib/email";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime, formatEventPrice } from "@/lib/utils";
import {
  cancelRegistration,
  getRegistrationForEvent,
  getUserRegistrations,
  listAllRegistrations,
  registerForEvent,
  updateRegistrationPayment,
} from "@/services/registrations.service";
import { getEventById } from "@/services/events.service";
import type { ActionResult, Registration } from "@/types";

async function sendConfirmation(
  profile: { email: string; full_name: string },
  eventId: string,
  registration: Registration
) {
  try {
    const supabase = await createClient();
    const event = await getEventById(supabase, eventId);
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const result = await sendRegistrationConfirmationEmail({
      to: profile.email,
      fullName: profile.full_name,
      eventTitle: event.title,
      venue: event.venue,
      startsAt: formatDateTime(event.starts_at),
      priceLabel: formatEventPrice(event),
      qrCode: registration.qr_code,
      myEventsUrl: `${appUrl}/my-events`,
    });
    return result.sent;
  } catch (error) {
    console.error("[register] confirmation email failed", error);
    return false;
  }
}

function isPaidEvent(event: {
  is_free?: boolean | null;
  price_amount?: number | null;
}) {
  return event.is_free === false && Number(event.price_amount ?? 0) > 0;
}

export async function registerForEventAction(
  eventId: string
): Promise<
  ActionResult<
    Registration & { emailSent?: boolean; requiresPayment?: boolean }
  >
> {
  try {
    const profile = await requireAuth();
    const supabase = await createClient();
    const event = await getEventById(supabase, eventId);
    const registration = await registerForEvent(supabase, eventId);
    const requiresPayment = isPaidEvent(event);

    // Attach payment state when columns exist
    try {
      if (requiresPayment) {
        await updateRegistrationPayment(supabase, registration.id, {
          payment_status: "pending",
          payment_amount: Number(event.price_amount),
          payment_method: null,
          paid_at: null,
        });
        registration.payment_status = "pending";
        registration.payment_amount = Number(event.price_amount);
      } else {
        await updateRegistrationPayment(supabase, registration.id, {
          payment_status: "not_required",
          payment_amount: 0,
          payment_method: null,
          paid_at: null,
        });
        registration.payment_status = "not_required";
        registration.payment_amount = 0;
      }
    } catch (error) {
      // Columns may be missing until migration is run
      console.error("[register] payment columns update failed", error);
      if (requiresPayment) {
        // Still send user to payment page; complete step will show setup error if needed
      }
    }

    let emailSent = false;
    if (!requiresPayment) {
      emailSent = await sendConfirmation(profile, eventId, registration);
    }

    revalidatePath(`/events/${eventId}`);
    revalidatePath(`/events/${eventId}/register`);
    revalidatePath(`/events/${eventId}/payment`);
    revalidatePath("/my-events");
    revalidatePath("/dashboard");

    return ok({ ...registration, emailSent, requiresPayment });
  } catch (error) {
    return fail(getErrorMessage(error));
  }
}

export async function completeRegistrationPaymentAction(
  eventId: string,
  paymentMethod: string
): Promise<ActionResult<Registration & { emailSent?: boolean }>> {
  try {
    const profile = await requireAuth();
    const supabase = await createClient();
    const event = await getEventById(supabase, eventId);
    const registration = await getRegistrationForEvent(
      supabase,
      eventId,
      profile.id
    );

    if (!registration || registration.status !== "registered") {
      return fail("Register for this event before paying.");
    }

    if (!isPaidEvent(event)) {
      return fail("This event does not require payment.");
    }

    if (registration.payment_status === "paid") {
      return ok({ ...registration, emailSent: false });
    }

    let updated: Registration;
    try {
      updated = await updateRegistrationPayment(supabase, registration.id, {
        payment_status: "paid",
        payment_amount: Number(event.price_amount),
        payment_method: paymentMethod,
        paid_at: new Date().toISOString(),
      });
    } catch (error) {
      const msg = getErrorMessage(error);
      if (/payment_status|PGRST204|42703|schema cache/i.test(msg)) {
        return fail(
          "Payment columns are missing. Run the registration payment SQL in Supabase, then try again."
        );
      }
      throw error;
    }

    const emailSent = await sendConfirmation(profile, eventId, updated);

    revalidatePath(`/events/${eventId}`);
    revalidatePath(`/events/${eventId}/payment`);
    revalidatePath("/my-events");
    revalidatePath("/admin/registrations");

    return ok({ ...updated, emailSent });
  } catch (error) {
    return fail(getErrorMessage(error));
  }
}

export async function cancelRegistrationAction(
  eventId: string
): Promise<ActionResult<Registration>> {
  try {
    await requireAuth();
    const supabase = await createClient();
    const registration = await cancelRegistration(supabase, eventId);
    revalidatePath(`/events/${eventId}`);
    revalidatePath(`/events/${eventId}/register`);
    revalidatePath(`/events/${eventId}/payment`);
    revalidatePath("/my-events");
    revalidatePath("/dashboard");
    return ok(registration);
  } catch (error) {
    return fail(getErrorMessage(error));
  }
}

export async function fetchMyRegistrationsAction(): Promise<
  ActionResult<Registration[]>
> {
  try {
    const profile = await requireAuth();
    const supabase = await createClient();
    const regs = await getUserRegistrations(supabase, profile.id);
    return ok(regs);
  } catch (error) {
    return fail(getErrorMessage(error));
  }
}

export async function fetchMyRegistrationForEventAction(
  eventId: string
): Promise<ActionResult<Registration | null>> {
  try {
    const profile = await requireAuth();
    const supabase = await createClient();
    const reg = await getRegistrationForEvent(supabase, eventId, profile.id);
    return ok(reg);
  } catch (error) {
    return fail(getErrorMessage(error));
  }
}

export async function fetchAllRegistrationsAction(): Promise<
  ActionResult<Registration[]>
> {
  try {
    await requireAdmin();
    const supabase = await createClient();
    const regs = await listAllRegistrations(supabase);
    return ok(regs);
  } catch (error) {
    return fail(getErrorMessage(error));
  }
}
