"use client";
import PageHeader from "@/shared/components/ui/PageHeader";
import DataTableCard from "@/shared/components/ui/DataTableCard";
import FilterBar from "@/shared/components/ui/FilterBar";
import SearchField from "@/shared/components/ui/SearchField";
import PersonOutline from "@mui/icons-material/PersonOutline";
import { normalizeSearch } from "@/shared/lib/normalizeSearch";

import { useMemo, useState } from "react";
import { Button, Stack } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import ConfirmDeleteDialog from "@/shared/components/ui/ConfirmDeleteDialog";
import { appToast } from "@/shared/lib/toast";
import { User, UsuarioFormDialog, UsuariosTable, useUsuarios } from "@/features/usuarios";

export default function UsuariosPage() {
  const { usuarios, loading, refresh, removeUsuario } = useUsuarios();
  const [selected, setSelected] = useState<User | null>(null);
  const [openForm, setOpenForm] = useState(false);
  const [openConfirm, setOpenConfirm] = useState(false);

  const handleCreate = () => {
    setSelected(null);
    setOpenForm(true);
  };

  const handleEdit = (usuario: User) => {
    setSelected(usuario);
    setOpenForm(true);
  };

  const handleDelete = (usuario: User) => {
    setSelected(usuario);
    setOpenConfirm(true);
  };

  const handleConfirmDelete = async () => {
    if (!selected) return;

    try {
      await removeUsuario(selected.id);
      appToast.success("Usuario eliminado con éxito");
    } catch {
      appToast.error();
    } finally {
      setOpenConfirm(false);
    }
  };

  const [search, setSearch] = useState("");
  const filtered = useMemo(() => {
    const query = normalizeSearch(search);
    if (!query) return usuarios;
    return usuarios.filter((usuario) =>
      normalizeSearch(
        [
          usuario.nombre,
          usuario.apellido,
          usuario.dni,
          usuario.email,
          usuario.instituto?.nombre,
          ...(usuario.institutosAdicionales??[]).map(i=>i.nombre),
        ].join(" ")
      ).includes(query)
    );
  }, [usuarios, search]);
  return (
    <Stack spacing={2}>
      <PageHeader
        icon={<PersonOutline sx={{ fontSize: 28 }} />}
        title="Usuarios"
        description="Administrá las cuentas, los roles y los institutos asignados."
        actions={
          <Stack direction="row" flexWrap="wrap" gap={1}>
          <Button href="/gestion/seguimiento" variant="outlined">Seguimiento</Button>
          <Button
            variant="contained"
            disableElevation
            sx={{ minHeight: 40 }}
            startIcon={<AddIcon />}
            onClick={handleCreate}
          >
            Crear usuario
          </Button>
          </Stack>
        }
      />
      <DataTableCard
        empty={
          !loading &&
          filtered.length === 0 && {
            title: "Todavía no hay usuarios",
            filtered: !!search,
            action: { label: "Crear usuario", onClick: handleCreate },
          }
        }
        filters={
          <FilterBar
            summary={
              loading
                ? "Cargando…"
                : filtered.length === 1
                  ? "1 usuario"
                  : `${filtered.length} usuarios`
            }
            onReset={search ? () => setSearch("") : undefined}
          >
            <SearchField
              placeholder="Buscar por nombre, DNI, correo o instituto"
              value={search}
              onChange={setSearch}
            />
          </FilterBar>
        }
      >
        <UsuariosTable
          data={filtered}
          loading={loading}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </DataTableCard>
      <UsuarioFormDialog
        open={openForm}
        onClose={() => setOpenForm(false)}
        user={selected}
        onSaved={refresh}
      />
      <ConfirmDeleteDialog
        open={openConfirm}
        onClose={() => setOpenConfirm(false)}
        onConfirm={handleConfirmDelete}
        title="Confirmar eliminación"
        message="¿Estás seguro de que querés eliminar al usuario"
        highlightText={`${selected?.nombre ?? ""} ${selected?.apellido ?? ""}`}
        confirmLabel="Eliminar"
        confirmColor="error"
      />
    </Stack>
  );
}
