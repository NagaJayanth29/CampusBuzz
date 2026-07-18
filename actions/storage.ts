"use server";

import { requireAdmin } from "@/actions/auth";
import { fail, getErrorMessage, ok } from "@/lib/errors";
import { createClient } from "@/lib/supabase/server";
import { uploadEventBanner } from "@/services/storage.service";
import type { ActionResult } from "@/types";

export async function uploadBannerAction(
  formData: FormData
): Promise<ActionResult<{ url: string }>> {
  try {
    await requireAdmin();
    const file = formData.get("file");
    const eventId = formData.get("eventId");
    if (!(file instanceof File)) return fail("No file provided");

    const supabase = await createClient();
    const url = await uploadEventBanner(
      supabase,
      file,
      typeof eventId === "string" ? eventId : undefined
    );
    return ok({ url });
  } catch (error) {
    return fail(getErrorMessage(error));
  }
}
