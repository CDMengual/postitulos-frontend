"use client";

import type { CohortePublica } from "@/features/cohortes/model/types";
import InscripcionInfo from "../InscripcionInfo";

interface Props {
  motivo: string | null;
  cohorte: CohortePublica;
}

export default function FormularioInfo({ cohorte, motivo }: Props) {
  return (
    <InscripcionInfo
      motivo={motivo}
      campos={cohorte.formulario?.campos}
      postitulo={cohorte.postitulo}
      fechaInicioInscripcion={cohorte.fechaInicioInscripcion}
      fechaFinInscripcion={cohorte.fechaFinInscripcion}
    />
  );
}
