# Rutas y navegación

Las páginas viven en `src/app`. Compará `src/constants/menu.ts`, `src/middleware.ts` y el layout de gestión al cambiar accesos. Probá también la URL directa.

| Ruta | Función |
| --- | --- |
| `/auth/login` | Inicio de sesión y ayuda para solicitar el restablecimiento al administrador |
| `/inscripcion` | Inscripción pública |
| `/gestion` | Dashboard |
| `/gestion/usuarios`, `/gestion/institutos`, `/gestion/perfil` | Cuentas y vínculos |
| `/gestion/postitulos`, `/gestion/cohortes`, `/gestion/formularios` | Oferta y formularios |
| `/gestion/formularios/nuevo`, `/gestion/formularios/[id]/editar`, `/gestion/formularios/[id]/duplicar` | Editor |
| `/gestion/inscripciones`, `/gestion/cursantes`, `/gestion/aulas` | Gestión de solicitudes y cursada |
| `/gestion/aulas/[id]/cursantes/[cursanteId]` | Ficha dentro de un aula |
| `/gestion/auditoria`, `/gestion/seguimiento` | Historial y avance |
| `/gestion/forbidden` | Acceso denegado |
