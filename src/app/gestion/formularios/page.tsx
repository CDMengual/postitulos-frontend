"use client";
import { useRouter } from "next/navigation";
import PageHeader from "@/shared/components/ui/PageHeader";
import DataTableCard from "@/shared/components/ui/DataTableCard";
import FilterBar from "@/shared/components/ui/FilterBar";
import SearchField from "@/shared/components/ui/SearchField";
import DescriptionOutlined from "@mui/icons-material/DescriptionOutlined";
import { normalizeSearch } from "@/shared/lib/normalizeSearch";

import { useMemo, useState } from "react";
import { Button, LinearProgress, Stack } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import ConfirmDialog from "@/shared/components/ui/ConfirmDeleteDialog";
import { Formulario, FormulariosCard, useFormularios } from "@/features/formularios";
import ContentLoading from "@/shared/components/ui/ContentLoading";
import { appToast } from "@/shared/lib/toast";

export default function FormulariosPage() {
  const router = useRouter();
  const { formularios, loading, removeFormulario } = useFormularios();
  const [selected, setSelected] = useState<Formulario | null>(null);
  const [openConfirm, setOpenConfirm] = useState(false);

  const handleDelete = (formulario: Formulario) => {
    setSelected(formulario);
    setOpenConfirm(true);
  };

  const handleConfirmDelete = async () => {
    if (!selected) return;

    try {
      await removeFormulario(selected.id);
      appToast.success("Formulario eliminado con exito");
      setSelected(null);
    } catch {
      appToast.error("No se pudo eliminar el formulario");
    } finally {
      setOpenConfirm(false);
    }
  };

  const [search, setSearch] = useState("");
  const filtered = useMemo(() => {
    const query = normalizeSearch(search);
    if (!query) return formularios;
    return formularios.filter((formulario) =>
      normalizeSearch([formulario.nombre, formulario.descripcion].join(" ")).includes(query)
    );
  }, [formularios, search]);
  return (
    <Stack spacing={2}>
      <PageHeader
        icon={<DescriptionOutlined sx={{ fontSize: 28 }} />}
        title="Formularios"
        description="Consultá y organizá los formularios de inscripción."
        actions={
          <Button
            variant="contained"
            disableElevation
            sx={{ minHeight: 40 }}
            startIcon={<AddIcon />}
            onClick={() => router.push("/gestion/formularios/nuevo")}
          >
            Crear formulario
          </Button>
        }
      />
      <DataTableCard
        empty={
          !loading &&
          filtered.length === 0 && { title: "Todavía no hay formularios", filtered: !!search }
        }
        filters={
          <FilterBar
            summary={
              loading
                ? "Cargando…"
                : filtered.length === 1
                  ? "1 formulario"
                  : `${filtered.length} formularios`
            }
            onReset={search ? () => setSearch("") : undefined}
          >
            <SearchField
              placeholder="Buscar por nombre o descripción"
              value={search}
              onChange={setSearch}
            />
          </FilterBar>
        }
      />
      {loading && formularios.length > 0 && (
        <LinearProgress aria-label="Actualizando formularios" />
      )}
      {loading && filtered.length === 0 ? (
        <ContentLoading variant="list" label="Cargando formularios" />
      ) : (
        filtered.length > 0 && (
          <FormulariosCard
            data={filtered}
            onEdit={(source, copia) =>
              router.push(`/gestion/formularios/${source.id}/${copia ? "duplicar" : "editar"}`)
            }
            onDelete={handleDelete}
          />
        )
      )}

      <ConfirmDialog
        open={openConfirm}
        onClose={() => setOpenConfirm(false)}
        onConfirm={handleConfirmDelete}
        title="Confirmar eliminacion"
        message="Estas seguro de que queres eliminar el formulario"
        highlightText={selected?.nombre}
        confirmLabel="Eliminar"
        confirmColor="error"
      />
    </Stack>
  );
}
