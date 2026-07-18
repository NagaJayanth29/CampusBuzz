"use client";

import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateTime, formatEventPrice } from "@/lib/utils";
import type { Registration } from "@/types";

export function RegistrationQRCard({
  registration,
}: {
  registration: Registration;
}) {
  const event = registration.event;
  if (!event) return null;

  const paymentPending = registration.payment_status === "pending";
  const paid = registration.payment_status === "paid";

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="text-base">{event.title}</CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">
              {formatDateTime(event.starts_at)} · {event.venue}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <Badge variant="success">Registered</Badge>
            {paymentPending && <Badge variant="warning">Payment pending</Badge>}
            {paid && <Badge variant="secondary">Paid</Badge>}
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-3 sm:flex-row sm:items-start">
        <div className="rounded-xl border border-border bg-white p-3">
          <QRCodeSVG value={registration.qr_code} size={120} />
        </div>
        <div className="space-y-2 text-sm">
          <p className="text-muted-foreground">
            {paymentPending
              ? "Complete payment to finalize your seat."
              : "Show this QR code at the venue for check-in."}
          </p>
          <p className="text-xs text-muted-foreground">
            Fee: {formatEventPrice(event)}
          </p>
          <p className="font-mono text-xs text-foreground">
            {registration.qr_code}
          </p>
          {paymentPending && (
            <Button size="sm" asChild>
              <Link href={`/events/${event.id}/payment`}>Complete payment</Link>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
