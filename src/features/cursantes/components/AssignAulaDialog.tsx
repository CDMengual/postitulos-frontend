"use client";

import ActionButton from "@/shared/components/ui/ActionButton";
import FormDialog from "@/shared/components/ui/FormDialog";
import DialogIcon from "@mui/icons-material/ClassOutlined";
import { useMemo, useState } from "react";
import { Autocomplete, Skeleton, Stack, TextField } from "@mui/material";
import { Aula } from "@/features/aulas/model/types";

interface Props {
  open: boolean;
  aulas: Aula[];
  assignedAulaCodes: string[];
  loadingAulas: boolean;
  onClose: () => void;
  onAssign: (aulaId: number) => Promise<void>;
}

export default function AssignAulaDialog({
  open,
  aulas,
  assignedAulaCodes,
  loadingAulas,
  onClose,
  onAssign,
}: Props) {
  const [selectedAula, setSelectedAula] = useState<Aula | null>(null);
  const [assigning, setAssigning] = useState(false);

  const normalizeCode = (value: string) => value.trim().toUpperCase();

  const assignedCodesSet = useMemo(
    () => new Set(assignedAulaCodes.map((code) => normalizeCode(code))),
    [assignedAulaCodes]
  );

  const availableAulas = useMemo(
    () => aulas.filter((aula) => !assignedCodesSet.has(normalizeCode(aula.codigo))),
    [aulas, assignedCodesSet]
  );

  const handleClose = () => {
    if (assigning) return;
    onClose();
  };

  const handleAssign = async () => {
    if (!selectedAula) return;

    try {
      setAssigning(true);
      await onAssign(selectedAula.id);
      onClose();
    } finally {
      setAssigning(false);
    }
  };

  return (
    <FormDialog
      open={open}
      title="Asignar aula"
      icon={<DialogIcon />}
      description="Seleccioná el aula de destino."
      busy={assigning}
      dirty={!!selectedAula}
      onClose={handleClose}
      onExited={() => setSelectedAula(null)}
      maxWidth="sm"
      actions={
        <>
          <ActionButton
            disabledHint={
              loadingAulas
                ? "Cargando aulas…"
                : !availableAulas.length
                  ? "No hay aulas disponibles."
                  : "Seleccioná un aula."
            }
            loading={assigning}
            onClick={handleAssign}
            variant="contained"
            disabled={!selectedAula || assigning || loadingAulas || availableAulas.length === 0}
          >
            Asignar
          </ActionButton>
        </>
      }
    >
      <Stack spacing={2} mt={1}>
        {loadingAulas ? (
          <Skeleton variant="rounded" height={40} aria-label="Cargando aulas" />
        ) : (
          <Autocomplete
            size="small"
            options={availableAulas}
            loading={loadingAulas}
            value={selectedAula}
            onChange={(_, value) => setSelectedAula(value)}
            getOptionLabel={(option) => `${option.codigo} - ${option.cohorte.postitulo.nombre}`}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            noOptionsText={
              loadingAulas ? "Cargando aulas..." : "No hay aulas disponibles para asignar"
            }
            renderInput={(params) => (
              <TextField
                {...params}
                label="Aula"
                placeholder="Buscar por codigo o nombre"
                required
                helperText={
                  availableAulas.length === 0
                    ? "No hay aulas disponibles para asignar"
                    : "Selecciona el aula a asignar"
                }
              />
            )}
            disabled={assigning}
          />
        )}
      </Stack>
    </FormDialog>
  );
}
