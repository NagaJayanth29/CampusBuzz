"use client";

import { GraduationCap, Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types";

const portals: {
  id: UserRole;
  label: string;
  icon: typeof GraduationCap;
}[] = [
  { id: "student", label: "Student", icon: GraduationCap },
  { id: "admin", label: "Admin", icon: Shield },
];

export function PortalSwitcher({
  value,
  onChange,
  mode = "login",
}: {
  value: UserRole;
  onChange: (portal: UserRole) => void;
  mode?: "login" | "register";
}) {
  return (
    <div
      className="grid grid-cols-2 gap-2"
      role="tablist"
      aria-label={mode === "login" ? "Sign in as" : "Register as"}
    >
      {portals.map((portal) => {
        const Icon = portal.icon;
        const active = value === portal.id;
        return (
          <button
            key={portal.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(portal.id)}
            className={cn(
              "flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition-all",
              active
                ? "border-primary bg-primary text-primary-foreground shadow-sm"
                : "border-border bg-muted/50 text-muted-foreground hover:border-primary/30 hover:bg-card hover:text-primary"
            )}
          >
            <Icon className="h-4 w-4" />
            {portal.label}
          </button>
        );
      })}
    </div>
  );
}
