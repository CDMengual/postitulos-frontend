"use client";

import ActionButton from "@/shared/components/ui/ActionButton";
import { panelStyle } from "@/shared/theme/gestion";
import DetailHeader from "@/shared/components/ui/DetailHeader";
import ContentLoading from "@/shared/components/ui/ContentLoading";

import { useMemo } from "react";
import { useParams } from "next/navigation";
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
import Pill from "@/shared/components/ui/Pill";
import { useAulaCursanteDetail } from "@/features/aulas";
import { DocumentacionCursante, EstadoCursante } from "@/features/cursantes";
import { getDocumentacionCursanteMeta, getEstadoCursanteMeta } from "@/constants/pillColor";
import { formatDate } from "@/shared/lib/date";

const ESTADOS: EstadoCursante[] = ["ACTIVO", "ADEUDA", "BAJA"];
const DOCUMENTACIONES: DocumentacionCursante[] = ["VERIFICADA", "PENDIENTE", "NO_CORRESPONDE"];

function DataItem({ label, value }: { label: string; value: string | number }) {
  return (
    <Box>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography fontWeight={500}>{value || "-"}</Typography>
    </Box>
  );
}

export default function AulaCursanteDetailPage() {
  const params = useParams<{ id: string; cursanteId: string }>();
  const aulaId = Number(params.id);
  const cursanteId = Number(params.cursanteId);
  const {
    detail,
    loading,
    savingObservaciones,
    savingEstado,
    savingDocumentacion,
    openingDniDoc,
    openingTituloDoc,
    observacionesDraft,
    setObservacionesDraft,
    changeEstado,
    changeDocumentacion,
    saveObservaciones,
    openDocumento,
    estadoValue,
    documentacionValue,
  } = useAulaCursanteDetail(aulaId, cursanteId);

  const estadoMeta = useMemo(
    () => getEstadoCursanteMeta(estadoValue as EstadoCursante | undefined),
    [estadoValue]
  );
  const documentacionMeta = useMemo(
    () => getDocumentacionCursanteMeta(documentacionValue as DocumentacionCursante | undefined),
    [documentacionValue]
  );

  const handleEstadoChange = async (event: SelectChangeEvent<EstadoCursante>) => {
    await changeEstado(event.target.value as EstadoCursante);
  };

  const handleDocumentacionChange = async (event: SelectChangeEvent<DocumentacionCursante>) => {
    await changeDocumentacion(event.target.value as DocumentacionCursante);
  };

  if (loading && !detail) {
    return <ContentLoading />;
  }

  if (!detail) return null;

  const { cursante, inscripcionAula } = detail;

  return (
    <>
      <Stack spacing={2}>
        <DetailHeader
          section="aulas"
          parent={{
            href: `/gestion/aulas/${aulaId}`,
            label: inscripcionAula.aula?.codigo || "Aula",
          }}
          title={`${cursante.apellido}, ${cursante.nombre}`}
          description={
            <Stack direction="row" alignItems="center" flexWrap="wrap" gap={1}>
              <Pill
                label={"Cursada · " + estadoMeta.label}
                color={estadoMeta.color}
                variant="filled"
              />
              <Pill
                variant="outlined"
                label={"Documentación · " + documentacionMeta.label}
                color={documentacionMeta.color}
              />
            </Stack>
          }
        />
        <Stack spacing={2}>
          <Paper variant="outlined" sx={{ ...panelStyle, p: { xs: 2, sm: 3 } }}>
            <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
              <FormControl size="small" sx={{ minWidth: 220 }}>
                <InputLabel id="estado-aula-cursante-label">Estado de cursada</InputLabel>
                <Select
                  labelId="estado-aula-cursante-label"
                  label="Estado de cursada"
                  value={inscripcionAula.estado}
                  onChange={handleEstadoChange}
                  disabled={savingEstado}
                >
                  {ESTADOS.map((estado) => (
                    <MenuItem key={estado} value={estado}>
                      {getEstadoCursanteMeta(estado).label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl size="small" sx={{ minWidth: 220 }}>
                <InputLabel id="documentacion-aula-cursante-label">Documentación</InputLabel>
                <Select
                  labelId="documentacion-aula-cursante-label"
                  label="Documentación"
                  value={inscripcionAula.documentacion}
                  onChange={handleDocumentacionChange}
                  disabled={savingDocumentacion || !detail.puedeRevisarDocumentos}
                >
                  {DOCUMENTACIONES.map((documentacion) => (
                    <MenuItem key={documentacion} value={documentacion}>
                      {getDocumentacionCursanteMeta(documentacion).label}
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
              <DataItem label="DNI" value={cursante.dni} />
              <DataItem label="Email" value={cursante.email ?? "-"} />
              <DataItem label="Celular" value={cursante.celular ?? "-"} />
              <DataItem label="Título" value={cursante.titulo ?? "-"} />
              <DataItem
                label="Region"
                value={cursante.distrito?.regionId ?? cursante.regionId ?? "-"}
              />
              <DataItem label="Distrito" value={cursante.distrito?.nombre ?? "-"} />
            </Stack>
          </Paper>

          <Paper variant="outlined" sx={{ ...panelStyle, p: { xs: 2, sm: 3 } }}>
            <Typography variant="h6" mb={2}>
              Inscripcion en aula
            </Typography>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={3} useFlexGap flexWrap="wrap">
              <DataItem
                label="Fecha de alta"
                value={inscripcionAula.createdAt ? formatDate(inscripcionAula.createdAt) : "-"}
              />
              <DataItem
                label="Ultima actualizacion"
                value={inscripcionAula.updatedAt ? formatDate(inscripcionAula.updatedAt) : "-"}
              />
            </Stack>
          </Paper>

          <Paper variant="outlined" sx={{ ...panelStyle, p: { xs: 2, sm: 3 } }}>
            <Typography variant="h6" mb={2}>
              Observaciones y adjuntos
            </Typography>

            <Stack spacing={1.5}>
              <Typography variant="body2" color="text.secondary">
                Observaciones
              </Typography>

              <TextField
                multiline
                minRows={4}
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
                    savingObservaciones ||
                    observacionesDraft === (inscripcionAula.observaciones ?? "")
                  }
                >
                  Guardar observaciones
                </ActionButton>
              </Stack>

              <Stack direction={{ xs: "column", sm: "row" }} spacing={2} useFlexGap>
                {inscripcionAula.dniAdjuntoUrl && (
                  <Button
                    variant="outlined"
                    size="small"
                    disabled={openingDniDoc}
                    onClick={() => void openDocumento("dni")}
                  >
                    Ver DNI adjunto
                  </Button>
                )}

                {inscripcionAula.tituloAdjuntoUrl && (
                  <Button
                    variant="outlined"
                    size="small"
                    disabled={openingTituloDoc}
                    onClick={() => void openDocumento("titulo")}
                  >
                    Ver título adjunto
                  </Button>
                )}
              </Stack>
            </Stack>
          </Paper>
        </Stack>
      </Stack>
    </>
  );
}
