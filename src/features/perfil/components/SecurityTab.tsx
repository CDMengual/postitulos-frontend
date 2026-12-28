"use client";

import FormTextField from "@/shared/components/ui/FormTextField";
import { Box, Button, Stack } from "@mui/material";
import { PasswordForm } from "@/features/perfil/model/types";

interface Props {
  form: PasswordForm;
  saving: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
}

export default function SecurityTab({ form, saving, onChange, onSubmit }: Props) {
  return (
    <Box component="form" onSubmit={onSubmit}>
      <Stack spacing={2}>
        <FormTextField
          label="Contraseña actual"
          name="currentPassword"
          type="password"
          value={form.currentPassword}
          onChange={onChange}
          fullWidth
          required
        />
        <FormTextField
          label="Nueva contraseña"
          name="newPassword"
          type="password"
          value={form.newPassword}
          onChange={onChange}
          error={!!form.newPassword && form.newPassword.length < 8}
          helperText="Usá al menos 8 caracteres."
          fullWidth
          required
        />
        <FormTextField
          label="Confirmar nueva contraseña"
          name="confirmPassword"
          type="password"
          value={form.confirmPassword}
          error={!!form.confirmPassword && form.confirmPassword !== form.newPassword}
          helperText={
            form.confirmPassword && form.confirmPassword !== form.newPassword
              ? "Las contraseñas no coinciden."
              : undefined
          }
          onChange={onChange}
          fullWidth
          required
        />

        <Stack direction="row" justifyContent="flex-end">
          <Button type="submit" variant="contained" loading={saving}>
            Cambiar contraseña
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
}
