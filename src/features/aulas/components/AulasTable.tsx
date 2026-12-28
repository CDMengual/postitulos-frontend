"use client";

import ActionIconButton from "@/shared/components/ui/ActionIconButton";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { DataGrid, GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import { Box, Menu, MenuItem, ListItemIcon, ListItemText } from "@mui/material";
import {
  MoreVert as MoreVertIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
} from "@mui/icons-material";
import { Aula } from "@/features/aulas/model/types";
import { useUserContext } from "@/shared/components/providers/UserProvider";
import { getEstadoCohorteMeta } from "@/constants/pillColor";
import Pill from "@/shared/components/ui/Pill";

interface Props {
  data: Aula[];
  loading: boolean;
  onDelete: (aula: Aula) => void;
}

export default function AulasTable({ data, loading, onDelete }: Props) {
  const { user } = useUserContext();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedRow, setSelectedRow] = useState<Aula | null>(null);
  const open = Boolean(anchorEl);
  const router = useRouter();

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, row: Aula) => {
    setAnchorEl(event.currentTarget);
    setSelectedRow(row);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedRow(null);
  };

  const handleView = () => {
    if (selectedRow) router.push(`/gestion/aulas/${selectedRow.id}`);
    handleMenuClose();
  };

  const handleDelete = () => {
    if (selectedRow) onDelete(selectedRow);
    handleMenuClose();
  };

  const columns: GridColDef[] = useMemo(() => {
    const baseColumns: GridColDef[] = [
      {
        field: "codigo",
        headerName: "Código",
        minWidth: 160,
        flex: 0.8,
      },
      {
        field: "postitulo",
        headerName: "Postítulo",
        minWidth: 220,
        flex: 2,
        valueGetter: (_value, row) =>
          row.cohorte?.postitulo
            ? `${row.cohorte.postitulo.nombre} (${row.cohorte.postitulo.codigo})`
            : "-",
      },
      {
        field: "estado",
        headerName: "Estado",
        width: 150,
        renderCell: ({ row }) => {
          const meta = getEstadoCohorteMeta(row.cohorte?.estado);
          return <Pill variant="filled" label={meta.label} color={meta.color} />;
        },
      },
    ];

    if (user?.rol === "ADMIN") {
      baseColumns.push({
        field: "referentes",
        headerName: "Referente",
        minWidth: 165,
        flex: 1,
        valueGetter: (_value, row: Aula) =>
          row.referentes?.length
            ? row.referentes
                .map((referente) => `${referente.nombre} ${referente.apellido}`)
                .join(", ")
            : "-",
      });
    }

    baseColumns.push({
      field: "acciones",
      headerName: "",
      width: 50,
      sortable: false,
      renderCell: (params: GridRenderCellParams<Aula>) => (
        <ActionIconButton
          aria-haspopup="menu"
          aria-label="Acciones"
          size="small"
          onClick={(event) => handleMenuOpen(event, params.row)}
        >
          <MoreVertIcon fontSize="small" />
        </ActionIconButton>
      ),
    });

    return baseColumns;
  }, [user]);

  return (
    <Box sx={{ width: "100%", overflowX: "auto" }}>
      <DataGrid
        loading={loading}
        rows={data}
        columns={columns}
        getRowId={(row) => row.id}
        disableRowSelectionOnClick
        initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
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
