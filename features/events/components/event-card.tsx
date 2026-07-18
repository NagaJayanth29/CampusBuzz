"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Calendar, IndianRupee, MapPin, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  cn,
  formatDateTime,
  formatEventPrice,
  percentage,
  seatsRemaining,
} from "@/lib/utils";
import type { Event } from "@/types";

const statusVariant: Record<
  string,
  "success" | "warning" | "danger" | "secondary"
> = {
  published: "success",
  draft: "secondary",
  cancelled: "danger",
  completed: "warning",
};

const bannerBadgeClass =
  "border border-white/40 bg-white/95 text-slate-900 shadow-sm backdrop-blur-sm";

export function EventCard({ event, href }: { event: Event; href?: string }) {
  const remaining = seatsRemaining(event.capacity, event.seats_taken);
  const filled = percentage(event.seats_taken, event.capacity);
  const link = href ?? `/events/${event.id}`;
  const priceLabel = formatEventPrice(event);

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
    >
      <Link
        href={link}
        className="group block overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition hover:shadow-lg"
      >
        <div className="relative aspect-[16/9] overflow-hidden bg-gradient-to-br from-primary/20 via-secondary/20 to-accent/20">
          {event.banner_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={event.banner_url}
              alt={event.title}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm font-medium text-primary/70">
              {event.category}
            </div>
          )}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/45 to-transparent" />
          <div className="absolute left-3 top-3 z-10 flex flex-wrap gap-2">
            <Badge className={cn(bannerBadgeClass, "capitalize")}>
              {event.category}
            </Badge>
            <Badge
              className={cn(
                bannerBadgeClass,
                event.status === "published" && "text-emerald-700",
                "capitalize"
              )}
              variant={statusVariant[event.status] ?? "secondary"}
            >
              {event.status}
            </Badge>
            <Badge className={cn(bannerBadgeClass, "gap-1")}>
              {priceLabel === "Free" ? null : (
                <IndianRupee className="h-3 w-3" />
              )}
              {priceLabel}
            </Badge>
          </div>
        </div>
        <div className="space-y-3 p-5">
          <h3 className="line-clamp-1 text-lg font-semibold tracking-tight group-hover:text-primary">
            {event.title}
          </h3>
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {event.description}
          </p>
          <div className="space-y-1.5 text-xs text-muted-foreground">
            <p className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              {formatDateTime(event.starts_at)}
            </p>
            <p className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" />
              {event.venue}
            </p>
            <p className="flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5" />
              {remaining} seats left · {event.capacity} capacity
            </p>
          </div>
          <Progress value={filled} className="h-1.5" />
        </div>
      </Link>
    </motion.div>
  );
}
