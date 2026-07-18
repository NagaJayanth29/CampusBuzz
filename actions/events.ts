"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, requireAuth } from "@/actions/auth";
import { fail, getErrorMessage, ok } from "@/lib/errors";
import { createClient } from "@/lib/supabase/server";
import { eventSchema } from "@/lib/validations";
import {
  createEvent,
  deleteEvent,
  getEventById,
  listAdminEvents,
  listEvents,
  updateEvent,
} from "@/services/events.service";
import type { ActionResult, Event, EventFilters } from "@/types";

export async function fetchEventsAction(
  filters: EventFilters = {}
): Promise<ActionResult<{ events: Event[]; total: number }>> {
  try {
    await requireAuth();
    const supabase = await createClient();
    const result = await listEvents(supabase, filters);
    return ok({ events: result.events, total: result.total });
  } catch (error) {
    return fail(getErrorMessage(error));
  }
}

export async function fetchEventAction(
  id: string
): Promise<ActionResult<Event>> {
  try {
    await requireAuth();
    const supabase = await createClient();
    const event = await getEventById(supabase, id);
    return ok(event);
  } catch (error) {
    return fail(getErrorMessage(error));
  }
}

export async function fetchAdminEventsAction(): Promise<ActionResult<Event[]>> {
  try {
    await requireAdmin();
    const supabase = await createClient();
    const events = await listAdminEvents(supabase);
    return ok(events);
  } catch (error) {
    return fail(getErrorMessage(error));
  }
}

export async function createEventAction(
  input: unknown
): Promise<ActionResult<Event>> {
  try {
    const admin = await requireAdmin();
    const parsed = eventSchema.parse(input);
    const supabase = await createClient();
    const event = await createEvent(supabase, {
      title: parsed.title,
      description: parsed.description,
      category: parsed.category,
      venue: parsed.venue,
      organizer: parsed.organizer,
      starts_at: parsed.starts_at,
      ends_at: parsed.ends_at,
      registration_deadline: parsed.registration_deadline,
      capacity: parsed.capacity,
      status: parsed.status,
      banner_url: parsed.banner_url || null,
      is_free: parsed.is_free,
      price_amount: parsed.is_free ? 0 : Number(parsed.price_amount),
      created_by: admin.id,
    });
    revalidatePath("/admin/events");
    revalidatePath("/events");
    revalidatePath("/dashboard");
    revalidatePath("/admin/dashboard");
    return ok(event);
  } catch (error) {
    return fail(pricingAwareError(error));
  }
}

export async function updateEventAction(
  id: string,
  input: unknown
): Promise<ActionResult<Event>> {
  try {
    await requireAdmin();
    const parsed = eventSchema.parse(input);
    const supabase = await createClient();
    const event = await updateEvent(supabase, id, {
      title: parsed.title,
      description: parsed.description,
      category: parsed.category,
      venue: parsed.venue,
      organizer: parsed.organizer,
      starts_at: parsed.starts_at,
      ends_at: parsed.ends_at,
      registration_deadline: parsed.registration_deadline,
      capacity: parsed.capacity,
      status: parsed.status,
      banner_url: parsed.banner_url || null,
      is_free: parsed.is_free,
      price_amount: parsed.is_free ? 0 : Number(parsed.price_amount),
    });
    revalidatePath("/admin/events");
    revalidatePath(`/events/${id}`);
    revalidatePath(`/admin/events/${id}/edit`);
    revalidatePath("/events");
    return ok(event);
  } catch (error) {
    return fail(pricingAwareError(error));
  }
}

function pricingAwareError(error: unknown) {
  const msg = getErrorMessage(error);
  if (
    /is_free|price_amount|PGRST204|42703|schema cache/i.test(msg)
  ) {
    return "Amount/fee columns are missing in Supabase. Open SQL Editor and run the pricing migration (see the yellow box on this page), then try Save again.";
  }
  return msg;
}

export async function deleteEventAction(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    const supabase = await createClient();
    await deleteEvent(supabase, id);
    revalidatePath("/admin/events");
    revalidatePath("/events");
    return ok(undefined);
  } catch (error) {
    return fail(getErrorMessage(error));
  }
}
