"use client";
import ActionButton from "@/shared/components/ui/ActionButton";
import UploadFileOutlined from "@mui/icons-material/UploadFileOutlined";
import FormDialog from "@/shared/components/ui/FormDialog";
import DialogIcon from "@mui/icons-material/AccountBalanceOutlined";
import PageHeader from "@/shared/components/ui/PageHeader";
import DataTableCard from "@/shared/components/ui/DataTableCard";
import FilterBar from "@/shared/components/ui/FilterBar";
import SearchField from "@/shared/components/ui/SearchField";
import AssignmentTurnedInOutlined from "@mui/icons-material/AssignmentTurnedInOutlined";

import ImportInscripcionesDialog from "@/features/inscripciones/components/ImportInscripcionesDialog";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Alert,
  Box,
  Skeleton,
  Button,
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
  const [massChanged, setMassChanged] = useState(false);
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
      setMassChanged(false);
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
    <Stack spacing={2}>
      <PageHeader
        icon={<AssignmentTurnedInOutlined sx={{ fontSize: 28 }} />}
        title="Inscripciones"
        description="Revisá las postulaciones, la documentación y la asignación de institutos."
        actions={
          isAdmin && (
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
              <Button
                variant="outlined"
                startIcon={<UploadFileOutlined />}
                disableElevation
                sx={{ minHeight: 40 }}
                onClick={() => setOpenImport(true)}
              >
                Importar CSV
              </Button>
              <ActionButton
                variant="contained"
                startIcon={<DialogIcon />}
                sx={{ minHeight: 40 }}
                onClick={handleOpenMassAssignment}
                loading={buildingMassAssign}
                disabledHint={
                  loadingCohortes
                    ? "Cargando cohortes…"
                    : "Seleccioná una cohorte específica para asignar institutos."
                }
                disabled={
                  buildingMassAssign || !cohorteId || cohorteId === "ALL" || loadingCohortes
                }
              >
                Asignar institutos masivamente
              </ActionButton>
            </Stack>
          )
        }
      />
      <DataTableCard
        empty={
          !loading &&
          !!cohorteId &&
          !error &&
          !cohortesError &&
          total === 0 && {
            title: "No hay inscripciones para esta selección",
            filtered: !!(search || estado || documentacion || estadoCohorte),
          }
        }
        filters={
          <FilterBar
            summary={
              !cohorteId
                ? "Elegí una cohorte o todas para consultar las inscripciones"
                : loading
                  ? "Cargando…"
                  : total === 1
                    ? "1 inscripción"
                    : `${total} inscripciones`
            }
            onReset={
              search || estadoCohorte || cohorteId || estado || documentacion
                ? () => {
                    setSearch("");
                    setEstadoCohorte("");
                    setCohorteId("");
                    setEstado("");
                    setDocumentacion("");
                    setPage(1);
                  }
                : undefined
            }
          >
            <SearchField
              placeholder="Buscar por nombre, apellido, DNI o correo"
              value={search}
              onChange={(value) => {
                setSearch(value);
                setPage(1);
              }}
            />
            <Box
              sx={{
                width: "100%",
                display: "grid",
                gap: 2,
                gridTemplateColumns: {
                  xs: "minmax(0, 1fr)",
                  md: "repeat(2, minmax(0, 1fr))",
                  lg: "repeat(4, minmax(0, 1fr))",
                },
              }}
            >
              <FormControl size="small">
                <InputLabel shrink id="estado-cohorte-filter-label">
                  Estado de cohorte
                </InputLabel>
                <Select
                  displayEmpty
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
              <FormControl size="small">
                <InputLabel shrink id="cohorte-filter-label">
                  Cohorte
                </InputLabel>
                {loadingCohortes ? (
                  <Skeleton variant="rounded" height={40} aria-label="Cargando cohortes" />
                ) : (
                  <Select
                    displayEmpty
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

              <FormControl size="small">
                <InputLabel shrink id="estado-filter-label">
                  Estado de inscripción
                </InputLabel>
                <Select
                  displayEmpty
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

              <FormControl size="small">
                <InputLabel shrink id="documentacion-filter-label">
                  Documentación
                </InputLabel>
                <Select
                  displayEmpty
                  labelId="documentacion-filter-label"
                  label="Documentación"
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
            </Box>
          </FilterBar>
        }
      >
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

        {cohorteId && (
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
      </DataTableCard>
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

      <FormDialog
        open={openMassAssignDialog}
        title="Asignación masiva de institutos"
        icon={<DialogIcon />}
        description="Revisá el instituto de cada inscripción antes de confirmar."
        busy={savingMassAssign}
        dirty={massChanged}
        onClose={() => setOpenMassAssignDialog(false)}
        maxWidth="lg"
        actions={
          <>
            <ActionButton
              loading={savingMassAssign}
              disabledHint="No hay asignaciones para confirmar."
              onClick={handleConfirmMassAssignment}
              variant="contained"
              disabled={savingMassAssign || massAssignments.length === 0}
            >
              Confirmar asignación
            </ActionButton>
          </>
        }
      >
        <Stack spacing={2}>
          <Typography variant="body2" color="text.secondary">
            Revisa la asignacion sugerida. Puedes modificar cualquier instituto antes de confirmar.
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
                        setMassChanged(true);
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
      </FormDialog>
    </Stack>
  );
}
