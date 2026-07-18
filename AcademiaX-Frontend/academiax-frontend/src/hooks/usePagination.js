import { useMemo, useState, useEffect } from 'react';

/**
 * Slices a full array into pages for client-side pagination
 * (used since the backend list endpoints return complete,
 * already-filtered arrays rather than paged responses).
 */
export function usePagination(items = [], pageSize = 10) {
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));

  // Reset to page 1 whenever the underlying dataset changes (e.g. new filter/search)
  useEffect(() => {
    setPage(1);
  }, [items.length]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [totalPages, page]);

  const pageItems = useMemo(() => {
    const start = (page - 1) * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, page, pageSize]);

  return { page, setPage, totalPages, pageItems, total: items.length };
}
