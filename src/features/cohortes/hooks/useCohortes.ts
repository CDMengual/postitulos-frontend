"use client";

import { useCallback, useEffect, useState } from "react";
import { deleteCohorte, listCohortes, ListCohortesFilters } from "@/features/cohortes/api";
import { Cohorte } from "@/features/cohortes/model/types";

export function useCohortes(filters?: ListCohortesFilters) {
  const { estado } = filters ?? {};
  const [cohortes, setCohortes] = useState<Cohorte[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const nextCohortes = await listCohortes({ estado });
      setCohortes(nextCohortes);
    } finally {
      setLoading(false);
    }
  }, [estado]);

  const removeCohorte = useCallback(
    async (id: number) => {
      await deleteCohorte(id);
      await refresh();
    },
    [refresh]
  );

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return {
    cohortes,
    loading,
    refresh,
    removeCohorte,
  };
}
