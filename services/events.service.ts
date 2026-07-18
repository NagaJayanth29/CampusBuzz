import type { Event, EventFilters } from "@/types";
import type { SupabaseClient } from "@supabase/supabase-js";

export async function listEvents(
  supabase: SupabaseClient,
  filters: EventFilters = {}
) {
  const page = filters.page ?? 1;
  const pageSize = filters.pageSize ?? 12;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("events")
    .select("*", { count: "exact" })
    .order("starts_at", { ascending: true })
    .range(from, to);

  if (filters.status) {
    query = query.eq("status", filters.status);
  } else {
    query = query.eq("status", "published");
  }

  if (filters.category && filters.category !== "all") {
    query = query.eq("category", filters.category);
  }

  if (filters.search) {
    query = query.or(
      `title.ilike.%${filters.search}%,description.ilike.%${filters.search}%,venue.ilike.%${filters.search}%`
    );
  }

  if (filters.from) {
    query = query.gte("starts_at", filters.from);
  }

  if (filters.to) {
    query = query.lte("starts_at", filters.to);
  }

  const { data, error, count } = await query;
  if (error) throw error;

  let events = (data ?? []) as Event[];

  if (filters.availability === "available") {
    events = events.filter((e) => e.seats_taken < e.capacity);
  } else if (filters.availability === "full") {
    events = events.filter((e) => e.seats_taken >= e.capacity);
  }

  return { events, total: count ?? events.length, page, pageSize };
}

export async function getEventById(supabase: SupabaseClient, id: string) {
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .eq("id", id)
    .single();
  if (error) throw error;
  return data as Event;
}

export async function createEvent(
  supabase: SupabaseClient,
  payload: Omit<Event, "id" | "created_at" | "updated_at" | "seats_taken"> & {
    seats_taken?: number;
  }
) {
  const { data, error } = await supabase
    .from("events")
    .insert({ ...payload, seats_taken: payload.seats_taken ?? 0 })
    .select()
    .single();
  if (error) throw error;
  return data as Event;
}

export async function updateEvent(
  supabase: SupabaseClient,
  id: string,
  payload: Partial<Event>
) {
  const { data, error } = await supabase
    .from("events")
    .update(payload)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as Event;
}

export async function deleteEvent(supabase: SupabaseClient, id: string) {
  const { error } = await supabase.from("events").delete().eq("id", id);
  if (error) throw error;
}

export async function listAdminEvents(supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .order("starts_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Event[];
}
