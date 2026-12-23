"use client";

import { useSearchParams } from "next/navigation";
import { demoAuditCase } from "@/features/dashboard/demo/records";
import { Suspense, useEffect, useRef, useState } from "react";
import { Alert, Box, Button, Chip, LinearProgress, MenuItem, Stack, Table, TableBody,
  TableCell, TableContainer, TableHead, TablePagination, TableRow, TextField, Typography } from "@mui/material";
import HistoryOutlined from "@mui/icons-material/HistoryOutlined";
import RefreshOutlined from "@mui/icons-material/RefreshOutlined";
import PageHeader from "@/shared/components/ui/PageHeader";
import DataTableCard from "@/shared/components/ui/DataTableCard";
import { useUserContext } from "@/shared/components/providers/UserProvider";
import { useDashboardDemo } from "@/features/dashboard/demo/mode";
import api from "@/shared/api/client";

type Event = {
  id: number; fecha: string; usuarioId: number | null; rol: string | null;
  referencia?: string; modulo: string; accion: string; registroId: number | null; detalle: string | null; codigo: number;
};
type Result = {
  items: Event[]; total: number; usuarios: { id: number; nombre: string }[];
  opciones: Pick<Event, "modulo" | "accion">[];
};
const defaults = { caso: "", desde: "", hasta: "", usuarioId: "", modulo: "", accion: "", registroId: "", resultado: "" };
type Filters = typeof defaults;
const zone = "America/Argentina/Buenos_Aires";
const localDate = new Intl.DateTimeFormat("sv-SE", { timeZone: zone });
const localTime = new Intl.DateTimeFormat("es-AR", { timeZone: zone, hour: "2-digit", minute: "2-digit", second: "2-digit" });

const routes: Record<string,string> = { Formularios: "formularios", Inscripciones: "inscripciones", Usuarios: "usuarios",
  Cursantes: "cursantes", Aulas: "aulas", Cohortes: "cohortes", Postítulos: "postitulos" };

function demo(filters: Filters, page: number, limit: number): Result {
  const record = demoAuditCase();
  const usuarios = [{ id: 1, nombre: "Administración Demo" }, { id: 2, nombre: "Referente Demo" }];
  const examples: [number | null, string, string, number | null, string | null, number][] = [
    [2, "Inscripciones", "Cambio de documentación", record.id, "PENDIENTE → VERIFICADA", 200],
    [2, "Inscripciones", "Revisión de documento", record.id, "Título · Sin revisión → VERIFICADO", 200],
    [2, "Inscripciones", "Emisión de enlace", record.id, "Título", 200],
    [1, "Aulas", "Alta en aula", 24, "Cursante #18", 201],
    [1, "Cohortes", "Cambio de estado", 7, "ACTIVA", 200],
    [null, "Inscripciones", "Inscripción pública", record.id, "PENDIENTE", 201],
    [1, "Usuarios", "Revocación de sesiones", 12, null, 200],
    [2, "Acceso", "Inicio de sesión", null, null, 200],
    [null, "Acceso", "Inicio de sesión", null, null, 401],
  ];
  const items = examples.map(([usuarioId, modulo, accion, registroId, detalle, codigo], i) => ({
    id: 100 - i, fecha: new Date(Date.now() - (i + 1) * 3600000).toISOString(), usuarioId,
    rol: usuarioId === 1 ? "ADMIN" : usuarioId === 2 ? "REFERENTE" : null,
    modulo, accion, registroId, detalle, codigo,
    referencia: modulo === "Inscripciones" ? record.apellido + ", " + record.nombre + " · " + record.cohorte.nombre : undefined,
  }));
  const hits = items.filter(row => {
    const day = localDate.format(new Date(row.fecha));
    if (filters.caso && (row.modulo !== "Inscripciones" ||
      ![record.email,record.dni].includes(filters.caso.toLowerCase().replace(/^[\d. ]+$/, v => v.replace(/[. ]/g,""))))) return false;
    return (!filters.desde || day >= filters.desde) && (!filters.hasta || day <= filters.hasta) &&
      (!filters.usuarioId || String(row.usuarioId ?? "anonimo") === filters.usuarioId) &&
      (!filters.registroId || String(row.registroId) === filters.registroId) &&
      (!filters.modulo || row.modulo === filters.modulo) && (!filters.accion || row.accion === filters.accion) &&
      (!filters.resultado || (row.codigo < 400 ? "ok" : "error") === filters.resultado);
  });
  return { usuarios, opciones: items, total: hits.length, items: hits.slice(page * limit, (page + 1) * limit) };
}

export default function AuditoriaPage() {
  const { user } = useUserContext();
  const { dashboardDemo } = useDashboardDemo();
  if (user?.rol !== "ADMIN") return <Alert severity="warning">Solo los administradores pueden consultar la auditoría.</Alert>;
  return <Suspense fallback={<LinearProgress />}><Historial key={String(dashboardDemo)} simulated={dashboardDemo} /></Suspense>;
}

function Historial({ simulated }: { simulated: boolean }) {
  const params = useSearchParams();
  const [filters, setFilters] = useState(() => {
    const registroId = params.get("inscripcion") || "";
    return { ...defaults, registroId, modulo: registroId ? "Inscripciones" : "",
      usuarioId: params.get("usuario") || "", desde: registroId ? "" : localDate.format(new Date(Date.now()-29*86400000)) };
  });
  const [input,setInput] = useState("");
  const optionsRevision = useRef(-1);
  const [page, setPage] = useState(0);
  const [limit, setLimit] = useState(25);
  const [revision, reload] = useState(0);
  const [response, setResponse] = useState<{ key: string; data?: Result }>();
  const key = JSON.stringify([filters, page, limit, revision]);
  const invalid = Boolean(filters.desde && filters.hasta && filters.desde > filters.hasta);
  const loading = !invalid && response?.key !== key;
  const result = response?.data;
  const [options, setOptions] = useState<Pick<Result, "usuarios" | "opciones">>({ usuarios: [], opciones: [] });

  useEffect(() => {
    if (invalid) return;
    const controller = new AbortController();
    const fetchEvents = async () => {
      try {
        const { caso, ...rest } = filters;
        const optionsNeeded = optionsRevision.current !== revision;
        const config = { params: { ...rest, page: page + 1, limit, opciones: Number(optionsNeeded) }, signal: controller.signal };
        const data = simulated ? demo(filters, page, limit) : (caso
          ? await api.post<{data: Result}>("/auditoria/buscar", { caso }, config)
          : await api.get<{data: Result}>("/auditoria", config)).data.data;
        if (!controller.signal.aborted) {
          if (optionsNeeded) {
            setOptions({ usuarios: data.usuarios, opciones: data.opciones });
            optionsRevision.current = revision;
          }
          setResponse({ key, data });
        }
      } catch {
        if (!controller.signal.aborted) setResponse({ key });
      }
    };
    void fetchEvents();
    return () => controller.abort();
  }, [key, filters, page, limit, simulated, invalid, revision]);

  function update(field: keyof Filters, value: string) {
    setFilters(prev => ({ ...prev, [field]: value, ...(field === "modulo" ? { accion: "" } : {}) }));
    setPage(0);
  }
  const choices = (field: keyof Filters, label: string, entries: [string, string][]) => (
    <TextField select size="small" label={label} value={filters[field]} onChange={e => update(field, e.target.value)}>
      <MenuItem value="">Todos</MenuItem>
      {entries.map(([value, name]) => <MenuItem key={value} value={value}>{name}</MenuItem>)}
    </TextField>
  );
  const list = (values: string[]): [string, string][] =>
    [...new Set(values)].sort((a,b) => a.localeCompare(b,"es")).map(v => [v,v]);
  return (
    <Stack spacing={2}>
      <PageHeader title="Auditoría" icon={<HistoryOutlined />}
        description="Actividad del sistema en orden cronológico inverso. Horario de Argentina."
        actions={<Button variant="outlined" startIcon={<RefreshOutlined />} onClick={() => reload(n => n+1)}>Actualizar</Button>} />
      {simulated && <Alert severity="info">Eventos ficticios. Probá con {demoAuditCase().email}. Salí del modo demo para consultar la actividad real.</Alert>}
      <Stack component="form" direction={{xs:"column",sm:"row"}} gap={1} onSubmit={e => {
        e.preventDefault();
        setFilters({ ...defaults, caso: input.trim() });
        setPage(0);
      }}>
        <TextField size="small" fullWidth label="DNI o correo completo del cursante" autoComplete="off"
          value={input} onChange={e => setInput(e.target.value)}
          slotProps={{htmlInput:{required:true,maxLength:254,pattern:"[0-9. ]*[0-9][0-9. ]*|[^@\\s]+@[^@\\s]+"}}}
          helperText="Buscar caso consulta todas las fechas y reemplaza los demás filtros." />
        <Button type="submit" variant="contained" sx={{whiteSpace:"nowrap",alignSelf:"start"}}>Buscar caso</Button>
      </Stack>
      {filters.caso && <Chip sx={{alignSelf:"start"}} label={"Caso · " + filters.caso} onDelete={() => { setInput(""); update("caso",""); }} />}
      <DataTableCard filters={
        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 2, p: 2 }}>
          {(["desde","hasta"] as const).map(k => <TextField key={k} size="small" type="date"
            label={k === "desde" ? "Desde" : "Hasta"} slotProps={{ inputLabel: { shrink: true } }}
            value={filters[k]} onChange={e => update(k, e.target.value)} />)}
          {choices("usuarioId", "Usuario", [["anonimo","Sin usuario identificado"],
            ...options.usuarios.map((u): [string,string] => [String(u.id), u.nombre + " #" + u.id])])}
          {choices("modulo", "Módulo", list(options.opciones.map(o => o.modulo)))}
          {choices("accion", "Acción", list(options.opciones.filter(o => !filters.modulo || filters.modulo === o.modulo).map(o => o.accion)))}
          {choices("resultado", "Resultado", [["ok","Correcto"],["error","Error"]])}
          <TextField size="small" label="ID del registro" value={filters.registroId}
            onChange={e => { if (/^(|[1-9]\d{0,9})$/.test(e.target.value) && Number(e.target.value) <= 2147483647) update("registroId", e.target.value); }} />
          <Button onClick={() => { setFilters(defaults); setInput(""); setPage(0); }}>Limpiar filtros</Button>
        </Box>
      }>
        {invalid ? <Alert severity="warning">La fecha inicial debe ser anterior o igual a la final.</Alert>
          : loading ? <LinearProgress aria-label="Cargando auditoría" />
          : !result ? <Alert severity="error">No se pudo consultar la auditoría. Volvé a intentar.</Alert>
          : !result.total ? <Typography sx={{ p: 4, textAlign: "center" }}>No hay eventos para mostrar.</Typography>
          : <>
            <TableContainer>
              <Table size="small" aria-label="Historial de operaciones" sx={{ minWidth: 840 }}>
                <TableHead><TableRow>{["Fecha y hora","Usuario","Módulo","Acción","Registro","Resultado"].map(title =>
                  <TableCell key={title} sx={{ fontWeight: 700, py: 2 }}>{title}</TableCell>)}</TableRow></TableHead>
                <TableBody>{result.items.map(event => {
                  const date = new Date(event.fecha);
                  const name = result.usuarios.find(u => u.id === event.usuarioId)?.nombre;
                  return <TableRow hover key={event.id}>
                    <TableCell sx={{ py: 1.5 }}>{localDate.format(date)}<Typography variant="body2" color="text.secondary">{localTime.format(date)}</Typography></TableCell>
                    <TableCell>{event.usuarioId ? (name ?? "Usuario") + " #" + event.usuarioId : event.rol === "CONSOLA" ? "Consola" : event.modulo === "Acceso" ? "Sin identificar" : "Público"}
                      <Typography variant="caption" display="block" color="text.secondary">{event.rol}</Typography></TableCell>
                    <TableCell>{event.modulo}</TableCell>
                    <TableCell>{event.accion}<Typography variant="body2" color="text.secondary">{event.detalle}</Typography></TableCell>
                    <TableCell>{event.registroId ? <>
                      {event.referencia && routes[event.modulo] ?
                        <Button href={"/gestion/" + routes[event.modulo] + "/" + event.registroId}
                          size="small" sx={{textAlign:"left",p:0,textTransform:"none"}}>{event.referencia}</Button> :
                        event.referencia}
                      <Typography variant="body2" color="text.secondary">#{event.registroId}</Typography>
                    </> : "—"}</TableCell>
                    <TableCell><Chip size="small" variant="outlined" color={event.codigo < 400 ? "success" : "error"}
                      label={(event.codigo < 400 ? "Correcto · " : "Error · ") + event.codigo} /></TableCell>
                  </TableRow>;
                })}</TableBody>
              </Table>
            </TableContainer>
            <TablePagination component="div" count={result.total} rowsPerPage={limit} page={page}
              rowsPerPageOptions={[10,25,50,100]} labelRowsPerPage="Por página"
              labelDisplayedRows={({from,to,count}) => from + "–" + to + " de " + count}
              onPageChange={(_, n) => setPage(n)}
              onRowsPerPageChange={e => { setLimit(Number(e.target.value)); setPage(0); }} />
          </>}
      </DataTableCard>
    </Stack>
  );
}
