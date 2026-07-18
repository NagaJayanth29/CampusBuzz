import { requireAdmin } from "@/actions/auth";
import { PageHeader } from "@/components/shared/page-header";
import { UsersTable } from "@/features/profile/components/users-table";
import { createClient } from "@/lib/supabase/server";
import { listUsers } from "@/services/analytics.service";

export const metadata = { title: "Users" };

export default async function AdminUsersPage() {
  await requireAdmin();
  const supabase = await createClient();
  const users = await listUsers(supabase);

  return (
    <div>
      <PageHeader
        title="Users"
        description="Manage student and administrator accounts."
      />
      <UsersTable users={users} />
    </div>
  );
}
