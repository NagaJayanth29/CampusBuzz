"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { fail, ok } from "@/lib/errors";
import type { ActionResult } from "@/types";

const PRICING_SQL = `alter table public.events
  add column if not exists is_free boolean not null default true,
  add column if not exists price_amount numeric(10, 2) not null default 0
    check (price_amount >= 0);`;

export async function checkEventPricingReadyAction(): Promise<
  ActionResult<{ ready: boolean; sql: string }>
> {
  try {
    const admin = createAdminClient();
    const { error } = await admin
      .from("events")
      .select("id, is_free, price_amount")
      .limit(1);

    if (error) {
      const missing =
        error.code === "42703" ||
        error.code === "PGRST204" ||
        /is_free|price_amount|schema cache/i.test(error.message);

      if (missing) {
        return ok({ ready: false, sql: PRICING_SQL });
      }

      return fail(error.message);
    }

    return ok({ ready: true, sql: PRICING_SQL });
  } catch (error) {
    return ok({ ready: false, sql: PRICING_SQL });
  }
}
