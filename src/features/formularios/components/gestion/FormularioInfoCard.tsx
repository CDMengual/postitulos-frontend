"use client";

import type { Formulario } from "@/features/formularios/model/types";
import InscripcionInfo from "../InscripcionInfo";

export default function FormularioInfoCard({ formulario }: { formulario: Formulario }) {
  const cohorte = formulario.cohortes?.[0];
  return (
    <InscripcionInfo
      postitulo={formulario.postitulo}
      fechaInicioInscripcion={cohorte?.fechaInicioInscripcion}
      fechaFinInscripcion={cohorte?.fechaFinInscripcion}
    />
  );
}
