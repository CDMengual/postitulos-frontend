"use client";

import ActionButton from "@/shared/components/ui/ActionButton";
import { useFormDraft } from "@/shared/hooks/useFormDraft";
import FormDialog from "@/shared/components/ui/FormDialog";
import DialogIcon from "@mui/icons-material/SchoolOutlined";
import { useState } from "react";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import { Button, MenuItem, Stack, TextField, Typography } from "@mui/material";
import { savePostitulo, type PostituloFormData } from "@/features/postitulos/api";
import { Postitulo } from "@/features/postitulos/model/types";
import { buildPostituloPayload } from "@/features/postitulos/api/savePostitulo";
import { getHttpDocumentUrl } from "@/features/postitulos/model/documents";
import { appToast } from "@/shared/lib/toast";

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  postitulo?: Postitulo | null;
}

const initialFormState: PostituloFormData = {
  nombre: "",
  codigo: "",
  destinatarios: "",
  descripcion: "",
  autores: "",
  coordinadores: "",
  resolucionNumero: "",
  resolucionPuntajeNumero: "",
  dictamenNumero: "",
  programa: "",
  planEstudios: "",
  resolucion: "",
  resolucionPuntaje: "",
  dictamen: "",
  modalidad: "",
  cargaHoraria: "",
  tipos: [{ tipo: "ESPECIALIZACION", titulo: "" }],
};

export default function PostituloFormDialog({ open, onClose, onSaved, postitulo }: Props) {
  const original: PostituloFormData = postitulo
    ? {
        nombre: postitulo.nombre || "",
        codigo: postitulo.codigo || "",
        destinatarios: postitulo.destinatarios || "",
        descripcion: postitulo.descripcion || "",
        autores: postitulo.autores || "",
        coordinadores: postitulo.coordinadores || "",
        resolucionNumero: postitulo.resolucionNumero || "",
        resolucionPuntajeNumero: postitulo.resolucionPuntajeNumero || "",
        dictamenNumero: postitulo.dictamenNumero || "",
        programa: postitulo.programa || postitulo.planEstudios || "",
        planEstudios: postitulo.planEstudios || "",
        resolucion: postitulo.resolucion || "",
        resolucionPuntaje: postitulo.resolucionPuntaje || "",
        dictamen: postitulo.dictamen || "",
        modalidad: postitulo.modalidad || "",
        cargaHoraria: postitulo.cargaHoraria ?? "",
        tipos:
          postitulo.tipos?.length > 0
            ? postitulo.tipos.map((tipo) => ({
                tipo: tipo.tipo,
                titulo: tipo.titulo,
              }))
            : [{ tipo: "ESPECIALIZACION", titulo: "" }],
      }
    : initialFormState;
  const { form, setForm, dirty, reset } = useFormDraft(original);
  const [loading, setLoading] = useState(false);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    const nextValue = name === "cargaHoraria" && value !== "" ? Number(value) : value;
    setForm((prev) => ({
      ...prev,
      [name]: nextValue,
      ...(name === "programa" ? { planEstudios: "" } : {}),
    }));
  };

  const handleTipoChange = (index: number, field: "tipo" | "titulo", value: string) => {
    setForm((prev) => {
      const nextTipos = [...prev.tipos];
      nextTipos[index] = { ...nextTipos[index], [field]: value };

      return { ...prev, tipos: nextTipos };
    });
  };

  const handleAddTipo = () => {
    setForm((prev) => ({
      ...prev,
      tipos: [...prev.tipos, { tipo: "ESPECIALIZACION", titulo: "" }],
    }));
  };

  const handleRemoveTipo = (index: number) => {
    setForm((prev) => ({
      ...prev,
      tipos: prev.tipos.filter((_, currentIndex) => currentIndex !== index),
    }));
  };

  const handleClose = () => {
    onClose();
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      await savePostitulo(
        buildPostituloPayload(form, postitulo ? original : undefined),
        postitulo?.id
      );
      appToast.success(
        postitulo ? "Postitulo actualizado con exito" : "Postitulo creado con exito"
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
      title={postitulo ? "Editar postítulo" : "Nuevo postítulo"}
      icon={<DialogIcon />}
      description="Completá la información académica y la documentación del postítulo."
      busy={loading}
      dirty={dirty}
      onClose={handleClose}
      onExited={reset}
      maxWidth="md"
      actions={
        <>
          <ActionButton
            disabledHint="Revisá los enlaces de los documentos."
            loading={loading}
            onClick={handleSubmit}
            variant="contained"
            disabled={
              loading ||
              [form.resolucion, form.resolucionPuntaje, form.dictamen, form.programa].some((url) =>
                Boolean(url.trim() && !getHttpDocumentUrl(url))
              )
            }
          >
            {postitulo ? "Guardar cambios" : "Crear postítulo"}
          </ActionButton>
        </>
      }
    >
      <Stack spacing={3} mt={1}>
        <Stack direction="row" spacing={2}>
          <TextField
            label="Nombre"
            name="nombre"
            value={form.nombre}
            onChange={handleChange}
            fullWidth
          />
          <TextField
            label="Código"
            name="codigo"
            value={form.codigo}
            onChange={handleChange}
            fullWidth
          />
        </Stack>

        <Stack direction="row" spacing={2}>
          <TextField
            label="Coordinadores"
            name="coordinadores"
            value={form.coordinadores}
            onChange={handleChange}
            fullWidth
          />
          <TextField
            label="Autores"
            name="autores"
            value={form.autores}
            onChange={handleChange}
            fullWidth
          />
        </Stack>

        <TextField
          label="Descripción"
          name="descripcion"
          value={form.descripcion}
          onChange={handleChange}
          fullWidth
          multiline
          minRows={2}
        />
        <TextField
          label="Destinatarios"
          name="destinatarios"
          value={form.destinatarios}
          onChange={handleChange}
          fullWidth
          multiline
          minRows={2}
        />

        <Typography fontWeight={600}>Documentos</Typography>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
          <TextField
            label="Resolución: identificador"
            name="resolucionNumero"
            value={form.resolucionNumero}
            onChange={handleChange}
            fullWidth
          />
          <TextField
            label="Resolución: URL"
            name="resolucion"
            value={form.resolucion}
            onChange={handleChange}
            fullWidth
            error={Boolean(form.resolucion.trim() && !getHttpDocumentUrl(form.resolucion))}
            helperText={
              form.resolucion.trim() && !getHttpDocumentUrl(form.resolucion)
                ? "Ingresá una URL HTTP o HTTPS válida"
                : " "
            }
          />
        </Stack>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
          <TextField
            label="Resolución de puntaje: identificador"
            name="resolucionPuntajeNumero"
            value={form.resolucionPuntajeNumero}
            onChange={handleChange}
            fullWidth
          />
          <TextField
            label="Resolución de puntaje: URL"
            name="resolucionPuntaje"
            value={form.resolucionPuntaje}
            onChange={handleChange}
            fullWidth
            error={Boolean(
              form.resolucionPuntaje.trim() && !getHttpDocumentUrl(form.resolucionPuntaje)
            )}
            helperText={
              form.resolucionPuntaje.trim() && !getHttpDocumentUrl(form.resolucionPuntaje)
                ? "Ingresá una URL HTTP o HTTPS válida"
                : " "
            }
          />
        </Stack>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
          <TextField
            label="Dictamen: identificador"
            name="dictamenNumero"
            value={form.dictamenNumero}
            onChange={handleChange}
            fullWidth
          />
          <TextField
            label="Dictamen: URL"
            name="dictamen"
            value={form.dictamen}
            onChange={handleChange}
            fullWidth
            error={Boolean(form.dictamen.trim() && !getHttpDocumentUrl(form.dictamen))}
            helperText={
              form.dictamen.trim() && !getHttpDocumentUrl(form.dictamen)
                ? "Ingresá una URL HTTP o HTTPS válida"
                : " "
            }
          />
        </Stack>
        <TextField
          label="Programa: URL"
          name="programa"
          value={form.programa}
          onChange={handleChange}
          fullWidth
          error={Boolean(form.programa.trim() && !getHttpDocumentUrl(form.programa))}
          helperText={
            form.programa.trim() && !getHttpDocumentUrl(form.programa)
              ? "Ingresá una URL HTTP o HTTPS válida"
              : " "
          }
        />
        <TextField
          label="Modalidad"
          name="modalidad"
          value={form.modalidad}
          onChange={handleChange}
          fullWidth
        />

        <Stack direction="row" spacing={2}>
          <TextField
            label="Carga horaria"
            name="cargaHoraria"
            type="number"
            value={form.cargaHoraria}
            onChange={handleChange}
            fullWidth
          />
        </Stack>

        <Typography fontWeight={600}>Tipos y títulos</Typography>

        <Stack spacing={2}>
          {form.tipos.map((tipo, index) => (
            <Stack
              key={index}
              p={2}
              spacing={2}
              border="1px solid #ddd"
              borderRadius={2}
              position="relative"
              sx={{ backgroundColor: "#fafafa" }}
            >
              <Stack direction="row" spacing={2}>
                <TextField
                  select
                  label="Tipo"
                  value={tipo.tipo}
                  onChange={(event) => handleTipoChange(index, "tipo", event.target.value)}
                  fullWidth
                >
                  <MenuItem value="ESPECIALIZACION">Especializacion</MenuItem>
                  <MenuItem value="DIPLOMATURA">Diplomatura</MenuItem>
                  <MenuItem value="ACTUALIZACION">Actualizacion</MenuItem>
                </TextField>

                <TextField
                  label="Título"
                  value={tipo.titulo}
                  onChange={(event) => handleTipoChange(index, "titulo", event.target.value)}
                  fullWidth
                />
              </Stack>

              <Stack direction="row" justifyContent="flex-end">
                <Button
                  size="small"
                  color="error"
                  onClick={() => handleRemoveTipo(index)}
                  disabled={form.tipos.length === 1}
                  startIcon={<DeleteIcon />}
                >
                  Eliminar
                </Button>
              </Stack>
            </Stack>
          ))}

          <Button
            startIcon={<AddIcon />}
            variant="outlined"
            onClick={handleAddTipo}
            sx={{ alignSelf: "center" }}
          >
            Agregar tipo
          </Button>
        </Stack>
      </Stack>
    </FormDialog>
  );
}
