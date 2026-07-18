"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { forgotPasswordAction, resetPasswordAction } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
} from "@/lib/validations";

type ForgotInput = z.infer<typeof forgotPasswordSchema>;
type ResetInput = z.infer<typeof resetPasswordSchema>;

export function ForgotPasswordForm() {
  const [pending, setPending] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotInput>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (values: ForgotInput) => {
    setPending(true);
    const result = await forgotPasswordAction(values);
    setPending(false);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success("Reset link sent if that email exists.");
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email" className="text-foreground">
          Email
        </Label>
        <Input
          id="email"
          type="email"
          className="bg-muted/50 text-foreground placeholder:text-muted-foreground"
          {...register("email")}
        />
        {errors.email && (
          <p className="text-xs font-medium text-red-600">
            {errors.email.message}
          </p>
        )}
      </div>
      <Button type="submit" className="w-full" size="lg" disabled={pending}>
        {pending && <Loader2 className="h-4 w-4 animate-spin" />}
        Send reset link
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        <Link
          href="/login"
          className="font-semibold text-primary hover:underline"
        >
          Back to sign in
        </Link>
      </p>
    </form>
  );
}

export function ResetPasswordForm() {
  const [pending, setPending] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetInput>({
    resolver: zodResolver(resetPasswordSchema),
  });

  const onSubmit = async (values: ResetInput) => {
    setPending(true);
    const result = await resetPasswordAction(values);
    setPending(false);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success("Password updated. You can sign in now.");
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="password" className="text-foreground">
          New password
        </Label>
        <Input
          id="password"
          type="password"
          className="bg-muted/50 text-foreground placeholder:text-muted-foreground"
          {...register("password")}
        />
        {errors.password && (
          <p className="text-xs font-medium text-red-600">
            {errors.password.message}
          </p>
        )}
      </div>
      <div className="space-y-2">
        <Label htmlFor="confirm_password" className="text-foreground">
          Confirm password
        </Label>
        <Input
          id="confirm_password"
          type="password"
          className="bg-muted/50 text-foreground placeholder:text-muted-foreground"
          {...register("confirm_password")}
        />
        {errors.confirm_password && (
          <p className="text-xs font-medium text-red-600">
            {errors.confirm_password.message}
          </p>
        )}
      </div>
      <Button type="submit" className="w-full" size="lg" disabled={pending}>
        {pending && <Loader2 className="h-4 w-4 animate-spin" />}
        Update password
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        <Link
          href="/login"
          className="font-semibold text-primary hover:underline"
        >
          Back to sign in
        </Link>
      </p>
    </form>
  );
}
