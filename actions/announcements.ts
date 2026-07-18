"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, requireAuth } from "@/actions/auth";
import { fail, getErrorMessage, ok } from "@/lib/errors";
import { createClient } from "@/lib/supabase/server";
import { announcementSchema } from "@/lib/validations";
import {
  createAnnouncement,
  deleteAnnouncement,
  listAllAnnouncements,
  listPublishedAnnouncements,
  updateAnnouncement,
} from "@/services/announcements.service";
import type { ActionResult, Announcement } from "@/types";

export async function fetchAnnouncementsAction(): Promise<
  ActionResult<Announcement[]>
> {
  try {
    await requireAuth();
    const supabase = await createClient();
    const items = await listPublishedAnnouncements(supabase);
    return ok(items);
  } catch (error) {
    return fail(getErrorMessage(error));
  }
}

export async function fetchAdminAnnouncementsAction(): Promise<
  ActionResult<Announcement[]>
> {
  try {
    await requireAdmin();
    const supabase = await createClient();
    const items = await listAllAnnouncements(supabase);
    return ok(items);
  } catch (error) {
    return fail(getErrorMessage(error));
  }
}

export async function createAnnouncementAction(
  input: unknown
): Promise<ActionResult<Announcement>> {
  try {
    const admin = await requireAdmin();
    const parsed = announcementSchema.parse(input);
    const supabase = await createClient();
    const item = await createAnnouncement(supabase, {
      ...parsed,
      created_by: admin.id,
    });
    revalidatePath("/admin/announcements");
    revalidatePath("/announcements");
    revalidatePath("/dashboard");
    return ok(item);
  } catch (error) {
    return fail(getErrorMessage(error));
  }
}

export async function updateAnnouncementAction(
  id: string,
  input: unknown
): Promise<ActionResult<Announcement>> {
  try {
    await requireAdmin();
    const parsed = announcementSchema.parse(input);
    const supabase = await createClient();
    const item = await updateAnnouncement(supabase, id, parsed);
    revalidatePath("/admin/announcements");
    revalidatePath("/announcements");
    return ok(item);
  } catch (error) {
    return fail(getErrorMessage(error));
  }
}

export async function deleteAnnouncementAction(
  id: string
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const supabase = await createClient();
    await deleteAnnouncement(supabase, id);
    revalidatePath("/admin/announcements");
    revalidatePath("/announcements");
    return ok(undefined);
  } catch (error) {
    return fail(getErrorMessage(error));
  }
}
