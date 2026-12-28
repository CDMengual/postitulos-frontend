"use client";
import ActionIconButton from "@/shared/components/ui/ActionIconButton";
import { useUserContext } from "@/shared/components/providers/UserProvider";
import PersonCell from "@/shared/components/ui/PersonCell";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DataGrid, GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import { Box, Menu, MenuItem, ListItemIcon, ListItemText } from "@mui/material";
import {
  MoreVert as MoreVertIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  Edit as EditIcon,
} from "@mui/icons-material";
import Pill from "@/shared/components/ui/Pill";
import { getRolMeta } from "@/constants/pillColor";
import { User, institutosDe } from "@/features/usuarios/model/types";

interface Props {
  data: User[];
  loading: boolean;
  onEdit: (usuario: User) => void;
  onDelete: (usuario: User) => void;
}

export default function UsuariosTable({ data, loading, onEdit, onDelete }: Props) {
  const { user } = useUserContext();
  const router = useRouter();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedRow, setSelectedRow] = useState<User | null>(null);
  const open = Boolean(anchorEl);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, row: User) => {
    setAnchorEl(event.currentTarget);
    setSelectedRow(row);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedRow(null);
  };

  const handleEdit = () => {
    if (selectedRow) onEdit(selectedRow);
    handleMenuClose();
  };

  const handleDelete = () => {
    if (selectedRow) onDelete(selectedRow);
    handleMenuClose();
  };

  const handleView = () => {
    if (selectedRow) {
      router.push(`/gestion/usuarios/${selectedRow.id}`);
    }
    handleMenuClose();
  };

  const columns: GridColDef[] = [
    {
      field: "apellidoNombre",
      renderCell: ({ row }) => <PersonCell person={row} />,
      headerName: "Apellido y nombre",
      flex: 1.2,
      minWidth: 260,
      sortable: false,
      valueGetter: (_, row: User) => `${row.apellido}, ${row.nombre}`,
    },
    { field: "dni", headerName: "DNI", flex: 0.8, minWidth: 100 },
    { field: "email", headerName: "Email", flex: 1.5, minWidth: 200 },
    {
      field: "celular",
      headerName: "Celular",
      flex: 0.9,
      minWidth: 140,
      valueGetter: (value: string | null) => value || "-",
    },
    {
      field: "instituto",
      headerName: "Instituto",
      flex: 0.8,
      minWidth: 100,
      valueGetter: (_, row: User) =>
        institutosDe(row)
          .map((i) => i.nombre)
          .join(" · ") || "-",
    },
    {
      field: "distrito",
      headerName: "Distrito",
      flex: 1,
      minWidth: 120,
      valueGetter: (_, row: User) =>
        [...new Set(institutosDe(row).map((i) => i.distrito?.nombre))].join(" · ") || "-",
    },
    {
      field: "rol",
      headerName: "Rol",
      flex: 0.8,
      minWidth: 154,
      renderCell: (params: GridRenderCellParams<User>) => {
        const meta = getRolMeta(params.row.rol);
        return <Pill label={meta.label} color={meta.color} />;
      },
    },
    {
      field: "activo",
      headerName: "Cuenta",
      width: 115,
      renderCell: ({ row }) => (row.activo ? "Activa" : "Inactiva"),
    },
    {
      field: "ultimoAcceso",
      headerName: "Último ingreso",
      width: 170,
      renderCell: ({ row }) =>
        user?.rol === "ADMIN" && row.ultimoAcceso
          ? new Date(row.ultimoAcceso).toLocaleString("es-AR", {
              dateStyle: "short",
              timeStyle: "short",
              timeZone: "America/Argentina/Buenos_Aires",
            })
          : "—",
    },
    {
      field: "acciones",
      headerName: "Acciones",
      sortable: false,
      width: 100,
      renderCell: (params: GridRenderCellParams<User>) => (
        <ActionIconButton
          aria-haspopup="menu"
          aria-label="Acciones"
          size="small"
          onClick={(event) => handleMenuOpen(event, params.row)}
        >
          <MoreVertIcon fontSize="small" />
        </ActionIconButton>
      ),
    },
  ];

  return (
    <Box sx={{ height: "auto", width: "100%", overflowX: "auto" }}>
      <DataGrid
        rowHeight={64}
        rows={data}
        columns={columns}
        loading={loading}
        disableRowSelectionOnClick
        initialState={{
          columns: { columnVisibilityModel: { email: false } },
          pagination: { paginationModel: { pageSize: 10 } },
        }}
        pageSizeOptions={[5, 10, 25]}
      />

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
