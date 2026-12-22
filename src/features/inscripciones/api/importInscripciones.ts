import api from "@/shared/api/client";

export interface ImportPreviewRow {
  fila: number;
  dni: string;
  nombre: string;
  apellido: string;
  email: string | null;
  celular: string | null;
  resultado: "IMPORTAR" | "DUPLICADA" | "INVALIDA";
  mensajes: string[];
}
export interface ImportPreview {
  cohorte: { id: number; nombre: string | null; anio: number };
  hash: string;
  total: number;
  validas: number;
  duplicadas: number;
  invalidas: number;
  filas: ImportPreviewRow[];
}
export interface ImportResult {
  cohorteId: number;
  total: number;
  creadas: number;
  omitidas: number;
  duplicadas: number;
  invalidas: number;
}

export async function previewInscripcionesCsv(
  file: File,
  cohorteId: string
): Promise<ImportPreview> {
  const body = new FormData();
  body.append("file", file);
  body.append("cohorteId", cohorteId);
  const { data } = await api.post<{ data: ImportPreview }>("/inscripciones/import/preview", body);
  return data.data;
}
export async function importInscripcionesCsv(
  file: File,
  cohorteId: string,
  hash: string
): Promise<ImportResult> {
  const body = new FormData();
  body.append("file", file);
  body.append("cohorteId", cohorteId);
  body.append("hash", hash);
  const { data } = await api.post<{ data: ImportResult }>("/inscripciones/import", body);
  return data.data;
}
