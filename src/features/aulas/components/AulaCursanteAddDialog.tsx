"use client";

import { appToast } from "@/shared/lib/toast";
import FormTextField from "@/shared/components/ui/FormTextField";
import ActionButton from "@/shared/components/ui/ActionButton";
import DistritoCursante from "@/features/cursantes/components/DistritoCursante";
import FormDialog from "@/shared/components/ui/FormDialog";
import DialogIcon from "@mui/icons-material/GroupAddOutlined";
import { TextField, Stack, Autocomplete, Tabs, Tab, Box, Typography, Alert } from "@mui/material";
import { ChangeEvent, SyntheticEvent, useEffect, useState } from "react";
import { AxiosError } from "axios";
import { addAulaCursante, importAulaCursantes, searchCursantes } from "@/features/aulas/api";
import { Cursante, CursanteFormData } from "@/features/cursantes/model/types";
import { useDebounce } from "@/shared/hooks/useDebounce";

interface Props {
  open: boolean;
  onClose: () => void;
  aulaId: number;
  onCreated: () => void;
}

type TabValue = "buscar" | "crear" | "importar";

export default function AulaCursanteAddDialog({ open, onClose, aulaId, onCreated }: Props) {
  const [tab, setTab] = useState<TabValue>("buscar");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const [options, setOptions] = useState<Cursante[]>([]);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [selected, setSelected] = useState<Cursante | null>(null);
  const [form, setForm] = useState<CursanteFormData>({
    nombre: "",
    apellido: "",
    dni: "",
    email: "",
    celular: "",
    titulo: "",
  });
  const [file, setFile] = useState<File | null>(null);
  const [duplicados, setDuplicados] = useState<Cursante[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (debouncedSearch.length < 3 || tab !== "buscar") return;
      setLoadingSearch(true);
      try {
        const nextOptions = await searchCursantes(debouncedSearch, 10);
        setOptions(nextOptions);
      } finally {
        setLoadingSearch(false);
      }
    };

    void fetchData();
  }, [debouncedSearch, tab]);

  const handleTabChange = (_: SyntheticEvent, newValue: TabValue) => {
    setTab(newValue);
    setSearch("");
    setSelected(null);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const payload =
        tab === "buscar" && selected ? { dni: selected.dni, aulaId } : { ...form, aulaId };

      await addAulaCursante(aulaId, payload);
      onCreated();
      onClose();
    } catch (err) {
      const errorResponse = err as AxiosError<{ message?: string }>;
      appToast.error(errorResponse.response?.data?.message || "Error al guardar cursante");
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files?.length) setFile(event.target.files[0]);
  };

  const handleImport = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setDuplicados([]);

    try {
      const result = await importAulaCursantes(aulaId, file);
      if (result.duplicados.length > 0) {
        setDuplicados(result.duplicados);
      } else {
        onCreated();
        onClose();
      }
    } catch (err) {
      const errorResponse = err as AxiosError<{ message?: string }>;
      setError(errorResponse.response?.data?.message || "Error al procesar archivo");
    } finally {
      setLoading(false);
    }
  };

  return (
    <FormDialog
      open={open}
      title="Inscribir cursantes en el aula"
      icon={<DialogIcon />}
      description="Buscá un cursante, creá una ficha o importá un archivo."
      busy={loading}
      dirty={!!selected || !!file || Object.values(form).some(Boolean)}
      onClose={onClose}
      onExited={() => {
        setTab("buscar");
        setSearch("");
        setSelected(null);
        setForm({ nombre: "", apellido: "", dni: "", email: "", celular: "", titulo: "" });
        setFile(null);
        setDuplicados([]);
        setError(null);
      }}
      maxWidth="sm"
      actions={
        <>
          {tab === "importar" ? (
            <ActionButton
              disabledHint="Seleccioná un archivo de Excel."
              loading={loading}
              variant="contained"
              disabled={!file || loading}
              onClick={handleImport}
            >
              Importar
            </ActionButton>
          ) : (
            <ActionButton
              disabledHint={
                tab === "buscar"
                  ? "Seleccioná un cursante."
                  : "Completá el DNI, el nombre y el apellido."
              }
              loading={loading}
              variant="contained"
              disabled={
                loading ||
                (tab === "buscar" && !selected) ||
                (tab === "crear" &&
                  (!form.dni.trim() || !form.nombre.trim() || !form.apellido.trim()))
              }
              onClick={handleSubmit}
            >
              {tab === "buscar" ? "Vincular" : "Crear"}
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
          aria-label="Método de inscripción"
        >
          <Tab label="Buscar existente" value="buscar" />
          <Tab label="Crear nuevo" value="crear" />
          <Tab label="Carga masiva (Excel)" value="importar" />
        </Tabs>
      </Box>

      <Stack spacing={3} mt={2}>
        {tab === "buscar" && (
          <Autocomplete
            options={options}
            noOptionsText={
              search.length < 3 ? "Escribi al menos 3 caracteres" : "No se encontraron cursantes"
            }
            getOptionLabel={(option) => `${option.apellido} ${option.nombre} (${option.dni})`}
            loading={loadingSearch}
            onInputChange={(_, value) => setSearch(value)}
            onChange={(_, value) => setSelected(value)}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Buscar cursante"
                placeholder="Buscar por nombre, apellido o DNI"
              />
            )}
          />
        )}

        {tab === "crear" && (
          <Stack spacing={2}>
            <FormTextField
              name="dni"
              label="DNI"
              value={form.dni}
              onChange={handleChange}
              required
            />
            <FormTextField
              name="nombre"
              label="Nombre"
              value={form.nombre}
              onChange={handleChange}
              required
            />
            <FormTextField
              name="apellido"
              label="Apellido"
              value={form.apellido}
              onChange={handleChange}
              required
            />
            <DistritoCursante
              value={form.distritoId}
              onChange={(distritoId) => setForm((prev) => ({ ...prev, distritoId }))}
            />
            <FormTextField
              name="email"
              label="Correo electrónico"
              value={form.email}
              onChange={handleChange}
            />
            <FormTextField
              name="celular"
              label="Celular"
              value={form.celular}
              onChange={handleChange}
            />
            <FormTextField
              name="titulo"
              label="Título"
              value={form.titulo}
              onChange={handleChange}
            />
          </Stack>
        )}

        {tab === "importar" && (
          <Stack spacing={2}>
            <Typography variant="body2" color="text.secondary">
              Subí un archivo Excel con los campos:{" "}
              <strong>dni, nombre, apellido, email, celular, titulo</strong>
            </Typography>
            <input type="file" accept=".xlsx,.xls" onChange={handleFileChange} />
            {error && <Alert severity="error">{error}</Alert>}
            {duplicados.length > 0 && (
              <Alert severity="warning">
                {duplicados.length} cursantes ya estaban en esta aula:
                <ul>
                  {duplicados.map((duplicado, index) => (
                    <li
                      key={index}
                    >{`${duplicado.nombre} ${duplicado.apellido} (${duplicado.dni})`}</li>
                  ))}
                </ul>
              </Alert>
            )}
          </Stack>
        )}
      </Stack>
    </FormDialog>
  );
}
