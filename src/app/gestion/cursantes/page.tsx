"use client";
import PageHeader from "@/shared/components/ui/PageHeader";
import DataTableCard from "@/shared/components/ui/DataTableCard";
import FilterBar from "@/shared/components/ui/FilterBar";
import SearchField from "@/shared/components/ui/SearchField";
import GroupsOutlined from "@mui/icons-material/GroupsOutlined";

import { useState } from "react";
import { Button, Stack } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import ConfirmDeleteDialog from "@/shared/components/ui/ConfirmDeleteDialog";
import { appToast } from "@/shared/lib/toast";
import { Cursante, CursanteFormDialog, CursantesTable, useCursantes } from "@/features/cursantes";

export default function CursantesPage() {
  const { cursantes, total, page, pageSize, search, loading, setSearch, refresh, removeCursante } =
    useCursantes();
  const [selected, setSelected] = useState<Cursante | null>(null);
  const [openForm, setOpenForm] = useState(false);
  const [openConfirm, setOpenConfirm] = useState(false);

  const handleCreate = () => {
    setSelected(null);
    setOpenForm(true);
  };

  const handleEdit = (cursante: Cursante) => {
    setSelected(cursante);
    setOpenForm(true);
  };

  const handleDelete = (cursante: Cursante) => {
    setSelected(cursante);
    setOpenConfirm(true);
  };

  const handleConfirmDelete = async () => {
    if (!selected) return;

    try {
      await removeCursante(selected.id);
      appToast.success("Cursante eliminado correctamente");
    } catch {
      appToast.error();
    } finally {
      setOpenConfirm(false);
      setSelected(null);
    }
  };

  const handleFormSaved = async () => {
    setOpenForm(false);
    await refresh();
  };

  return (
    <Stack spacing={2}>
      <PageHeader
        icon={<GroupsOutlined sx={{ fontSize: 28 }} />}
        title="Cursantes"
        description="Consultá los datos y las trayectorias de los cursantes."
        actions={
          <Button
            variant="contained"
            disableElevation
            sx={{ minHeight: 40 }}
            startIcon={<AddIcon />}
            onClick={handleCreate}
          >
            Crear cursante
          </Button>
        }
      />
      <DataTableCard
        empty={
          !loading &&
          total === 0 && {
            title: "Todavía no hay cursantes",
            filtered: !!search,
            action: { label: "Crear cursante", onClick: handleCreate },
          }
        }
        filters={
          <FilterBar
            summary={loading ? "Cargando…" : total === 1 ? "1 cursante" : `${total} cursantes`}
            onReset={search ? () => setSearch("") : undefined}
          >
            <SearchField
              placeholder="Buscar por nombre, apellido, correo o DNI"
              value={search}
              onChange={setSearch}
            />
          </FilterBar>
        }
      >
        <CursantesTable
          data={cursantes}
          total={total}
          page={page}
          pageSize={pageSize}
          loading={loading}
          onPageChange={(nextPage, nextPageSize) => void refresh(nextPage, nextPageSize)}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </DataTableCard>

      <CursanteFormDialog
        open={openForm}
        onClose={() => {
          setOpenForm(false);
          setSelected(null);
        }}
        onSaved={() => void handleFormSaved()}
        cursante={selected}
      />

      <ConfirmDeleteDialog
        open={openConfirm}
        onClose={() => {
          setOpenConfirm(false);
          setSelected(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Confirmar eliminacion"
        message="Estas seguro de que queres eliminar al cursante"
        highlightText={selected ? `${selected.nombre} ${selected.apellido}` : ""}
        confirmLabel="Eliminar"
        confirmColor="error"
      />
    </Stack>
  );
}
