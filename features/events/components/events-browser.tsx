"use client";

import { useMemo, useState } from "react";
import { Calendar } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { Pagination } from "@/components/shared/pagination";
import { EventCard } from "@/features/events/components/event-card";
import {
  EventFilters,
  type EventFilterState,
} from "@/features/events/components/event-filters";
import { usePagination } from "@/hooks/use-pagination";
import type { Event } from "@/types";

const PAGE_SIZE = 9;

export function EventsBrowser({ events }: { events: Event[] }) {
  const [filters, setFilters] = useState<EventFilterState>({
    search: "",
    category: "all",
    availability: "all",
  });

  const filtered = useMemo(() => {
    return events.filter((event) => {
      const q = filters.search.toLowerCase();
      const matchesSearch =
        !q ||
        event.title.toLowerCase().includes(q) ||
        event.description.toLowerCase().includes(q) ||
        event.venue.toLowerCase().includes(q);
      const matchesCategory =
        filters.category === "all" || event.category === filters.category;
      const matchesAvailability =
        filters.availability === "all" ||
        (filters.availability === "available" &&
          event.seats_taken < event.capacity) ||
        (filters.availability === "full" &&
          event.seats_taken >= event.capacity);
      return matchesSearch && matchesCategory && matchesAvailability;
    });
  }, [events, filters]);

  const { page, totalPages, totalItems, pageItems, pageSize, setPage } =
    usePagination(filtered, PAGE_SIZE);

  return (
    <div className="space-y-6">
      <EventFilters
        value={filters}
        onChange={(next) => {
          setFilters(next);
          setPage(1);
        }}
      />

      {filtered.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No events found"
          description="Try adjusting your search or filters to find upcoming campus events."
        />
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {pageItems.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
          <Pagination
            page={page}
            totalPages={totalPages}
            totalItems={totalItems}
            pageSize={pageSize}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
