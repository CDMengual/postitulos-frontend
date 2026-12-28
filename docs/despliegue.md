# Frontend en Vercel

1. Seleccioná el repositorio frontend, preset Next.js y raíz `./`.
2. Configurá las tres variables de [integración](integracion-api.md) para cada entorno. Usá el origen HTTPS de Railway en `BACKEND_URL` y la URL del proyecto correspondiente en `NEXT_PUBLIC_SUPABASE_URL`. Verificá especialmente a qué base apunta Preview.
3. Revisá `CLIENT_URL` en Railway y desplegá con la configuración actualizada.
4. Desde el dominio de Vercel probá `/api/public/cohortes-en-inscripcion`, login, recarga de una ruta protegida y cierre de sesión. Si falla solo en Vercel, compará la respuesta directa de Railway con la del proxy.
5. Antes de compartir revisá el acceso al entorno y los límites del [modo demo](modo-demo.md). Registrá qué revisión se probó y en qué entorno.
