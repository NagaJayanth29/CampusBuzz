import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Calendar,
  Clock,
  IndianRupee,
  MapPin,
  User,
  Users,
} from "lucide-react";
import { requireAuth } from "@/actions/auth";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { RegisterButton } from "@/features/registrations/components/register-button";
import { createClient } from "@/lib/supabase/server";
import { getEventById } from "@/services/events.service";
import { getRegistrationForEvent } from "@/services/registrations.service";
import {
  formatDateTime,
  formatEventPrice,
  percentage,
  seatsRemaining,
} from "@/lib/utils";

export const metadata = { title: "Event details" };

const bannerBadge =
  "border border-white/40 bg-white/95 capitalize text-slate-900 shadow-sm backdrop-blur-sm";

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await requireAuth();
  const supabase = await createClient();

  let event;
  try {
    event = await getEventById(supabase, id);
  } catch {
    notFound();
  }

  const registration = await getRegistrationForEvent(
    supabase,
    id,
    profile.id
  );

  const remaining = seatsRemaining(event.capacity, event.seats_taken);
  const deadlinePassed = new Date(event.registration_deadline) < new Date();
  const isFull = remaining <= 0;
  const notOpen = event.status !== "published";
  const priceLabel = formatEventPrice(event);

  let disabledReason = "";
  if (notOpen) disabledReason = "This event is not open for registration.";
  else if (deadlinePassed) disabledReason = "Registration deadline has passed.";
  else if (isFull) disabledReason = "This event is full.";

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
        <div className="relative aspect-[21/9] bg-gradient-to-br from-primary/25 via-secondary/20 to-accent/20">
          {event.banner_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={event.banner_url}
              alt={event.title}
              className="h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/50 to-transparent" />
          <div className="absolute left-4 top-4 z-10 flex flex-wrap gap-2">
            <Badge className={bannerBadge}>{event.category}</Badge>
            <Badge className={`${bannerBadge} text-emerald-700`}>
              {event.status}
            </Badge>
            <Badge className={bannerBadge}>{priceLabel}</Badge>
          </div>
        </div>

        <div className="grid gap-8 p-6 md:grid-cols-[1.4fr_1fr] md:p-8">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">
              {event.title}
            </h1>
            <p className="mt-4 whitespace-pre-wrap text-muted-foreground">
              {event.description}
            </p>
          </div>

          <Card className="h-fit">
            <CardContent className="space-y-4 p-6">
              <MetaRow
                icon={Calendar}
                label="Starts"
                value={formatDateTime(event.starts_at)}
              />
              <MetaRow
                icon={Clock}
                label="Ends"
                value={formatDateTime(event.ends_at)}
              />
              <MetaRow icon={MapPin} label="Venue" value={event.venue} />
              <MetaRow icon={User} label="Organizer" value={event.organizer} />
              <MetaRow
                icon={IndianRupee}
                label="Fee"
                value={priceLabel}
              />
              <MetaRow
                icon={Users}
                label="Seats"
                value={`${remaining} left of ${event.capacity}`}
              />
              <div>
                <div className="mb-2 flex justify-between text-xs text-muted-foreground">
                  <span>Filled</span>
                  <span>
                    {percentage(event.seats_taken, event.capacity)}%
                  </span>
                </div>
                <Progress
                  value={percentage(event.seats_taken, event.capacity)}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Register by {formatDateTime(event.registration_deadline)}
              </p>
              <RegisterButton
                eventId={event.id}
                registration={registration}
                disabled={notOpen || deadlinePassed || isFull}
                disabledReason={disabledReason}
                requiresPayment={
                  event.is_free === false && Number(event.price_amount ?? 0) > 0
                }
              />
              {!registration && !notOpen && !deadlinePassed && !isFull ? (
                <p className="text-xs text-muted-foreground">
                  Continues to the registration page to confirm your seat.
                </p>
              ) : null}
              <ButtonAsTextLink href="/my-events" />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function ButtonAsTextLink({ href }: { href: string }) {
  return (
    <Link
      href={href}
      className="block text-center text-xs font-medium text-primary hover:underline"
    >
      Go to My Events
    </Link>
  );
}

function MetaRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Icon className="h-4 w-4" />
      </div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium">{value}</p>
      </div>
    </div>
  );
}
