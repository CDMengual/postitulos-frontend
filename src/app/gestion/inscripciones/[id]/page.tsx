"use client";
import ActionButton from "@/shared/components/ui/ActionButton";
import { useUserContext } from "@/shared/components/providers/UserProvider";

import { panelStyle } from "@/shared/theme/gestion";
import DetailHeader from "@/shared/components/ui/DetailHeader";
import ContentLoading from "@/shared/components/ui/ContentLoading";

import DocumentoInscripcion from "@/features/inscripciones/components/DocumentoInscripcion";
import { useMemo, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  SelectChangeEvent,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import BackButton from "@/shared/components/ui/BackButton";
import Pill from "@/shared/components/ui/Pill";
import {
  INSCRIPCION_DOCUMENTACIONES,
  INSCRIPCION_ESTADOS,
  DocumentacionInscripcion,
  EstadoInscripcionPrivada,
  useInscripcionDetail,
} from "@/features/inscripciones";
import {
  getDocumentacionCursanteMeta,
  getEstadoCohorteMeta,
  getEstadoInscripcionPrivadaMeta,
} from "@/constants/pillColor";
import { formatDate } from "@/shared/lib/date";

function DataItem({ label, value }: { label: string; value: string }) {
  return (
    <Box>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography fontWeight={500}>{value || "-"}</Typography>
    </Box>
  );
}

const formatFieldLabel = (key: string) =>
  key
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^./, (char) => char.toUpperCase());

function RenderFieldValue({ value }: { value: unknown }) {
  if (Array.isArray(value)) {
    if (value.length === 0) return <Typography>-</Typography>;
    return (
      <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
        {value.map((item, index) => (
          <Pill
            key={`${String(item)}-${index}`}
            label={String(item)}
            color="primary"
            variant="outlined"
            size="small"
          />
        ))}
      </Stack>
    );
  }

  if (typeof value === "boolean") {
    return <Typography>{value ? "Si" : "No"}</Typography>;
  }

  if (value === null || value === undefined || value === "") {
    return <Typography>-</Typography>;
  }

  if (typeof value === "object") {
    return (
      <Box
        component="pre"
        sx={{
          p: 1.5,
          borderRadius: 1.5,
          bgcolor: "grey.100",
          overflowX: "auto",
          fontSize: 12,
          m: 0,
        }}
      >
        {JSON.stringify(value, null, 2)}
      </Box>
    );
  }

  return <Typography>{String(value)}</Typography>;
}

export default function InscripcionDetailPage() {
  const params = useParams();
  const id = Number(params?.id);
  return <Ficha key={id} id={id} />;
}

function Ficha({ id }: { id: number }) {
  const { user } = useUserContext();
  const router = useRouter();
  const grupo = useSearchParams().get("grupo") ?? "";
  const ids = grupo
    .split(",")
    .map(Number)
    .filter((n) => Number.isSafeInteger(n) && n > 0);
  const position = ids.indexOf(id);
  const [pending, setPending] = useState(0);
  const {
    inscripcion,
    loading,
    savingEstado,
    savingDocumentacion,
    savingObservaciones,
    observacionesDraft,
    datosFormularioEntries,
    setObservacionesDraft,
    changeEstado,
    changeDocumentacion,
    saveObservaciones,
  } = useInscripcionDetail(id);

  const estadoMeta = useMemo(
    () => getEstadoInscripcionPrivadaMeta(inscripcion?.estado),
    [inscripcion?.estado]
  );

  const documentacionMeta = useMemo(
    () => getDocumentacionCursanteMeta(inscripcion?.documentacion),
    [inscripcion?.documentacion]
  );

  const handleEstadoChange = async (event: SelectChangeEvent<EstadoInscripcionPrivada>) => {
    await changeEstado(event.target.value as EstadoInscripcionPrivada);
  };

  const handleDocumentacionChange = async (event: SelectChangeEvent<DocumentacionInscripcion>) => {
    await changeDocumentacion(event.target.value as DocumentacionInscripcion);
  };

  if (loading && !inscripcion) {
    return <ContentLoading />;
  }

  if (!inscripcion) return <BackButton backUrl="/gestion/inscripciones" />;

  async function navigate(target: number) {
    if (await saveObservaciones()) {
      router.replace(`/gestion/inscripciones/${target}?grupo=${ids.join(",")}`, { scroll: false });
    }
  }
  const busy = !!pending || savingEstado || savingDocumentacion || savingObservaciones;

  return (
    <>
      <Stack spacing={2}>
        <DetailHeader
          section="inscripciones"
          title={`${inscripcion.apellido}, ${inscripcion.nombre}`}
          description={
            <Stack direction="row" alignItems="center" flexWrap="wrap" gap={1}>
              <Pill
                label={"Inscripción · " + estadoMeta.label}
                color={estadoMeta.color}
                variant="filled"
              />
              <Pill
                variant="outlined"
                label={"Documentación · " + documentacionMeta.label}
                color={documentacionMeta.color}
              />
              {user?.rol === "ADMIN" && (
                <Button size="small" href={"/gestion/auditoria?inscripcion=" + id}>
                  Ver historial
                </Button>
              )}
            </Stack>
          }
          actions={
            position >= 0 &&
            ids.length > 1 && (
              <Stack direction="row" alignItems="center" justifyContent="center" spacing={1}>
                <Button disabled={busy || !position} onClick={() => navigate(ids[position - 1])}>
                  Anterior
                </Button>
                <Typography variant="body2">
                  {position + 1} de {ids.length}
                </Typography>
                <Button
                  disabled={busy || position === ids.length - 1}
                  onClick={() => navigate(ids[position + 1])}
                >
                  Siguiente
                </Button>
              </Stack>
            )
          }
        />
        <Stack spacing={2}>
          <Paper variant="outlined" sx={{ ...panelStyle, p: { xs: 2, sm: 3 } }}>
            <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
              <FormControl size="small" sx={{ minWidth: 230 }}>
                <InputLabel id="estado-label">Estado de inscripción</InputLabel>
                <Select
                  labelId="estado-label"
                  label="Estado de inscripción"
                  value={inscripcion.estado}
                  onChange={handleEstadoChange}
                  disabled={savingEstado}
                >
                  {INSCRIPCION_ESTADOS.map((item) => (
                    <MenuItem key={item} value={item}>
                      {getEstadoInscripcionPrivadaMeta(item).label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl size="small" sx={{ minWidth: 230 }}>
                <InputLabel id="documentacion-label">Documentación</InputLabel>
                <Select
                  labelId="documentacion-label"
                  label="Documentación"
                  value={inscripcion.documentacion}
                  onChange={handleDocumentacionChange}
                  disabled={savingDocumentacion}
                >
                  {INSCRIPCION_DOCUMENTACIONES.map((item) => (
                    <MenuItem key={item} value={item}>
                      {getDocumentacionCursanteMeta(item).label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>
          </Paper>

          <Paper variant="outlined" sx={{ ...panelStyle, p: { xs: 2, sm: 3 } }}>
            <Typography variant="h6" mb={2}>
              Datos personales
            </Typography>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={3} useFlexGap flexWrap="wrap">
              <DataItem label="DNI" value={inscripcion.dni} />
              <DataItem label="Email" value={inscripcion.email ?? "-"} />
              <DataItem label="Celular" value={inscripcion.celular ?? "-"} />
              <DataItem
                label="Prioridad"
                value={inscripcion.prioridad != null ? String(inscripcion.prioridad) : "-"}
              />
              <DataItem label="Lista de espera" value={inscripcion.listaEspera ? "Si" : "No"} />
              <DataItem label="Condicionada" value={inscripcion.condicionada ? "Si" : "No"} />
            </Stack>
          </Paper>

          <Paper variant="outlined" sx={{ ...panelStyle, p: { xs: 2, sm: 3 } }}>
            <Typography variant="h6" mb={2}>
              Cohorte
            </Typography>
            <Stack spacing={1.5}>
              <Stack direction="row" alignItems="center" spacing={1.5}>
                <Typography fontWeight={600}>
                  {inscripcion.cohorte.nombre} ({inscripcion.cohorte.anio})
                </Typography>
                <Pill
                  label={getEstadoCohorteMeta(inscripcion.cohorte.estado).label}
                  color={getEstadoCohorteMeta(inscripcion.cohorte.estado).color}
                />
              </Stack>
              <Typography variant="body2" color="text.secondary">
                {inscripcion.cohorte.postitulo.nombre} ({inscripcion.cohorte.postitulo.codigo})
              </Typography>
              <Typography variant="body2">
                Periodo de inscripcion:{" "}
                {inscripcion.cohorte.fechaInicioInscripcion
                  ? formatDate(inscripcion.cohorte.fechaInicioInscripcion, "short")
                  : "-"}{" "}
                al{" "}
                {inscripcion.cohorte.fechaFinInscripcion
                  ? formatDate(inscripcion.cohorte.fechaFinInscripcion, "short")
                  : "-"}
              </Typography>
            </Stack>
          </Paper>

          <Paper variant="outlined" sx={{ ...panelStyle, p: { xs: 2, sm: 3 } }}>
            <Typography variant="h6" mb={2}>
              Documentos y observaciones
            </Typography>
            <Box
              sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2 }}
            >
              {(["dni", "titulo"] as const).map((tipo) => (
                <DocumentoInscripcion
                  key={tipo}
                  id={id}
                  tipo={tipo}
                  path={tipo === "dni" ? inscripcion.dniAdjuntoUrl : inscripcion.tituloAdjuntoUrl}
                  initial={tipo === "dni" ? inscripcion.revisionDni : inscripcion.revisionTitulo}
                  onSaving={(saving) => setPending((n) => n + (saving ? 1 : -1))}
                />
              ))}
            </Box>
            <Typography variant="body2" color="text.secondary" my={2}>
              La revisión individual se guarda al instante. Actualizá el estado general de
              documentación por separado.
            </Typography>
            <Stack spacing={1.5}>
              <Typography variant="body2" color="text.secondary">
                Observaciones
              </Typography>

              <TextField
                multiline
                minRows={3}
                value={observacionesDraft}
                onChange={(event) => setObservacionesDraft(event.target.value)}
                placeholder="Agregar observaciones internas"
              />

              <Stack direction="row" justifyContent="flex-end">
                <ActionButton
                  loading={savingObservaciones}
                  disabledHint="Modificá las observaciones para guardar los cambios."
                  variant="contained"
                  size="small"
                  onClick={() => void saveObservaciones()}
                  disabled={
                    savingObservaciones || observacionesDraft === (inscripcion.observaciones ?? "")
                  }
                >
                  Guardar observaciones
                </ActionButton>
              </Stack>
            </Stack>
          </Paper>

          <Paper variant="outlined" sx={{ ...panelStyle, p: { xs: 2, sm: 3 } }}>
            <Typography variant="h6" mb={2}>
              Datos de formulario
            </Typography>
            {datosFormularioEntries.length === 0 ? (
              <Typography color="text.secondary">Sin datos de formulario</Typography>
            ) : (
              <Stack spacing={2}>
                {datosFormularioEntries.map(([key, value]) => (
                  <Box key={key}>
                    <Typography variant="body2" color="text.secondary">
                      {inscripcion.etiquetasFormulario?.[key] ?? formatFieldLabel(key)}
                    </Typography>
                    <RenderFieldValue value={value} />
                  </Box>
                ))}
              </Stack>
            )}
          </Paper>
        </Stack>
      </Stack>
    </>
  );
}
