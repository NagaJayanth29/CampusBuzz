"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, requireAuth } from "@/actions/auth";
import { fail, getErrorMessage, ok } from "@/lib/errors";
import { createClient } from "@/lib/supabase/server";
import { profileSchema } from "@/lib/validations";
import {
  getAnalyticsSummary,
  listUsers,
  updateProfile,
  updateUserRole,
} from "@/services/analytics.service";
import { uploadAvatar } from "@/services/storage.service";
import type { ActionResult, AnalyticsSummary, Profile } from "@/types";

export async function updateProfileAction(
  input: unknown
): Promise<ActionResult<Profile>> {
  try {
    const profile = await requireAuth();
    const parsed = profileSchema.parse(input);
    const supabase = await createClient();
    const updated = await updateProfile(supabase, profile.id, {
      full_name: parsed.full_name,
      phone: parsed.phone ?? null,
      department: parsed.department ?? null,
      year: parsed.year ?? null,
    });
    revalidatePath("/profile");
    revalidatePath("/dashboard");
    return ok(updated);
  } catch (error) {
    return fail(getErrorMessage(error));
  }
}

export async function uploadAvatarAction(
  formData: FormData
): Promise<ActionResult<{ avatar_url: string }>> {
  try {
    const profile = await requireAuth();
    const file = formData.get("file");
    if (!(file instanceof File)) return fail("No file provided");

    const supabase = await createClient();
    const url = await uploadAvatar(supabase, profile.id, file);
    await updateProfile(supabase, profile.id, { avatar_url: url });
    revalidatePath("/profile");
    return ok({ avatar_url: url });
  } catch (error) {
    return fail(getErrorMessage(error));
  }
}

export async function fetchUsersAction(): Promise<ActionResult<Profile[]>> {
  try {
    await requireAdmin();
    const supabase = await createClient();
    const users = await listUsers(supabase);
    return ok(users);
  } catch (error) {
    return fail(getErrorMessage(error));
  }
}

export async function updateUserRoleAction(
  userId: string,
  role: "student" | "admin"
): Promise<ActionResult<Profile>> {
  try {
    await requireAdmin();
    const supabase = await createClient();
    const user = await updateUserRole(supabase, userId, role);
    revalidatePath("/admin/users");
    return ok(user);
  } catch (error) {
    return fail(getErrorMessage(error));
  }
}

export async function fetchAnalyticsAction(): Promise<
  ActionResult<AnalyticsSummary>
> {
  try {
    await requireAdmin();
    const supabase = await createClient();
    const summary = await getAnalyticsSummary(supabase);
    return ok(summary);
  } catch (error) {
    return fail(getErrorMessage(error));
  }
}
