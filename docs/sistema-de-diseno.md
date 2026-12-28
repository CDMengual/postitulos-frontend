# Sistema de diseño

Partí del tema de gestión en `src/shared/theme/gestion.ts` y revisá `gestionGlass.ts` para superficies. Reservá `src/app/globals.css` para reglas transversales. Verificá el impacto en login e inscripción si cambiás estilos globales.

- Usá la jerarquía de encabezado, acciones, filtros y contenido de las vistas vecinas. Mantené visibles las acciones principales al reducir el ancho.
- En tablas con altura limitada, revisá la cadena de contenedores flex, `minHeight`, la altura máxima y qué elemento controla el scroll. Usá Cursantes como prueba de regresión. El pie debe permitir avanzar de página aun con 25 filas.
- Comprobá foco de teclado, etiquetas accesibles en botones de ícono, contraste y mensajes de error. En login probá mostrar y ocultar la clave y el aviso de mayúsculas.
