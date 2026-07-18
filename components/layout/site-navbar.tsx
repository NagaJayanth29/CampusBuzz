"use client";

import Link from "next/link";
import { Menu, X, Sparkles } from "lucide-react";
import { useState } from "react";
import { Logo } from "@/components/branding/logo";
import { Button } from "@/components/ui/button";

export function SiteNavbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="absolute inset-x-0 top-0 z-50">
      <div className="relative flex h-16 w-full items-center px-4 md:px-6 lg:px-10">
        <Link href="/" aria-label="CampusBuzz home" className="interactive-press shrink-0">
          <Logo size={30} />
        </Link>

        <nav className="ml-6 hidden items-center gap-1 md:flex lg:ml-10">
          <a
            href="#features"
            className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-800 transition hover:bg-primary/10 hover:text-primary"
          >
            Features
          </a>
          <a
            href="#how-it-works"
            className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-800 transition hover:bg-primary/10 hover:text-primary"
          >
            How it works
          </a>
        </nav>

        <a
          href="#how-it-works"
          className="ml-auto hidden items-center gap-1.5 rounded-2xl border border-primary/25 bg-white/90 px-4 py-2 text-sm font-semibold text-primary shadow-sm backdrop-blur-sm transition hover:border-primary/40 hover:bg-primary/10 md:inline-flex"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Quick tour
        </a>

        <Button
          variant="ghost"
          size="icon"
          className="ml-auto text-slate-800 hover:bg-primary/10 hover:text-primary md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle navigation"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {open && (
        <div className="border-b border-border bg-white/95 px-4 py-4 shadow-soft backdrop-blur md:hidden">
          <div className="flex flex-col gap-2 text-sm font-semibold text-slate-800">
            <a
              href="#features"
              className="rounded-xl px-3 py-2.5 hover:bg-primary/10 hover:text-primary"
              onClick={() => setOpen(false)}
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="rounded-xl px-3 py-2.5 hover:bg-primary/10 hover:text-primary"
              onClick={() => setOpen(false)}
            >
              How it works
            </a>
            <a
              href="#how-it-works"
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-primary"
              onClick={() => setOpen(false)}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Quick tour
            </a>
            <Link
              href="/login"
              className="rounded-xl px-3 py-2.5 font-medium text-slate-600"
              onClick={() => setOpen(false)}
            >
              Sign in
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
