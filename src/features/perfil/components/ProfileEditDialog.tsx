"use client";

import FormDialog from "@/shared/components/ui/FormDialog";
import DialogIcon from "@mui/icons-material/PersonOutline";
import { Box, Button, Stack, TextField } from "@mui/material";
import { ProfileForm } from "@/features/perfil/model/types";

interface Props {
  open: boolean;
  form: ProfileForm;
  saving: boolean;
  disableSubmit: boolean;
  onClose: () => void;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
}

export default function ProfileEditDialog({
  open,
  form,
  saving,
  disableSubmit,
  onClose,
  onChange,
  onSubmit,
}: Props) {
  return (
    <FormDialog
      open={open}
      title="Editar perfil"
      icon={<DialogIcon />}
      description="Actualizá tus datos personales y de contacto."
      busy={saving}
      dirty={!disableSubmit}
      onClose={onClose}
      maxWidth="sm"
      actions={
        <>
          <Button
            loading={saving}
            type="submit"
            form="profile-edit-form"
            variant="contained"
            disabled={saving || disableSubmit}
          >
            {saving ? "Guardando..." : "Guardar cambios"}
          </Button>
        </>
      }
    >
      <Box id="profile-edit-form" component="form" onSubmit={onSubmit}>
        <Stack spacing={2} mt={0.5}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField
              label="Nombre"
              name="nombre"
              value={form.nombre}
              onChange={onChange}
              fullWidth
              required
            />
            <TextField
              label="Apellido"
              name="apellido"
              value={form.apellido}
              onChange={onChange}
              fullWidth
              required
            />
          </Stack>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField
              label="DNI"
              name="dni"
              value={form.dni}
              onChange={onChange}
              fullWidth
              required
            />
            <TextField
              label="Celular"
              name="celular"
              value={form.celular}
              onChange={onChange}
              fullWidth
            />
          </Stack>
          <TextField
            label="Correo electronico"
            name="email"
            type="email"
            value={form.email}
            onChange={onChange}
            fullWidth
            required
          />
        </Stack>
      </Box>
    </FormDialog>
  );
}
