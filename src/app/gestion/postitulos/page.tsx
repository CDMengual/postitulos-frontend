"use client";
import ActionIconButton from "@/shared/components/ui/ActionIconButton";
import PageHeader from "@/shared/components/ui/PageHeader";
import DataTableCard from "@/shared/components/ui/DataTableCard";
import FilterBar from "@/shared/components/ui/FilterBar";
import SearchField from "@/shared/components/ui/SearchField";
import SchoolOutlined from "@mui/icons-material/SchoolOutlined";
import { normalizeSearch } from "@/shared/lib/normalizeSearch";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import VisibilityIcon from "@mui/icons-material/Visibility";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  LinearProgress,
  Menu,
  MenuItem,
  Stack,
  Typography,
} from "@mui/material";
import { getPostituloTypeMeta } from "@/constants/pillColor";
import { Postitulo, PostituloFormDialog, usePostitulos } from "@/features/postitulos";
import { useUserContext } from "@/shared/components/providers/UserProvider";
import ConfirmDeleteDialog from "@/shared/components/ui/ConfirmDeleteDialog";
import Pill from "@/shared/components/ui/Pill";
import { PostituloDocumentLink } from "@/features/postitulos/components/PostituloDocuments";
import ContentLoading from "@/shared/components/ui/ContentLoading";
import { appToast } from "@/shared/lib/toast";

export default function PostitulosPage() {
  const router = useRouter();
  const { user } = useUserContext();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [menuPostitulo, setMenuPostitulo] = useState<Postitulo | null>(null);
  const [openForm, setOpenForm] = useState(false);
  const [openConfirm, setOpenConfirm] = useState(false);
  const [selectedPostitulo, setSelectedPostitulo] = useState<Postitulo | null>(null);
  const { postitulos, loading, refresh, removePostitulo } = usePostitulos();
  const openMenu = Boolean(anchorEl);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, postitulo: Postitulo) => {
    setAnchorEl(event.currentTarget);
    setMenuPostitulo(postitulo);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setMenuPostitulo(null);
  };

  const handleView = () => {
    if (menuPostitulo) {
      router.push(`/gestion/postitulos/${menuPostitulo.id}`);
    }
    handleMenuClose();
  };

  const handleDelete = (postitulo: Postitulo) => {
    setSelectedPostitulo(postitulo);
    setOpenConfirm(true);
    handleMenuClose();
  };

  const handleConfirmDelete = async () => {
    if (!selectedPostitulo) return;

    try {
      await removePostitulo(selectedPostitulo.id);
      appToast.success("Postitulo eliminado correctamente");
    } catch {
      appToast.error();
    } finally {
      setOpenConfirm(false);
      setSelectedPostitulo(null);
    }
  };

  const handleCreate = () => {
    setSelectedPostitulo(null);
    setOpenForm(true);
  };
  const [search, setSearch] = useState("");
  const filtered = useMemo(() => {
    const query = normalizeSearch(search);
    if (!query) return postitulos;
    return postitulos.filter((postitulo) =>
      normalizeSearch([postitulo.nombre, postitulo.codigo].join(" ")).includes(query)
    );
  }, [postitulos, search]);
  return (
    <Stack spacing={2}>
      <PageHeader
        icon={<SchoolOutlined sx={{ fontSize: 28 }} />}
        title="Postítulos"
        description="Consultá la oferta académica y la documentación de cada postítulo."
        actions={
          user?.rol === "ADMIN" && (
            <Button
              variant="contained"
              disableElevation
              sx={{ minHeight: 40 }}
              startIcon={<AddIcon />}
              onClick={handleCreate}
            >
              Crear postítulo
            </Button>
          )
        }
      />
      <DataTableCard
        empty={
          !loading &&
          filtered.length === 0 && {
            title: "Todavía no hay postítulos",
            filtered: !!search,
            action:
              user?.rol === "ADMIN"
                ? { label: "Crear postítulo", onClick: handleCreate }
                : undefined,
          }
        }
        filters={
          <FilterBar
            summary={
              loading
                ? "Cargando…"
                : filtered.length === 1
                  ? "1 postítulo"
                  : `${filtered.length} postítulos`
            }
            onReset={search ? () => setSearch("") : undefined}
          >
            <SearchField
              placeholder="Buscar por nombre o código"
              value={search}
              onChange={setSearch}
            />
          </FilterBar>
        }
      />
      {loading && postitulos.length > 0 && <LinearProgress aria-label="Actualizando postitulos" />}
      {loading && filtered.length === 0 && (
        <ContentLoading variant="list" label="Cargando postítulos" />
      )}

      <Stack spacing={2}>
        {filtered.map((postitulo) => (
          <Card key={postitulo.id}>
            <CardHeader
              title={
                <Stack direction="row" justifyContent="space-between" alignItems="start">
                  <Typography className="cardTitle">{postitulo.nombre}</Typography>

                  <Stack direction="row" spacing={1} flexWrap="wrap">
                    {postitulo.tipos?.length > 0 ? (
                      postitulo.tipos.map((tipo) => (
                        <Pill
                          key={tipo.id}
                          label={getPostituloTypeMeta(tipo.tipo).label}
                          color={getPostituloTypeMeta(tipo.tipo).color}
                          variant="outlined"
                        />
                      ))
                    ) : (
                      <Pill label="Sin tipo" color="default" variant="outlined" />
                    )}
                  </Stack>
                </Stack>
              }
              subheader={
                <PostituloDocumentLink
                  url={postitulo.resolucion}
                  identifier={postitulo.resolucionNumero}
                  fallback="Ver resolución"
                />
              }
              action={
                <ActionIconButton
                  aria-haspopup="menu"
                  aria-label={"Acciones de " + postitulo.nombre}
                  onClick={(event) => handleMenuOpen(event, postitulo)}
                >
                  <MoreVertIcon />
                </ActionIconButton>
              }
            />

            <CardContent>
              <Typography>
                <strong>Coordinadores:</strong> {postitulo.coordinadores || "-"}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Stack>

      <Menu
        anchorEl={anchorEl}
        open={openMenu}
        onClose={handleMenuClose}
        PaperProps={{ sx: { width: 180 } }}
      >
        <MenuItem onClick={handleView}>
          <VisibilityIcon fontSize="small" sx={{ mr: 1 }} />
          Ver detalle
        </MenuItem>
        <MenuItem
          onClick={() => {
            setSelectedPostitulo(menuPostitulo);
            setOpenForm(true);
            handleMenuClose();
          }}
        >
          <EditIcon fontSize="small" sx={{ mr: 1 }} />
          Editar
        </MenuItem>
        <MenuItem
          onClick={() => {
            if (!menuPostitulo) return;
            handleDelete(menuPostitulo);
          }}
        >
          <DeleteIcon fontSize="small" sx={{ mr: 1, color: "error.main" }} />
          Eliminar
        </MenuItem>
      </Menu>

      <ConfirmDeleteDialog
        open={openConfirm}
        onClose={() => {
          setOpenConfirm(false);
          setSelectedPostitulo(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Confirmar eliminación"
        message="Estas seguro de que queres eliminar el postitulo"
        highlightText={selectedPostitulo?.nombre}
        confirmLabel="Eliminar"
        confirmColor="error"
      />

      <PostituloFormDialog
        open={openForm}
        onClose={() => setOpenForm(false)}
        onSaved={() => {
          setOpenForm(false);
          void refresh();
        }}
        postitulo={selectedPostitulo}
      />
    </Stack>
  );
}
