"use client";

import { Stack } from "@mui/material";
import { CohortePublica } from "@/features/cohortes/model/types";
import FormularioInfo from "./FormularioInfo";
import FormularioForm from "./FormularioForm";

interface Props {
  cohorte: CohortePublica;
  motivo: string | null;
  onStatus?: (status: "idle" | "dirty" | "sending") => void;
}

export default function Formulario({ cohorte, motivo, onStatus }: Props) {
  return (
    <Stack spacing={2.5}>
      <FormularioInfo motivo={motivo} cohorte={cohorte} />
      {!motivo && cohorte.inscripcionHabilitada && cohorte.formulario && (
        <FormularioForm onStatus={onStatus} formulario={cohorte.formulario} cohorte={cohorte} />
      )}
    </Stack>
  );
}
