import api from "@/shared/api/client";

export interface InstitutoFormData {
  nombre: string;
  distritoId: number | null;
  referenteIds:number[];
}

export async function saveInstituto(payload: InstitutoFormData, id?: number, anteriores:number[] = []) {
  const nextPayload = {
    nombre: payload.nombre.trim(),
    distritoId: payload.distritoId,
    agregarReferentes:payload.referenteIds.filter(i=>!anteriores.includes(i)),
    quitarReferentes:anteriores.filter(i=>!payload.referenteIds.includes(i)),
  };

  if (id) {
    return api.patch(`/institutos/${id}`, nextPayload);
  }

  return api.post("/institutos", nextPayload);
}
