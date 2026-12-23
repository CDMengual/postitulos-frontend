"use client";
import PageHeader from "@/shared/components/ui/PageHeader";
import DataTableCard from "@/shared/components/ui/DataTableCard";
import FilterBar from "@/shared/components/ui/FilterBar";
import SearchField from "@/shared/components/ui/SearchField";
import DomainOutlined from "@mui/icons-material/DomainOutlined";
import { normalizeSearch } from "@/shared/lib/normalizeSearch";

import { useMemo, useState } from "react";
import AddIcon from "@mui/icons-material/Add";
import { Button, Stack } from "@mui/material";
import {
  EditableInstituto,
  InstitutoFormDialog,
  InstitutosTable,
  useInstitutos,
} from "@/features/institutos";
import ConfirmDeleteDialog from "@/shared/components/ui/ConfirmDeleteDialog";
import { appToast } from "@/shared/lib/toast";

export default function InstitutosPage() {
  const [selected, setSelected] = useState<EditableInstituto | null>(null);
  const [openForm, setOpenForm] = useState(false);
  const [openConfirm, setOpenConfirm] = useState(false);
  const { institutos, loading, refresh, removeInstituto, getEditableInstituto } = useInstitutos();

  const handleCreate = () => {
    setSelected(null);
    setOpenForm(true);
  };

  const handleEdit = async (instituto: EditableInstituto) => {
    const editableInstituto = await getEditableInstituto(instituto);
    setSelected(editableInstituto);
    setOpenForm(true);
  };

  const handleDelete = (instituto: EditableInstituto) => {
    setSelected(instituto);
    setOpenConfirm(true);
  };

  const handleConfirmDelete = async () => {
    if (!selected) return;

    try {
      await removeInstituto(selected.id);
      appToast.success("Instituto borrado con exito");
    } catch {
      appToast.error();
    } finally {
      setOpenConfirm(false);
    }
  };

  const [search, setSearch] = useState("");
  const filtered = useMemo(() => {
    const query = normalizeSearch(search);
    if (!query) return institutos;
    return institutos.filter((instituto) =>
      normalizeSearch(
        [instituto.nombre, instituto.distritoNombre, instituto.regionId,...(instituto.referentes??[]).map(r=>r.nombre+" "+r.apellido)].join(" ")
      ).includes(query)
    );
  }, [institutos, search]);
  return (
    <Stack spacing={2}>
      <PageHeader
        icon={<DomainOutlined sx={{ fontSize: 28 }} />}
        title="Institutos"
        description="Gestioná los institutos participantes y su ubicación."
        actions={
          <Button
            variant="contained"
            disableElevation
            sx={{ minHeight: 40 }}
            startIcon={<AddIcon />}
            onClick={handleCreate}
          >
            Crear instituto
          </Button>
        }
      />
      <DataTableCard
        empty={
          !loading &&
          filtered.length === 0 && {
            title: "Todavía no hay institutos",
            filtered: !!search,
            action: { label: "Crear instituto", onClick: handleCreate },
          }
        }
        filters={
          <FilterBar
            summary={
              loading
                ? "Cargando…"
                : filtered.length === 1
                  ? "1 instituto"
                  : `${filtered.length} institutos`
            }
            onReset={search ? () => setSearch("") : undefined}
          >
            <SearchField
              placeholder="Buscar por instituto, referente, distrito o región"
              value={search}
              onChange={setSearch}
            />
          </FilterBar>
        }
      >
        <InstitutosTable
          data={filtered}
          loading={loading}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </DataTableCard>

      <InstitutoFormDialog
        open={openForm}
        onClose={() => setOpenForm(false)}
        instituto={selected}
        onSaved={() => {
          setOpenForm(false);
          void refresh();
        }}
      />

      <ConfirmDeleteDialog
        open={openConfirm}
        onClose={() => setOpenConfirm(false)}
        onConfirm={handleConfirmDelete}
        title="Confirmar eliminacion"
        message="Estas seguro de que queres eliminar el instituto"
        highlightText={selected?.nombre}
        confirmLabel="Eliminar"
        confirmColor="error"
      />
    </Stack>
  );
}
