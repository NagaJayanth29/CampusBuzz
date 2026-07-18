"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  IndianRupee,
  Loader2,
  MapPin,
  Ticket,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { registerForEventAction } from "@/actions/registrations";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatDateTime, formatEventPrice } from "@/lib/utils";
import type { Event } from "@/types";

export function EventRegistrationForm({
  event,
  disabled,
  disabledReason,
}: {
  event: Event;
  disabled?: boolean;
  disabledReason?: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const priceLabel = formatEventPrice(event);

  const onConfirm = async () => {
    if (!agreed) {
      toast.error("Please confirm the registration details first.");
      return;
    }
    setPending(true);
    const result = await registerForEventAction(event.id);
    setPending(false);

    if (!result.success) {
      toast.error(result.error);
      return;
    }

    if (result.data.requiresPayment) {
      toast.success("Seat reserved — complete payment to confirm.");
      router.push(`/events/${event.id}/payment`);
      router.refresh();
      return;
    }

    toast.success(
      result.data.emailSent
        ? "Registered! Confirmation email sent. Check My Events for your QR."
        : "Registered! Check My Events for your QR code."
    );
    router.push("/my-events");
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Button variant="ghost" size="sm" asChild>
        <Link href={`/events/${event.id}`}>
          <ArrowLeft className="h-4 w-4" />
          Back to event
        </Link>
      </Button>

      <Card className="overflow-hidden shadow-soft">
        <div className="relative aspect-[21/9] bg-gradient-to-br from-primary/25 via-secondary/20 to-accent/20">
          {event.banner_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={event.banner_url}
              alt={event.title}
              className="h-full w-full object-cover"
            />
          ) : null}
          <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/45 to-transparent" />
          <div className="absolute left-4 top-4 z-10 flex flex-wrap gap-2">
            <Badge className="border border-white/40 bg-white/95 capitalize text-slate-900 shadow-sm">
              {event.category}
            </Badge>
            <Badge className="border border-white/40 bg-white/95 capitalize text-emerald-700 shadow-sm">
              {event.status}
            </Badge>
            <Badge className="border border-white/40 bg-white/95 text-slate-900 shadow-sm">
              {priceLabel}
            </Badge>
          </div>
        </div>

        <CardContent className="space-y-6 p-6 md:p-8">
          <div>
            <p className="text-sm font-medium text-primary">Event registration</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight md:text-3xl">
              {event.title}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground line-clamp-3">
              {event.description}
            </p>
          </div>

          <div className="grid gap-3 rounded-xl border border-border bg-muted/30 p-4 text-sm sm:grid-cols-2">
            <p className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-primary" />
              {formatDateTime(event.starts_at)}
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" />
              {event.venue}
            </p>
            <p className="flex items-center gap-2 sm:col-span-2">
              <IndianRupee className="h-4 w-4 text-primary" />
              Fee: <strong>{priceLabel}</strong>
              {!event.is_free && event.price_amount > 0
                ? " — you’ll continue to payment next"
                : null}
            </p>
          </div>

          <label className="flex items-start gap-3 rounded-xl border border-border p-4 text-sm">
            <input
              type="checkbox"
              className="mt-1 h-4 w-4 accent-primary"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
            />
            <span>
              I confirm my details are correct and I want to register for this
              event. I understand seats are limited and a confirmation email will
              be sent after registration.
            </span>
          </label>

          {disabled && disabledReason ? (
            <p className="text-sm text-danger">{disabledReason}</p>
          ) : null}

          <div className="flex flex-wrap gap-3">
            <Button
              size="lg"
              onClick={onConfirm}
              disabled={pending || disabled || !agreed}
            >
              {pending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Ticket className="h-4 w-4" />
              )}
              Confirm registration
              {!event.is_free && Number(event.price_amount) > 0
                ? " → Payment"
                : ""}
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href={`/events/${event.id}`}>Cancel</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
