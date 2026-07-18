import type { Registration } from "@/types";
import type { SupabaseClient } from "@supabase/supabase-js";

export async function registerForEvent(
  supabase: SupabaseClient,
  eventId: string
) {
  const { data, error } = await supabase.rpc("register_for_event", {
    p_event_id: eventId,
  });
  if (error) throw error;
  return data as Registration;
}

export async function cancelRegistration(
  supabase: SupabaseClient,
  eventId: string
) {
  const { data, error } = await supabase.rpc("cancel_registration", {
    p_event_id: eventId,
  });
  if (error) throw error;
  return data as Registration;
}

export async function getUserRegistrations(
  supabase: SupabaseClient,
  userId: string
) {
  const { data, error } = await supabase
    .from("registrations")
    .select("*, event:events(*)")
    .eq("user_id", userId)
    .eq("status", "registered")
    .order("registered_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Registration[];
}

export async function getRegistrationForEvent(
  supabase: SupabaseClient,
  eventId: string,
  userId: string
) {
  const { data, error } = await supabase
    .from("registrations")
    .select("*")
    .eq("event_id", eventId)
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  return data as Registration | null;
}

export async function updateRegistrationPayment(
  supabase: SupabaseClient,
  registrationId: string,
  payload: {
    payment_status: "not_required" | "pending" | "paid" | "failed";
    payment_amount?: number;
    payment_method?: string | null;
    paid_at?: string | null;
  }
) {
  const { data, error } = await supabase
    .from("registrations")
    .update(payload)
    .eq("id", registrationId)
    .select("*, event:events(*)")
    .single();
  if (error) throw error;
  return data as Registration;
}

export async function listAllRegistrations(supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from("registrations")
    .select("*, event:events(title, starts_at, venue), profile:profiles(full_name, email)")
    .order("registered_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Registration[];
}

export async function getEventRegistrations(
  supabase: SupabaseClient,
  eventId: string
) {
  const { data, error } = await supabase
    .from("registrations")
    .select("*, profile:profiles(full_name, email, department)")
    .eq("event_id", eventId)
    .order("registered_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Registration[];
}
