import api from "@/shared/api/client";

export interface CohorteFormData {
  anio: number;
  inscripcionPausada: boolean;
  fechaInicio: string;
  fechaFin: string;
  fechaInicioInscripcion?: string;
  fechaFinInscripcion?: string;
  postituloId: number | "";
  formularioId?: number | "";
  cupos: number | "";
  cuposListaEspera: number | "";
  institutoIds: number[];
}

export async function saveCohorte(
  payload: CohorteFormData,
  cohorteId?: number,
  original?: CohorteFormData
) {
  if (cohorteId) {
    const changes = original
      ? Object.fromEntries(
          Object.entries(payload).filter(
            ([key, value]) =>
              JSON.stringify(value) !== JSON.stringify(original[key as keyof CohorteFormData])
          )
        )
      : payload;
    if (!Object.keys(changes).length) return;
    return api.patch(`/cohortes/${cohorteId}`, changes);
  }

  return api.post("/cohortes", payload);
}
