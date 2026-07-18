"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CalendarDays,
  QrCode,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteNavbar } from "@/components/layout/site-navbar";
import { Button } from "@/components/ui/button";
import { APP_TAGLINE } from "@/lib/constants";

const features = [
  {
    icon: CalendarDays,
    title: "Discover every event",
    description:
      "Workshops, fests, seminars, and club meets in one clear campus feed.",
  },
  {
    icon: Zap,
    title: "Register in seconds",
    description:
      "Reserve seats with live capacity, deadlines, and instant confirmation.",
  },
  {
    icon: QrCode,
    title: "QR check-in ready",
    description:
      "Every registration generates a unique QR for smooth venue entry.",
  },
  {
    icon: ShieldCheck,
    title: "Admin control",
    description:
      "Create events, track registrations, publish updates, and read analytics.",
  },
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[#f9fafb]">
      <SiteNavbar />

      <section className="relative min-h-[100svh] overflow-hidden bg-[#f3f4f6]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_40%,rgba(124,58,237,0.12),transparent_55%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_15%_80%,rgba(30,64,175,0.08),transparent_45%)]" />

        <motion.div
          className="absolute inset-0"
          initial={{ opacity: 0, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/hero-campus.png"
            alt="CampusBuzz — students planning campus events around a shared calendar"
            className="h-full w-full object-cover object-[62%_center] md:object-center"
          />
        </motion.div>

        {/* Soft left veil for dark readable text on the light illustration */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(100deg,rgba(249,250,251,0.94)_0%,rgba(249,250,251,0.72)_32%,rgba(249,250,251,0.2)_55%,transparent_70%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(249,250,251,0.75)_0%,transparent_18%,transparent_85%,rgba(249,250,251,0.55)_100%)]" />

        <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-6xl flex-col justify-end px-4 pb-16 pt-28 md:justify-center md:px-6 md:pb-24">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-lg"
          >
            <h1 className="text-5xl font-semibold leading-[0.95] tracking-tight text-slate-900 sm:text-6xl md:text-7xl">
              Campus<span className="text-primary">Buzz</span>
            </h1>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12, duration: 0.45 }}
              className="mt-5 max-w-md text-lg text-slate-600 md:text-xl"
            >
              {APP_TAGLINE}
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.24, duration: 0.45 }}
              className="mt-8 flex flex-wrap gap-3"
            >
              <Button
                size="lg"
                className="rounded-2xl bg-primary text-white shadow-[0_12px_30px_-10px_rgba(124,58,237,0.55)] hover:bg-[#6d28d9]"
                asChild
              >
                <Link href="/register">
                  Get started
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="rounded-2xl border-slate-300 bg-white/80 text-slate-800 backdrop-blur-sm hover:bg-white hover:text-slate-900"
                asChild
              >
                <Link href="/login">Sign in</Link>
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-6xl px-4 py-20 md:px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.45 }}
          className="max-w-2xl"
        >
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">
            Features
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 md:text-4xl">
            Built for modern campuses
          </h2>
          <p className="mt-3 text-slate-600">
            One platform for discovery, registration, and campus operations.
          </p>
        </motion.div>
        <div className="mt-12 grid gap-x-10 gap-y-12 sm:grid-cols-2">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: i * 0.06, duration: 0.4 }}
              className="group"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary transition group-hover:scale-105 group-hover:bg-primary group-hover:text-white">
                <feature.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-xl font-semibold text-slate-900">
                {feature.title}
              </h3>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-600">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      <section
        id="how-it-works"
        className="border-y border-border bg-white py-20"
      >
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">
            How it works
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 md:text-4xl">
            How CampusBuzz works
          </h2>
          <div className="mt-12 grid gap-10 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Create your account",
                text: "Sign up with your college email and set your campus profile.",
              },
              {
                step: "02",
                title: "Explore & register",
                text: "Filter events, check seats, and lock your spot instantly.",
              },
              {
                step: "03",
                title: "Show up with QR",
                text: "Bring your registration QR for fast, reliable check-in.",
              },
            ].map((item, i) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.4 }}
              >
                <p className="text-sm font-semibold text-primary">{item.step}</p>
                <h3 className="mt-3 text-xl font-semibold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.text}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section id="stats" className="mx-auto max-w-6xl px-4 py-20 md:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-[#6d28d9] to-secondary p-8 text-white shadow-soft md:p-12"
        >
          <h2 className="max-w-xl text-3xl font-semibold tracking-tight md:text-4xl">
            Ready to bring order to campus events?
          </h2>
          <p className="mt-4 max-w-lg text-white/85">
            Give your college a production-ready event platform students
            actually enjoy using.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              size="lg"
              className="rounded-2xl bg-white text-primary hover:bg-white/90"
              asChild
            >
              <Link href="/register">
                Create account
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="rounded-2xl border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white"
              asChild
            >
              <Link href="/login">Sign in</Link>
            </Button>
          </div>
        </motion.div>
      </section>

      <SiteFooter />
    </div>
  );
}
