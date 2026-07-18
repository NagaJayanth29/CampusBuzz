"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PortalSwitcher } from "@/features/auth/components/portal-switcher";
import { createClient } from "@/lib/supabase/client";
import {
  loginCredentialsSchema,
  type LoginCredentialsInput,
} from "@/lib/validations";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types";

const REMEMBER_KEY = "campusbuzz_remember_email";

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
  const next = query ? `/login?${query}` : "/login";
  window.history.replaceState(null, "", next);
}

function safeRedirectForPortal(
  redirect: string | null,
  portal: UserRole
): string | null {
  if (!redirect || !redirect.startsWith("/") || redirect.startsWith("//")) {
    return null;
  }
  if (portal === "admin") {
    return redirect.startsWith("/admin") ? redirect : null;
  }
  return redirect.startsWith("/admin") ? null : redirect;
}

export function LoginForm() {
  const searchParams = useSearchParams();
  const [pending, setPending] = useState(false);
  const [redirecting, setRedirecting] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [fieldsReady, setFieldsReady] = useState(false);
  const [portal, setPortal] = useState<UserRole>(() =>
    resolvePortal(searchParams.get("portal"))
  );

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginCredentialsInput>({
    resolver: zodResolver(loginCredentialsSchema),
    defaultValues: { email: "", password: "" },
  });

  useEffect(() => {
    const registered = searchParams.get("registered");
    const emailFromRegister = searchParams.get("email");
    const saved = window.localStorage.getItem(REMEMBER_KEY);

    if (registered === "1") {
      toast.success("Account created. Sign in to open your dashboard.");
      if (emailFromRegister) {
        setValue("email", emailFromRegister);
      }
      // Clean URL so refresh doesn't re-toast
      const params = new URLSearchParams(window.location.search);
      params.delete("registered");
      params.delete("email");
      const query = params.toString();
      window.history.replaceState(
        null,
        "",
        query ? `/login?${query}` : "/login"
      );
    } else if (saved) {
      setValue("email", saved);
      setRememberMe(true);
    } else {
      setValue("email", "");
    }

    setValue("password", "");
    const t = window.setTimeout(() => setFieldsReady(true), 50);
    return () => window.clearTimeout(t);
  }, [searchParams, setValue]);

  const selectPortal = (next: UserRole) => {
    setPortal(next);
    syncPortalUrl(next);
  };

  const goToDashboard = (destination: string, label: string) => {
    setRedirecting(label);
    window.location.href = destination;
  };

  const onSubmit = async (values: LoginCredentialsInput) => {
    setPending(true);
    try {
      if (rememberMe) {
        window.localStorage.setItem(REMEMBER_KEY, values.email.trim());
      } else {
        window.localStorage.removeItem(REMEMBER_KEY);
      }

      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: values.email.trim(),
        password: values.password,
      });

      if (error) {
        toast.error(error.message);
        setPending(false);
        return;
      }
      if (!data.user || !data.session) {
        toast.error("Unable to sign in");
        setPending(false);
        return;
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        toast.error("Session could not be created. Please try again.");
        setPending(false);
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single();

      if (profileError || !profile) {
        await supabase.auth.signOut();
        toast.error("Your profile could not be loaded. Please try again.");
        setPending(false);
        return;
      }

      const role = (profile.role as UserRole) ?? "student";

      if (portal === "admin" && role !== "admin") {
        await supabase.auth.signOut();
        toast.error(
          "This account is not an Admin. Choose Student, or register as Admin."
        );
        setPending(false);
        return;
      }

      const redirect = safeRedirectForPortal(
        searchParams.get("redirect"),
        portal
      );
      const destination =
        redirect ??
        (portal === "admin" ? "/admin/dashboard" : "/dashboard");
      const label =
        portal === "admin" ? "admin dashboard" : "student dashboard";

      toast.success(
        portal === "admin" ? "Welcome, Admin" : "Welcome to CampusBuzz"
      );

      goToDashboard(destination, label);
    } catch {
      toast.error("Unable to sign in. Please try again.");
      setPending(false);
    }
  };

  if (redirecting) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <div>
          <p className="text-base font-semibold text-foreground">
            Taking you to the {redirecting}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Please wait — first load can take a moment.
          </p>
        </div>
      </div>
    );
  }

  const emailReg = register("email");
  const passwordReg = register("password");

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5"
      autoComplete="off"
      autoCorrect="off"
      spellCheck={false}
    >
      <input
        type="text"
        name="username"
        autoComplete="username"
        tabIndex={-1}
        aria-hidden
        className="pointer-events-none absolute h-0 w-0 opacity-0"
      />
      <input
        type="password"
        name="password-decoy"
        autoComplete="current-password"
        tabIndex={-1}
        aria-hidden
        className="pointer-events-none absolute h-0 w-0 opacity-0"
      />

      <div className="space-y-2">
        <Label className="text-foreground">Continue as</Label>
        <PortalSwitcher value={portal} onChange={selectPortal} mode="login" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="login-email" className="text-foreground">
          Email
        </Label>
        <Input
          id="login-email"
          type="email"
          name={emailReg.name}
          ref={emailReg.ref}
          onBlur={emailReg.onBlur}
          onChange={emailReg.onChange}
          placeholder={
            portal === "admin" ? "admin@college.edu" : "you@college.edu"
          }
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          readOnly={!fieldsReady}
          onFocus={(e) => {
            if (!fieldsReady) setFieldsReady(true);
            e.currentTarget.removeAttribute("readonly");
          }}
          className="h-11 bg-muted/50 text-foreground placeholder:text-muted-foreground focus-visible:bg-background"
        />
        {errors.email && (
          <p className="text-xs text-danger">{errors.email.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="login-password" className="text-foreground">
            Password
          </Label>
          <Link
            href={
              portal === "admin"
                ? "/forgot-password?portal=admin"
                : "/forgot-password"
            }
            className="text-xs font-medium text-primary hover:underline"
          >
            Forgot password?
          </Link>
        </div>
        <div className="relative">
          <Input
            id="login-password"
            type={showPassword ? "text" : "password"}
            name={passwordReg.name}
            ref={passwordReg.ref}
            onBlur={passwordReg.onBlur}
            onChange={passwordReg.onChange}
            placeholder="Enter your password"
            autoComplete="new-password"
            readOnly={!fieldsReady}
            onFocus={(e) => {
              if (!fieldsReady) setFieldsReady(true);
              e.currentTarget.removeAttribute("readonly");
            }}
            className="h-11 bg-muted/50 pr-11 text-foreground placeholder:text-muted-foreground focus-visible:bg-background"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        </div>
        {errors.password && (
          <p className="text-xs text-danger">{errors.password.message}</p>
        )}
      </div>

      <div className="flex items-center justify-between gap-3">
        <label className="flex cursor-pointer items-center gap-2.5 select-none">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className={cn(
              "h-4 w-4 rounded border-border text-primary accent-primary",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
            )}
          />
          <span className="text-sm text-muted-foreground">Remember me</span>
        </label>
      </div>

      <Button
        type="submit"
        className="h-11 w-full rounded-2xl text-base"
        size="lg"
        disabled={pending}
      >
        {pending && <Loader2 className="h-4 w-4 animate-spin" />}
        {portal === "admin" ? "Sign in as Admin" : "Sign in as Student"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        No account?{" "}
        <Link
          href={portal === "admin" ? "/register?portal=admin" : "/register"}
          className="font-semibold text-primary hover:underline"
        >
          Create one
        </Link>
      </p>
    </form>
  );
}
