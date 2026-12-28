"use client";

import FormTextField from "@/shared/components/ui/FormTextField";
import ActionButton from "@/shared/components/ui/ActionButton";
import Typography from "@mui/material/Typography";
import { useFormDraft } from "@/shared/hooks/useFormDraft";
import DistritoCursante from "@/features/cursantes/components/DistritoCursante";
import FormDialog from "@/shared/components/ui/FormDialog";
import DialogIcon from "@mui/icons-material/PersonOutline";
import { useState } from "react";
import { Stack } from "@mui/material";
import { saveCursante } from "@/features/cursantes/api";
import { Cursante, CursanteFormData } from "@/features/cursantes/model/types";
import { appToast } from "@/shared/lib/toast";

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  cursante?: Cursante | null;
}

const INITIAL_FORM: CursanteFormData = {
  nombre: "",
  apellido: "",
  dni: "",
  email: "",
  celular: "",
  titulo: "",
};

export default function CursanteFormDialog({ open, onClose, onSaved, cursante }: Props) {
  const original: CursanteFormData = cursante
    ? {
        nombre: cursante.nombre ?? "",
        apellido: cursante.apellido ?? "",
        dni: cursante.dni ?? "",
        email: cursante.email ?? "",
        celular: cursante.celular ?? "",
        titulo: cursante.titulo ?? "",
      }
    : INITIAL_FORM;
  const { form, setForm, dirty, reset } = useFormDraft(original);
  const [loading, setLoading] = useState(false);

  const isFormValid =
    form.nombre.trim().length > 0 &&
    form.apellido.trim().length > 0 &&
    form.dni.trim().length > 0 &&
    form.email.trim().length > 0 &&
    form.celular.trim().length > 0;

  const handleClose = () => {
    onClose();
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    if (!isFormValid) return;

    try {
      setLoading(true);
      await saveCursante(form, cursante);
      appToast.success(
        cursante?.id ? "Cursante actualizado con exito" : "Cursante creado con exito"
      );
      onSaved();
      handleClose();
    } catch {
      appToast.error();
    } finally {
      setLoading(false);
    }
  };

  return (
    <FormDialog
      open={open}
      title={cursante ? "Editar cursante" : "Nuevo cursante"}
      icon={<DialogIcon />}
      description="Completá los datos personales y de contacto."
      busy={loading}
      dirty={dirty}
      onClose={handleClose}
      onExited={reset}
      maxWidth="sm"
      actions={
        <>
          <ActionButton
            disabledHint="Completá los campos obligatorios de datos personales y contacto."
            loading={loading}
            onClick={handleSubmit}
            variant="contained"
            disabled={loading || !isFormValid}
          >
            {cursante ? "Guardar cambios" : "Crear cursante"}
          </ActionButton>
        </>
      }
    >
      <Stack spacing={2} mt={1}>
        <Typography variant="subtitle2">Datos personales</Typography>
        <FormTextField
          required
          fullWidth
          label="Nombre"
          name="nombre"
          value={form.nombre}
          onChange={handleChange}
        />
        <FormTextField
          required
          fullWidth
          label="Apellido"
          name="apellido"
          value={form.apellido}
          onChange={handleChange}
        />
        <FormTextField
          required
          fullWidth
          label="DNI"
          name="dni"
          value={form.dni}
          onChange={handleChange}
        />
        {open && !cursante && (
          <DistritoCursante
            value={form.distritoId}
            onChange={(distritoId) => setForm((prev) => ({ ...prev, distritoId }))}
          />
        )}
        <Typography variant="subtitle2">Contacto</Typography>
        <FormTextField
          required
          fullWidth
          label="Correo electrónico"
          name="email"
          value={form.email}
          onChange={handleChange}
        />
        <FormTextField
          required
          fullWidth
          label="Celular"
          name="celular"
          value={form.celular}
          onChange={handleChange}
        />
        <FormTextField
          fullWidth
          label="Título"
          name="titulo"
          value={form.titulo}
          onChange={handleChange}
        />
      </Stack>
    </FormDialog>
  );
}
