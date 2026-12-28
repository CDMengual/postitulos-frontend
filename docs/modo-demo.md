# Demo de gestión

Como administrador, abrir el menú del avatar y elegir **Activar datos ficticios**. Para volver a los datos reales, elegir **Desactivar datos ficticios** o **Salir de la demo** en el dashboard.

La preferencia se guarda en `postitulos.dashboard.demo` y se comparte entre administradores del mismo navegador y origen. Los demás perfiles siempre ven datos reales.

El dashboard, las cohortes, las inscripciones, las aulas y los cursantes muestran datos ficticios. Los listados y fichas se generan localmente desde las series del dashboard. Las operaciones de escritura en estos cuatro módulos se bloquean en el cliente durante la demostración. Esta función no reemplaza los permisos del servidor.

Los usuarios, institutos, postítulos, formularios y el formulario público de inscripción siguen utilizando la base real. Una modificación en esos módulos sí se guarda.

Auditoría, seguimiento y actividad de usuarios presentan datos simulados durante la demo. Las cuentas siguen siendo reales.

## Origen de los datos

En `src/features/dashboard/demo`, el archivo historico.json conserva los agregados ficticios de EA y EI de 2023 a 2025. data.ts completa los demás postítulos y años hasta el año actual. records.ts genera las fichas sin incorporar información personal ni adjuntos. No se deben guardar datos reales o secretos en esta carpeta.

Para probar un cambio activá la demo, navegá del listado a la ficha y verificá el bloqueo de escritura. Al salir comprobá que vuelvan los datos del servidor.
