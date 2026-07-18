import { requireAuth } from "@/actions/auth";
import { PageHeader } from "@/components/shared/page-header";
import { PriorityBadge } from "@/components/shared/priority-badge";
import { AnnouncementsList } from "@/features/announcements/components/announcements-list";
import { createClient } from "@/lib/supabase/server";
import { listPublishedAnnouncements } from "@/services/announcements.service";

export const metadata = { title: "Announcements" };

export default async function AnnouncementsPage() {
  await requireAuth();
  const supabase = await createClient();
  const announcements = await listPublishedAnnouncements(supabase);

  return (
    <div>
      <PageHeader
        title="Announcements"
        description="Campus news and updates from your admins."
      />
      <div className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 text-sm text-muted-foreground shadow-soft">
        <span className="font-medium text-foreground">Priority lights:</span>
        <PriorityBadge priority="high" />
        <PriorityBadge priority="normal" />
        <PriorityBadge priority="low" />
      </div>
      <AnnouncementsList announcements={announcements} />
    </div>
  );
}
