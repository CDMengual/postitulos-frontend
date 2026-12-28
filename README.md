# Postítulos · Frontend

Next.js 16, React 19, TypeScript y Material UI. Incluye la inscripción pública y el panel de gestión.

## Desarrollo local

1. Ejecutá `npm ci` y levantá el backend en el puerto 4000.
2. Configurá `.env.local` según [integración con la API](docs/integracion-api.md).
3. Ejecutá `npm run dev`. Probá [login](http://localhost:3000/auth/login) e [inscripción pública](http://localhost:3000/inscripcion).

Usá `npm run lint` y `npm run build` para validar cambios. `npm run start` sirve la compilación.

## Guías por tarea

- Para ubicar pantallas consultá [rutas y navegación](docs/rutas-y-navegacion.md) y [arquitectura](docs/arquitectura.md).
- Para modificar interfaces revisá [sistema de diseño](docs/sistema-de-diseno.md) y [componentes](docs/componentes.md).
- Para conectar servicios o importar CSV usá [integración con la API](docs/integracion-api.md).
- Antes de compartir una instancia leé [modo demo](docs/modo-demo.md) y [despliegue](docs/despliegue.md).
- Para futuras tareas consultá [AGENTS](AGENTS.md). Las reglas de negocio están en `../postitulos-backend/docs/reglas-de-negocio.md`.

**La demo conserva operaciones reales** en usuarios, institutos, postítulos, formularios e inscripción pública.
