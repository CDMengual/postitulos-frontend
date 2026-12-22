"use client";

import { Stack, Alert } from "@mui/material";
import { CohortePublica } from "@/features/cohortes/model/types";
import FormularioInfo from "./FormularioInfo";
import FormularioForm from "./FormularioForm";

interface Props {
  cohorte: CohortePublica;
  onStatus?: (status: "idle" | "dirty" | "sending") => void;
}

export default function Formulario({ cohorte, onStatus }: Props) {
  if (!cohorte.formulario) {
    return (
      <Alert severity="error" sx={{ borderRadius: 2, p: 2 }}>
        No hay formulario configurado para esta cohorte.
      </Alert>
    );
  }

  return (
    <Stack spacing={2.5}>
      <FormularioInfo formulario={cohorte.formulario} cohorte={cohorte} />
      <FormularioForm onStatus={onStatus} formulario={cohorte.formulario} cohorte={cohorte} />
    </Stack>
  );
}
