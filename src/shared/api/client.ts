// src/services/api.ts
import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL?.trim() || "/api",
  withCredentials: true,
});

export function installApiNavigation(replace: (path: string) => void) {
  const interceptor = api.interceptors.response.use(
    (response) => response,
    (error) => {
      const status = error.response?.status;
      const requestUrl: string = error.config?.url ?? "";
      const isAuthLoginRequest = requestUrl.includes("/auth/login");

      if (typeof window !== "undefined") {
        switch (status) {
          case 401:
            // Token invalido o expirado
            if (!isAuthLoginRequest) {
              replace("/auth/login");
            }
            break;
          case 403:
            // Usuario autenticado pero sin permisos
            replace("/gestion/forbidden");
            break;
          default:
            break; // otros errores se manejaran localmente
        }
      }

      return Promise.reject(error);
    }
  );
  return () => api.interceptors.response.eject(interceptor);
}

export default api;
