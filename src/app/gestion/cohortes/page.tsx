"use client";
import PageHeader from "@/shared/components/ui/PageHeader";
import DataTableCard from "@/shared/components/ui/DataTableCard";
import FilterBar from "@/shared/components/ui/FilterBar";
import SearchField from "@/shared/components/ui/SearchField";
import CalendarMonthOutlined from "@mui/icons-material/CalendarMonthOutlined";
import { normalizeSearch } from "@/shared/lib/normalizeSearch";

import { updateCohorteEstado } from "@/features/cohortes/api";
import { useCallback, useMemo, useState } from "react";
import { Button, FormControl, InputLabel, MenuItem, Select, Stack } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import ConfirmDialog from "@/shared/components/ui/ConfirmDeleteDialog";
import { appToast } from "@/shared/lib/toast";
import { getEstadoCohorteMeta } from "@/constants/pillColor";
import { Cohorte, CohorteFormDialog, CohortesTable, useCohortes } from "@/features/cohortes";

const ESTADO_COHORTE_FILTER_OPTIONS = [
  "INSCRIPCION",
  "ACTIVA",
  "INACTIVA",
  "FINALIZADA",
  "CANCELADA",
] as const;

export default function CohortesPage() {
  const [selected, setSelected] = useState<Cohorte | null>(null);
  const [openForm, setOpenForm] = useState(false);
  const [openConfirm, setOpenConfirm] = useState(false);
  const [estadoFilter, setEstadoFilter] = useState("DEFAULT");
  const { cohortes, loading, refresh, removeCohorte } = useCohortes({ estado: estadoFilter });

  const handleCreate = () => {
    setSelected(null);
    setOpenForm(true);
  };

  const handleEdit = (cohorte: Cohorte) => {
    setSelected(cohorte);
    setOpenForm(true);
  };

  const handleDelete = (cohorte: Cohorte) => {
    setSelected(cohorte);
    setOpenConfirm(true);
  };

  const handleConfirmDelete = async () => {
    if (!selected) return;

    try {
      await removeCohorte(selected.id);
      appToast.success("Cohorte eliminada con exito");
      setSelected(null);
    } catch {
      appToast.error("No se pudo eliminar la cohorte");
    } finally {
      setOpenConfirm(false);
    }
  };

  const estadoOptions = useMemo(
    () =>
      [...ESTADO_COHORTE_FILTER_OPTIONS].sort((a, b) =>
        getEstadoCohorteMeta(a).label.localeCompare(getEstadoCohorteMeta(b).label)
      ),
    []
  );

  const handleEstadoChange = useCallback(
    async (id: number, estado: string) => {
      try {
        await updateCohorteEstado(id, estado);
      } catch {
        appToast.error("No se pudo cambiar el estado de la cohorte.");
        return;
      }
      try {
        await refresh();
      } catch {
        appToast.error("El estado se guardó, pero no se pudo actualizar el listado.");
      }
    },
    [refresh]
  );

  const [search, setSearch] = useState("");
  const filtered = useMemo(() => {
    const query = normalizeSearch(search);
    if (!query) return cohortes;
    return cohortes.filter((cohorte) =>
      normalizeSearch(
        [cohorte.nombre, cohorte.anio, cohorte.postitulo?.nombre, cohorte.postitulo?.codigo].join(
          " "
        )
      ).includes(query)
    );
  }, [cohortes, search]);
  return (
    <Stack spacing={2}>
      <PageHeader
        icon={<CalendarMonthOutlined sx={{ fontSize: 28 }} />}
        title="Cohortes"
        description="Organizá las ediciones, las fechas y los cupos de cada postítulo."
        actions={
          <Button
            variant="contained"
            disableElevation
            sx={{ minHeight: 40 }}
            startIcon={<AddIcon />}
            onClick={handleCreate}
          >
            Crear cohorte
          </Button>
        }
      />
      <DataTableCard
        empty={
          !loading &&
          filtered.length === 0 && {
            title: "No hay cohortes en inscripción ni activas",
            filtered: !!search || estadoFilter !== "DEFAULT",
            action: { label: "Crear cohorte", onClick: handleCreate },
          }
        }
        filters={
          <FilterBar
            summary={
              loading
                ? "Cargando…"
                : filtered.length === 1
                  ? "1 cohorte"
                  : `${filtered.length} cohortes`
            }
            onReset={
              search || estadoFilter !== "DEFAULT"
                ? () => {
                    setSearch("");
                    setEstadoFilter("DEFAULT");
                  }
                : undefined
            }
          >
            <SearchField
              placeholder="Buscar por cohorte, año o postítulo"
              value={search}
              onChange={setSearch}
            />
            <FormControl size="small" sx={{ flex: "1 1 240px", minWidth: 0 }}>
              <InputLabel id="cohortes-estado-filter-label">Estado</InputLabel>
              <Select
                labelId="cohortes-estado-filter-label"
                label="Estado"
                value={estadoFilter}
                onChange={(event) => setEstadoFilter(event.target.value)}
              >
                <MenuItem value="DEFAULT">En inscripción y activas</MenuItem>
                <MenuItem value="ALL">Todos</MenuItem>
                {estadoOptions.map((estado) => (
                  <MenuItem key={estado} value={estado}>
                    {getEstadoCohorteMeta(estado).label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </FilterBar>
        }
      >
        <CohortesTable
          onEstadoChange={handleEstadoChange}
          loading={loading}
          data={filtered}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </DataTableCard>

      <CohorteFormDialog
        open={openForm}
        onClose={() => setOpenForm(false)}
        onSaved={() => {
          setOpenForm(false);
          void refresh();
        }}
        cohorte={selected}
      />

      <ConfirmDialog
        open={openConfirm}
        onClose={() => setOpenConfirm(false)}
        onConfirm={handleConfirmDelete}
        title="Confirmar eliminacion"
        message="Estas seguro de que queres eliminar la cohorte"
        highlightText={selected?.nombre}
        confirmLabel="Eliminar"
        confirmColor="error"
      />
    </Stack>
  );
}
