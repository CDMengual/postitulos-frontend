"use client";

import ActionIconButton from "@/shared/components/ui/ActionIconButton";
import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Box, Chip, Menu, MenuItem, ListItemIcon, ListItemText } from "@mui/material";
import {
  MoreVert as MoreVertIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Visibility as VisibilityIcon,
  AssignmentTurnedIn as AssignmentTurnedInIcon,
} from "@mui/icons-material";
import { DataGrid, GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import { Cohorte } from "@/features/cohortes/model/types";
import PillMenu from "@/shared/components/ui/PillMenu";

interface Props {
  data: Cohorte[];
  loading: boolean;
  onEstadoChange: (id: number, estado: string) => Promise<void>;
  onEdit: (cohorte: Cohorte) => void;
  onDelete: (cohorte: Cohorte) => void;
}

export default function CohortesTable({ data, loading, onEdit, onDelete, onEstadoChange }: Props) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedRow, setSelectedRow] = useState<Cohorte | null>(null);
  const open = Boolean(anchorEl);
  const router = useRouter();

  const handleMenuOpen = (e: React.MouseEvent<HTMLElement>, row: Cohorte) => {
    setAnchorEl(e.currentTarget);
    setSelectedRow(row);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedRow(null);
  };

  const handleView = () => {
    if (selectedRow) router.push(`/gestion/cohortes/${selectedRow.id}`);
    handleMenuClose();
  };

  const handleEdit = () => {
    if (selectedRow) onEdit(selectedRow);
    handleMenuClose();
  };

  const handleViewInscripciones = () => {
    if (selectedRow) {
      router.push(`/gestion/inscripciones?cohorteId=${selectedRow.id}`);
    }
    handleMenuClose();
  };

  const handleDelete = () => {
    if (selectedRow) onDelete(selectedRow);
    handleMenuClose();
  };

  const columns: GridColDef[] = useMemo(
    () => [
      { field: "anio", headerName: "Año", width: 100 },
      { field: "nombre", headerName: "Nombre", minWidth: 135, flex: 1 },
      {
        field: "postitulo",
        minWidth: 200,
        headerName: "Postítulo",
        flex: 1.2,
        valueGetter: (_, row) => row.postitulo?.nombre || "-",
      },
      { field: "cupos", headerName: "Cupos", width: 100 },
      {
        field: "fechaInicio",
        headerName: "Inicio",
        flex: 1,
        valueGetter: (_, row) => (row.fechaInicio ? row.fechaInicio.slice(0, 10) : "-"),
      },
      {
        field: "estadoInscripcion",
        headerName: "Inscripción",
        width: 168,
        renderCell: ({ row }) =>
          row.estado === "ACTIVA" && row.estadoInscripcion ? (
            <Chip
              size="small"
              variant="outlined"
              label={row.estadoInscripcion}
              color={
                row.estadoInscripcion === "Abierta"
                  ? "success"
                  : ["Cerrada", "Cupos agotados"].includes(row.estadoInscripcion)
                    ? "default"
                    : "warning"
              }
            />
          ) : (
            "—"
          ),
      },
      {
        field: "estado",
        headerName: "Estado",
        width: 180,
        renderCell: ({ row }) => {
          const options = [
            { label: "Inactiva", value: "INACTIVA", color: "default" },
            { label: "Activa", value: "ACTIVA", color: "success" },
            { label: "Cancelada", value: "CANCELADA", color: "error" },
            { label: "Finalizada", value: "FINALIZADA", color: "info" },
          ];
          return (
            <PillMenu
              value={row.estado}
              options={options}
              onChange={(val) => onEstadoChange(row.id, val)}
              filled
            />
          );
        },
      },
      {
        field: "acciones",
        headerName: "",
        width: 50,
        sortable: false,
        renderCell: (params: GridRenderCellParams<Cohorte>) => (
          <ActionIconButton
            aria-haspopup="menu"
            aria-label="Acciones"
            size="small"
            onClick={(e) => handleMenuOpen(e, params.row)}
          >
            <MoreVertIcon fontSize="small" />
          </ActionIconButton>
        ),
      },
    ],
    [onEstadoChange]
  );

  return (
    <Box sx={{ width: "100%" }}>
      <DataGrid
        loading={loading}
        rows={data}
        columns={columns}
        getRowId={(row) => row.id}
        disableRowSelectionOnClick
      />

      {/* Menú de acciones */}
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleMenuClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <MenuItem onClick={handleView}>
          <ListItemIcon>
            <VisibilityIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Ver detalle" />
        </MenuItem>
        <MenuItem onClick={handleViewInscripciones}>
          <ListItemIcon>
            <AssignmentTurnedInIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Ver inscripciones" />
        </MenuItem>
        <MenuItem onClick={handleEdit}>
          <ListItemIcon>
            <EditIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Editar" />
        </MenuItem>
        <MenuItem onClick={handleDelete}>
          <ListItemIcon>
            <DeleteIcon fontSize="small" color="error" />
          </ListItemIcon>
          <ListItemText primary="Eliminar" />
        </MenuItem>
      </Menu>
    </Box>
  );
}
