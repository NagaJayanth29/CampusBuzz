import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  listAllAnnouncements,
  listPublishedAnnouncements,
} from "@/services/announcements.service";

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
    const scope = searchParams.get("scope");

    if (scope === "all") {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();
      if (profile?.role !== "admin") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      const announcements = await listAllAnnouncements(supabase);
      return NextResponse.json({ announcements });
    }

    const announcements = await listPublishedAnnouncements(supabase);
    return NextResponse.json({ announcements });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to load announcements",
      },
      { status: 500 }
    );
  }
}
