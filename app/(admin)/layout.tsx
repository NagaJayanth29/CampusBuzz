import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/actions/auth";
import { AppShell } from "@/components/layout/app-shell";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login?portal=admin");
  if (profile.role !== "admin") redirect("/dashboard");

  return (
    <AppShell profile={profile} variant="admin">
      {children}
    </AppShell>
  );
}
