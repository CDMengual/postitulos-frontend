"use client";

import FormTextField from "@/shared/components/ui/FormTextField";
import ActionButton from "@/shared/components/ui/ActionButton";
import Typography from "@mui/material/Typography";
import { useFormDraft } from "@/shared/hooks/useFormDraft";
import FormDialog from "@/shared/components/ui/FormDialog";
import DialogIcon from "@mui/icons-material/PersonOutline";
import { Autocomplete, TextField, Stack, MenuItem } from "@mui/material";
import { useEffect, useState } from "react";
import { appToast } from "@/shared/lib/toast";
import { createUsuario, listInstitutos, updateUsuario } from "@/features/usuarios/api";
import { User, UsuarioFormData, UsuarioFormInstitutoOption } from "@/features/usuarios/model/types";

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  user?: User | null;
}

const INITIAL_FORM: UsuarioFormData = {
  nombre: "",
  apellido: "",
  dni: "",
  email: "",
  celular: "",
  rol: "REFERENTE",
  password: "",
  institutoId: null,
  institutoIds: [],
};

export default function UsuarioFormDialog({ open, onClose, onSaved, user }: Props) {
  const [institutos, setInstitutos] = useState<UsuarioFormInstitutoOption[]>([]);
  const original: UsuarioFormData = user
    ? {
        nombre: user.nombre,
        apellido: user.apellido,
        dni: user.dni,
        email: user.email,
        celular: user.celular ?? "",
        rol: user.rol,
        password: "",
        institutoId: user.institutoId ?? null,
        institutoIds: [
          ...(user.institutoId ? [user.institutoId] : []),
          ...(user.institutosAdicionales ?? []).map((i) => i.id),
        ],
      }
    : INITIAL_FORM;
  const { form, setForm, dirty, reset } = useFormDraft(original);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;

    const fetchInstitutos = async () => {
      try {
        const nextInstitutos = await listInstitutos();
        setInstitutos(nextInstitutos);
      } catch (err) {
        console.error("Error cargando institutos:", err);
      }
    };

    void fetchInstitutos();
  }, [open]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name === "institutoId") {
      setForm((prev) => ({ ...prev, institutoId: value === "" ? null : Number(value) }));
      return;
    }

    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const isFormValid =
    form.nombre.trim().length > 0 &&
    form.apellido.trim().length > 0 &&
    form.dni.trim().length > 0 &&
    form.email.trim().length > 0 &&
    form.celular.trim().length > 0 &&
    form.rol.trim().length > 0 &&
    (user ? true : (form.password ?? "").trim().length > 0);

  const handleClose = () => {
    onClose();
  };

  const handleSubmit = async () => {
    if (!isFormValid) return;

    try {
      setLoading(true);

      const payload = { ...form };
      if (
        form.rol !== "REFERENTE" ||
        (user &&
          user.rol === form.rol &&
          JSON.stringify(form.institutoIds) === JSON.stringify(original.institutoIds))
      )
        delete payload.institutoIds;
      if (form.rol === "REFERENTE") delete payload.institutoId;
      if (user) {
        await updateUsuario(user.id, payload);
        appToast.success("Usuario actualizado con éxito");
      } else {
        await createUsuario(payload);
        appToast.success("Usuario creado con éxito");
      }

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
      title={user ? "Editar Usuario" : "Nuevo Usuario"}
      icon={<DialogIcon />}
      description="Completá los datos personales y definí los permisos de acceso."
      busy={loading}
      dirty={dirty}
      onClose={handleClose}
      onExited={reset}
      maxWidth="sm"
      actions={
        <>
          <ActionButton
            disabledHint="Completá los datos obligatorios y el rol."
            loading={loading}
            onClick={handleSubmit}
            variant="contained"
            disabled={loading || !isFormValid}
          >
            {user ? "Guardar cambios" : "Crear usuario"}
          </ActionButton>
        </>
      }
    >
      <Stack spacing={2} mt={1}>
        <Typography variant="subtitle2">Datos personales</Typography>
        <FormTextField
          label="Nombre"
          name="nombre"
          value={form.nombre}
          onChange={handleChange}
          fullWidth
          required
        />
        <FormTextField
          label="Apellido"
          name="apellido"
          value={form.apellido}
          onChange={handleChange}
          fullWidth
          required
        />
        <FormTextField
          label="DNI"
          name="dni"
          value={form.dni}
          onChange={handleChange}
          fullWidth
          required
        />
        <Typography variant="subtitle2">Contacto</Typography>
        <FormTextField
          label="Correo electrónico"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          fullWidth
          required
        />
        <FormTextField
          label="Celular"
          name="celular"
          value={form.celular}
          onChange={handleChange}
          fullWidth
          required
        />
        <TextField
          select
          label="Rol"
          name="rol"
          value={form.rol}
          onChange={handleChange}
          fullWidth
          required
        >
          <MenuItem value="ADMIN">Admin</MenuItem>
          <MenuItem value="REFERENTE">Referente</MenuItem>
        </TextField>
        {form.rol === "REFERENTE" ? (
          <Autocomplete
            multiple
            options={institutos}
            getOptionLabel={(i) => i.nombre}
            isOptionEqualToValue={(a, b) => a.id === b.id}
            value={(form.institutoIds ?? []).flatMap((id) => institutos.filter((i) => i.id === id))}
            onChange={(_, items) =>
              setForm((prev) => ({ ...prev, institutoIds: items.map((i) => i.id) }))
            }
            renderInput={(p) => (
              <TextField
                {...p}
                label="Institutos (opcional)"
                helperText="Podés seleccionar más de un instituto."
              />
            )}
          />
        ) : (
          <TextField
            select
            label="Instituto"
            name="institutoId"
            value={form.institutoId ?? ""}
            onChange={handleChange}
            fullWidth
          >
            <MenuItem value="">Sin asignar</MenuItem>
            {institutos.map((instituto) => (
              <MenuItem key={instituto.id} value={instituto.id}>
                {instituto.nombre}
              </MenuItem>
            ))}
          </TextField>
        )}
        {!user ? (
          <FormTextField
            label="Contraseña"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            fullWidth
            required
          />
        ) : null}
      </Stack>
    </FormDialog>
  );
}
