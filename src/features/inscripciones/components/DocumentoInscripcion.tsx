"use client";

import ActionButton from "@/shared/components/ui/ActionButton";
import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { getSignedInscripcionDocumentoUrl } from "../api";
import type { RevisionAdjunto } from "../model/types";
import api from "@/shared/api/client";
import { appToast } from "@/shared/lib/toast";

interface Props {
  id: number;
  tipo: "dni" | "titulo";
  path: string | null;
  initial: RevisionAdjunto;
  onSaving: (saving: boolean) => void;
}

export default function DocumentoInscripcion({ id, tipo, path, initial, onSaving }: Props) {
  const title = tipo === "dni" ? "DNI" : "Título";
  const [revision, setRevision] = useState(initial);
  const [pending, setPending] = useState<RevisionAdjunto | undefined>(undefined);
  const saving = pending !== undefined;
  const [file, setFile] = useState<{ url: string; pdf: boolean; name: string }>();
  const [external, setExternal] = useState<string>();
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [zoom, setZoom] = useState(100);
  const [angle, setAngle] = useState(0);

  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    const { signal } = controller;
    let url: string | undefined;
    async function load() {
      const signed = await getSignedInscripcionDocumentoUrl(id, tipo);
      if (signal.aborted) return;
      if (signed.bucket === "external") {
        if (!/^https?:\/\//i.test(signed.signedUrl)) throw new Error();
        setExternal(signed.signedUrl);
        return;
      }
      const response = await fetch(signed.signedUrl, {
        signal,
        cache: "no-store",
        referrerPolicy: "no-referrer",
      });
      if (!response.ok) throw new Error();
      const blob = await response.blob();
      if (signal.aborted) return;
      const pdf = blob.type === "application/pdf" || /\.pdf$/i.test(signed.path);
      if (!blob.size) throw new Error();
      url = URL.createObjectURL(pdf ? blob.slice(0, blob.size, "application/pdf") : blob);
      setFile({ url, pdf, name: signed.path.split("/").pop() || tipo });
    }
    load().catch(() => {
      if (!signal.aborted) setError(true);
    });
    return () => {
      controller.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [id, tipo, path, attempt]);

  async function save(next: RevisionAdjunto) {
    setPending(next);
    onSaving(true);
    try {
      await api.patch(`/inscripciones/${id}/documentos/${tipo}`, { revision: next });
      setRevision(next);
    } catch {
      appToast.error("No se pudo guardar la revisión del documento");
    } finally {
      setPending(undefined);
      onSaving(false);
    }
  }

  return (
    <Paper variant="outlined" sx={{ p: 2, minWidth: 0, borderRadius: "16px" }}>
      <Stack spacing={1.5}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Typography variant="h6">{title}</Typography>
          <Chip
            size="small"
            label={
              !path
                ? "Sin adjunto"
                : revision === "VERIFICADO"
                  ? "Verificado"
                  : revision === "OBSERVADO"
                    ? "Observado"
                    : "Pendiente"
            }
            color={
              !path
                ? "default"
                : revision === "VERIFICADO"
                  ? "success"
                  : revision === "OBSERVADO"
                    ? "warning"
                    : "default"
            }
          />
        </Stack>
        {!path ? (
          <Typography color="text.secondary">No se adjuntó este documento.</Typography>
        ) : external ? (
          <Alert severity="info">
            Este archivo se aloja en un sitio externo.
            <Button href={external} target="_blank" rel="noopener noreferrer" size="small">
              Abrir original
            </Button>
          </Alert>
        ) : error ? (
          <Alert
            severity="warning"
            action={
              <Button
                onClick={() => {
                  setFile(undefined);
                  setError(false);
                  setAttempt((n) => n + 1);
                }}
              >
                Reintentar
              </Button>
            }
          >
            Vista previa no disponible
          </Alert>
        ) : !file ? (
          <CircularProgress size={24} aria-label={`Cargando ${title}`} />
        ) : (
          <Box
            sx={{
              height: "55vh",
              minHeight: 320,
              overflow: "auto",
              bgcolor: "action.hover",
              borderRadius: 1,
            }}
          >
            {file.pdf ? (
              <iframe
                title={title}
                src={file.url}
                width="100%"
                height="100%"
                style={{ border: 0 }}
              />
            ) : (
              <Box
                sx={{
                  width: zoom + "%",
                  height: zoom + "%",
                  position: "relative",
                  containerType: "size",
                }}
              >
                <Box
                  component="img"
                  alt={title}
                  src={file.url}
                  onError={() => setError(true)}
                  sx={{
                    width: angle % 180 ? "100cqh" : "100cqw",
                    height: angle % 180 ? "100cqw" : "100cqh",
                    position: "absolute",
                    left: "50%",
                    top: "50%",
                    objectFit: "contain",
                    transform: `translate(-50%, -50%) rotate(${angle}deg)`,
                  }}
                />
              </Box>
            )}
          </Box>
        )}
        {file && (
          <Stack direction="row" flexWrap="wrap" useFlexGap spacing={1}>
            {!file.pdf && !error && (
              <>
                <Button
                  size="small"
                  aria-label="Reducir"
                  disabled={zoom <= 100}
                  onClick={() => setZoom(zoom - 25)}
                >
                  −
                </Button>
                <Button size="small" title="Restablecer zoom" onClick={() => setZoom(100)}>
                  {zoom}%
                </Button>
                <Button
                  size="small"
                  aria-label="Ampliar"
                  disabled={zoom >= 300}
                  onClick={() => setZoom(zoom + 25)}
                >
                  +
                </Button>
                <Button size="small" onClick={() => setAngle((angle + 90) % 360)}>
                  Girar
                </Button>
              </>
            )}
            {file.pdf && (
              <Button size="small" href={file.url} target="_blank" rel="noopener noreferrer">
                Abrir PDF
              </Button>
            )}
            <Button size="small" href={file.url} download={file.name}>
              Descargar
            </Button>
          </Stack>
        )}
        {path && (
          <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
            <ActionButton
              size="small"
              variant="outlined"
              color="success"
              loading={pending === "VERIFICADO"}
              disabledHint={
                saving
                  ? undefined
                  : revision === "VERIFICADO"
                    ? "El documento ya está verificado."
                    : "Esperá a que se cargue el documento para verificarlo."
              }
              disabled={saving || (!file && !external) || revision === "VERIFICADO"}
              onClick={() => save("VERIFICADO")}
            >
              Verificar
            </ActionButton>
            <ActionButton
              size="small"
              variant="outlined"
              color="warning"
              loading={pending === "OBSERVADO"}
              disabledHint={saving ? undefined : "El documento ya está observado."}
              disabled={saving || revision === "OBSERVADO"}
              onClick={() => save("OBSERVADO")}
            >
              Observar
            </ActionButton>
            {revision && (
              <Button
                size="small"
                loading={pending === null}
                disabled={saving}
                onClick={() => save(null)}
              >
                Volver a pendiente
              </Button>
            )}
          </Stack>
        )}
      </Stack>
    </Paper>
  );
}
