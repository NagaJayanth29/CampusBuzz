import type { Announcement } from "@/types";
import type { SupabaseClient } from "@supabase/supabase-js";

export async function listPublishedAnnouncements(supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from("announcements")
    .select("*, creator:profiles!announcements_created_by_fkey(full_name)")
    .eq("is_published", true)
    .order("published_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Announcement[];
}

export async function listAllAnnouncements(supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from("announcements")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Announcement[];
}

export async function createAnnouncement(
  supabase: SupabaseClient,
  payload: Omit<Announcement, "id" | "created_at" | "updated_at" | "published_at"> & {
    published_at?: string | null;
  }
) {
  const { data, error } = await supabase
    .from("announcements")
    .insert({
      ...payload,
      published_at: payload.is_published ? new Date().toISOString() : null,
    })
    .select()
    .single();
  if (error) throw error;
  return data as Announcement;
}

export async function updateAnnouncement(
  supabase: SupabaseClient,
  id: string,
  payload: Partial<Announcement>
) {
  const updates: Partial<Announcement> = { ...payload };
  if (payload.is_published === true && !payload.published_at) {
    updates.published_at = new Date().toISOString();
  }
  const { data, error } = await supabase
    .from("announcements")
    .update(updates)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as Announcement;
}

export async function deleteAnnouncement(supabase: SupabaseClient, id: string) {
  const { error } = await supabase.from("announcements").delete().eq("id", id);
  if (error) throw error;
}
