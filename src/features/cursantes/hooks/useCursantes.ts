"use client";

import { useLoad } from "@/shared/hooks/useLoad";

import { useCallback, useRef, useState } from "react";
import { deleteCursante, listCursantes } from "@/features/cursantes/api";
import { Cursante } from "@/features/cursantes/model/types";
import { useDebounce } from "@/shared/hooks/useDebounce";

export function useCursantes() {
  const [cursantes, setCursantes] = useState<Cursante[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const debouncedSearch = useDebounce(search, 350);

  const requestId = useRef(0);
  const loadPage = useCallback(
    async (nextPage: number, nextPageSize: number, nextSearch: string) => {
      const current = ++requestId.current;
      setLoading(true);
      try {
        const data = await listCursantes(nextPage, nextPageSize, nextSearch);
        if (current !== requestId.current) return;
        setCursantes(data.cursantes);
        setTotal(data.total);
        setPage(nextPage);
        setPageSize(nextPageSize);
      } finally {
        if (current === requestId.current) setLoading(false);
      }
    },
    []
  );

  const refresh = useCallback(
    (nextPage = page, nextPageSize = pageSize) => loadPage(nextPage, nextPageSize, debouncedSearch),
    [loadPage, page, pageSize, debouncedSearch]
  );

  const removeCursante = useCallback(
    async (id: number) => {
      await deleteCursante(id);
      await refresh();
    },
    [refresh]
  );

  const loadSearch = useCallback(
    () => loadPage(1, pageSize, debouncedSearch),
    [loadPage, pageSize, debouncedSearch]
  );
  useLoad(loadSearch);

  return {
    cursantes,
    total,
    page,
    pageSize,
    search,
    loading,
    setSearch,
    refresh,
    removeCursante,
  };
}
