import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Megaphone,
  Ticket,
  UserRound,
} from "lucide-react";
import { requireAuth } from "@/actions/auth";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PriorityBadge } from "@/components/shared/priority-badge";
import { EventCard } from "@/features/events/components/event-card";
import { createClient } from "@/lib/supabase/server";
import { listEvents } from "@/services/events.service";
import { getUserRegistrations } from "@/services/registrations.service";
import { listPublishedAnnouncements } from "@/services/announcements.service";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Dashboard" };

export default async function StudentDashboardPage() {
  const profile = await requireAuth();
  const supabase = await createClient();

  const [{ events }, registrations, announcements] = await Promise.all([
    listEvents(supabase, { status: "published", pageSize: 6 }),
    getUserRegistrations(supabase, profile.id),
    listPublishedAnnouncements(supabase),
  ]);

  const upcoming = events
    .filter((e) => new Date(e.starts_at) > new Date())
    .slice(0, 3);

  return (
    <div>
      <PageHeader
        title={`Hey, ${profile.full_name.split(" ")[0]}`}
        description="Here's what's happening on campus this week."
        actions={
          <Button asChild>
            <Link href="/events">
              Browse events <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Upcoming events"
          value={upcoming.length}
          icon={Calendar}
          description="Published this month"
        />
        <StatCard
          title="My registrations"
          value={registrations.length}
          icon={Ticket}
          description="Active seats"
        />
        <StatCard
          title="Announcements"
          value={announcements.length}
          icon={Megaphone}
          description="Campus updates"
        />
        <StatCard
          title="Profile"
          value={profile.department || "Student"}
          icon={UserRound}
          description={profile.year || "Complete your profile"}
        />
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Upcoming events</h2>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/events">View all</Link>
            </Button>
          </div>
          {upcoming.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {upcoming.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-sm text-muted-foreground">
              No upcoming events yet. Browse the catalog to find something new.
            </div>
          )}
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Quick actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link href="/events">Find an event</Link>
              </Button>
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link href="/my-events">View my QR codes</Link>
              </Button>
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link href="/announcements">Read announcements</Link>
              </Button>
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link href="/profile">Update profile</Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Latest announcements</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {announcements.slice(0, 4).map((a) => (
                <div key={a.id} className="space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium">{a.title}</p>
                    <PriorityBadge priority={a.priority} />
                  </div>
                  <p className="line-clamp-2 text-xs text-muted-foreground">
                    {a.content}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {a.published_at ? formatDate(a.published_at) : ""}
                  </p>
                </div>
              ))}
              {announcements.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  No announcements yet.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
