"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteEventAction } from "@/actions/events";
import { Pagination } from "@/components/shared/pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { usePagination } from "@/hooks/use-pagination";
import { formatDateTime, formatEventPrice } from "@/lib/utils";
import type { Event } from "@/types";

const PAGE_SIZE = 10;

export function AdminEventsTable({ events }: { events: Event[] }) {
  const router = useRouter();
  const { page, totalPages, totalItems, pageItems, pageSize, setPage } =
    usePagination(events, PAGE_SIZE);

  const onDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    const result = await deleteEventAction(id);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success("Event deleted");
    router.refresh();
  };

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead className="border-b border-border bg-muted/50">
            <tr>
              <th className="px-4 py-3 font-medium">Event</th>
              <th className="px-4 py-3 font-medium">Schedule</th>
              <th className="px-4 py-3 font-medium">Fee</th>
              <th className="px-4 py-3 font-medium">Seats</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((event) => (
              <tr
                key={event.id}
                className="border-b border-border last:border-0"
              >
                <td className="px-4 py-3">
                  <p className="font-medium">{event.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {event.category}
                  </p>
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {formatDateTime(event.starts_at)}
                </td>
                <td className="px-4 py-3">{formatEventPrice(event)}</td>
                <td className="px-4 py-3">
                  {event.seats_taken}/{event.capacity}
                </td>
                <td className="px-4 py-3">
                  <Badge
                    variant={
                      event.status === "published"
                        ? "success"
                        : event.status === "cancelled"
                          ? "danger"
                          : "secondary"
                    }
                  >
                    {event.status}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/admin/events/${event.id}/edit`}>
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Link>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onDelete(event.id, event.title)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {events.length === 0 && (
          <div className="p-8 text-center text-sm text-muted-foreground">
            No events yet.{" "}
            <Link
              href="/admin/events/new"
              className="text-primary hover:underline"
            >
              Create one
            </Link>
          </div>
        )}
      </div>

      <Pagination
        page={page}
        totalPages={totalPages}
        totalItems={totalItems}
        pageSize={pageSize}
        onPageChange={setPage}
      />
    </div>
  );
}

export function CreateEventButton() {
  return (
    <Button asChild>
      <Link href="/admin/events/new">
        <Plus className="h-4 w-4" />
        Create event
      </Link>
    </Button>
  );
}
