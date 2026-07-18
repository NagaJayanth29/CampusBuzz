import Link from "next/link";
import { Mail } from "lucide-react";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Verify email" };

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string; portal?: string }>;
}) {
  const { email, portal } = await searchParams;
  const loginHref =
    portal === "admin" ? "/login?portal=admin" : "/login";

  return (
    <AuthShell
      title="Check your inbox"
      subtitle="We sent a verification link to confirm your email."
    >
      <div className="space-y-4 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">
          <Mail className="h-6 w-6" />
        </div>
        <p className="text-sm leading-relaxed text-slate-700">
          {email
            ? `A verification email was sent to ${email}.`
            : "Open the link in your email to activate your account."}
        </p>
        <Button asChild className="w-full" size="lg">
          <Link href={loginHref}>
            {portal === "admin" ? "Back to Admin sign in" : "Back to sign in"}
          </Link>
        </Button>
      </div>
    </AuthShell>
  );
}
