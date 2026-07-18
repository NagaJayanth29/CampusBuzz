import Link from "next/link";
import { Logo } from "@/components/branding/logo";
import { APP_TAGLINE } from "@/lib/constants";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-muted/40">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 md:flex-row md:items-start md:justify-between md:px-6">
        <div className="max-w-sm">
          <Link href="/" aria-label="CampusBuzz home">
            <Logo />
          </Link>
          <p className="mt-3 text-sm text-muted-foreground">{APP_TAGLINE}</p>
        </div>
        <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-3">
          <div>
            <p className="font-semibold">Product</p>
            <ul className="mt-3 space-y-2 text-muted-foreground">
              <li>
                <a href="#features" className="hover:text-foreground">
                  Features
                </a>
              </li>
              <li>
                <Link href="/register" className="hover:text-foreground">
                  Get started
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="font-semibold">Account</p>
            <ul className="mt-3 space-y-2 text-muted-foreground">
              <li>
                <Link href="/login" className="hover:text-foreground">
                  Sign in
                </Link>
              </li>
              <li>
                <Link href="/forgot-password" className="hover:text-foreground">
                  Reset password
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="font-semibold">Campus</p>
            <ul className="mt-3 space-y-2 text-muted-foreground">
              <li>
                <Link href="/events" className="hover:text-foreground">
                  Events
                </Link>
              </li>
              <li>
                <Link href="/announcements" className="hover:text-foreground">
                  Announcements
                </Link>
              </li>
              <li>
                <Link href="/calendar" className="hover:text-foreground">
                  Calendar
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} CampusBuzz. Built for modern campuses.
      </div>
    </footer>
  );
}
