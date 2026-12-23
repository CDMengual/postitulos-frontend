"use client";

import FormDialog from "@/shared/components/ui/FormDialog";
import InfoOutlined from "@mui/icons-material/InfoOutlined";
import AttachmentField from "./AttachmentField";
import ContactLink from "./ContactLink";
import { panelStyle } from "@/shared/theme/gestion";
import {
  Stack,
  Paper,
  TextField,
  MenuItem,
  Autocomplete,
  Checkbox,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Button,
  Typography,
  CircularProgress,
  Box,
  Alert,
} from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import { useEffect, useRef, useState } from "react";
import { nivelesDesempenio } from "@/constants/niveles";
import {
  Distrito,
  listDistritos,
  submitInscripcion,
  SubmitInscripcionError,
} from "@/features/formularios/api";
import { CampoFormulario, Formulario } from "@/features/formularios/model/types";
import { CohortePublica } from "@/features/cohortes/model/types";
import { appToast } from "@/shared/lib/toast";

interface Props {
  onStatus?: (status: "idle" | "dirty" | "sending") => void;
  formulario: Formulario;
  cohorte?: CohortePublica;
}

interface FormDataState {
  distritoId: number | null;
  regionId: number | null;
  [key: string]: string | string[] | number | boolean | File | null;
}

const isEmptyValue = (value: unknown) =>
  value === undefined ||
  value === null ||
  (typeof value === "string" && value.trim() === "") ||
  (Array.isArray(value) && value.length === 0);

const getFieldKey = (campo: CampoFormulario, index: number) => campo.id || `campo_${index}`;

const normalizeKey = (key: string) => key.trim().toLowerCase();

const TOP_LEVEL_KEYS = new Set(["nombre", "apellido", "dni", "email", "celular"]);

const sections = ["Datos personales y de contacto", "Información adicional", "Documentación"];
function sectionIndex(campo: CampoFormulario) {
  if (campo.type === "file") return 2;
  if (
    campo.id &&
    (TOP_LEVEL_KEYS.has(normalizeKey(campo.id)) || campo.id === "distrito_residencia")
  )
    return 0;
  return 1;
}
export default function FormularioForm({ formulario, cohorte, onStatus }: Props) {
  const [distritos, setDistritos] = useState<Distrito[]>([]);
  const [formData, setFormData] = useState<FormDataState>({
    distritoId: null,
    regionId: null,
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<string | null>(null);
  const [duplicateDialogOpen, setDuplicateDialogOpen] = useState(false);

  useEffect(() => {
    onStatus?.(
      submitting
        ? "sending"
        : !submitted && Object.values(formData).some((value) => !isEmptyValue(value))
          ? "dirty"
          : "idle"
    );
  }, [formData, onStatus, submitting, submitted]);

  useEffect(() => {
    const fetchDistritos = async () => {
      try {
        const nextDistritos = await listDistritos();
        setDistritos(nextDistritos);
      } catch {
        appToast.error("No se pudieron cargar los distritos");
      }
    };
    void fetchDistritos();
  }, []);

  const isRequiredFieldComplete = (campo: CampoFormulario, index: number) => {
    if (!campo.required) return true;

    if (campo.id === "region_residencia") return true;

    if (campo.id === "distrito_residencia") {
      return formData.distritoId !== null;
    }

    const key = getFieldKey(campo, index);
    const value = formData[key];

    if (campo.type === "boolean") return typeof value === "boolean";
    if (campo.type === "file") return value instanceof File;
    if (campo.type === "select" && campo.multiple) {
      return Array.isArray(value) && value.length > 0;
    }
    if (campo.type === "number") return !isEmptyValue(value);

    return !isEmptyValue(value);
  };

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const fields = formulario.campos
    .filter((c) => c.id !== "region_residencia")
    .map((campo, index) => {
      const key = getFieldKey(campo, index);
      const value = formData[key];
      const invalidEmail =
        campo.type === "email" &&
        typeof value === "string" &&
        !!value.trim() &&
        !/^[^\s@]+@[^\s@]+$/.test(value);
      const error = !isRequiredFieldComplete(campo, index)
        ? "Completá este campo obligatorio."
        : invalidEmail
          ? "Ingresá un correo electrónico válido."
          : "";
      return { campo, key, error, section: sectionIndex(campo) };
    });
  const pending = fields.filter((field) => field.error);
  const isFormComplete = pending.length === 0;
  const receipt = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (submitted) {
      receipt.current?.focus();
      receipt.current?.scrollIntoView({ block: "center" });
    }
  }, [submitted]);

  const getTopLevelValue = (key: string) => {
    const normalizedTarget = normalizeKey(key);
    const foundEntry = Object.entries(formData).find(
      ([entryKey, entryValue]) =>
        normalizeKey(entryKey) === normalizedTarget &&
        typeof entryValue !== "boolean" &&
        !(entryValue instanceof File) &&
        !isEmptyValue(entryValue)
    );

    if (!foundEntry) return null;

    const raw = foundEntry[1];
    return raw === null || raw === undefined ? null : String(raw).trim();
  };

  const handleSubmit = async () => {
    if (!cohorte || !isFormComplete) return;

    const nombre = getTopLevelValue("nombre");
    const apellido = getTopLevelValue("apellido");
    const dni = getTopLevelValue("dni");

    if (!nombre || !apellido || !dni) {
      appToast.error("Completá nombre, apellido y DNI");
      return;
    }

    const email = getTopLevelValue("email");
    const celular = getTopLevelValue("celular");

    try {
      setSubmitting(true);
      const fileEntries = Object.entries(formData).filter(
        ([, value]) => value instanceof File
      ) as Array<[string, File]>;

      const datosFormulario: Record<string, string | string[] | number | boolean | null> = {};
      Object.entries(formData).forEach(([key, value]) => {
        const normalized = normalizeKey(key);
        if (TOP_LEVEL_KEYS.has(normalized)) return;
        if (value instanceof File) return;
        if (value === undefined) return;
        datosFormulario[key] = value as string | number | boolean | null;
      });

      const estado = await submitInscripcion({
        cohorteId: cohorte.id,
        nombre,
        apellido,
        dni,
        email: email || null,
        celular: celular || null,
        datosFormulario,
        fileEntries,
      });
      setSubmitted(estado);
    } catch (err) {
      if (err instanceof SubmitInscripcionError) {
        if (err.status === 409 && err.appCode === "INSCRIPCION_DUPLICADA_COHORTE_DNI") {
          setDuplicateDialogOpen(true);
          return;
        }

        if (err.status === 400 && err.message) {
          appToast.error(err.message);
          return;
        }
      }
      appToast.error("No se pudo enviar la inscripción");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Paper sx={{ ...panelStyle, p: { xs: 2, sm: 4 }, minWidth: 0 }}>
      {submitted ? (
        <Stack
          spacing={2.5}
          alignItems="center"
          justifyContent="center"
          textAlign="center"
          sx={{ minHeight: 320, px: { xs: 1, md: 4 } }}
        >
          <CheckCircleOutlineIcon color="success" sx={{ fontSize: 72 }} />
          <Typography
            component="h2"
            ref={receipt}
            tabIndex={-1}
            variant="h5"
            fontWeight={700}
            color="success.dark"
          >
            {submitted === "LISTA_ESPERA" ? "Quedaste en lista de espera" : "Recibimos tu inscripci\u00f3n"}
          </Typography>
          <Box sx={{ bgcolor: "#f2f7f8", borderRadius: 3, p: 2, width: "100%" }}>
            <Typography fontWeight={700}>{cohorte?.postitulo.nombre}</Typography>
            <Typography color="text.secondary">Cohorte {cohorte?.anio}</Typography>
          </Box>
          <Typography component="h3" variant="h6">
            Próximos pasos
          </Typography>
          <Typography>
            Vamos a revisar tus datos y la documentación adjunta. Revisá tu correo electrónico para
            conocer el resultado y los pasos a seguir. La preinscripción no garantiza una vacante.
          </Typography>
        </Stack>
      ) : (
        <>
          <Stack spacing={3}>
            <Stack spacing={0.5}>
              <Typography component="h2" variant="h5" fontWeight={700}>
                Formulario de preinscripción
              </Typography>
              <Typography color="text.secondary">
                Los campos con asterisco (*) son obligatorios.
              </Typography>
            </Stack>
            {sections.map((title, section) => {
              const group = fields.filter((field) => field.section === section);
              if (!group.length) return null;
              return (
                <Stack component="section" spacing={2.5} key={title}>
                  <Typography
                    component="h3"
                    variant="h6"
                    sx={{ borderTop: 1, borderColor: "divider", pt: 2 }}
                  >
                    {title}
                  </Typography>
                  {group.map(({ campo, key, error }) => {
                    const validation = {
                      onBlur: () => setTouched((prev) => ({ ...prev, [key]: true })),
                      error: !!touched[key] && !!error,
                      helperText: touched[key] ? error : "",
                    };

                    if (campo.id === "distrito_residencia") {
                      return (
                        <Autocomplete
                          key={campo.id}
                          options={distritos}
                          getOptionLabel={(option) =>
                            `${option.nombre} - Región ${option.regionId}`
                          }
                          value={distritos.find((d) => d.id === formData.distritoId) || null}
                          onChange={(_, newValue) =>
                            setFormData((prev) => ({
                              ...prev,
                              distritoId: newValue ? newValue.id : null,
                              regionId: newValue ? newValue.regionId : null,
                            }))
                          }
                          renderInput={(params) => (
                            <TextField
                              {...validation}
                              {...params}
                              label={campo.label}
                              placeholder="Seleccionar distrito"
                              fullWidth
                              required={campo.required}
                            />
                          )}
                          isOptionEqualToValue={(option, value) => option.id === value.id}
                        />
                      );
                    }

                    if (campo.id === "nivel_desempenio") {
                      return (
                        <TextField
                          {...validation}
                          key={campo.id}
                          label={campo.label}
                          select
                          fullWidth
                          required={campo.required}
                          variant="outlined"
                          value={(formData[key] as string) ?? ""}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              [key]: e.target.value,
                            }))
                          }
                          SelectProps={{
                            MenuProps: {
                              PaperProps: {
                                sx: {
                                  maxWidth: 500,
                                  whiteSpace: "normal",
                                  wordBreak: "break-word",
                                },
                              },
                            },
                          }}
                        >
                          <MenuItem value="">Seleccione una opción</MenuItem>
                          {nivelesDesempenio.map((nivel) => (
                            <MenuItem key={nivel} value={nivel}>
                              {nivel}
                            </MenuItem>
                          ))}
                        </TextField>
                      );
                    }

                    if (campo.type === "select") {
                      const selectValue = (formData[key] as string | undefined) ?? "";
                      const multiSelectValue = (formData[key] as string[] | undefined) ?? [];

                      if (campo.multiple) {
                        return (
                          <Autocomplete
                            key={key}
                            multiple
                            disableCloseOnSelect
                            options={campo.options ?? []}
                            value={multiSelectValue}
                            onChange={(_, newValue) =>
                              setFormData((prev) => ({
                                ...prev,
                                [key]: newValue,
                              }))
                            }
                            isOptionEqualToValue={(option, value) => option === value}
                            renderOption={(props, option, { selected }) => {
                              const { key: optionKey, ...optionProps } = props;
                              return (
                                <li key={optionKey} {...optionProps}>
                                  <Checkbox sx={{ mr: 1 }} checked={selected} />
                                  {option}
                                </li>
                              );
                            }}
                            renderInput={(params) => (
                              <TextField
                                {...validation}
                                {...params}
                                label={campo.label}
                                required={campo.required}
                                placeholder={
                                  multiSelectValue.length === 0
                                    ? "Seleccione una o más opciones"
                                    : ""
                                }
                              />
                            )}
                          />
                        );
                      }

                      return (
                        <TextField
                          {...validation}
                          key={key}
                          label={campo.label}
                          select
                          fullWidth
                          required={campo.required}
                          variant="outlined"
                          value={selectValue}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              [key]: e.target.value,
                            }))
                          }
                          SelectProps={{
                            MenuProps: {
                              PaperProps: {
                                sx: {
                                  maxWidth: 500,
                                  whiteSpace: "normal",
                                  wordBreak: "break-word",
                                },
                              },
                            },
                          }}
                        >
                          <MenuItem value="">Seleccione una opción</MenuItem>
                          {campo.options?.map((opt, i) => (
                            <MenuItem key={i} value={opt}>
                              {opt}
                            </MenuItem>
                          ))}
                        </TextField>
                      );
                    }

                    if (["text", "email", "number", "date", "textarea"].includes(campo.type)) {
                      return (
                        <TextField
                          {...validation}
                          key={key}
                          label={campo.label}
                          type={campo.type === "textarea" ? "text" : campo.type}
                          required={campo.required}
                          fullWidth
                          multiline={campo.type === "textarea"}
                          minRows={campo.type === "textarea" ? 3 : undefined}
                          value={(formData[key] as string | number) ?? ""}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              [key]: e.target.value,
                            }))
                          }
                        />
                      );
                    }

                    if (campo.type === "boolean") {
                      return (
                        <FormControl
                          key={key}
                          fullWidth
                          required={campo.required}
                          onBlur={validation.onBlur}
                          error={validation.error}
                        >
                          <FormLabel sx={{ fontWeight: 500, mb: 1 }}>{campo.label}</FormLabel>
                          <RadioGroup
                            aria-label={campo.label}
                            row
                            value={typeof formData[key] === "boolean" ? String(formData[key]) : ""}
                            onChange={(e) =>
                              setFormData((prev) => ({
                                ...prev,
                                [key]: e.target.value === "true",
                              }))
                            }
                          >
                            <FormControlLabel value="true" control={<Radio />} label="Sí" />
                            <FormControlLabel value="false" control={<Radio />} label="No" />
                          </RadioGroup>
                        </FormControl>
                      );
                    }

                    if (campo.type === "file") {
                      const value = formData[key];
                      return (
                        <AttachmentField
                          key={key}
                          label={campo.label}
                          required={campo.required}
                          file={value instanceof File ? value : null}
                          onChange={(file) => setFormData((prev) => ({ ...prev, [key]: file }))}
                        />
                      );
                    }

                    return (
                      <Typography key={key} color="text.secondary">
                        Tipo de campo no soportado: {campo.type}
                      </Typography>
                    );
                  })}
                </Stack>
              );
            })}
          </Stack>
          {pending.length > 0 && (
            <Alert severity="info" sx={{ mt: 3 }}>
              {pending.length === 1
                ? "Revisá este campo"
                : "Campos por revisar (" + pending.length + ")"}{" "}
              ·{" "}
              {pending
                .slice(0, 3)
                .map((f) => f.campo.label)
                .join(", ")}
              {pending.length > 3 ? "…" : ""}
            </Alert>
          )}
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="flex-end"
            mt={3}
            pt={3}
            sx={{ borderTop: 1, borderColor: "divider" }}
          >
            <Button
              variant="contained"
              disableElevation
              sx={{ minHeight: 46, color: "#082d36" }}
              disabled={!cohorte || !isFormComplete || submitting}
              onClick={handleSubmit}
            >
              {submitting ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                cohorte ? "Enviar preinscripción" : "Vista previa · envío deshabilitado"
              )}
            </Button>
          </Stack>
        </>
      )}
      <FormDialog
        open={duplicateDialogOpen}
        onClose={() => setDuplicateDialogOpen(false)}
        title="Inscripción ya registrada"
        icon={<InfoOutlined />}
        busy={false}
        maxWidth="xs"
        cancelLabel="Entendido"
        actions={null}
      >
        <Typography mb={1.5}>
          Ya hay una inscripción con este DNI para {cohorte?.postitulo.nombre} (cohorte{" "}
          {cohorte?.anio}).
        </Typography>
        <Typography>
          Si necesitás corregir algún dato, escribinos a <ContactLink />.
        </Typography>
      </FormDialog>
    </Paper>
  );
}
