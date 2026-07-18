import { requireAuth } from "@/actions/auth";
import { PageHeader } from "@/components/shared/page-header";
import { ProfileForm } from "@/features/profile/components/profile-form";

export const metadata = { title: "Profile" };

export default async function ProfilePage() {
  const profile = await requireAuth();

  return (
    <div>
      <PageHeader
        title="Your profile"
        description="Manage your personal details and avatar."
      />
      <ProfileForm profile={profile} />
    </div>
  );
}
