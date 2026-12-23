"use client";

import type { Formulario } from "@/features/formularios/model/types";
import type { CohortePublica } from "@/features/cohortes/model/types";
import InscripcionInfo from "../InscripcionInfo";

interface Props {
  formulario: Formulario;
  cohorte: CohortePublica;
}

export default function FormularioInfo({ cohorte }: Props) {
  return (
    <InscripcionInfo
      campos={cohorte.formulario?.campos}
      postitulo={cohorte.postitulo}
      fechaInicioInscripcion={cohorte.fechaInicioInscripcion}
      fechaFinInscripcion={cohorte.fechaFinInscripcion}
    />
  );
}
