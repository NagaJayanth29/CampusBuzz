"use client";

import { Megaphone } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { Pagination } from "@/components/shared/pagination";
import {
  PriorityBadge,
  getPriorityStyles,
} from "@/components/shared/priority-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { usePagination } from "@/hooks/use-pagination";
import { cn, formatDate } from "@/lib/utils";
import type { Announcement } from "@/types";

const PAGE_SIZE = 5;

export function AnnouncementsList({
  announcements,
}: {
  announcements: Announcement[];
}) {
  const { page, totalPages, totalItems, pageItems, pageSize, setPage } =
    usePagination(announcements, PAGE_SIZE);

  if (announcements.length === 0) {
    return (
      <EmptyState
        icon={Megaphone}
        title="No announcements"
        description="Check back soon for campus news and updates."
      />
    );
  }

  return (
    <div className="space-y-4">
      {pageItems.map((item) => {
        const style = getPriorityStyles(item.priority);
        return (
          <Card
            key={item.id}
            className={cn(
              "overflow-hidden border-l-4 bg-card",
              style.bar
            )}
          >
            <CardHeader className="pb-2">
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle className="text-lg">{item.title}</CardTitle>
                <PriorityBadge priority={item.priority} />
              </div>
              <p className="text-xs text-muted-foreground">
                {item.published_at ? formatDate(item.published_at) : ""}
              </p>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                {item.content}
              </p>
            </CardContent>
          </Card>
        );
      })}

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
