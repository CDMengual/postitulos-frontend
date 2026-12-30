"use client";

import FormDialog from "@/shared/components/ui/FormDialog";
import ContactLink, { contactEmail } from "./ContactLink";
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
  MailOutlineRounded,
  FactCheckOutlined,
  MenuBookOutlined,
  MarkEmailReadOutlined,
  WarningAmberRounded,
  ArrowBack,
  ArrowForward,
  CalendarMonthOutlined,
  SchoolOutlined,
} from "@mui/icons-material";
import theme, { glass } from "@/shared/theme/gestionGlass";
import { panelStyle } from "@/shared/theme/gestion";
import Formulario from "./Formulario";
import type { CohortePublica } from "@/features/cohortes/model/types";
import { useCohortesEnInscripcion } from "@/features/formularios/hooks/useCohortesEnInscripcion";
import { formatDate } from "@/shared/lib/date";

function availability(c: CohortePublica) {
  if (c.estadoInscripcion && !c.inscripcionHabilitada) return c.estadoInscripcion;
  if (!c.formulario) return "Formulario no disponible";
  if (c.estadoInscripcion) return null;
  if (c.fueraDePeriodoInscripcion || !c.enPeriodoInscripcion) return "Fuera de período";
  if (c.sinCuposDisponibles || !c.tieneCuposDisponibles) return "Sin cupos";
  return c.inscripcionHabilitada ? null : "Inscripción no disponible";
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

const steps = [
  {
    icon: MenuBookOutlined,
    title: "Elegí un postítulo",
    description: "Consultá la propuesta, las fechas y los requisitos de la cohorte.",
  },
  {
    icon: FactCheckOutlined,
    title: "Completá el formulario",
    description: "Ingresá tus datos y adjuntá la documentación solicitada.",
  },
  {
    icon: MarkEmailReadOutlined,
    title: "Revisá tu correo",
    description: "Te avisaremos el resultado de la revisión y cómo continuar.",
  },
];

function RegistrationSteps() {
  return (
    <Box component="section" aria-labelledby="steps-title" sx={{ pt: { xs: 0, sm: 1 } }}>
      <Typography
        id="steps-title"
        component="h2"
        textAlign="center"
        sx={{ fontWeight: 700, fontSize: { xs: 19, sm: 22 }, mb: { xs: 1, sm: 1.5 } }}
      >
        ¿Cómo funciona la inscripción?
      </Typography>
      <Box
        component="ol"
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "repeat(3,minmax(0,1fr))" },
          listStyle: "none",
          p: 0,
          m: 0,
          gap: { xs: 1, sm: 1.5 },
        }}
      >
        {steps.map(({ icon: Icon, title, description }, index) => (
          <Paper
            key={title}
            component="li"
            variant="outlined"
            sx={{
              ...panelStyle,
              p: { xs: 1.25, sm: 2 },
              display: { xs: "grid", sm: "block" },
              gridTemplateColumns: "auto 1fr",
              columnGap: 1.5,
            }}
          >
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              sx={{ gridRow: "span 2", alignSelf: "start", mb: { sm: 1 } }}
            >
              <Box
                sx={{
                  display: "grid",
                  placeItems: "center",
                  width: 40,
                  height: 40,
                  borderRadius: "13px",
                  bgcolor: "#e5f7f9",
                  color: "#006b78",
                }}
              >
                <Icon />
              </Box>
              <Typography
                aria-hidden
                display={{ xs: "none", sm: "block" }}
                fontWeight={700}
                color="#527681"
                fontSize={14}
              >
                0{index + 1}
              </Typography>
            </Stack>
            <Typography component="h3" fontSize={16} fontWeight={700} mb={0.5}>
              {title}
            </Typography>
            <Typography color="text.secondary" lineHeight={1.55}>
              {description}
            </Typography>
          </Paper>
        ))}
      </Box>
    </Box>
  );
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
          backgroundImage:
            "radial-gradient(ellipse at 15% 0%, #00aec31a, transparent 55%),radial-gradient(ellipse at 95% 32%, #528cc910, transparent 52%)",
          color: "text.primary",
          display: "flex",
          flexDirection: "column",
          overflowWrap: "anywhere",
        }}
      >
        <Box
          component="header"
          sx={{
            bgcolor: "white",
            ...glass("rgba(255,255,255,.9)", 12),
            boxShadow: "0 3px 14px #1636490a",
            "&::after": {
              content: '""',
              display: "block",
              height: 3,
              background: "linear-gradient(90deg,#00aec3,#007c8c,#07566a)",
            },
          }}
        >
          <Box
            component="img"
            src="/assets/logos/banner_pba.svg"
            alt="Dirección General de Cultura y Educación · Gobierno de la Provincia de Buenos Aires"
            sx={{
              display: "block",
              width: { xs: 218, sm: 280 },
              maxWidth: "90%",
              height: "auto",
              mx: "auto",
              py: { xs: 1, sm: 1.25 },
              boxSizing: "content-box",
            }}
          />
        </Box>
        <Container
          component="main"
          sx={{ flex: 1, py: { xs: 1, sm: "clamp(16px, 3vh, 36px)" } }}
          maxWidth="md"
        >
          <Stack spacing={{ xs: 1, sm: 2 }}>
            <Box
              sx={{
                position: "relative",
                overflow: "hidden",
                borderRadius: "24px",
                px: { xs: 2.5, sm: 4 },
                py: { xs: 2, sm: "clamp(16px, 3vh, 32px)" },
                color: "white",
                background: "linear-gradient(115deg,#005469 0%, #006f7e 62%, #009aac 100%)",
                boxShadow: "0 8px 22px #00586a20, inset 0 1px 0 #ffffff44",
              }}
            >
              <Box
                aria-hidden
                sx={{
                  position: "absolute",
                  right: { xs: -110, sm: -26 },
                  top: "50%",
                  transform: "translateY(-50%)",
                  width: 254,
                  height: 254,
                  borderRadius: "50%",
                  backgroundColor: "#ffffff0c",
                  border: "1px solid #ffffff30",
                  boxShadow: "0 0 0 40px #ffffff0a,0 0 0 82px #ffffff09",
                  display: "grid",
                  placeItems: "center",
                  pointerEvents: "none",
                }}
              >
                <SchoolOutlined
                  sx={{
                    display: { xs: "none", sm: "block" },
                    fontSize: 88,
                    color: "#ffffffde",
                    transform: "rotate(-10deg)",
                  }}
                />
              </Box>
              <Box sx={{ position: "relative", pr: { sm: 23 } }}>
                {selectedCohorte ? (
                  <Button
                    startIcon={<ArrowBack />}
                    disabled={status === "sending"}
                    onClick={() => (status === "dirty" ? setConfirm(true) : select(""))}
                    color="inherit"
                    sx={{
                      mb: 1,
                      ml: -1,
                      "&:hover": { bgcolor: "#ffffff18" },
                      "&.Mui-focusVisible": { outlineColor: "white" },
                    }}
                  >
                    Volver a la oferta
                  </Button>
                ) : (
                  <Typography
                    fontWeight={600}
                    sx={{
                      fontSize: 12,
                      letterSpacing: 1.5,
                      textTransform: "uppercase",
                      mb: 1,
                      color: "#bff7fa",
                    }}
                  >
                    Formación docente permanente
                  </Typography>
                )}
                <Typography
                  component="h1"
                  ref={heading}
                  tabIndex={-1}
                  sx={{
                    fontSize: { xs: 26, sm: selectedCohorte ? 28 : 34 },
                    fontWeight: 700,
                    lineHeight: 1.2,
                    letterSpacing: "-.025em",
                    outline: "none",
                  }}
                >
                  {selectedCohorte?.postitulo.nombre ?? "Inscripción a postítulos"}
                </Typography>
                <Typography mt={1} sx={{ fontSize: { xs: 14, sm: 15 }, color: "#f1fcff" }}>
                  {selectedCohorte
                    ? "Cohorte " + selectedCohorte.anio
                    : cohortes.some((c) => !availability(c))
                      ? "Elegí una propuesta para ver los requisitos y completar tu preinscripción."
                      : "Consultá las convocatorias y los pasos para preinscribirte."}
                </Typography>
              </Box>
            </Box>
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
              <Formulario
                key={selectedCohorte.id}
                cohorte={selectedCohorte}
                motivo={availability(selectedCohorte)}
                onStatus={setStatus}
              />
            ) : !cohortes.length ? (
              <Paper
                variant="outlined"
                role="status"
                sx={{
                  ...panelStyle,
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: { xs: 1.25, sm: 2 },
                  p: { xs: 1.75, sm: 2.5 },
                }}
              >
                <Box
                  sx={{
                    display: "grid",
                    placeItems: "center",
                    width: { xs: 38, sm: 52 },
                    height: { xs: 38, sm: 52 },
                    borderRadius: "50%",
                    color: "#007887",
                    bgcolor: "#e3f7fa",
                  }}
                >
                  <EventBusyOutlined sx={{ fontSize: { xs: 22, sm: 27 } }} />
                </Box>
                <Box sx={{ flex: "1 1 200px" }}>
                  <Typography
                    component="h2"
                    sx={{ fontSize: { xs: 17, sm: 20 }, fontWeight: 700, lineHeight: 1.3 }}
                  >
                    No hay inscripciones abiertas
                  </Typography>
                  <Typography color="text.secondary" mt={0.5}>
                    Las próximas convocatorias se publicarán en esta página.
                  </Typography>
                </Box>
                <Button
                  variant="outlined"
                  startIcon={<MailOutlineRounded />}
                  href={"mailto:" + contactEmail}
                  sx={{ minHeight: 40, width: { xs: "100%", sm: "auto" } }}
                >
                  Realizar una consulta
                </Button>
              </Paper>
            ) : (
              <Box sx={offerGrid}>
                {cohortes.map((c) => {
                  const reason = availability(c),
                    dates = period(c),
                    action = reason
                      ? "Ver información y requisitos"
                      : "Ver requisitos e inscribirme";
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
                          label={
                            reason ??
                            (c.estadoInscripcion === "Lista de espera"
                              ? "Lista de espera"
                              : "Inscripción abierta")
                          }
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
                      <Button
                        variant={reason ? "outlined" : "contained"}
                        disableElevation
                        endIcon={<ArrowForward />}
                        aria-label={action + " · " + c.postitulo.nombre + " " + c.anio}
                        onClick={() => select(String(c.id))}
                        sx={{ minHeight: 44, borderRadius: "10px" }}
                      >
                        {action}
                      </Button>
                    </Paper>
                  );
                })}
              </Box>
            )}
            {!selectedCohorte && <RegistrationSteps />}
          </Stack>
        </Container>
        <Box
          component="footer"
          sx={{ borderTop: 1, borderColor: "divider", bgcolor: "rgba(255,255,255,.85)", py: 1.5 }}
        >
          <Container maxWidth="md">
            <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" gap={1}>
              <Typography fontWeight={600}>Postítulos DPES · Provincia de Buenos Aires</Typography>
              <Stack direction="row" gap={1} alignItems="center" minWidth={0}>
                <MailOutlineRounded fontSize="small" sx={{ color: "#006b78" }} />
                <Typography variant="body2">
                  <ContactLink />
                </Typography>
              </Stack>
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
