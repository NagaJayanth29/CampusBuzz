"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  CreditCard,
  IndianRupee,
  Loader2,
  Smartphone,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { completeRegistrationPaymentAction } from "@/actions/registrations";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatDateTime, formatEventPrice } from "@/lib/utils";
import type { Event, Registration } from "@/types";

const METHODS = [
  {
    id: "upi",
    label: "UPI",
    hint: "GPay, PhonePe, Paytm",
    icon: Smartphone,
  },
  {
    id: "card",
    label: "Card",
    hint: "Debit / Credit",
    icon: CreditCard,
  },
  {
    id: "netbanking",
    label: "Net banking",
    hint: "All major banks",
    icon: Building2,
  },
] as const;

export function EventPaymentForm({
  event,
  registration,
}: {
  event: Event;
  registration: Registration;
}) {
  const router = useRouter();
  const [method, setMethod] = useState<(typeof METHODS)[number]["id"]>("upi");
  const [pending, setPending] = useState(false);
  const [upiId, setUpiId] = useState("");
  const priceLabel = formatEventPrice(event);
  const amount = Number(event.price_amount ?? 0);

  const alreadyPaid = registration.payment_status === "paid";

  const onPay = async () => {
    if (method === "upi" && upiId.trim().length < 3) {
      toast.error("Enter a valid UPI ID");
      return;
    }

    setPending(true);
    const result = await completeRegistrationPaymentAction(event.id, method);
    setPending(false);

    if (!result.success) {
      toast.error(result.error);
      return;
    }

    toast.success(
      result.data.emailSent
        ? "Payment successful! Confirmation email sent."
        : "Payment successful! Your seat is confirmed."
    );
    router.push("/my-events");
    router.refresh();
  };

  if (alreadyPaid) {
    return (
      <div className="mx-auto max-w-lg space-y-6 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-success" />
        <div>
          <h1 className="text-2xl font-semibold">Payment already completed</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            You’re all set for {event.title}.
          </p>
        </div>
        <Button asChild>
          <Link href="/my-events">Go to My Events</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Button variant="ghost" size="sm" asChild>
        <Link href={`/events/${event.id}`}>
          <ArrowLeft className="h-4 w-4" />
          Back to event
        </Link>
      </Button>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="shadow-soft">
          <CardContent className="space-y-6 p-6 md:p-8">
            <div>
              <p className="text-sm font-medium text-primary">Payment</p>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight">
                Complete your registration
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Pay the event fee to confirm your seat and unlock your QR code
                email.
              </p>
            </div>

            <div className="space-y-2">
              <Label>Payment method</Label>
              <div className="grid gap-2">
                {METHODS.map((item) => {
                  const Icon = item.icon;
                  const active = method === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setMethod(item.id)}
                      className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition ${
                        active
                          ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                          : "border-border hover:bg-muted/50"
                      }`}
                    >
                      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-foreground">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span>
                        <span className="block text-sm font-semibold">
                          {item.label}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {item.hint}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {method === "upi" && (
              <div className="space-y-2">
                <Label htmlFor="upi">UPI ID</Label>
                <Input
                  id="upi"
                  placeholder="name@upi"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                />
              </div>
            )}

            {method === "card" && (
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="card">Card number</Label>
                  <Input id="card" placeholder="ACCT-000003" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="expiry">Expiry</Label>
                  <Input id="expiry" placeholder="MM/YY" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cvv">CVV</Label>
                  <Input id="cvv" placeholder="123" type="password" />
                </div>
              </div>
            )}

            {method === "netbanking" && (
              <div className="space-y-2">
                <Label htmlFor="bank">Select bank</Label>
                <select
                  id="bank"
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  defaultValue="sbi"
                >
                  <option value="sbi">State Bank of India</option>
                  <option value="hdfc">HDFC Bank</option>
                  <option value="icici">ICICI Bank</option>
                  <option value="axis">Axis Bank</option>
                </select>
              </div>
            )}

            <Button
              size="lg"
              className="w-full"
              onClick={onPay}
              disabled={pending}
            >
              {pending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <IndianRupee className="h-4 w-4" />
              )}
              Pay {priceLabel}
            </Button>

            <p className="text-center text-xs text-muted-foreground">
              Demo checkout — payment is recorded in CampusBuzz for this event.
            </p>
          </CardContent>
        </Card>

        <Card className="h-fit shadow-soft">
          <CardContent className="space-y-4 p-6">
            <div className="overflow-hidden rounded-xl border border-border">
              {event.banner_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={event.banner_url}
                  alt={event.title}
                  className="aspect-[16/9] w-full object-cover"
                />
              ) : (
                <div className="flex aspect-[16/9] items-center justify-center bg-muted text-sm text-muted-foreground">
                  {event.category}
                </div>
              )}
            </div>
            <div>
              <div className="mb-2 flex flex-wrap gap-2">
                <Badge variant="accent">{event.category}</Badge>
                <Badge variant="warning">Payment pending</Badge>
              </div>
              <h2 className="text-lg font-semibold">{event.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {formatDateTime(event.starts_at)} · {event.venue}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-muted/40 p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Registration fee</span>
                <span className="font-semibold">{priceLabel}</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Amount due</span>
                <span className="text-lg font-semibold text-primary">
                  ₹{amount.toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
