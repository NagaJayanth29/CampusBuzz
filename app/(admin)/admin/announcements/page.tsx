import { requireAdmin } from "@/actions/auth";
import { PageHeader } from "@/components/shared/page-header";
import { AnnouncementManager } from "@/features/announcements/components/announcement-manager";
import { createClient } from "@/lib/supabase/server";
import { listAllAnnouncements } from "@/services/announcements.service";

export const metadata = { title: "Manage Announcements" };

export default async function AdminAnnouncementsPage() {
  await requireAdmin();
  const supabase = await createClient();
  const announcements = await listAllAnnouncements(supabase);

  return (
    <div>
      <PageHeader
        title="Announcements"
        description="Publish campus-wide updates for students."
      />
      <AnnouncementManager announcements={announcements} />
    </div>
  );
}
