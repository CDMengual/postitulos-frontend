"use client";

import ImportInscripcionesDialog from "@/features/inscripciones/components/ImportInscripcionesDialog";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Alert,
  Skeleton,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  SelectChangeEvent,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { useUserContext } from "@/shared/components/providers/UserProvider";
import {
  INSCRIPCION_DOCUMENTACIONES,
  INSCRIPCION_ESTADOS,
  InscripcionesTable,
  useInscripciones,
} from "@/features/inscripciones";
import {
  getEstadoCohorteMeta,
  getDocumentacionCursanteMeta,
  getEstadoInscripcionPrivadaMeta,
} from "@/constants/pillColor";

import type { EstadoCohorteFiltro } from "@/features/inscripciones/model/types";

const ESTADOS_COHORTE = ["INSCRIPCION", "ACTIVA", "INACTIVA", "FINALIZADA", "CANCELADA"] as const;

export default function InscripcionesPage() {
  const { user } = useUserContext();
  const searchParams = useSearchParams();
  const initialCohorteId = searchParams.get("cohorteId") ?? "";
  const [openImport, setOpenImport] = useState(false);
  const [openMassAssignDialog, setOpenMassAssignDialog] = useState(false);

  const {
    error,
    cohortesError,
    loadingCohortes,
    rows,
    total,
    page,
    pageSize,
    loading,
    savingRowIds,
    cohortes,
    cohorteId,
    estadoCohorte,
    setEstadoCohorte,
    estado,
    documentacion,
    search,
    isAdmin,
    allowedInstitutosByCohorte,
    buildingMassAssign,
    savingMassAssign,
    massAssignments,
    massAssignInstitutos,
    assignedCountByInstituto,
    setPage,
    setPageSize,
    setCohorteId,
    setEstado,
    setDocumentacion,
    setSearch,
    setMassAssignments,
    refresh,
    handleEstadoChange,
    handleDocumentacionChange,
    handleInstitutoChange,
    buildMassAssignmentDraft,
    confirmMassAssignment,
  } = useInscripciones({
    user,
    initialCohorteId,
  });

  const handleFilterChange = (setter: (value: string) => void) => (event: SelectChangeEvent) => {
    setter(event.target.value);
    setPage(1);
  };

  const handleOpenMassAssignment = async () => {
    const built = await buildMassAssignmentDraft();
    if (built) {
      setOpenMassAssignDialog(true);
    }
  };

  const handleConfirmMassAssignment = async () => {
    const confirmed = await confirmMassAssignment();
    if (confirmed) {
      setOpenMassAssignDialog(false);
    }
  };

  return (
    <Box p={3}>
      <Stack
        direction={{ xs: "column", md: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "stretch", md: "center" }}
        spacing={2}
        mb={3}
      >
        <Typography variant="h5" fontWeight={600}>
          Inscripciones ({total})
        </Typography>
        {isAdmin && (
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
            <Button variant="contained" onClick={() => setOpenImport(true)}>
              Importar CSV
            </Button>
            <Button
              variant="contained"
              onClick={handleOpenMassAssignment}
              disabled={buildingMassAssign || !cohorteId || cohorteId === "ALL" || loadingCohortes}
            >
              {buildingMassAssign ? "Generando..." : "Asignar institutos masivamente"}
            </Button>
          </Stack>
        )}
      </Stack>

      <Stack direction={{ xs: "column", md: "row" }} spacing={2} mb={3} useFlexGap flexWrap="wrap">
        <FormControl size="small" sx={{ minWidth: 220 }}>
          <InputLabel id="estado-cohorte-filter-label">Estado de cohorte</InputLabel>
          <Select
            labelId="estado-cohorte-filter-label"
            label="Estado de cohorte"
            value={estadoCohorte}
            onChange={(event) => setEstadoCohorte(event.target.value as EstadoCohorteFiltro)}
          >
            <MenuItem value="">Todos</MenuItem>
            {ESTADOS_COHORTE.map((item) => (
              <MenuItem key={item} value={item}>
                {getEstadoCohorteMeta(item).label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 240 }}>
          <InputLabel id="cohorte-filter-label">Cohorte</InputLabel>
          {loadingCohortes ? (
            <Skeleton variant="rounded" height={40} aria-label="Cargando cohortes" />
          ) : (
            <Select
              labelId="cohorte-filter-label"
              label="Cohorte"
              value={cohorteId}
              onChange={handleFilterChange(setCohorteId)}
            >
              <MenuItem value="" disabled>
                Seleccionar cohorte
              </MenuItem>
              <MenuItem value="ALL">Todas</MenuItem>
              {cohortes.map((item) => (
                <MenuItem key={item.id} value={String(item.id)}>
                  {item.nombre} ({item.anio})
                </MenuItem>
              ))}
            </Select>
          )}
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 220 }}>
          <InputLabel id="estado-filter-label">Estado de inscripción</InputLabel>
          <Select
            labelId="estado-filter-label"
            label="Estado de inscripción"
            value={estado}
            onChange={handleFilterChange(setEstado)}
          >
            <MenuItem value="">Todos</MenuItem>
            {INSCRIPCION_ESTADOS.map((item) => (
              <MenuItem key={item} value={item}>
                {getEstadoInscripcionPrivadaMeta(item).label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 240 }}>
          <InputLabel id="documentacion-filter-label">Documentacion</InputLabel>
          <Select
            labelId="documentacion-filter-label"
            label="Documentacion"
            value={documentacion}
            onChange={handleFilterChange(setDocumentacion)}
          >
            <MenuItem value="">Todas</MenuItem>
            {INSCRIPCION_DOCUMENTACIONES.map((item) => (
              <MenuItem key={item} value={item}>
                {getDocumentacionCursanteMeta(item).label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <TextField
          label="Buscar"
          size="small"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          placeholder="Nombre, apellido, DNI o email"
          sx={{ minWidth: 280 }}
        />
      </Stack>

      {cohortesError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {cohortesError}
        </Alert>
      )}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {!cohorteId ? (
        <Alert severity="info">
          Selecciona una cohorte o Todas para consultar las inscripciones.
        </Alert>
      ) : (
        <InscripcionesTable
          rows={rows}
          allowedInstitutosByCohorte={allowedInstitutosByCohorte}
          isAdmin={isAdmin}
          total={total}
          page={page}
          pageSize={pageSize}
          loading={loading}
          savingRowIds={savingRowIds}
          onPageChange={(nextPage, nextPageSize) => {
            setPage(nextPage);
            setPageSize(nextPageSize);
          }}
          onEstadoChange={handleEstadoChange}
          onDocumentacionChange={handleDocumentacionChange}
          onInstitutoChange={handleInstitutoChange}
        />
      )}

      {openImport && (
        <ImportInscripcionesDialog
          initialCohorteId={cohorteId}
          onClose={() => setOpenImport(false)}
          onImported={(id) => {
            setEstadoCohorte("");
            setCohorteId(String(id));
            setEstado("");
            setDocumentacion("");
            setSearch("");
            setPage(1);
            if (cohorteId === String(id)) void refresh();
          }}
        />
      )}

      <Dialog
        open={openMassAssignDialog}
        onClose={() => setOpenMassAssignDialog(false)}
        fullWidth
        maxWidth="lg"
      >
        <DialogTitle>Asignacion masiva de institutos</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <Typography variant="body2" color="text.secondary">
              Revisa la asignacion sugerida. Puedes modificar cualquier instituto antes de
              confirmar.
            </Typography>

            <Stack direction="row" spacing={2} flexWrap="wrap">
              {massAssignInstitutos.map((instituto) => (
                <Typography key={instituto.id} variant="body2">
                  {instituto.nombre}: {assignedCountByInstituto[instituto.id] || 0}
                </Typography>
              ))}
            </Stack>

            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Apellido y nombre</TableCell>
                  <TableCell>DNI</TableCell>
                  <TableCell>Region</TableCell>
                  <TableCell>Instituto asignado</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {massAssignments.map((item) => (
                  <TableRow key={item.inscriptoId}>
                    <TableCell>
                      {item.apellido}, {item.nombre}
                    </TableCell>
                    <TableCell>{item.dni}</TableCell>
                    <TableCell>
                      {item.regionId !== null && item.regionId !== undefined
                        ? `Region ${item.regionId}`
                        : "-"}
                    </TableCell>
                    <TableCell sx={{ minWidth: 280 }}>
                      <Select
                        size="small"
                        fullWidth
                        value={item.institutoId ? String(item.institutoId) : ""}
                        onChange={(event) => {
                          const raw = event.target.value;
                          const nextId = raw === "" ? null : Number(raw);
                          setMassAssignments((prev) =>
                            prev.map((row) =>
                              row.inscriptoId === item.inscriptoId
                                ? { ...row, institutoId: nextId }
                                : row
                            )
                          );
                        }}
                      >
                        <MenuItem value="">Sin instituto</MenuItem>
                        {massAssignInstitutos.map((instituto) => (
                          <MenuItem key={instituto.id} value={String(instituto.id)}>
                            {instituto.nombre}
                          </MenuItem>
                        ))}
                      </Select>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenMassAssignDialog(false)} variant="outlined">
            Cancelar
          </Button>
          <Button
            onClick={handleConfirmMassAssignment}
            variant="contained"
            disabled={savingMassAssign || massAssignments.length === 0}
          >
            {savingMassAssign ? "Guardando..." : "Confirmar asignacion"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
