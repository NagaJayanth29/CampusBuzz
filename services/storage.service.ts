import type { SupabaseClient } from "@supabase/supabase-js";
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_AVATAR_SIZE_MB,
  MAX_BANNER_SIZE_MB,
} from "@/lib/constants";

function validateImage(file: File, maxMb: number) {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type as (typeof ACCEPTED_IMAGE_TYPES)[number])) {
    throw new Error("Only JPEG, PNG, WebP, or GIF images are allowed");
  }
  if (file.size > maxMb * 1024 * 1024) {
    throw new Error(`Image must be under ${maxMb}MB`);
  }
}

export async function uploadEventBanner(
  supabase: SupabaseClient,
  file: File,
  eventId?: string
) {
  validateImage(file, MAX_BANNER_SIZE_MB);
  const ext = file.name.split(".").pop() || "jpg";
  const path = `${eventId ?? "draft"}/${Date.now()}.${ext}`;

  const { error } = await supabase.storage
    .from("event-banners")
    .upload(path, file, { upsert: true, contentType: file.type });
  if (error) throw error;

  const { data } = supabase.storage.from("event-banners").getPublicUrl(path);
  return data.publicUrl;
}

export async function uploadAvatar(
  supabase: SupabaseClient,
  userId: string,
  file: File
) {
  validateImage(file, MAX_AVATAR_SIZE_MB);
  const ext = file.name.split(".").pop() || "jpg";
  const path = `${userId}/avatar.${ext}`;

  const { error } = await supabase.storage
    .from("avatars")
    .upload(path, file, { upsert: true, contentType: file.type });
  if (error) throw error;

  const { data } = supabase.storage.from("avatars").getPublicUrl(path);
  return `${data.publicUrl}?t=${Date.now()}`;
}
