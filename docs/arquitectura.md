# Arquitectura del frontend

1. Ubicá el `page.tsx` de la URL en `src/app`. Revisá el layout si el cambio afecta navegación, permisos o altura disponible.
2. En `src/features/<feature>` buscá la vista en `components`, el estado en `hooks`, los tipos en `model` y las llamadas en `api` según el módulo.
3. Para comportamiento transversal revisá `src/shared/components/providers`, `layout` y `ui` dentro de `src/shared/components`, además de `src/shared/hooks` y `src/shared/lib`.
4. Seguí las consultas hasta `src/shared/api/client.ts`. Si los datos difieren por perfil, revisá [demo](modo-demo.md) y alcance del backend antes de modificar filtros.
