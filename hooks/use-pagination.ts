"use client";

import { useEffect, useMemo, useState } from "react";
import { paginateItems } from "@/components/shared/pagination";

export function usePagination<T>(items: T[], pageSize = 9) {
  const [page, setPage] = useState(1);

  const result = useMemo(
    () => paginateItems(items, page, pageSize),
    [items, page, pageSize]
  );

  useEffect(() => {
    if (page > result.totalPages) {
      setPage(result.totalPages);
    }
  }, [page, result.totalPages]);

  return {
    ...result,
    pageSize,
    setPage,
  };
}
