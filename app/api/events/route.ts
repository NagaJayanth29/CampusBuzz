import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { listEvents } from "@/services/events.service";
import type { EventFilters } from "@/types";

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const filters: EventFilters = {
      search: searchParams.get("search") ?? undefined,
      category: searchParams.get("category") ?? undefined,
      availability:
        (searchParams.get("availability") as EventFilters["availability"]) ??
        undefined,
      from: searchParams.get("from") ?? undefined,
      to: searchParams.get("to") ?? undefined,
      status: (searchParams.get("status") as EventFilters["status"]) ?? "published",
      page: Number(searchParams.get("page") ?? 1),
      pageSize: Number(searchParams.get("pageSize") ?? 12),
    };

    const result = await listEvents(supabase, filters);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load events" },
      { status: 500 }
    );
  }
}
