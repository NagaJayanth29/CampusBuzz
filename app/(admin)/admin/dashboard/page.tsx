import Link from "next/link";
import {
  BarChart3,
  Calendar,
  Megaphone,
  Plus,
  Ticket,
  Users,
} from "lucide-react";
import { requireAdmin } from "@/actions/auth";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AnalyticsCharts } from "@/features/analytics/components/analytics-charts";
import { createClient } from "@/lib/supabase/server";
import { getAnalyticsSummary } from "@/services/analytics.service";
import { listAdminEvents } from "@/services/events.service";
import { formatDateTime, formatEventPrice } from "@/lib/utils";

export const metadata = { title: "Admin Dashboard" };

export default async function AdminDashboardPage() {
  await requireAdmin();
  const supabase = await createClient();
  const [summary, events] = await Promise.all([
    getAnalyticsSummary(supabase),
    listAdminEvents(supabase),
  ]);

  const upcoming = events
    .filter(
      (e) => e.status === "published" && new Date(e.starts_at) > new Date()
    )
    .slice(0, 5);

  return (
    <div>
      <PageHeader
        title="Admin dashboard"
        description="Monitor campus events, registrations, and engagement."
        actions={
          <Button asChild>
            <Link href="/admin/events/new">
              <Plus className="h-4 w-4" />
              Create event
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total events"
          value={summary.totalEvents}
          icon={Calendar}
        />
        <StatCard
          title="Registrations"
          value={summary.totalRegistrations}
          icon={Ticket}
        />
        <StatCard
          title="Students"
          value={summary.activeStudents}
          icon={Users}
        />
        <StatCard
          title="Upcoming"
          value={summary.upcomingEvents}
          icon={BarChart3}
        />
      </div>

      <div className="mt-8">
        <AnalyticsCharts data={summary} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-base">Upcoming events</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin/events">Manage</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcoming.map((event) => (
              <Link
                key={event.id}
                href={`/admin/events/${event.id}/edit`}
                className="flex items-center justify-between rounded-lg border border-border p-3 transition hover:border-primary/30 hover:bg-primary/5"
              >
                <div>
                  <p className="text-sm font-medium">{event.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDateTime(event.starts_at)} ·{" "}
                    {formatEventPrice(event)}
                  </p>
                </div>
                <p className="text-xs text-muted-foreground">
                  {event.seats_taken}/{event.capacity}
                </p>
              </Link>
            ))}
            {upcoming.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No upcoming events.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Quick actions</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2 sm:grid-cols-2">
            <Button variant="outline" asChild>
              <Link href="/admin/events/new">
                <Plus className="h-4 w-4" /> New event
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/admin/announcements">
                <Megaphone className="h-4 w-4" /> Announcements
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/admin/registrations">
                <Ticket className="h-4 w-4" /> Registrations
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/admin/analytics">
                <BarChart3 className="h-4 w-4" /> Analytics
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
