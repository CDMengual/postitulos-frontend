# Integración con Express

Configuración local de `.env.local` para usar el proxy de Next.js.

```dotenv
NEXT_PUBLIC_API_URL=/api
BACKEND_URL=http://localhost:4000
NEXT_PUBLIC_SUPABASE_URL=https://<referencia-del-proyecto>.supabase.co
```

Reemplazá la referencia por la del proyecto de desarrollo. `next.config.ts` reenvía `/api` al servidor indicado en `BACKEND_URL`. Usá el origen sin `/api`. La URL de Supabase permite resolver cargas firmadas relativas. Las credenciales privadas quedan en Express.

`src/shared/api/client.ts` usa Axios con credenciales. Ante un 401 revisá la sesión y la excepción de login. Ante un 403 revisá permisos. Si hay un 500 guardá el `requestId` para buscarlo en el backend.

En Cursantes el grid comienza en página 0 y el servidor en 1. Revisá la conversión al cambiar filtros o tamaño de página.

## Importacion CSV de inscripciones

Desde **Inscripciones > Importar CSV**, un administrador puede seleccionar una cohorte y revisar el archivo antes de confirmar. Se puede descargar una plantilla desde el dialogo. Tambien se admite el CSV de respuestas de Google Forms utilizado como modelo.

- CSV UTF-8, separado por coma o punto y coma; hasta 5 MB y 5000 filas.
- Columnas obligatorias: DNI, Nombre y Apellido. DNI y celular se conservan como texto.
- Las filas nuevas se crean como inscripciones y documentacion pendientes, sin instituto ni aula asignados. No se crean cursantes en esta etapa ni se aplica la evaluacion automatica de requisitos del formulario publico.
- Los DNI repetidos dentro del archivo o ya existentes en la cohorte se omiten. No se actualizan registros existentes. La vista previa muestra errores y advertencias por fila; solo se importan las filas nuevas validas.
- Se conservan las respuestas originales, la marca temporal original si existe y los metadatos de importacion. La fecha de creacion del registro corresponde a la importacion.
- Los adjuntos siguen en su alojamiento original. Los botones de documentos abren el enlace HTTP/HTTPS; el acceso depende de sus permisos originales. No se copian archivos a Supabase.
- Las inscripciones publicas continuan habilitadas con su flujo actual.

Requiere los endpoints del backend actualizados: POST /api/inscripciones/import/preview y POST /api/inscripciones/import (multipart: file, cohorteId; la confirmacion tambien incluye hash). No requiere migracion de base de datos.

Pruebas del backend, sin acceso a la base real: desde postitulos-backend, ejecutar node tests/inscripciones-import.test.cjs.
