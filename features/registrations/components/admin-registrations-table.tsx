"use client";

import { Pagination } from "@/components/shared/pagination";
import { Badge } from "@/components/ui/badge";
import { usePagination } from "@/hooks/use-pagination";
import { formatDateTime } from "@/lib/utils";
import type { Registration } from "@/types";

const PAGE_SIZE = 10;

export function AdminRegistrationsTable({
  registrations,
}: {
  registrations: Registration[];
}) {
  const { page, totalPages, totalItems, pageItems, pageSize, setPage } =
    usePagination(registrations, PAGE_SIZE);

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead className="border-b border-border bg-muted/50">
            <tr>
              <th className="px-4 py-3 font-medium">Student</th>
              <th className="px-4 py-3 font-medium">Event</th>
              <th className="px-4 py-3 font-medium">Registered</th>
              <th className="px-4 py-3 font-medium">QR</th>
              <th className="px-4 py-3 font-medium">Payment</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((reg) => (
              <tr
                key={reg.id}
                className="border-b border-border last:border-0"
              >
                <td className="px-4 py-3">
                  <p className="font-medium">
                    {reg.profile?.full_name ?? "Student"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {reg.profile?.email}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <p>{reg.event?.title ?? reg.event_id}</p>
                  <p className="text-xs text-muted-foreground">
                    {reg.event?.starts_at
                      ? formatDateTime(reg.event.starts_at)
                      : ""}
                  </p>
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {formatDateTime(reg.registered_at)}
                </td>
                <td className="px-4 py-3 font-mono text-xs">{reg.qr_code}</td>
                <td className="px-4 py-3">
                  <Badge
                    variant={
                      reg.payment_status === "paid"
                        ? "success"
                        : reg.payment_status === "pending"
                          ? "warning"
                          : "secondary"
                    }
                  >
                    {reg.payment_status === "paid"
                      ? "Paid"
                      : reg.payment_status === "pending"
                        ? "Pending"
                        : "Free"}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <Badge
                    variant={
                      reg.status === "registered"
                        ? "success"
                        : reg.status === "cancelled"
                          ? "danger"
                          : "secondary"
                    }
                  >
                    {reg.status}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {registrations.length === 0 && (
          <div className="p-8 text-center text-sm text-muted-foreground">
            No registrations yet.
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
