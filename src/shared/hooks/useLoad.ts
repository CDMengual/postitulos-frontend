"use client";

import { useEffect } from "react";
import { appToast } from "@/shared/lib/toast";

// Pasar una funci?n estable que cambie solo al cambiar los filtros de la consulta.
export function useLoad(load: () => Promise<unknown>) {
  useEffect(() => {
    let active = true;
    async function run() {
      // Evita iniciar una consulta si React ya desmont? o reemplaz? este efecto.
      await Promise.resolve();
      if (!active) return;
      try {
        await load();
      } catch {
        if (active) appToast.error("No se pudieron cargar los datos");
      }
    }
    void run();
    return () => { active = false; };
  }, [load]);
}
