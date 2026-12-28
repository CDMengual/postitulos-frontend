"use client";

import ActionButton from "@/shared/components/ui/ActionButton";
import FormDialog from "@/shared/components/ui/FormDialog";
import { panelStyle } from "@/shared/theme/gestion";
import WarningAmberRounded from "@mui/icons-material/WarningAmberRounded";
import ActionIconButton from "@/shared/components/ui/ActionIconButton";
import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  ArrowDownward,
  ArrowUpward,
  DeleteOutline,
  DescriptionOutlined,
  ArrowBack,
} from "@mui/icons-material";
import { isAxiosError } from "axios";
import PageHeader from "@/shared/components/ui/PageHeader";
import { useRouter } from "next/navigation";
import { useUserContext } from "@/shared/components/providers/UserProvider";
import { getFormulario } from "../../api/getFormulario";
import { LinearProgress } from "@mui/material";
import api from "@/shared/api/client";
import { appToast } from "@/shared/lib/toast";
import { listPostitulos } from "@/features/postitulos/api/listPostitulos";
import type { CampoFormulario as Campo, Formulario } from "../../model/types";
import FormularioForm from "../publico/FormularioForm";

const tipos = {
  text: "Texto",
  textarea: "Texto largo",
  number: "Número",
  email: "Correo",
  date: "Fecha",
  boolean: "Sí / No",
  select: "Opciones",
  file: "Archivo",
};
function initial(base: Campo[], source?: Formulario, copia = false) {
  return {
    nombre: (copia ? "Copia de " : "") + (source?.nombre ?? ""),
    descripcion: source?.descripcion ?? "",
    postituloId: source?.postitulo?.id ?? null,
    legacy: !!source && source.campos.find((c) => c.id === "dni")?.reglas !== "formulario",
    campos: (source?.campos ?? []).filter((c) => !base.some((b) => b.id === c.id)),
  };
}
const listado = "/gestion/formularios";
type Draft = ReturnType<typeof initial>;
// Permite recuperar el trabajo al volver con el historial de la pestaña.
const pendientes = new Map<string, Draft>();

export default function EditorFormulario({ id, copia = false }: { id?: string; copia?: boolean }) {
  const { user } = useUserContext();
  const router = useRouter();
  const [result, setResult] = useState<{
    base: Campo[];
    source?: Formulario;
    id?: string;
  } | null>();
  const admin = user?.rol === "ADMIN";
  useEffect(() => {
    if (!admin) return;
    const controller = new AbortController();
    Promise.all([
      api.get<{ data: Campo[] }>("/formularios/base", { signal: controller.signal }),
      id ? getFormulario(id) : undefined,
    ])
      .then(([response, source]) => {
        if (!controller.signal.aborted)
          setResult(
            response.data.data?.length && (!id || source)
              ? { base: response.data.data, source, id }
              : null
          );
      })
      .catch(() => {
        if (!controller.signal.aborted) setResult(null);
      });
    return () => controller.abort();
  }, [id, admin]);
  if (!admin)
    return <Alert severity="warning">Solo los administradores pueden gestionar formularios.</Alert>;
  if (result === undefined || (result && result.id !== id))
    return <LinearProgress aria-label="Cargando editor" />;
  const volver = <Button onClick={() => router.replace(listado)}>Volver a formularios</Button>;
  if (!result)
    return (
      <Stack spacing={2}>
        <Alert severity="error">No se pudo cargar el formulario.</Alert>
        {volver}
      </Stack>
    );
  if (result.source?.bloqueado && !copia)
    return (
      <Stack spacing={2}>
        <Alert severity="info">
          Este formulario ya tiene inscripciones. Podés trabajar sobre una copia.
        </Alert>
        <Stack direction="row" gap={1}>
          {volver}
          <Button
            variant="contained"
            onClick={() => router.replace(listado + "/" + id + "/duplicar")}
          >
            Duplicar
          </Button>
        </Stack>
      </Stack>
    );
  const draftKey = [user.id, id ?? "nuevo", copia, result.source?.updatedAt].join("/");
  return (
    <Editor
      key={draftKey}
      draftKey={draftKey}
      base={result.base}
      source={result.source}
      copia={copia}
    />
  );
}

function Editor({
  base,
  source,
  copia,
  draftKey,
}: {
  base: Campo[];
  source?: Formulario;
  copia: boolean;
  draftKey: string;
}) {
  const router = useRouter();
  const [draft, set] = useState(() => pendientes.get(draftKey) ?? initial(base, source, copia));
  const [busy, setBusy] = useState(false);
  const [preview, toggle] = useState(false);
  const [error, fail] = useState("");
  const [posts, load] = useState<{ id: number; nombre: string }[]>([]);
  const [catalogError, setCatalogError] = useState(false);
  useEffect(() => {
    listPostitulos()
      .then(load)
      .catch(() => setCatalogError(true));
  }, []);
  const edit = !!source && !copia;
  const fields = draft.campos;
  const legacy = draft.legacy;
  const comunes: Campo[] = base.map((c) =>
    c.id === "dni" ? { ...c, reglas: legacy ? "postitulo" : "formulario" } : c
  );
  const requisitos = ["posee_titulo_docente", "requisitos_prioritarios"];
  function toggleLegacy(checked: boolean) {
    const originales = initial(base, source).campos.filter((c) => requisitos.includes(c.id!));
    const extras = fields.filter((c) => !requisitos.includes(c.id!));
    set({
      ...draft,
      legacy: checked,
      campos: checked
        ? [...originales, ...extras]
        : fields.map((c) =>
            c.id === "posee_titulo_docente"
              ? { ...c, excluyente: true, required: true }
              : c.id === "requisitos_prioritarios"
                ? { ...c, prioritario: true }
                : c
          ),
    });
  }
  const dirty = JSON.stringify(draft) !== JSON.stringify(initial(base, source, copia));
  useEffect(() => {
    if (!dirty) {
      pendientes.delete(draftKey);
      return;
    }
    pendientes.set(draftKey, draft);
    const confirm = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = true;
    };
    window.addEventListener("beforeunload", confirm);
    return () => window.removeEventListener("beforeunload", confirm);
  }, [dirty, draft, draftKey]);
  const [discard, setDiscard] = useState(false);
  function cancel() {
    setDiscard(false);
    pendientes.delete(draftKey);
    router.replace(listado);
  }
  const update = (campos: Campo[]) => set({ ...draft, campos });
  const change = (id: string | undefined, patch: Partial<Campo>) =>
    update(fields.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  const move = (index: number, step: number) => {
    const next = fields.slice();
    const [item] = next.splice(index, 1);
    next.splice(index + step, 0, item);
    update(next);
  };
  const add = (patch: Partial<Campo> = {}) =>
    update([
      ...fields,
      {
        id: "preg_" + crypto.randomUUID().replaceAll("-", ""),
        label: "",
        type: "text",
        ...patch,
      },
    ]);
  const save = async () => {
    if (busy) return;
    const campos = fields.map((c) => ({
      ...c,
      options: c.options?.map((o) => o.trim()).filter(Boolean),
    }));
    if (!draft.nombre.trim()) return fail("Ingresá el nombre del formulario.");
    if (campos.some((c) => !c.label.trim()))
      return fail("Completá el texto de todas las preguntas.");
    if (
      campos.some(
        (c) =>
          c.type === "select" &&
          !["nivel_desempenio", "distrito_residencia"].includes(c.id!) &&
          !c.options?.length
      )
    )
      return fail("Agregá opciones a las preguntas de selección.");
    setBusy(true);
    fail("");
    try {
      const payload = {
        nombre: draft.nombre,
        postituloId: draft.postituloId,
        descripcion: draft.descripcion.trim(),
        campos: [...comunes, ...campos],
      };
      if (edit)
        await api.patch("/formularios/" + source.id, { ...payload, updatedAt: source.updatedAt });
      else await api.post("/formularios", { ...payload, origenId: source?.id });
      appToast.success(
        edit ? "Formulario actualizado" : copia ? "Formulario duplicado" : "Formulario creado"
      );
      pendientes.delete(draftKey);
      router.replace(listado);
    } catch (err) {
      fail(
        (isAxiosError(err) && err.response?.data?.message) || "No se pudo guardar el formulario."
      );
      setBusy(false);
    }
  };
  return (
    <Stack spacing={2.5} sx={{ maxWidth: 1250, mx: "auto", pb: 3 }}>
      <PageHeader
        title={edit ? "Editar formulario" : copia ? "Duplicar formulario" : "Crear formulario"}
        icon={<DescriptionOutlined />}
        description={
          preview
            ? "Así se verá la inscripción pública."
            : "Configurá los requisitos y las preguntas del postítulo."
        }
        actions={
          <Button
            startIcon={<ArrowBack />}
            disabled={busy}
            onClick={() => (dirty ? setDiscard(true) : cancel())}
          >
            Volver a formularios
          </Button>
        }
      />
      <FormDialog
        open={discard}
        icon={<WarningAmberRounded />}
        title="¿Descartar cambios?"
        busy={busy}
        destructive
        maxWidth="xs"
        cancelLabel="Seguir editando"
        onClose={() => setDiscard(false)}
        actions={
          <Button color="error" variant="contained" onClick={cancel}>
            Descartar
          </Button>
        }
      >
        Si volvés al listado, perderás los cambios sin guardar de este formulario.
      </FormDialog>
      <Paper
        variant="outlined"
        sx={{ ...panelStyle, position: "sticky", top: 0, zIndex: 2, p: 1.5 }}
      >
        <Stack
          direction="row"
          gap={1}
          alignItems="center"
          justifyContent="space-between"
          flexWrap="wrap"
        >
          <Typography variant="body2" color="text.secondary">
            {dirty ? "Cambios sin guardar" : "Formulario"} · {fields.length}{" "}
            {fields.length === 1 ? "pregunta específica" : "preguntas específicas"}
          </Typography>
          <Stack direction="row" flexWrap="wrap" gap={1}>
            <Button
              disabled={busy}
              onClick={() => {
                toggle(!preview);
                window.scrollTo(0, 0);
              }}
            >
              {preview ? "Volver al editor" : "Vista previa"}
            </Button>
            <ActionButton
              variant="contained"
              loading={busy}
              disabled={edit && !dirty}
              disabledHint="Modificá el formulario para guardar los cambios."
              onClick={save}
            >
              {edit ? "Guardar cambios" : copia ? "Guardar copia" : "Guardar formulario"}
            </ActionButton>
          </Stack>
        </Stack>
        {error && (
          <Alert severity="error" sx={{ mt: 1 }} onClose={() => fail("")}>
            {error}
          </Alert>
        )}
      </Paper>
      {preview ? (
        <Stack spacing={2}>
          <Alert severity="info">Vista previa sin envío de datos ni archivos.</Alert>
          <Typography variant="h6">{draft.nombre}</Typography>
          <FormularioForm
            formulario={{ ...draft, campos: [...comunes, ...fields], id: source?.id ?? 0 }}
          />
        </Stack>
      ) : (
        <Box
          component="fieldset"
          disabled={busy}
          sx={{
            border: 0,
            p: 0,
            m: 0,
            minWidth: 0,
            display: "grid",
            gridTemplateColumns: { xs: "minmax(0,1fr)", lg: "minmax(280px, 1fr) minmax(0, 2fr)" },
            gap: 2.5,
            alignItems: "start",
          }}
        >
          <Stack spacing={2}>
            <Stack component={Paper} variant="outlined" spacing={2} sx={{ ...panelStyle, p: 2.5 }}>
              <Typography variant="h6">Datos del formulario</Typography>
              {copia && (
                <Alert severity="info">La copia se guarda sin cohortes ni inscripciones.</Alert>
              )}
              {edit && !!source.cohortes?.length && (
                <Alert severity="warning">
                  Los cambios se aplicarán a las cohortes vinculadas sin inscripciones.
                </Alert>
              )}
              <TextField
                label="Nombre del formulario"
                required
                value={draft.nombre}
                onChange={(e) => set({ ...draft, nombre: e.target.value })}
              />
              <TextField
                label="Descripción"
                multiline
                value={draft.descripcion}
                onChange={(e) => set({ ...draft, descripcion: e.target.value })}
              />
              <TextField
                select
                label="Postítulo"
                value={draft.postituloId ?? ""}
                disabled={catalogError}
                helperText={
                  catalogError
                    ? "No se pudo cargar el catálogo. Se conserva la selección actual."
                    : undefined
                }
                onChange={(e) => set({ ...draft, postituloId: Number(e.target.value) || null })}
              >
                <MenuItem value="">Sin postítulo</MenuItem>
                {posts.map((p) => (
                  <MenuItem key={p.id} value={p.id}>
                    {p.nombre}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
            <Paper variant="outlined" sx={{ p: 2.5 }}>
              <Typography variant="h6">Datos comunes del cursante</Typography>
              <Typography color="text.secondary" variant="body2">
                Se incluyen automáticamente en todos los formularios.
              </Typography>
              <Box component="ul" sx={{ pl: 2.5, mb: 0 }}>
                {comunes.map((c) => (
                  <Typography component="li" variant="body2" key={c.id} sx={{ mb: 0.5 }}>
                    {c.label}
                    {!c.required && " (opcional)"}
                  </Typography>
                ))}
              </Box>
            </Paper>
          </Stack>
          <Stack component={Paper} variant="outlined" spacing={2} sx={{ p: { xs: 1.5, sm: 2.5 } }}>
            <Typography variant="h6">Preguntas específicas del postítulo</Typography>
            {source && source.campos.find((c) => c.id === "dni")?.reglas !== "formulario" && (
              <FormControlLabel
                label="Conservar las reglas originales del postítulo (EI o EA)"
                control={<Checkbox checked={legacy} onChange={(_, v) => toggleLegacy(v)} />}
              />
            )}
            <Alert severity="info">
              {legacy
                ? "Las reglas originales evalúan el título y las opciones del postítulo. Desmarcá la casilla para personalizarlas. Al reactivarla se restauran los dos requisitos originales."
                : "Una respuesta negativa en una pregunta excluyente rechaza la inscripción. Cada opción seleccionada en una pregunta prioritaria suma un punto."}
            </Alert>
            <Stack spacing={1.5}>
              {fields.map((c, i) => {
                const custom = c.id!.startsWith("preg_");
                const locked =
                  legacy && ["posee_titulo_docente", "requisitos_prioritarios"].includes(c.id!);
                const options =
                  c.type === "select" &&
                  !["nivel_desempenio", "distrito_residencia"].includes(c.id!);
                return (
                  <Paper key={c.id} variant="outlined" sx={{ p: 1.5 }}>
                    <Stack spacing={1}>
                      <Stack direction="row" alignItems="center">
                        <Typography variant="caption" sx={{ flex: 1 }}>
                          {i + 1} · {tipos[c.type]}
                        </Typography>
                        {[-1, 1].map((step) => (
                          <ActionIconButton
                            key={step}
                            size="small"
                            aria-label={(step < 0 ? "Subir " : "Bajar ") + c.label}
                            disabled={!fields[i + step]}
                            onClick={() => move(i, step)}
                          >
                            {step < 0 ? <ArrowUpward /> : <ArrowDownward />}
                          </ActionIconButton>
                        ))}
                        <ActionIconButton
                          size="small"
                          aria-label={"Quitar " + c.label}
                          disabled={locked}
                          onClick={() => update(fields.filter((f) => f !== c))}
                        >
                          <DeleteOutline />
                        </ActionIconButton>
                      </Stack>
                      <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
                        <TextField
                          size="small"
                          fullWidth
                          label="Pregunta"
                          value={c.label}
                          disabled={locked}
                          onChange={(e) => change(c.id, { label: e.target.value })}
                        />
                        {custom && (
                          <TextField
                            select
                            size="small"
                            label="Tipo"
                            sx={{ minWidth: 155 }}
                            value={c.type}
                            onChange={(e) =>
                              change(c.id, {
                                type: e.target.value as Campo["type"],
                                excluyente: false,
                                prioritario: false,
                                multiple: false,
                                options: undefined,
                              })
                            }
                          >
                            {Object.entries(tipos)
                              .filter(([v]) => v !== "file")
                              .map(([v, l]) => (
                                <MenuItem key={v} value={v}>
                                  {l}
                                </MenuItem>
                              ))}
                          </TextField>
                        )}
                      </Stack>
                      {options && (
                        <TextField
                          size="small"
                          multiline
                          minRows={2}
                          label="Opciones, una por línea"
                          disabled={locked}
                          value={c.options?.join("\n") ?? ""}
                          onChange={(e) => change(c.id, { options: e.target.value.split("\n") })}
                        />
                      )}
                      <Box>
                        <FormControlLabel
                          label="Obligatoria"
                          control={
                            <Checkbox
                              size="small"
                              disabled={locked || c.excluyente}
                              checked={!!c.required}
                              onChange={(_, v) => change(c.id, { required: v })}
                            />
                          }
                        />
                        {options && (
                          <FormControlLabel
                            label="Selección múltiple"
                            control={
                              <Checkbox
                                size="small"
                                disabled={locked}
                                checked={!!c.multiple}
                                onChange={(_, v) => change(c.id, { multiple: v })}
                              />
                            }
                          />
                        )}
                        {options && !legacy && (
                          <FormControlLabel
                            label="Suma prioridad"
                            control={
                              <Checkbox
                                size="small"
                                checked={!!c.prioritario}
                                onChange={(_, v) => change(c.id, { prioritario: v })}
                              />
                            }
                          />
                        )}
                        {c.type === "boolean" && !legacy && (
                          <FormControlLabel
                            label="Excluyente"
                            control={
                              <Checkbox
                                size="small"
                                checked={!!c.excluyente}
                                onChange={(_, v) =>
                                  change(c.id, { excluyente: v, required: v || c.required })
                                }
                              />
                            }
                          />
                        )}
                      </Box>
                    </Stack>
                  </Paper>
                );
              })}
              <Stack direction="row" gap={1} flexWrap="wrap">
                <Button variant="outlined" onClick={() => add()}>
                  Agregar pregunta
                </Button>
                {!legacy && (
                  <Button
                    onClick={() => add({ type: "boolean", required: true, excluyente: true })}
                  >
                    Agregar requisito excluyente
                  </Button>
                )}
                {!legacy && (
                  <Button
                    onClick={() => add({ type: "select", multiple: true, prioritario: true })}
                  >
                    Agregar criterios prioritarios
                  </Button>
                )}
              </Stack>
            </Stack>
          </Stack>
        </Box>
      )}
    </Stack>
  );
}
