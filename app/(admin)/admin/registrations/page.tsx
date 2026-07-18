import { requireAdmin } from "@/actions/auth";
import { PageHeader } from "@/components/shared/page-header";
import { AdminRegistrationsTable } from "@/features/registrations/components/admin-registrations-table";
import { createClient } from "@/lib/supabase/server";
import { listAllRegistrations } from "@/services/registrations.service";

export const metadata = { title: "Registrations" };

export default async function AdminRegistrationsPage() {
  await requireAdmin();
  const supabase = await createClient();
  const registrations = await listAllRegistrations(supabase);

  return (
    <div>
      <PageHeader
        title="Registrations"
        description="All student event registrations across campus."
      />
      <AdminRegistrationsTable registrations={registrations} />
    </div>
  );
}
