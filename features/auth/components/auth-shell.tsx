"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { CalendarDays, ShieldCheck, Sparkles } from "lucide-react";
import { Logo } from "@/components/branding/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 top-0 h-[28rem] w-[28rem] rounded-full bg-primary/15 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-[26rem] w-[26rem] rounded-full bg-primary/10 blur-3xl" />
      </div>

      <aside className="relative z-10 hidden w-[46%] flex-col justify-between border-r border-white/10 bg-gradient-to-br from-[#7c3aed] via-[#6d28d9] to-[#5b21b6] px-10 py-10 text-white xl:px-14 lg:flex">
        <Link href="/" aria-label="CampusBuzz home">
          <Logo className="[&_span]:text-white [&_span>span]:text-white" />
        </Link>

        <div>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-white backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" />
              Campus event platform
            </p>
            <h1 className="mt-6 max-w-md text-4xl font-semibold leading-[1.15] tracking-tight xl:text-5xl">
              Your campus. Every event.{" "}
              <span className="text-white/90">One platform.</span>
            </h1>
            <p className="mt-4 max-w-sm text-base leading-relaxed text-white/80">
              Students discover and register. Admins manage everything from a
              clear dashboard.
            </p>
          </motion.div>

          <div className="mt-10 grid max-w-sm gap-3">
            {[
              {
                icon: CalendarDays,
                title: "Student portal",
                text: "Events, QR check-in, calendar",
              },
              {
                icon: ShieldCheck,
                title: "Admin portal",
                text: "Create events, track registrations",
              },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 + i * 0.08, duration: 0.4 }}
                className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-white">
                  <item.icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">{item.title}</p>
                  <p className="text-xs text-white/70">{item.text}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <p className="text-xs text-white/60">
          © {new Date().getFullYear()} CampusBuzz
        </p>
      </aside>

      <main className="relative z-10 flex flex-1 items-center justify-center p-4 sm:p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="w-full max-w-[420px]"
        >
          <div className="mb-6 flex items-center justify-between gap-3 lg:hidden">
            <Link href="/" aria-label="CampusBuzz home">
              <Logo />
            </Link>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Link
                href="/"
                className="text-sm font-medium text-muted-foreground transition hover:text-primary"
              >
                ← Back to home
              </Link>
            </div>
          </div>

          <div className="mb-4 hidden items-center justify-end gap-3 lg:flex">
            <ThemeToggle />
            <Link
              href="/"
              className="text-sm font-medium text-muted-foreground transition hover:text-primary"
            >
              ← Back to home
            </Link>
          </div>

          <div className="rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                {title}
              </h2>
              {subtitle ? (
                <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>
              ) : null}
            </div>
            {children}
          </div>
        </motion.div>
      </main>
    </div>
  );
}
