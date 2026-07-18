"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { IndianRupee, Loader2, Ticket, XCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { cancelRegistrationAction } from "@/actions/registrations";
import { Button } from "@/components/ui/button";
import type { Registration } from "@/types";

interface RegisterButtonProps {
  eventId: string;
  registration: Registration | null;
  disabled?: boolean;
  disabledReason?: string;
  requiresPayment?: boolean;
}

export function RegisterButton({
  eventId,
  registration,
  disabled,
  disabledReason,
  requiresPayment,
}: RegisterButtonProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const isRegistered = registration?.status === "registered";
  const paymentPending =
    isRegistered &&
    (registration?.payment_status === "pending" ||
      (requiresPayment &&
        registration?.payment_status !== "paid" &&
        registration?.payment_status !== "not_required"));

  const onCancel = async () => {
    setPending(true);
    const result = await cancelRegistrationAction(eventId);
    setPending(false);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success("Registration cancelled.");
    router.refresh();
  };

  if (isRegistered) {
    return (
      <div className="space-y-2">
        {paymentPending ? (
          <Button asChild>
            <Link href={`/events/${eventId}/payment`}>
              <IndianRupee className="h-4 w-4" />
              Complete payment
            </Link>
          </Button>
        ) : (
          <Button variant="secondary" asChild className="w-full sm:w-auto">
            <Link href="/my-events">View My Events / QR</Link>
          </Button>
        )}
        <Button variant="outline" onClick={onCancel} disabled={pending}>
          {pending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <XCircle className="h-4 w-4" />
          )}
          Cancel registration
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {disabled ? (
        <>
          <Button disabled>
            <Ticket className="h-4 w-4" />
            Register now
          </Button>
          {disabledReason && (
            <p className="text-xs text-danger">{disabledReason}</p>
          )}
        </>
      ) : (
        <Button asChild>
          <Link href={`/events/${eventId}/register`}>
            <Ticket className="h-4 w-4" />
            {requiresPayment ? "Register & pay" : "Register now"}
          </Link>
        </Button>
      )}
    </div>
  );
}
