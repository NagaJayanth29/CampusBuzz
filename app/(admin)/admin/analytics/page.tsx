import { requireAdmin } from "@/actions/auth";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { AnalyticsCharts } from "@/features/analytics/components/analytics-charts";
import { createClient } from "@/lib/supabase/server";
import { getAnalyticsSummary } from "@/services/analytics.service";
import { BarChart3, Calendar, Ticket, Users } from "lucide-react";

export const metadata = { title: "Analytics" };

export default async function AdminAnalyticsPage() {
  await requireAdmin();
  const supabase = await createClient();
  const summary = await getAnalyticsSummary(supabase);

  return (
    <div>
      <PageHeader
        title="Analytics"
        description="Registration trends, category mix, and capacity health."
      />
      <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Events" value={summary.totalEvents} icon={Calendar} />
        <StatCard
          title="Published"
          value={summary.publishedEvents}
          icon={BarChart3}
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
      </div>
      <AnalyticsCharts data={summary} />
    </div>
  );
}
