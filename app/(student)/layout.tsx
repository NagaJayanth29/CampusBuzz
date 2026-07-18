import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/actions/auth";
import { AppShell } from "@/components/layout/app-shell";

export const dynamic = "force-dynamic";

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  return (
    <AppShell profile={profile} variant="student">
      {children}
    </AppShell>
  );
}
