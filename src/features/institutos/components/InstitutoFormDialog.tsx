"use client";

import FormTextField from "@/shared/components/ui/FormTextField";
import ActionButton from "@/shared/components/ui/ActionButton";
import api from "@/shared/api/client";
import { isAxiosError } from "axios";
import type { Referente } from "../model/types";

import { useFormDraft } from "@/shared/hooks/useFormDraft";
import FormDialog from "@/shared/components/ui/FormDialog";
import DialogIcon from "@mui/icons-material/AccountBalanceOutlined";
import { useEffect, useState } from "react";
import { Autocomplete, Stack, TextField } from "@mui/material";
import { listDistritos, saveInstituto, type InstitutoFormData } from "@/features/institutos/api";
import { Distrito, EditableInstituto } from "@/features/institutos/model/types";
import { appToast } from "@/shared/lib/toast";

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  instituto?: EditableInstituto | null;
}

const initialFormState: InstitutoFormData = {
  nombre: "",
  distritoId: null,
  referenteIds: [],
};

const normalizeText = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();

export default function InstitutoFormDialog({ open, onClose, onSaved, instituto }: Props) {
  const [distritos, setDistritos] = useState<Distrito[]>([]);
  const [referentes, setReferentes] = useState<Referente[] | null>();
  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    api
      .get<{ data: Referente[] }>("/institutos/referentes", { signal: controller.signal })
      .then((r) => {
        if (!controller.signal.aborted) setReferentes(r.data.data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setReferentes(null);
      });
    return () => controller.abort();
  }, [open]);
  const opciones = [
    ...new Map(
      [...(instituto?.referentes ?? []), ...(referentes ?? [])].map((r) => [r.id, r])
    ).values(),
  ];
  const getInitial = (): InstitutoFormData => {
    if (!instituto) return initialFormState;
    const rawDistritoId =
      instituto.distritoId ??
      (instituto as unknown as { distrito?: { id?: number | null } }).distrito?.id ??
      null;
    const distritoId =
      rawDistritoId === null || rawDistritoId === undefined ? null : Number(rawDistritoId);

    const initial = {
      referenteIds: (instituto.referentes ?? []).map((r) => r.id),
      nombre: instituto.nombre ?? "",
      distritoId: Number.isNaN(distritoId) ? null : distritoId,
    };
    if (initial.distritoId !== null || !instituto.distritoNombre) return initial;
    const normalizedDistritoNombre = normalizeText(instituto.distritoNombre);
    const institutoRegionId =
      instituto.regionId === null || instituto.regionId === undefined
        ? null
        : Number(instituto.regionId);

    const matchedDistrito = distritos.find((distrito) => {
      const sameName = normalizeText(distrito.nombre) === normalizedDistritoNombre;
      if (!sameName) return false;
      if (institutoRegionId === null || Number.isNaN(institutoRegionId)) return true;
      return Number(distrito.regionId) === institutoRegionId;
    });

    return { ...initial, distritoId: matchedDistrito?.id ?? null };
  };
  const original = getInitial();
  const { form, setForm, dirty, reset } = useFormDraft(original);
  const [loading, setLoading] = useState(false);
  const isFormValid = form.nombre.trim().length > 0 && form.distritoId !== null;

  useEffect(() => {
    if (!open) return;

    const fetchDistritos = async () => {
      try {
        const nextDistritos = await listDistritos();
        setDistritos(nextDistritos);
      } catch (err) {
        console.error("Error cargando distritos:", err);
      }
    };

    void fetchDistritos();
  }, [open]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    if (!isFormValid) return;

    try {
      setLoading(true);
      await saveInstituto(form, instituto?.id, original.referenteIds);
      appToast.success(
        instituto?.id ? "Instituto actualizado con exito" : "Instituto creado con exito"
      );
      onSaved();
      onClose();
    } catch (err) {
      appToast.error(isAxiosError(err) ? err.response?.data?.message : undefined);
    } finally {
      setLoading(false);
    }
  };

  return (
    <FormDialog
      open={open}
      title={instituto ? "Editar instituto" : "Nuevo instituto"}
      icon={<DialogIcon />}
      description="Indicá el nombre y el distrito del instituto."
      busy={loading}
      dirty={dirty}
      onClose={onClose}
      onExited={() => {
        reset();
        setReferentes(undefined);
      }}
      maxWidth="sm"
      actions={
        <>
          <ActionButton
            disabledHint="Indicá el nombre y seleccioná un distrito."
            loading={loading}
            onClick={handleSubmit}
            variant="contained"
            disabled={loading || !isFormValid}
          >
            {instituto ? "Guardar cambios" : "Crear instituto"}
          </ActionButton>
        </>
      }
    >
      <Stack spacing={2} mt={1}>
        <FormTextField
          label="Nombre del instituto"
          name="nombre"
          value={form.nombre}
          onChange={handleChange}
          fullWidth
          required
        />
        <Autocomplete
          options={distritos}
          getOptionLabel={(option) => `${option.nombre} - Region ${option.regionId}`}
          value={distritos.find((distrito) => distrito.id === form.distritoId) || null}
          onChange={(_, newValue) =>
            setForm((prev) => ({
              ...prev,
              distritoId: newValue ? newValue.id : null,
            }))
          }
          renderInput={(params) => (
            <TextField
              {...params}
              label="Distrito"
              placeholder="Seleccionar distrito"
              fullWidth
              required
            />
          )}
          isOptionEqualToValue={(option, value) => option.id === value.id}
        />
        <Autocomplete
          multiple
          options={opciones}
          loading={referentes === undefined}
          disabled={!referentes}
          getOptionLabel={(r) =>
            r.apellido + ", " + r.nombre + " #" + r.id + (r.activo ? "" : " (inactivo)")
          }
          getOptionDisabled={(r) => !r.activo}
          isOptionEqualToValue={(a, b) => a.id === b.id}
          value={opciones.filter((r) => form.referenteIds.includes(r.id))}
          onChange={(_, items) =>
            setForm((prev) => ({ ...prev, referenteIds: items.map((r) => r.id) }))
          }
          noOptionsText="Sin coincidencias"
          renderInput={(params) => (
            <TextField
              {...params}
              label="Referentes (opcional)"
              helperText={
                referentes === null
                  ? "No se pudo cargar el listado de referentes."
                  : "Podés elegir varios. Cada referente conserva sus otros institutos. Cambiar la asignación modifica el acceso a inscripciones y cierra su sesión."
              }
            />
          )}
        />
      </Stack>
    </FormDialog>
  );
}
