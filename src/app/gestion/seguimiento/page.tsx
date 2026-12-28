"use client";

import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  LinearProgress,
  MenuItem,
  Stack,
  Tab,
  Tabs,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import QueryStatsOutlined from "@mui/icons-material/QueryStatsOutlined";
import { panelStyle } from "@/shared/theme/gestion";
import PageHeader from "@/shared/components/ui/PageHeader";
import { useUserContext } from "@/shared/components/providers/UserProvider";
import { useDashboardDemo } from "@/features/dashboard/demo/mode";
import { demoSeguimiento } from "@/features/dashboard/demo/records";
import api from "@/shared/api/client";
import { normalizeSearch } from "@/shared/lib/normalizeSearch";

type Base = { institutoId: number | null; instituto: string; verificadas: number };
type Carga = Base & { pendientes: number; exentas: number };
type Datos = {
  carga: (Carga & { cohorteId: number; cohorte: string })[];
  referentes: (Base & {
    id: number;
    nombre: string;
    activo: boolean;
    ultimoAcceso: string | null;
    ingresos: number;
    casos: number;
    revisiones: number;
  })[];
};

export default function SeguimientoPage() {
  const { user } = useUserContext();
  const { dashboardDemo } = useDashboardDemo();
  const [revision, refresh] = useState(0);
  if (user?.rol !== "ADMIN")
    return <Alert severity="warning">Acceso exclusivo para administradores.</Alert>;
  return (
    <Stack spacing={2}>
      <PageHeader
        title="Seguimiento"
        icon={<QueryStatsOutlined />}
        description="Avance de la documentación y actividad de los referentes."
        actions={
          <Button variant="outlined" onClick={() => refresh((n) => n + 1)}>
            Actualizar
          </Button>
        }
      />
      {dashboardDemo && (
        <Alert severity="info">
          Simulación con datos ficticios. Los indicadores de actividad son ilustrativos.
        </Alert>
      )}
      <Panel key={String(dashboardDemo) + revision} demo={dashboardDemo} />
    </Stack>
  );
}

function Panel({ demo }: { demo: boolean }) {
  const [data, setData] = useState<Datos | null>(() => (demo ? demoSeguimiento() : null));
  const [error, setError] = useState(false);
  const [tab, setTab] = useState(0);
  const [search, setSearch] = useState("");
  const [cohorte, setCohorte] = useState("");
  useEffect(() => {
    if (demo) return;
    const controller = new AbortController();
    api
      .get<{ data: Datos }>("/auditoria/seguimiento", { signal: controller.signal })
      .then((r) => {
        if (!controller.signal.aborted) setData(r.data.data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    return () => controller.abort();
  }, [demo]);
  if (error)
    return <Alert severity="error">No se pudo cargar el seguimiento. Volvé a actualizar.</Alert>;
  if (!data) return <LinearProgress />;
  const match = (s: string) => normalizeSearch(s).includes(normalizeSearch(search.trim()));
  const grupos = new Map<number | null, Carga>();
  for (const c of data.carga) {
    if ((cohorte && String(c.cohorteId) !== cohorte) || !match(c.instituto)) continue;
    const row = grupos.get(c.institutoId) ?? { ...c, verificadas: 0, pendientes: 0, exentas: 0 };
    row.verificadas += c.verificadas;
    row.pendientes += c.pendientes;
    row.exentas += c.exentas;
    grupos.set(c.institutoId, row);
  }
  const filas = [...grupos.values()].sort((a, b) => b.pendientes - a.pendientes);
  const personas = data.referentes.filter((r) => match(r.nombre + " " + r.instituto));
  const sum = (field: "pendientes" | "verificadas" | "exentas") =>
    filas.reduce((n, r) => n + r[field], 0);
  const pendientes = sum("pendientes"),
    verificadas = sum("verificadas");
  const metrics =
    tab === 0
      ? [
          ["Verificadas", verificadas],
          ["Pendientes", pendientes],
          ["No corresponde", sum("exentas")],
          ["Avance", percent(verificadas, pendientes)],
        ]
      : [
          ["Referentes", personas.length],
          ["Con ingresos", personas.filter((r) => r.ingresos > 0).length],
          ["Con casos trabajados", personas.filter((r) => r.casos > 0).length],
          ["Revisiones", personas.reduce((n, r) => n + r.revisiones, 0)],
        ];
  const columns =
    tab === 0
      ? ["Instituto", "Verificadas", "Pendientes", "No corresponde", "Avance"]
      : [
          "Referente",
          "Instituto actual",
          "Último ingreso",
          "Ingresos",
          "Casos",
          "Revisiones",
          "Verificadas",
        ];
  return (
    <Stack spacing={2}>
      <Tabs
        value={tab}
        onChange={(_, v) => {
          setTab(v);
          setSearch("");
        }}
        aria-label="Seguimiento"
      >
        <Tab label="Institutos" />
        <Tab label="Referentes" />
      </Tabs>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        gap={2}
        sx={{ ...panelStyle, bgcolor: "background.paper", p: 2 }}
      >
        <TextField
          size="small"
          fullWidth
          label={tab ? "Buscar referente o instituto" : "Buscar instituto"}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {!tab && (
          <TextField
            select
            fullWidth
            size="small"
            label="Cohorte"
            value={cohorte}
            onChange={(e) => setCohorte(e.target.value)}
          >
            <MenuItem value="">Todas</MenuItem>
            {[...new Map(data.carga.map((c) => [c.cohorteId, c.cohorte]))].map(([id, n]) => (
              <MenuItem key={id} value={String(id)}>
                {n}
              </MenuItem>
            ))}
          </TextField>
        )}
      </Stack>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" },
          gap: 1.5,
        }}
      >
        {metrics.map(([label, n]) => (
          <Card
            variant="outlined"
            key={label}
            sx={{ p: 2, backgroundImage: "linear-gradient(115deg,#fff 30%,#eef9fa)" }}
          >
            <Typography color="text.secondary" variant="body2">
              {label}
            </Typography>
            <Typography variant="h5" fontWeight={700}>
              {n}
            </Typography>
          </Card>
        ))}
      </Box>
      <Typography variant="body2" color="text.secondary">
        {tab === 0
          ? "Avance = verificadas sobre verificadas y pendientes. Se excluyen las rechazadas. Las que no requieren documentación se muestran aparte."
          : "Últimos 30 días en todas las cohortes. Solo operaciones exitosas como referente. Casos y verificadas cuentan inscripciones distintas por persona. Las revisiones incluyen repeticiones y aulas. El último ingreso no tiene límite de fecha."}
      </Typography>
      <TableContainer
        component={Card}
        variant="outlined"
        sx={{ maxHeight: "60vh", overflow: "auto", p: 0 }}
      >
        <Table stickyHeader size="small">
          <TableHead>
            <TableRow>
              {columns.map((c) => (
                <TableCell key={c} sx={{ fontWeight: 700 }}>
                  {c}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {tab === 0
              ? filas.map((r) => (
                  <TableRow hover key={r.institutoId ?? "sin"}>
                    <TableCell sx={{ py: 2 }}>{r.instituto}</TableCell>
                    <TableCell>{r.verificadas}</TableCell>
                    <TableCell>{r.pendientes}</TableCell>
                    <TableCell>{r.exentas}</TableCell>
                    <TableCell sx={{ minWidth: 125 }}>
                      {percent(r.verificadas, r.pendientes)}
                      {r.verificadas + r.pendientes > 0 && (
                        <LinearProgress
                          variant="determinate"
                          aria-label={"Avance de " + r.instituto}
                          value={(100 * r.verificadas) / (r.verificadas + r.pendientes)}
                          sx={{ mt: 0.5, borderRadius: 1 }}
                        />
                      )}
                    </TableCell>
                  </TableRow>
                ))
              : personas.map((r) => (
                  <TableRow hover key={r.id}>
                    <TableCell sx={{ py: 1.5 }}>
                      {demo ? (
                        r.nombre
                      ) : (
                        <Button
                          href={"/gestion/usuarios/" + r.id}
                          sx={{ p: 0, textAlign: "left", textTransform: "none" }}
                        >
                          {r.nombre}
                        </Button>
                      )}
                      {!r.activo && <Chip size="small" label="Inactivo" />}
                    </TableCell>
                    <TableCell>{r.instituto}</TableCell>
                    <TableCell>
                      {r.ultimoAcceso
                        ? new Date(r.ultimoAcceso).toLocaleString("es-AR", {
                            dateStyle: "short",
                            timeStyle: "short",
                            timeZone: "America/Argentina/Buenos_Aires",
                          })
                        : "Sin registro"}
                    </TableCell>
                    <TableCell>{r.ingresos}</TableCell>
                    <TableCell>{r.casos}</TableCell>
                    <TableCell>{r.revisiones}</TableCell>
                    <TableCell>{r.verificadas}</TableCell>
                  </TableRow>
                ))}
            {!(tab ? personas : filas).length && (
              <TableRow>
                <TableCell colSpan={columns.length} align="center" sx={{ py: 4 }}>
                  Sin resultados para esta selección.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Stack>
  );
}

function percent(done: number, pending: number) {
  return done + pending
    ? (done / (done + pending)).toLocaleString("es-AR", {
        style: "percent",
        maximumFractionDigits: 1,
      })
    : "—";
}
