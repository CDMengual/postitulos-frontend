import { AxiosError, type InternalAxiosRequestConfig } from "axios";
import api from "@/shared/api/client";
import { appToast } from "@/shared/lib/toast";

const operational = /^\/(cohortes|aulas|inscripciones|cursantes)(\/|$)/;

export function demoRequest(config: InternalAxiosRequestConfig) {
  const path = new URL(config.url ?? "/", "https://demo.invalid").pathname;
  if (!operational.test(path)) return config;
  config.adapter = async request => {
    if (request.method !== "get") {
      const message = "La demo es de solo lectura. Salí de la demo para realizar cambios.";
      appToast.error(message);
      throw new AxiosError(message, "DEMO_READ_ONLY", request);
    }
    const { demoRead } = await import("./records");
    const data = demoRead(path, request.params);
    if (data === undefined) throw new AxiosError("Registro de demo no encontrado", "DEMO_MISSING", request);
    return { config: request, status: 200, statusText: "OK", headers: {},
      data: { success: true, data, meta: { demo: true } } };
  };
  return config;
}

export function installDemo() {
  const id = api.interceptors.request.use(demoRequest, undefined, { synchronous: true });
  return () => api.interceptors.request.eject(id);
}
