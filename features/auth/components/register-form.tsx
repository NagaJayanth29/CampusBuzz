"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Suspense, useState } from "react";
import { toast } from "sonner";
import { registerAction } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PortalSwitcher } from "@/features/auth/components/portal-switcher";
import {
  registerCredentialsSchema,
  type RegisterCredentialsInput,
} from "@/lib/validations";
import type { UserRole } from "@/types";

function resolvePortal(raw: string | null): UserRole {
  return raw === "admin" ? "admin" : "student";
}

function syncPortalUrl(portal: UserRole) {
  if (typeof window === "undefined") return;
  const params = new URLSearchParams(window.location.search);
  if (portal === "admin") {
    params.set("portal", "admin");
  } else {
    params.delete("portal");
  }
  const query = params.toString();
  const next = query ? `/register?${query}` : "/register";
  window.history.replaceState(null, "", next);
}

function RegisterFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [pending, setPending] = useState(false);
  const [portal, setPortal] = useState<UserRole>(() =>
    resolvePortal(searchParams.get("portal"))
  );
  const isAdmin = portal === "admin";

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterCredentialsInput>({
    resolver: zodResolver(registerCredentialsSchema),
  });

  const selectPortal = (next: UserRole) => {
    setPortal(next);
    syncPortalUrl(next);
  };

  const onSubmit = async (values: RegisterCredentialsInput) => {
    setPending(true);
    try {
      const result = await registerAction({ ...values, role: portal });

      if (!result.success) {
        toast.error(result.error);
        return;
      }

      toast.success("Account created. Please sign in to continue.");
      const params = new URLSearchParams({
        registered: "1",
        email: result.data.email,
      });
      if (portal === "admin") params.set("portal", "admin");
      router.push(`/login?${params.toString()}`);
    } catch {
      toast.error("Unable to register. Please try again.");
    } finally {
      setPending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="space-y-2">
        <Label className="text-foreground">Register as</Label>
        <PortalSwitcher
          value={portal}
          onChange={selectPortal}
          mode="register"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="full_name" className="text-foreground">
          Full name
        </Label>
        <Input
          id="full_name"
          placeholder="Alex Johnson"
          className="h-11 bg-muted/50 text-foreground focus-visible:bg-background"
          {...register("full_name")}
        />
        {errors.full_name && (
          <p className="text-xs text-danger">{errors.full_name.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="email" className="text-foreground">
          Email
        </Label>
        <Input
          id="email"
          type="email"
          placeholder="you@college.edu"
          className="h-11 bg-muted/50 text-foreground focus-visible:bg-background"
          {...register("email")}
        />
        {errors.email && (
          <p className="text-xs text-danger">{errors.email.message}</p>
        )}
      </div>

      {!isAdmin && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="department" className="text-foreground">
              Department
            </Label>
            <Input
              id="department"
              placeholder="CSE"
              className="h-11 bg-muted/50 text-foreground focus-visible:bg-background"
              {...register("department")}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="year" className="text-foreground">
              Year
            </Label>
            <Input
              id="year"
              placeholder="3rd Year"
              className="h-11 bg-muted/50 text-foreground focus-visible:bg-background"
              {...register("year")}
            />
          </div>
        </div>
      )}

      {isAdmin && (
        <div className="space-y-2">
          <Label htmlFor="department" className="text-foreground">
            Department
          </Label>
          <Input
            id="department"
            placeholder="Student Affairs"
            className="h-11 bg-muted/50 text-foreground focus-visible:bg-background"
            {...register("department")}
          />
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="password" className="text-foreground">
          Password
        </Label>
        <Input
          id="password"
          type="password"
          className="h-11 bg-muted/50 text-foreground focus-visible:bg-background"
          {...register("password")}
        />
        {errors.password && (
          <p className="text-xs text-danger">{errors.password.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="confirm_password" className="text-foreground">
          Confirm password
        </Label>
        <Input
          id="confirm_password"
          type="password"
          className="h-11 bg-muted/50 text-foreground focus-visible:bg-background"
          {...register("confirm_password")}
        />
        {errors.confirm_password && (
          <p className="text-xs text-danger">
            {errors.confirm_password.message}
          </p>
        )}
      </div>

      <Button
        type="submit"
        className="h-11 w-full text-base"
        size="lg"
        disabled={pending}
        variant="default"
      >
        {pending && <Loader2 className="h-4 w-4 animate-spin" />}
        {isAdmin ? "Create Admin account" : "Create Student account"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href={isAdmin ? "/login?portal=admin" : "/login"}
          className="font-semibold text-primary hover:underline"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm() {
  return (
    <Suspense
      fallback={<div className="h-40 animate-pulse rounded-lg bg-muted" />}
    >
      <RegisterFormInner />
    </Suspense>
  );
}
