import api from "@/shared/api/client";

export interface PostituloTipoFormData {
  tipo: "ESPECIALIZACION" | "DIPLOMATURA" | "ACTUALIZACION";
  titulo: string;
}

export interface PostituloFormData {
  nombre: string;
  codigo: string;
  destinatarios: string;
  descripcion: string;
  autores: string;
  coordinadores: string;
  resolucionNumero: string;
  resolucionPuntajeNumero: string;
  dictamenNumero: string;
  programa: string;
  planEstudios: string;
  resolucion: string;
  resolucionPuntaje: string;
  dictamen: string;
  modalidad: string;
  cargaHoraria: number | "";
  tipos: PostituloTipoFormData[];
}

export type PostituloPayload = { [K in keyof PostituloFormData]?: PostituloFormData[K] | null };

export function buildPostituloPayload(
  form: PostituloFormData,
  original?: PostituloFormData
): PostituloPayload {
  const normalize = (value: unknown) => (typeof value === "string" ? value.trim() || null : value);
  return Object.fromEntries(
    Object.entries(form)
      .filter(
        ([key, value]) =>
          !original ||
          JSON.stringify(normalize(value)) !==
            JSON.stringify(normalize(original[key as keyof PostituloFormData]))
      )
      .map(([key, value]) => [key, normalize(value)])
  );
}

export async function savePostitulo(payload: PostituloPayload, id?: number) {
  if (id) {
    if (Object.keys(payload).length === 0) return;
    return api.patch(`/postitulos/${id}`, payload);
  }

  return api.post("/postitulos", payload);
}
