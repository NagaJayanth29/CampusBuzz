"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Copy, Loader2, Upload } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { createEventAction, updateEventAction } from "@/actions/events";
import { checkEventPricingReadyAction } from "@/actions/setup";
import { uploadBannerAction } from "@/actions/storage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EVENT_CATEGORIES, EVENT_STATUSES } from "@/lib/constants";
import { eventSchema, type EventInput } from "@/lib/validations";
import type { Event } from "@/types";
import { compressImage } from "@/utils/compress-image";

function toLocalInput(value?: string) {
  if (!value) return "";
  const d = new Date(value);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const PRICING_SQL = `alter table public.events
  add column if not exists is_free boolean not null default true,
  add column if not exists price_amount numeric(10, 2) not null default 0
    check (price_amount >= 0);`;

export function EventForm({ event }: { event?: Event }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [pricingReady, setPricingReady] = useState<boolean | null>(null);
  const [pricingSql, setPricingSql] = useState(PRICING_SQL);

  useEffect(() => {
    void checkEventPricingReadyAction().then((result) => {
      if (result.success) {
        setPricingReady(result.data.ready);
        setPricingSql(result.data.sql);
      } else {
        setPricingReady(false);
      }
    });
  }, []);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<EventInput>({
    resolver: zodResolver(eventSchema),
    defaultValues: event
      ? {
          title: event.title,
          description: event.description,
          category: event.category as EventInput["category"],
          venue: event.venue,
          organizer: event.organizer,
          starts_at: toLocalInput(event.starts_at),
          ends_at: toLocalInput(event.ends_at),
          registration_deadline: toLocalInput(event.registration_deadline),
          capacity: event.capacity,
          status: event.status,
          banner_url: event.banner_url ?? "",
          is_free: event.is_free !== false,
          price_amount: Number(event.price_amount ?? 0),
        }
      : {
          category: "Workshop",
          status: "draft",
          capacity: 100,
          banner_url: "",
          is_free: true,
          price_amount: 0,
        },
  });

  const bannerUrl = watch("banner_url");
  const category = watch("category");
  const status = watch("status");
  const isFree = watch("is_free");

  const onUpload = async (file: File) => {
    setUploading(true);
    const compressed = await compressImage(file, 1.5);
    const formData = new FormData();
    formData.append("file", compressed);
    if (event?.id) formData.append("eventId", event.id);
    const result = await uploadBannerAction(formData);
    setUploading(false);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    setValue("banner_url", result.data.url);
    toast.success("Banner uploaded");
  };

  const onSubmit = async (values: EventInput) => {
    if (pricingReady === false) {
      toast.error(
        "Run the pricing SQL in Supabase first (yellow box), then save again."
      );
      return;
    }

    setPending(true);
    const payload = {
      ...values,
      is_free: Boolean(values.is_free),
      price_amount: values.is_free ? 0 : Number(values.price_amount) || 0,
      starts_at: new Date(values.starts_at).toISOString(),
      ends_at: new Date(values.ends_at).toISOString(),
      registration_deadline: new Date(
        values.registration_deadline
      ).toISOString(),
    };
    const result = event
      ? await updateEventAction(event.id, payload)
      : await createEventAction(payload);
    setPending(false);

    if (!result.success) {
      toast.error(result.error);
      if (/pricing|is_free|amount/i.test(result.error)) {
        setPricingReady(false);
      }
      return;
    }

    toast.success(event ? "Event updated" : "Event created");
    router.push("/admin/events");
    router.refresh();
  };

  const copySql = async () => {
    await navigator.clipboard.writeText(pricingSql);
    toast.success("SQL copied — paste it in Supabase SQL Editor");
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {pricingReady === false && (
        <div className="space-y-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950">
          <p className="text-sm font-semibold">
            One-time setup needed to save Free / Paid amounts
          </p>
          <p className="text-xs leading-relaxed text-amber-900/80">
            Open your Supabase project → SQL Editor → New query → paste the SQL
            below → Run. Then click Recheck and save the event again.
          </p>
          <pre className="overflow-x-auto rounded-lg bg-white/80 p-3 text-[11px] leading-relaxed text-slate-800">
            {pricingSql}
          </pre>
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="outline" onClick={copySql}>
              <Copy className="h-3.5 w-3.5" />
              Copy SQL
            </Button>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => {
                void checkEventPricingReadyAction().then((result) => {
                  if (result.success && result.data.ready) {
                    setPricingReady(true);
                    toast.success("Pricing columns ready — you can save now");
                  } else {
                    setPricingReady(false);
                    toast.error("Columns still missing — run the SQL first");
                  }
                });
              }}
            >
              Recheck
            </Button>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" {...register("title")} />
            {errors.title && (
              <p className="text-xs text-danger">{errors.title.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" rows={6} {...register("description")} />
            {errors.description && (
              <p className="text-xs text-danger">{errors.description.message}</p>
            )}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select
                value={category}
                onValueChange={(v) =>
                  setValue("category", v as EventInput["category"])
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {EVENT_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={status}
                onValueChange={(v) =>
                  setValue("status", v as EventInput["status"])
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {EVENT_STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="venue">Venue</Label>
              <Input id="venue" {...register("venue")} />
              {errors.venue && (
                <p className="text-xs text-danger">{errors.venue.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="organizer">Organizer</Label>
              <Input id="organizer" {...register("organizer")} />
              {errors.organizer && (
                <p className="text-xs text-danger">{errors.organizer.message}</p>
              )}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="starts_at">Starts at</Label>
              <Input
                id="starts_at"
                type="datetime-local"
                {...register("starts_at")}
              />
              {errors.starts_at && (
                <p className="text-xs text-danger">{errors.starts_at.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="ends_at">Ends at</Label>
              <Input
                id="ends_at"
                type="datetime-local"
                {...register("ends_at")}
              />
              {errors.ends_at && (
                <p className="text-xs text-danger">{errors.ends_at.message}</p>
              )}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="registration_deadline">Registration deadline</Label>
              <Input
                id="registration_deadline"
                type="datetime-local"
                {...register("registration_deadline")}
              />
              {errors.registration_deadline && (
                <p className="text-xs text-danger">
                  {errors.registration_deadline.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="capacity">Capacity</Label>
              <Input
                id="capacity"
                type="number"
                min={1}
                {...register("capacity", { valueAsNumber: true })}
              />
              {errors.capacity && (
                <p className="text-xs text-danger">{errors.capacity.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-border bg-muted/30 p-4">
            <Label>Registration fee</Label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setValue("is_free", true, { shouldValidate: true });
                  setValue("price_amount", 0, { shouldValidate: true });
                }}
                className={`rounded-lg border px-3 py-2.5 text-sm font-medium transition ${
                  isFree
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background hover:bg-muted"
                }`}
              >
                Free
              </button>
              <button
                type="button"
                onClick={() => {
                  setValue("is_free", false, { shouldValidate: true });
                  if (!watch("price_amount") || watch("price_amount") <= 0) {
                    setValue("price_amount", 100, { shouldValidate: true });
                  }
                }}
                className={`rounded-lg border px-3 py-2.5 text-sm font-medium transition ${
                  !isFree
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background hover:bg-muted"
                }`}
              >
                Paid
              </button>
            </div>
            {!isFree && (
              <div className="space-y-2">
                <Label htmlFor="price_amount">Required amount (₹)</Label>
                <Input
                  id="price_amount"
                  type="number"
                  min={1}
                  step={1}
                  placeholder="e.g. 299"
                  {...register("price_amount", { valueAsNumber: true })}
                />
                {errors.price_amount && (
                  <p className="text-xs text-danger">
                    {errors.price_amount.message}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label>Banner image</Label>
            <div className="overflow-hidden rounded-xl border border-dashed border-border bg-muted/30">
              {bannerUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={bannerUrl}
                  alt="Banner preview"
                  className="aspect-[16/9] w-full object-cover"
                />
              ) : (
                <div className="flex aspect-[16/9] items-center justify-center text-sm text-muted-foreground">
                  No banner uploaded
                </div>
              )}
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-primary">
              <Upload className="h-4 w-4" />
              {uploading ? "Uploading..." : "Upload banner"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void onUpload(file);
                }}
              />
            </label>
            <input type="hidden" {...register("banner_url")} />
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/admin/events")}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={pending}>
          {pending && <Loader2 className="h-4 w-4 animate-spin" />}
          {event ? "Save changes" : "Create event"}
        </Button>
      </div>
    </form>
  );
}
