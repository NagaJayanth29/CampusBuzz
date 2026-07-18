import { AuthShell } from "@/features/auth/components/auth-shell";
import { RegisterForm } from "@/features/auth/components/register-form";

export const metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <AuthShell
      title="Create account"
      subtitle="Choose Student or Admin for the dashboard you need."
    >
      <RegisterForm />
    </AuthShell>
  );
}
