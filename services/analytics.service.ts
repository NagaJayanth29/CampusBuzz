import type { AnalyticsSummary, Profile } from "@/types";
import type { SupabaseClient } from "@supabase/supabase-js";
import { format, subDays } from "date-fns";

export async function listUsers(supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Profile[];
}

export async function updateUserRole(
  supabase: SupabaseClient,
  userId: string,
  role: "student" | "admin"
) {
  const { data, error } = await supabase
    .from("profiles")
    .update({ role })
    .eq("id", userId)
    .select()
    .single();
  if (error) throw error;
  return data as Profile;
}

export async function updateProfile(
  supabase: SupabaseClient,
  userId: string,
  payload: Partial<Profile>
) {
  const { data, error } = await supabase
    .from("profiles")
    .update(payload)
    .eq("id", userId)
    .select()
    .single();
  if (error) throw error;
  return data as Profile;
}

export async function getAnalyticsSummary(
  supabase: SupabaseClient
): Promise<AnalyticsSummary> {
  const [
    { data: events },
    { data: registrations },
    { count: studentCount },
  ] = await Promise.all([
    supabase.from("events").select("id, title, category, status, starts_at, capacity, seats_taken"),
    supabase.from("registrations").select("id, registered_at, status"),
    supabase
      .from("profiles")
      .select("*", { count: "exact", head: true })
      .eq("role", "student"),
  ]);

  const allEvents = events ?? [];
  const allRegs = registrations ?? [];
  const now = new Date();

  const registrationsByDay = Array.from({ length: 14 }).map((_, i) => {
    const day = subDays(now, 13 - i);
    const key = format(day, "yyyy-MM-dd");
    const count = allRegs.filter(
      (r) =>
        r.status === "registered" &&
        format(new Date(r.registered_at), "yyyy-MM-dd") === key
    ).length;
    return { date: format(day, "MMM d"), count };
  });

  const categoryMap = new Map<string, number>();
  allEvents.forEach((e) => {
    categoryMap.set(e.category, (categoryMap.get(e.category) ?? 0) + 1);
  });

  return {
    totalEvents: allEvents.length,
    publishedEvents: allEvents.filter((e) => e.status === "published").length,
    totalRegistrations: allRegs.filter((r) => r.status === "registered").length,
    activeStudents: studentCount ?? 0,
    upcomingEvents: allEvents.filter(
      (e) => e.status === "published" && new Date(e.starts_at) > now
    ).length,
    registrationsByDay,
    eventsByCategory: Array.from(categoryMap.entries()).map(
      ([category, count]) => ({ category, count })
    ),
    capacityUtilization: allEvents
      .filter((e) => e.status === "published")
      .slice(0, 8)
      .map((e) => ({
        title: e.title,
        taken: e.seats_taken,
        capacity: e.capacity,
      })),
  };
}
