# Demo de gestión

Como administrador, abrir el menú del avatar y elegir **Activar datos ficticios**. Para volver a los datos reales, elegir **Desactivar datos ficticios** o **Salir de la demo** en el dashboard.

La preferencia se guarda en `postitulos.dashboard.demo` y se comparte entre administradores del mismo navegador y origen. Los demás perfiles siempre ven datos reales.

El dashboard, las cohortes, las inscripciones, las aulas y los cursantes muestran datos ficticios. Los listados y fichas se generan localmente desde las series del dashboard. Las operaciones de escritura en estos cuatro módulos se bloquean en el cliente durante la demostración. Esta función no reemplaza los permisos del servidor.

Los usuarios, institutos, postítulos, formularios y el formulario público de inscripción siguen utilizando la base real. Una modificación en esos módulos sí se guarda.

El archivo historico.json conserva los agregados ficticios de EA y EI de 2023 a 2025. data.ts completa los demás postítulos y años hasta el año actual. records.ts genera las fichas sin incorporar información personal ni adjuntos. No se deben guardar datos reales o secretos en esta carpeta.
