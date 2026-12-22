"use client";

import { useFormDraft } from "@/shared/hooks/useFormDraft";
import FormDialog from "@/shared/components/ui/FormDialog";
import DialogIcon from "@mui/icons-material/AccountBalanceOutlined";
import { useEffect, useState } from "react";
import { Autocomplete, Button, CircularProgress, Stack, TextField } from "@mui/material";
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
};

const normalizeText = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();

export default function InstitutoFormDialog({ open, onClose, onSaved, instituto }: Props) {
  const [distritos, setDistritos] = useState<Distrito[]>([]);
  const getInitial = (): InstitutoFormData => {
    if (!instituto) return initialFormState;
    const rawDistritoId =
      instituto.distritoId ??
      (instituto as unknown as { distrito?: { id?: number | null } }).distrito?.id ??
      null;
    const distritoId =
      rawDistritoId === null || rawDistritoId === undefined ? null : Number(rawDistritoId);

    const initial = {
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
      await saveInstituto(form, instituto?.id);
      appToast.success(
        instituto?.id ? "Instituto actualizado con exito" : "Instituto creado con exito"
      );
      onSaved();
      onClose();
    } catch {
      appToast.error();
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
      onExited={reset}
      maxWidth="sm"
      actions={
        <>
          <Button onClick={handleSubmit} variant="contained" disabled={loading || !isFormValid}>
            {loading ? (
              <CircularProgress size={16} color="inherit" />
            ) : instituto ? (
              "Guardar cambios"
            ) : (
              "Crear instituto"
            )}
          </Button>
        </>
      }
    >
      <Stack spacing={2} mt={1}>
        <TextField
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
      </Stack>
    </FormDialog>
  );
}
