"use client";

import { appToast } from "@/shared/lib/toast";
import Typography from "@mui/material/Typography";
import { useFormDraft } from "@/shared/hooks/useFormDraft";
import FormDialog from "@/shared/components/ui/FormDialog";
import DialogIcon from "@mui/icons-material/EventOutlined";
import {
  Button,
  Stack,
  TextField,
  MenuItem,
  Autocomplete,
  Checkbox,
  Box,
  FormControlLabel,
  Switch,
} from "@mui/material";
import { useEffect, useState } from "react";
import {
  getCohorteFormDependencies,
  saveCohorte,
  type CohorteFormData,
} from "@/features/cohortes/api";
import { Instituto } from "@/features/institutos";
import { Postitulo } from "@/features/postitulos";
import { Cohorte } from "@/features/cohortes/model/types";
import { Formulario } from "@/features/formularios/model/types";

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  cohorte?: Cohorte | null;
}

const getInitialForm = (): CohorteFormData => ({
  inscripcionPausada: false,
  anio: new Date().getFullYear(),
  fechaInicio: "",
  fechaFin: "",
  fechaInicioInscripcion: "",
  fechaFinInscripcion: "",
  postituloId: "",
  formularioId: "",
  cupos: "",
  cuposListaEspera: "",
  institutoIds: [],
});

export default function CohorteFormDialog({ open, onClose, onSaved, cohorte }: Props) {
  const [postitulos, setPostitulos] = useState<Postitulo[]>([]);
  const [formularios, setFormularios] = useState<Formulario[]>([]);
  const [institutos, setInstitutos] = useState<Instituto[]>([]);
  const original: CohorteFormData = cohorte
    ? {
        inscripcionPausada: cohorte.inscripcionPausada ?? false,
        anio: cohorte.anio || new Date().getFullYear(),
        fechaInicio: cohorte.fechaInicio?.slice(0, 10) || "",
        fechaFin: cohorte.fechaFin?.slice(0, 10) || "",
        fechaInicioInscripcion: cohorte.fechaInicioInscripcion?.slice(0, 10) || "",
        fechaFinInscripcion: cohorte.fechaFinInscripcion?.slice(0, 10) || "",
        postituloId: cohorte.postitulo?.id || "",
        formularioId: cohorte.formulario?.id || "",
        cupos: cohorte.cupos || "",
        cuposListaEspera: cohorte.cuposListaEspera ?? "",
        institutoIds: cohorte.institutos?.map((instituto) => instituto.id) || [],
      }
    : getInitialForm();
  const { form, setForm, dirty, reset } = useFormDraft(original);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    const fetchData = async () => {
      try {
        const dependencies = await getCohorteFormDependencies();
        setPostitulos(dependencies.postitulos);
        setFormularios(dependencies.formularios);
        setInstitutos(dependencies.institutos);
      } catch {
        appToast.error("No se pudieron cargar las opciones de la cohorte.");
      }
    };
    void fetchData();
  }, [open]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);

      await saveCohorte(form, cohorte?.id, original);

      appToast.success(cohorte ? "Cohorte actualizada" : "Cohorte creada");
      onSaved();
      onClose();
    } catch {
      appToast.error("No se pudo guardar la cohorte. Revisá los datos y volvé a intentarlo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <FormDialog
      open={open}
      title={cohorte ? "Editar cohorte" : "Crear cohorte"}
      icon={<DialogIcon />}
      description="Definí la oferta, las fechas y los cupos de la cohorte."
      busy={loading}
      dirty={dirty}
      onClose={onClose}
      onExited={reset}
      maxWidth="sm"
      actions={
        <>
          <Button
            loading={loading}
            onClick={handleSubmit}
            variant="contained"
            disabled={loading || (!!cohorte && !dirty)}
          >
            {cohorte ? "Guardar cambios" : "Crear cohorte"}
          </Button>
        </>
      }
    >
      <Stack spacing={2} mt={1}>
        <Typography variant="subtitle2">Oferta académica</Typography>
        <TextField
          select
          label="Postítulo"
          name="postituloId"
          value={form.postituloId}
          onChange={handleChange}
          fullWidth
        >
          {postitulos.map((p) => (
            <MenuItem key={p.id} value={p.id}>
              {p.nombre}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          label="Año"
          name="anio"
          type="number"
          value={form.anio}
          onChange={handleChange}
          fullWidth
        />

        <TextField
          select
          label="Formulario"
          name="formularioId"
          value={form.formularioId || ""}
          onChange={handleChange}
          fullWidth
        >
          <MenuItem value="">Sin formulario</MenuItem>
          {formularios.map((f) => (
            <MenuItem key={f.id} value={f.id}>
              {f.nombre} ({f.postitulo?.codigo})
            </MenuItem>
          ))}
        </TextField>

        <Autocomplete
          multiple
          disableCloseOnSelect
          options={institutos}
          value={institutos.filter((instituto) => form.institutoIds.includes(instituto.id))}
          onChange={(_, selectedInstitutos) =>
            setForm((prev) => ({
              ...prev,
              institutoIds: selectedInstitutos.map((instituto) => instituto.id),
            }))
          }
          getOptionLabel={(option) => option.nombre}
          isOptionEqualToValue={(option, value) => option.id === value.id}
          renderOption={(props, option, { selected }) => {
            const { key: optionKey, ...optionProps } = props;
            return (
              <li key={optionKey} {...optionProps}>
                <Checkbox checked={selected} sx={{ mr: 1 }} />
                {option.nombre}
              </li>
            );
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Institutos"
              placeholder="Seleccionar uno o mas institutos"
            />
          )}
        />

        <Typography variant="subtitle2">Fechas y cupos</Typography>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
          <TextField
            label="Inicio cursada"
            name="fechaInicio"
            type="date"
            value={form.fechaInicio}
            onChange={handleChange}
            InputLabelProps={{ shrink: true }}
            fullWidth
          />
          <TextField
            label="Fin cursada"
            name="fechaFin"
            type="date"
            value={form.fechaFin}
            onChange={handleChange}
            InputLabelProps={{ shrink: true }}
            fullWidth
          />
        </Stack>

        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
          <TextField
            label="Inicio inscripción"
            name="fechaInicioInscripcion"
            type="date"
            value={form.fechaInicioInscripcion}
            onChange={handleChange}
            InputLabelProps={{ shrink: true }}
            fullWidth
          />
          <TextField
            label="Fin inscripción"
            name="fechaFinInscripcion"
            type="date"
            value={form.fechaFinInscripcion}
            onChange={handleChange}
            InputLabelProps={{ shrink: true }}
            fullWidth
          />
        </Stack>
        <Box>
          <FormControlLabel
            control={
              <Switch
                checked={form.inscripcionPausada}
                onChange={(_, checked) =>
                  setForm((prev) => ({ ...prev, inscripcionPausada: checked }))
                }
              />
            }
            label="Pausar inscripciones"
          />
          <Typography variant="body2" color="text.secondary">
            {form.inscripcionPausada
              ? "La cohorte activa sigue publicada, pero no recibe solicitudes."
              : "La cohorte activa recibe solicitudes según las fechas y los cupos. Dejá una fecha vacía para omitir ese límite."}
          </Typography>
        </Box>

        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
          <TextField
            label="Cupos"
            name="cupos"
            type="number"
            value={form.cupos}
            onChange={handleChange}
            fullWidth
          />
          <TextField
            label="Cupos lista de espera"
            name="cuposListaEspera"
            type="number"
            value={form.cuposListaEspera}
            onChange={handleChange}
            fullWidth
          />
        </Stack>
      </Stack>
    </FormDialog>
  );
}
