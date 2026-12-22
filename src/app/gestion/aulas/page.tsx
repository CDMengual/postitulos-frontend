"use client";

import { useMemo, useState } from "react";
import { normalizeSearch } from "@/shared/lib/normalizeSearch";
import { Button, FormControl, InputLabel, MenuItem, Select, Stack } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import CoPresentOutlined from "@mui/icons-material/CoPresentOutlined";
import PageHeader from "@/shared/components/ui/PageHeader";
import DataTableCard from "@/shared/components/ui/DataTableCard";
import FilterBar from "@/shared/components/ui/FilterBar";
import SearchField from "@/shared/components/ui/SearchField";
import ConfirmDialog from "@/shared/components/ui/ConfirmDeleteDialog";
import { useUserContext } from "@/shared/components/providers/UserProvider";
import { getEstadoCohorteMeta } from "@/constants/pillColor";
import { appToast } from "@/shared/lib/toast";
import { Aula, AulaFormDialog, AulasTable, useAulas } from "@/features/aulas";

const ESTADO_COHORTE_FILTER_OPTIONS = [
  "INSCRIPCION",
  "ACTIVA",
  "FINALIZADA",
  "INACTIVA",
  "CANCELADA",
] as const;

export default function AulasPage() {
  const { user } = useUserContext();
  const [selected, setSelected] = useState<Aula | null>(null);
  const [openForm, setOpenForm] = useState(false);
  const [openConfirm, setOpenConfirm] = useState(false);
  const [estadoFilter, setEstadoFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [postituloFilter, setPostituloFilter] = useState("");
  const { aulas, postitulos, loading, refresh, removeAula } = useAulas({
    estado: estadoFilter,
    postituloId: postituloFilter,
  });

  const isAdmin = user?.rol === "ADMIN";
  const hasFilters = search !== "" || estadoFilter !== "ALL" || postituloFilter !== "";
  const visibleAulas = useMemo(() => {
    const query = normalizeSearch(search.trim());
    if (!query) return aulas;
    return aulas.filter((aula) => {
      const { postitulo } = aula.cohorte;
      const fields = [aula.codigo, aula.nombre, postitulo.nombre, postitulo.codigo];
      if (isAdmin) {
        aula.referentes?.forEach(({ nombre, apellido }) => fields.push(nombre + " " + apellido));
      }
      return normalizeSearch(fields.join(" ")).includes(query);
    });
  }, [aulas, search, isAdmin]);

  const resetFilters = () => {
    setSearch("");
    setEstadoFilter("ALL");
    setPostituloFilter("");
  };

  const handleCreate = () => {
    setSelected(null);
    setOpenForm(true);
  };

  const handleDelete = (aula: Aula) => {
    setSelected(aula);
    setOpenConfirm(true);
  };

  const handleConfirmDelete = async () => {
    if (!selected) return;

    try {
      await removeAula(selected.id);
      appToast.success("Aula eliminada");
    } catch {
      appToast.error();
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

  const postituloOptions = useMemo(
    () =>
      [...postitulos].sort((a, b) =>
        `${a.nombre} ${a.codigo ?? ""}`.localeCompare(`${b.nombre} ${b.codigo ?? ""}`)
      ),
    [postitulos]
  );

  return (
    <Stack spacing={2}>
      <PageHeader
        icon={<CoPresentOutlined sx={{ fontSize: 28 }} />}
        title="Aulas"
        description={
          isAdmin
            ? "Gestioná las aulas, sus referentes y cursantes."
            : "Consultá tus aulas y sus cursantes."
        }
        actions={
          isAdmin && (
            <Button
              variant="contained"
              disableElevation
              sx={{ minHeight: 40 }}
              startIcon={<AddIcon />}
              onClick={handleCreate}
            >
              Crear aula
            </Button>
          )
        }
      />
      <DataTableCard
        empty={
          !loading &&
          visibleAulas.length === 0 && {
            title: "Todavía no hay aulas",
            filtered: hasFilters,
            action: isAdmin ? { label: "Crear aula", onClick: handleCreate } : undefined,
          }
        }
        filters={
          <FilterBar
            summary={
              loading
                ? "Cargando aulas…"
                : visibleAulas.length === 1
                  ? "1 aula encontrada"
                  : `${visibleAulas.length} aulas encontradas`
            }
            onReset={hasFilters ? resetFilters : undefined}
          >
            <SearchField
              placeholder={
                isAdmin
                  ? "Buscar por código, postítulo o referente"
                  : "Buscar por código o postítulo"
              }
              value={search}
              onChange={setSearch}
            />
            <FormControl size="small" sx={{ flex: "1 1 160px", minWidth: 0 }}>
              <InputLabel id="aulas-estado-filter-label">Estado</InputLabel>
              <Select
                labelId="aulas-estado-filter-label"
                label="Estado"
                value={estadoFilter}
                onChange={(event) => setEstadoFilter(event.target.value)}
              >
                <MenuItem value="ALL">Todos</MenuItem>
                {estadoOptions.map((estado) => (
                  <MenuItem key={estado} value={estado}>
                    {getEstadoCohorteMeta(estado).label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small" sx={{ flex: "2 1 240px", minWidth: 0 }}>
              <InputLabel shrink id="aulas-postitulo-filter-label">
                Postítulo
              </InputLabel>
              <Select
                labelId="aulas-postitulo-filter-label"
                label="Postítulo"
                displayEmpty
                value={postituloFilter}
                onChange={(event) => setPostituloFilter(event.target.value)}
              >
                <MenuItem value="">Todos</MenuItem>
                {postituloOptions.map((postitulo) => (
                  <MenuItem key={postitulo.id} value={String(postitulo.id)}>
                    {postitulo.nombre} ({postitulo.codigo})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </FilterBar>
        }
      >
        <AulasTable loading={loading} data={visibleAulas} onDelete={handleDelete} />
      </DataTableCard>

      <AulaFormDialog
        open={openForm}
        onClose={() => setOpenForm(false)}
        onSaved={() => {
          setOpenForm(false);
          void refresh();
        }}
      />

      <ConfirmDialog
        open={openConfirm}
        onClose={() => setOpenConfirm(false)}
        onConfirm={handleConfirmDelete}
        title="Confirmar eliminacion"
        message="Estas seguro de que queres eliminar el aula"
        highlightText={selected?.nombre}
        confirmLabel="Eliminar"
        confirmColor="error"
      />
    </Stack>
  );
}
