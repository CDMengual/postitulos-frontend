"use client";

import { useEffect, useState } from "react";
import { Autocomplete, TextField } from "@mui/material";
import { listDistritos } from "@/features/institutos/api/listDistritos";
import type { Distrito } from "@/features/institutos/model/types";

export default function DistritoCursante({ value, onChange }: {
  value?: number | null;
  onChange: (id: number | null) => void;
}) {
  const [options, setOptions] = useState<Distrito[]>();
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    listDistritos().then(rows => {
      if (active) setOptions([...rows].sort((a,b) => a.nombre.localeCompare(b.nombre,"es")));
    }).catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, []);
  return <Autocomplete
    options={options ?? []}
    value={options?.find(d => d.id === value) ?? null}
    onChange={(_, distrito) => onChange(distrito?.id ?? null)}
    getOptionLabel={d => d.nombre}
    loading={!options && !error}
    loadingText="Cargando distritos…"
    noOptionsText="Sin coincidencias"
    clearText="Quitar distrito"
    renderInput={params => <TextField {...params} label="Distrito (opcional)"
      helperText={error ? "No se pudieron cargar los distritos. Podés continuar sin elegir uno." : undefined} />}
  />;
}
