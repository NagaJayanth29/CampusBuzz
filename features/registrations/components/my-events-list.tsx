"use client";

import { Ticket } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { Pagination } from "@/components/shared/pagination";
import { RegistrationQRCard } from "@/features/registrations/components/registration-qr-card";
import { usePagination } from "@/hooks/use-pagination";
import type { Registration } from "@/types";

const PAGE_SIZE = 6;

export function MyEventsList({
  registrations,
}: {
  registrations: Registration[];
}) {
  const { page, totalPages, totalItems, pageItems, pageSize, setPage } =
    usePagination(registrations, PAGE_SIZE);

  if (registrations.length === 0) {
    return (
      <EmptyState
        icon={Ticket}
        title="No registrations yet"
        description="Browse campus events and reserve your seat in one tap."
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        {pageItems.map((reg) => (
          <RegistrationQRCard key={reg.id} registration={reg} />
        ))}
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
