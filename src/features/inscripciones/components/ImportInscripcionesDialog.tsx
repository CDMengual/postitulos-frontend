"use client";

import ActionButton from "@/shared/components/ui/ActionButton";
import FormDialog from "@/shared/components/ui/FormDialog";
import DialogIcon from "@mui/icons-material/UploadFileOutlined";
import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import {
  Alert,
  Box,
  Button,
  Chip,
  LinearProgress,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import { listCohortes } from "@/features/cohortes/api";
import type { Cohorte } from "@/features/cohortes/model/types";
import {
  importInscripcionesCsv,
  previewInscripcionesCsv,
  type ImportPreview,
  type ImportPreviewRow,
  type ImportResult,
} from "../api/importInscripciones";

const columns: GridColDef<ImportPreviewRow>[] = [
  { field: "fila", headerName: "Fila", width: 70 },
  { field: "dni", headerName: "DNI", width: 115 },
  { field: "apellido", headerName: "Apellido", minWidth: 130, flex: 1 },
  { field: "nombre", headerName: "Nombre", minWidth: 130, flex: 1 },
  {
    field: "resultado",
    headerName: "Resultado",
    width: 125,
    renderCell: ({ value }) => (
      <Chip
        size="small"
        label={value === "IMPORTAR" ? "Nueva" : value === "DUPLICADA" ? "Duplicada" : "Inválida"}
        color={value === "IMPORTAR" ? "success" : value === "DUPLICADA" ? "default" : "error"}
        variant="outlined"
      />
    ),
  },
  {
    field: "mensajes",
    headerName: "Observaciones",
    minWidth: 260,
    flex: 2,
    valueGetter: (_value, row) => row.mensajes.join(". ") || "Lista para importar",
  },
];

export default function ImportInscripcionesDialog({
  initialCohorteId,
  onClose,
  onImported,
}: {
  initialCohorteId: string;
  onClose: () => void;
  onImported: (cohorteId: number) => void;
}) {
  const [cohortes, setCohortes] = useState<Cohorte[]>([]);
  const [loadingCohortes, setLoadingCohortes] = useState(true);
  const [cohorteId, setCohorteId] = useState(initialCohorteId === "ALL" ? "" : initialCohorteId);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [phase, setPhase] = useState<"idle" | "preview" | "import">("idle");
  const busy = phase !== "idle";

  useEffect(() => {
    let active = true;
    listCohortes({ estado: "ALL" })
      .then((items) => {
        if (active) setCohortes(items);
      })
      .catch(() => {
        if (active)
          setError("No se pudieron cargar las cohortes. Cierra el dialogo y vuelve a intentarlo.");
      })
      .finally(() => {
        if (active) setLoadingCohortes(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const message = (err: unknown) =>
    isAxiosError(err)
      ? (err.response?.data?.message ?? "No se pudo procesar el archivo. Vuelve a intentarlo.")
      : "No se pudo procesar el archivo.";
  const analyze = async () => {
    if (!file || !cohorteId) return;
    setPhase("preview");
    setError(null);
    setPreview(null);
    try {
      setPreview(await previewInscripcionesCsv(file, cohorteId));
    } catch (err) {
      setError(message(err));
    } finally {
      setPhase("idle");
    }
  };
  const commit = async () => {
    if (!file || !preview || !preview.validas) return;
    setPhase("import");
    setError(null);
    try {
      const imported = await importInscripcionesCsv(file, cohorteId, preview.hash);
      setResult(imported);
      onImported(imported.cohorteId);
    } catch (err) {
      setError(message(err));
    } finally {
      setPhase("idle");
    }
  };

  return (
    <FormDialog
      open={true}
      title="Importar inscripciones desde CSV"
      icon={<DialogIcon />}
      description="Seleccioná la cohorte y revisá el archivo antes de importar."
      busy={busy}
      dirty={!!file && !result}
      onClose={onClose}
      maxWidth="lg"
      cancelLabel={result ? "Cerrar" : "Cancelar"}
      actions={
        <>
          {!result && (
            <ActionButton
              disabledHint={
                loadingCohortes
                  ? "Cargando cohortes…"
                  : !cohorteId
                    ? "Seleccioná una cohorte."
                    : "Seleccioná un archivo CSV."
              }
              loading={phase === "preview"}
              variant="outlined"
              onClick={analyze}
              disabled={busy || !file || !cohorteId || loadingCohortes}
            >
              Revisar archivo
            </ActionButton>
          )}
          {!result && preview && (
            <ActionButton
              disabledHint="No hay inscripciones válidas para importar."
              loading={phase === "import"}
              variant="contained"
              onClick={commit}
              disabled={busy || !preview.validas}
            >
              Importar {preview.validas} inscripciones
            </ActionButton>
          )}
        </>
      }
    >
      <Stack spacing={3}>
        {error && <Alert severity="error">{error}</Alert>}
        {result ? (
          <Alert severity="success">
            Se crearon {result.creadas} inscripciones pendientes. Se omitieron {result.omitidas}{" "}
            filas entre duplicadas e inválidas. No se asignaron institutos ni aulas.
          </Alert>
        ) : (
          <>
            <Typography color="text.secondary">
              Selecciona la cohorte de destino y el CSV exportado de Google Forms. Revisa la vista
              previa antes de importar.
            </Typography>
            <Alert severity="info">
              Los DNI existentes en la cohorte se omiten, sin modificar sus datos, documentos ni
              estados. Las filas nuevas quedan con inscripción y documentación pendientes. Los
              enlaces a adjuntos conservan sus permisos de acceso originales.
            </Alert>
            <TextField
              select
              label="Cohorte de destino"
              value={cohorteId}
              disabled={busy || loadingCohortes}
              fullWidth
              onChange={(event) => {
                setCohorteId(event.target.value);
                setPreview(null);
                setError(null);
              }}
            >
              {cohortes.map((cohorte) => (
                <MenuItem key={cohorte.id} value={String(cohorte.id)}>
                  {cohorte.nombre || "Cohorte"} ({cohorte.anio})
                </MenuItem>
              ))}
            </TextField>
            {loadingCohortes && <LinearProgress aria-label="Cargando cohortes" />}
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={2}
              alignItems={{ sm: "center" }}
            >
              <Button
                component="label"
                variant="outlined"
                startIcon={<UploadFileIcon />}
                disabled={busy}
              >
                Seleccionar CSV
                <input
                  hidden
                  type="file"
                  accept=".csv,text/csv"
                  onChange={(event) => {
                    const selected = event.target.files?.[0];
                    event.target.value = "";
                    setPreview(null);
                    setError(null);
                    if (!selected) return;
                    if (!/\.csv$/i.test(selected.name) || selected.size > 5 * 1024 * 1024) {
                      setFile(null);
                      setError("Selecciona un CSV de hasta 5 MB.");
                      return;
                    }
                    setFile(selected);
                  }}
                />
              </Button>
              <Button component="a" href="/plantilla-inscripciones.csv" download disabled={busy}>
                Descargar plantilla
              </Button>
              <Typography variant="body2" sx={{ overflowWrap: "anywhere" }}>
                {file?.name || "Ningún archivo seleccionado"}
              </Typography>
            </Stack>
            <Typography variant="body2" color="text.secondary">
              Columnas obligatorias: DNI, Nombre y Apellido. También se reconocen correo, celular,
              residencia, título docente y adjuntos. Se conservan las demás respuestas. Hasta 5000
              filas por archivo, en UTF-8.
            </Typography>
            {busy && (
              <LinearProgress
                aria-label={phase === "preview" ? "Analizando CSV" : "Importando inscripciones"}
              />
            )}
            {preview && (
              <>
                <Typography fontWeight={600}>
                  Destino: {preview.cohorte.nombre} ({preview.cohorte.anio})
                </Typography>
                <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                  <Chip label={preview.total + " filas"} />
                  <Chip color="success" variant="outlined" label={preview.validas + " nuevas"} />
                  <Chip variant="outlined" label={preview.duplicadas + " duplicadas"} />
                  <Chip
                    color={preview.invalidas ? "error" : "default"}
                    variant="outlined"
                    label={preview.invalidas + " invalidas"}
                  />
                </Stack>
                {(preview.invalidas > 0 || preview.duplicadas > 0) && (
                  <Alert severity="warning">
                    Se importaran solamente las filas nuevas validas. Las duplicadas e invalidas se
                    omitiran; puedes corregir el CSV y volver a importarlo sin duplicar lo ya
                    cargado.
                  </Alert>
                )}
                <Box sx={{ height: 410, width: "100%" }}>
                  <DataGrid
                    rows={preview.filas}
                    columns={columns}
                    getRowId={(row) => row.fila}
                    disableRowSelectionOnClick
                    initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
                    pageSizeOptions={[10, 25, 50]}
                    getRowHeight={() => "auto"}
                    sx={{
                      "& .MuiDataGrid-cell": {
                        py: 1,
                        whiteSpace: "normal",
                        alignContent: "center",
                      },
                    }}
                  />
                </Box>
              </>
            )}
          </>
        )}
      </Stack>
    </FormDialog>
  );
}
