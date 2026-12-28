"use client";

import ActionButton from "@/shared/components/ui/ActionButton";
import ActionIconButton from "@/shared/components/ui/ActionIconButton";
import FormDialog from "@/shared/components/ui/FormDialog";
import DialogIcon from "@mui/icons-material/ClassOutlined";
import {
  Button,
  Stack,
  TextField,
  MenuItem,
  Autocomplete,
  Tabs,
  Tab,
  Box,
  Typography,
  Paper,
  Alert,
} from "@mui/material";
import { Add as AddIcon, Delete as DeleteIcon } from "@mui/icons-material";
import { SyntheticEvent, useEffect, useState } from "react";
import { createAula, createAulasMassive, getAulaFormDependencies } from "@/features/aulas/api";
import { AulaFormData, AulaMassiveFormData } from "@/features/aulas/model/types";
import { useUserContext } from "@/shared/components/providers/UserProvider";
import { User, institutosDe } from "@/features/usuarios/model/types";
import { Cohorte } from "@/features/cohortes/model/types";
import { appToast } from "@/shared/lib/toast";

type TabValue = "individual" | "masivo";

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export default function AulaFormDialog({ open, onClose, onSaved }: Props) {
  const { user } = useUserContext();
  const [tab, setTab] = useState<TabValue>("individual");
  const [loading, setLoading] = useState(false);
  const [cohortes, setCohortes] = useState<Cohorte[]>([]);
  const [referentes, setReferentes] = useState<User[]>([]);
  const opciones = (user?.rol === "ADMIN" ? referentes : user ? [user] : [])
    .filter((u) => u.activo !== false)
    .flatMap((u) =>
      institutosDe(u).map((i) => ({
        id: u.id,
        institutoId: i.id,
        label: u.apellido + ", " + u.nombre + " · " + i.nombre,
      }))
    );
  const [form, setForm] = useState<AulaFormData>({ cohorteId: "", referenteId: "" });
  const [massive, setMassive] = useState<AulaMassiveFormData>({
    cohorteId: "",
    total: 1,
    distribucion: [],
  });
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;

    const loadDependencies = async () => {
      const data = await getAulaFormDependencies(user?.rol === "ADMIN");
      setCohortes(data.cohortes);
      setReferentes(data.referentes);
    };

    void loadDependencies();
  }, [open, user?.rol]);

  const handleTabChange = (_: SyntheticEvent, newValue: TabValue) => {
    setTab(newValue);
    setSuccessMessage(null);
  };

  const handleAddReferente = () => {
    setMassive((prev) => ({
      ...prev,
      distribucion: [...prev.distribucion, { referenteId: "", cantidad: 1 }],
    }));
  };

  const handleRemoveReferente = (index: number) => {
    setMassive((prev) => ({
      ...prev,
      distribucion: prev.distribucion.filter((_, itemIndex) => itemIndex !== index),
    }));
  };

  const handleCreateIndividual = async () => {
    setLoading(true);
    try {
      await createAula({
        ...form,
        institutoId:
          form.institutoId ??
          (user?.rol === "REFERENTE" && opciones.length === 1
            ? opciones[0].institutoId
            : undefined),
      });
      onSaved();
      onClose();
    } catch {
      appToast.error();
    } finally {
      setLoading(false);
    }
  };

  const handleCreateMassive = async () => {
    setLoading(true);
    try {
      const message = await createAulasMassive(massive);
      setSuccessMessage(message);
      onSaved();
    } catch {
      appToast.error();
    } finally {
      setLoading(false);
    }
  };

  const totalAsignado = massive.distribucion.reduce(
    (acc, item) => acc + (Number(item.cantidad) || 0),
    0
  );

  return (
    <FormDialog
      open={open}
      title="Gestión de aulas"
      icon={<DialogIcon />}
      description="Creá un aula o distribuí varias entre referentes."
      busy={loading}
      dirty={
        !!(
          form.cohorteId ||
          form.referenteId ||
          massive.cohorteId ||
          massive.total !== 1 ||
          massive.distribucion.length
        )
      }
      onClose={onClose}
      onExited={() => {
        setTab("individual");
        setForm({ cohorteId: "", referenteId: "" });
        setMassive({ cohorteId: "", total: 1, distribucion: [] });
        setSuccessMessage(null);
      }}
      maxWidth="md"
      actions={
        <>
          {tab === "individual" ? (
            <ActionButton
              disabledHint={
                !form.cohorteId
                  ? "Seleccioná una cohorte."
                  : "Seleccioná un referente y un instituto."
              }
              loading={loading}
              variant="contained"
              onClick={handleCreateIndividual}
              disabled={
                loading ||
                !form.cohorteId ||
                (!form.institutoId && !(user?.rol === "REFERENTE" && opciones.length === 1))
              }
            >
              Crear aula
            </ActionButton>
          ) : (
            <ActionButton
              disabledHint={
                !massive.cohorteId
                  ? "Seleccioná una cohorte."
                  : "Revisá los referentes y distribuí el total de aulas."
              }
              loading={loading}
              variant="contained"
              disabled={
                loading ||
                !massive.cohorteId ||
                massive.distribucion.some((item) => !item.referenteId || item.cantidad <= 0) ||
                totalAsignado !== massive.total
              }
              onClick={handleCreateMassive}
            >
              Crear aulas
            </ActionButton>
          )}
        </>
      }
    >
      <Box>
        <Tabs
          variant="scrollable"
          value={tab}
          onChange={handleTabChange}
          allowScrollButtonsMobile
          aria-label="Tipo de creación de aulas"
        >
          <Tab label="Crear aula" value="individual" />
          <Tab label="Creación masiva" value="masivo" />
        </Tabs>
      </Box>

      <Stack spacing={3} mt={2}>
        {tab === "individual" && (
          <>
            <TextField
              select
              label="Cohorte"
              value={form.cohorteId}
              onChange={(event) => setForm((prev) => ({ ...prev, cohorteId: event.target.value }))}
              fullWidth
            >
              <MenuItem value="" disabled>
                Seleccionar cohorte
              </MenuItem>
              {cohortes.map((cohorte) => (
                <MenuItem key={cohorte.id} value={cohorte.id}>
                  {cohorte.nombre} - {cohorte.postitulo?.nombre}
                </MenuItem>
              ))}
            </TextField>

            <Autocomplete
              options={opciones}
              getOptionKey={(o) => o.id + "-" + o.institutoId}
              isOptionEqualToValue={(a, b) => a.id === b.id && a.institutoId === b.institutoId}
              value={
                opciones.find(
                  (o) => o.id === form.referenteId && o.institutoId === form.institutoId
                ) ?? (user?.rol === "REFERENTE" && opciones.length === 1 ? opciones[0] : null)
              }
              onChange={(_, v) =>
                setForm((prev) => ({
                  ...prev,
                  referenteId: v?.id ?? "",
                  institutoId: v?.institutoId,
                }))
              }
              renderInput={(p) => <TextField {...p} label="Referente e instituto" required />}
            />
          </>
        )}

        {tab === "masivo" && (
          <>
            <TextField
              select
              label="Cohorte"
              value={massive.cohorteId}
              onChange={(event) =>
                setMassive((prev) => ({ ...prev, cohorteId: event.target.value }))
              }
              fullWidth
            >
              <MenuItem value="" disabled>
                Seleccionar cohorte
              </MenuItem>
              {cohortes.map((cohorte) => (
                <MenuItem key={cohorte.id} value={cohorte.id}>
                  {cohorte.nombre} - {cohorte.postitulo?.nombre}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Cantidad total de aulas"
              type="number"
              value={massive.total}
              onChange={(event) =>
                setMassive((prev) => ({ ...prev, total: Number(event.target.value) }))
              }
              inputProps={{ min: 1 }}
            />

            <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
              <Stack spacing={1.5}>
                {massive.distribucion.map((item, index) => (
                  <Stack key={index} direction="row" alignItems="center" spacing={2}>
                    <Autocomplete
                      options={opciones}
                      getOptionKey={(o) => o.id + "-" + o.institutoId}
                      isOptionEqualToValue={(a, b) =>
                        a.id === b.id && a.institutoId === b.institutoId
                      }
                      sx={{ flex: 1 }}
                      value={
                        opciones.find(
                          (o) => o.id === item.referenteId && o.institutoId === item.institutoId
                        ) ?? null
                      }
                      onChange={(_, value) =>
                        setMassive((prev) => ({
                          ...prev,
                          distribucion: prev.distribucion.map((row, rowIndex) =>
                            rowIndex === index
                              ? {
                                  ...row,
                                  institutoId: value?.institutoId,
                                  referenteId: value ? value.id : "",
                                }
                              : row
                          ),
                        }))
                      }
                      renderInput={(params) => (
                        <TextField {...params} label="Referente e instituto" />
                      )}
                    />
                    <TextField
                      type="number"
                      label="Cantidad"
                      value={item.cantidad}
                      onChange={(event) =>
                        setMassive((prev) => ({
                          ...prev,
                          distribucion: prev.distribucion.map((row, rowIndex) =>
                            rowIndex === index
                              ? { ...row, cantidad: Number(event.target.value) }
                              : row
                          ),
                        }))
                      }
                      sx={{ width: 120 }}
                      inputProps={{ min: 1 }}
                    />
                    <ActionIconButton
                      aria-label="Quitar referente"
                      color="error"
                      onClick={() => handleRemoveReferente(index)}
                    >
                      <DeleteIcon />
                    </ActionIconButton>
                  </Stack>
                ))}
              </Stack>

              <Button startIcon={<AddIcon />} onClick={handleAddReferente} sx={{ mt: 2 }}>
                Agregar referente
              </Button>

              <Typography variant="body2" color="text.secondary" mt={2}>
                Total asignado: <b>{totalAsignado}</b> / {massive.total}
              </Typography>

              {totalAsignado !== massive.total && (
                <Alert severity="warning" sx={{ mt: 1 }}>
                  La suma de aulas asignadas no coincide con el total.
                </Alert>
              )}
            </Paper>

            {successMessage && (
              <Alert severity="success" sx={{ mt: 2 }}>
                {successMessage}
              </Alert>
            )}
          </>
        )}
      </Stack>
    </FormDialog>
  );
}
