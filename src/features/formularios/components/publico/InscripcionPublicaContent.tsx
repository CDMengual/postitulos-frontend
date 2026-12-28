"use client";

import FormDialog from "@/shared/components/ui/FormDialog";
import ContactLink from "./ContactLink";
import { useState, useRef } from "react";
import "@fontsource-variable/inter";
import {
  Alert,
  Box,
  Button,
  Container,
  Paper,
  Stack,
  Typography,
  ThemeProvider,
  Chip,
  Skeleton,
} from "@mui/material";
import {
  EventBusyOutlined,
  WarningAmberRounded,
  ArrowBack,
  ArrowForward,
  CalendarMonthOutlined,
  SchoolOutlined,
} from "@mui/icons-material";
import theme from "@/shared/theme/gestionGlass";
import { panelStyle } from "@/shared/theme/gestion";
import Formulario from "./Formulario";
import type { CohortePublica } from "@/features/cohortes/model/types";
import { useCohortesEnInscripcion } from "@/features/formularios/hooks/useCohortesEnInscripcion";
import { formatDate } from "@/shared/lib/date";

function availability(c: CohortePublica) {
  if (c.fueraDePeriodoInscripcion || !c.enPeriodoInscripcion) return "Fuera de período";
  if (c.sinCuposDisponibles || !c.tieneCuposDisponibles) return "Sin cupos";
  if (!c.formulario) return "Formulario no disponible";
  return null;
}

function period(c: CohortePublica) {
  const date = (s: string) => formatDate(s, "short", { timeZone: "UTC" });
  const start = c.fechaInicioInscripcion,
    end = c.fechaFinInscripcion;
  if (start && end) return "Del " + date(start) + " al " + date(end);
  if (end) return "Hasta el " + date(end);
  if (start) return "Desde el " + date(start);
  return null;
}

const offerGrid = {
  display: "grid",
  gap: 2,
  gridTemplateColumns: { xs: "1fr", sm: "repeat(2,minmax(0,1fr))" },
};
export default function InscripcionPublicaContent() {
  const { cohortes, selectedCohorte, loading, error, setSelectedId, refresh } =
    useCohortesEnInscripcion();
  const [status, setStatus] = useState<"idle" | "dirty" | "sending">("idle");
  const heading = useRef<HTMLHeadingElement>(null);
  const [confirm, setConfirm] = useState(false);
  function select(id: string) {
    if (status === "sending") return;
    setConfirm(false);
    setStatus("idle");
    setSelectedId(id);
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }
  return (
    <ThemeProvider theme={theme}>
      <Box
        sx={{
          minHeight: "100dvh",
          bgcolor: "background.default",
          color: "text.primary",
          display: "flex",
          flexDirection: "column",
          overflowWrap: "anywhere",
        }}
      >
        <Box
          component="header"
          sx={{ bgcolor: "white", borderBottom: "4px solid", borderColor: "primary.main" }}
        >
          <Container maxWidth="md">
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              py={2}
              gap={2}
            >
              <Box
                component="img"
                src="/assets/logos/banner_pba.svg"
                alt="Gobierno de la Provincia de Buenos Aires"
                sx={{ width: { xs: 146, sm: 190 }, maxWidth: "56%" }}
              />
              <Typography variant="body2" fontWeight={700} color="text.secondary" textAlign="right">
                Postítulos DPES
              </Typography>
            </Stack>
          </Container>
        </Box>
        <Container component="main" sx={{ flex: 1, pb: 5 }} maxWidth="md">
          <Stack spacing={2.5} pt={{ xs: 2, sm: 4 }}>
            <Paper variant="outlined" sx={{ ...panelStyle, p: { xs: 2, sm: 3 } }}>
              {selectedCohorte && (
                <Button
                  startIcon={<ArrowBack />}
                  disabled={status === "sending"}
                  onClick={() => (status === "dirty" ? setConfirm(true) : select(""))}
                  sx={{ mb: 1, color: "#006b78" }}
                >
                  Volver a la oferta
                </Button>
              )}
              <Stack direction="row" alignItems="center" gap={2}>
                <Box
                  sx={{
                    display: { xs: "none", sm: "grid" },
                    placeItems: "center",
                    bgcolor: "#e5f7f9",
                    color: "#006b78",
                    width: 56,
                    height: 56,
                    borderRadius: 3,
                    flexShrink: 0,
                  }}
                >
                  <SchoolOutlined fontSize="large" />
                </Box>
                <Box>
                  <Typography
                    component="h1"
                    ref={heading}
                    tabIndex={-1}
                    sx={{
                      fontSize: { xs: 23, sm: 28 },
                      fontWeight: 700,
                      lineHeight: 1.25,
                      outline: "none",
                    }}
                  >
                    {selectedCohorte?.postitulo.nombre ?? "Inscripción a postítulos"}
                  </Typography>
                  <Typography color="text.secondary" mt={0.75}>
                    {selectedCohorte
                      ? "Cohorte " + selectedCohorte.anio
                      : "Elegí un postítulo para consultar los requisitos y completar la preinscripción."}
                  </Typography>
                </Box>
              </Stack>
            </Paper>
            {loading ? (
              <Box role="status" aria-label="Cargando oferta" sx={offerGrid}>
                {[1, 2].map((n) => (
                  <Paper key={n} variant="outlined" sx={{ ...panelStyle, p: 2.5 }}>
                    <Stack gap={2}>
                      <Stack direction="row" justifyContent="space-between">
                        <Skeleton width="32%" />
                        <Skeleton variant="rounded" width="40%" height={24} />
                      </Stack>
                      <Skeleton width="84%" height={28} />
                      <Skeleton width="62%" />
                      <Skeleton variant="rounded" height={44} />
                    </Stack>
                  </Paper>
                ))}
              </Box>
            ) : error ? (
              <Alert
                severity="error"
                action={
                  <Button color="inherit" onClick={() => void refresh()}>
                    Reintentar
                  </Button>
                }
              >
                {error}
              </Alert>
            ) : selectedCohorte ? (
              <Formulario key={selectedCohorte.id} cohorte={selectedCohorte} onStatus={setStatus} />
            ) : !cohortes.length ? (
              <Paper
                variant="outlined"
                role="status"
                sx={{ ...panelStyle, textAlign: "center", px: 2, py: 5 }}
              >
                <EventBusyOutlined sx={{ fontSize: 42, color: "#007c8c" }} />
                <Typography component="h2" variant="h6" mt={1}>
                  No hay inscripciones abiertas
                </Typography>
                <Typography color="text.secondary" mt={1}>
                  Cuando se abra una nueva cohorte, vas a poder inscribirte desde esta página.
                </Typography>
              </Paper>
            ) : (
              <Box sx={offerGrid}>
                {cohortes.map((c) => {
                  const reason = availability(c),
                    dates = period(c);
                  return (
                    <Paper
                      component="article"
                      key={c.id}
                      variant="outlined"
                      sx={{
                        ...panelStyle,
                        p: 2.5,
                        display: "flex",
                        flexDirection: "column",
                        gap: 2,
                        minWidth: 0,
                      }}
                    >
                      <Stack
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        gap={1}
                        flexWrap="wrap"
                      >
                        <Typography variant="body2" fontWeight={600} color="text.secondary">
                          Cohorte {c.anio}
                        </Typography>
                        <Chip
                          size="small"
                          label={reason ?? "Inscripción abierta"}
                          sx={{
                            fontWeight: 600,
                            color: reason ? "#854400" : "#05603a",
                            bgcolor: reason ? "#fff3db" : "#e9faf1",
                          }}
                        />
                      </Stack>
                      <Typography component="h2" variant="h6" lineHeight={1.35} flex={1}>
                        {c.postitulo.nombre}
                      </Typography>
                      {dates && (
                        <Stack direction="row" alignItems="center" gap={1} color="text.secondary">
                          <CalendarMonthOutlined fontSize="small" />
                          <Typography variant="body2">{dates}</Typography>
                        </Stack>
                      )}
                      {!reason && (
                        <Button
                          variant="contained"
                          disableElevation
                          endIcon={<ArrowForward />}
                          aria-label={
                            "Ver requisitos e inscribirme en " + c.postitulo.nombre + " " + c.anio
                          }
                          onClick={() => select(String(c.id))}
                          sx={{ minHeight: 44, borderRadius: "10px" }}
                        >
                          Ver requisitos e inscribirme
                        </Button>
                      )}
                    </Paper>
                  );
                })}
              </Box>
            )}
          </Stack>
        </Container>
        <Box
          component="footer"
          sx={{ borderTop: 1, borderColor: "divider", bgcolor: "white", py: 3 }}
        >
          <Container maxWidth="md">
            <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" gap={1}>
              <Typography fontWeight={600}>Postítulos DPES · Provincia de Buenos Aires</Typography>
              <Typography variant="body2">
                Consultas · <ContactLink />
              </Typography>
            </Stack>
          </Container>
        </Box>
        <FormDialog
          open={confirm}
          onClose={() => setConfirm(false)}
          title="¿Volver a la oferta?"
          icon={<WarningAmberRounded />}
          destructive
          maxWidth="xs"
          busy={false}
          cancelLabel="Seguir completando"
          actions={
            <Button color="error" variant="contained" onClick={() => select("")}>
              Descartar y volver
            </Button>
          }
        >
          Se perderán las respuestas y los archivos que cargaste en esta preinscripción.
        </FormDialog>
      </Box>
    </ThemeProvider>
  );
}
