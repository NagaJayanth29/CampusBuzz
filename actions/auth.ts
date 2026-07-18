"use server";

import { createClient } from "@/lib/supabase/server";
import { fail, getErrorMessage, ok } from "@/lib/errors";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from "@/lib/validations";
import type { ActionResult, Profile, UserRole } from "@/types";
import { redirect } from "next/navigation";

export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return data as Profile | null;
}

export async function requireAuth(): Promise<Profile> {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  return profile;
}

export async function requireAdmin(): Promise<Profile> {
  const profile = await requireAuth();
  if (profile.role !== "admin") redirect("/dashboard");
  return profile;
}

export async function loginAction(
  input: unknown
): Promise<ActionResult<{ role: UserRole; redirectTo: string }>> {
  try {
    const parsed = loginSchema.parse(input);
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.email,
      password: parsed.password,
    });
    if (error) return fail(error.message, "AUTH_ERROR");
    if (!data.user) return fail("Unable to sign in", "AUTH_ERROR");

    // Use the signed-in user id directly (same client) — avoid a race with cookies
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", data.user.id)
      .single();

    if (profileError || !profile) {
      await supabase.auth.signOut();
      return fail(
        "Your account profile could not be loaded. Please try again or contact support.",
        "PROFILE_ERROR"
      );
    }

    const role = (profile.role as UserRole) ?? "student";

    if (parsed.portal === "admin" && role !== "admin") {
      await supabase.auth.signOut();
      return fail(
        "This account is not an Admin. Choose Student, or register as Admin.",
        "FORBIDDEN"
      );
    }

    const redirectTo =
      parsed.portal === "admin" ? "/admin/dashboard" : "/dashboard";
    return ok({ role: parsed.portal, redirectTo });
  } catch (error) {
    return fail(getErrorMessage(error, "Unable to sign in"));
  }
}

export async function registerAction(
  input: unknown
): Promise<ActionResult<{ email: string; role: string }>> {
  try {
    const parsed = registerSchema.parse(input);
    const supabase = await createClient();
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const role = parsed.role;

    const { data, error } = await supabase.auth.signUp({
      email: parsed.email,
      password: parsed.password,
      options: {
        emailRedirectTo: `${appUrl}/auth/callback`,
        data: {
          full_name: parsed.full_name,
          department: parsed.department ?? null,
          year: parsed.year ?? null,
          role,
        },
      },
    });

    if (error) return fail(error.message, "AUTH_ERROR");

    // Ensure role is applied even if the DB trigger hasn't been updated yet
    if (data.user && role === "admin") {
      try {
        const { createAdminClient } = await import("@/lib/supabase/admin");
        const admin = createAdminClient();
        await admin.from("profiles").upsert(
          {
            id: data.user.id,
            email: parsed.email,
            full_name: parsed.full_name,
            role: "admin",
            department: parsed.department ?? null,
            year: parsed.year ?? null,
          },
          { onConflict: "id" }
        );
      } catch {
        // Service role may be missing in local setups; trigger metadata handles it when migrated
      }
    }

    // Never keep an auto-session after signup — user must sign in explicitly
    await supabase.auth.signOut();

    return ok({ email: parsed.email, role });
  } catch (error) {
    return fail(getErrorMessage(error, "Unable to register"));
  }
}

export async function logoutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function forgotPasswordAction(
  input: unknown
): Promise<ActionResult> {
  try {
    const parsed = forgotPasswordSchema.parse(input);
    const supabase = await createClient();
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const { error } = await supabase.auth.resetPasswordForEmail(parsed.email, {
      redirectTo: `${appUrl}/reset-password`,
    });
    if (error) return fail(error.message);
    return ok(undefined);
  } catch (error) {
    return fail(getErrorMessage(error));
  }
}

export async function resetPasswordAction(
  input: unknown
): Promise<ActionResult> {
  try {
    const parsed = resetPasswordSchema.parse(input);
    const supabase = await createClient();
    const { error } = await supabase.auth.updateUser({
      password: parsed.password,
    });
    if (error) return fail(error.message);
    return ok(undefined);
  } catch (error) {
    return fail(getErrorMessage(error));
  }
}
