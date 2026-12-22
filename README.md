# Postitulos Frontend

Frontend de gestion e inscripcion para postitulos docentes, construido con Next.js (App Router), React, TypeScript y MUI.

## Stack Tecnologico

- Next.js 16
- React 19
- TypeScript 5
- Material UI 7 (+ MUI X Data Grid)
- Axios
- ESLint 9

## Modulos Principales

- Gestion privada (`/gestion`) con autenticacion por cookie.
- Inscripcion publica (`/inscripcion`) para postulantes.
- ABM de postitulos, cohortes, aulas, usuarios, institutos y cursantes.
- Constructor/visualizador de formularios de preinscripcion.
- Interceptores de API para manejar errores 401/403/404 en cliente.

## Requisitos

- Node.js 20+ (recomendado LTS)
- npm 10+
- Backend disponible (por defecto en `http://localhost:4000`)

## Configuracion Local

1. Instalar dependencias:

```bash
npm install
```

2. Crear archivo `.env` en la raiz:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

3. Levantar entorno de desarrollo:

```bash
npm run dev
```

4. Abrir en navegador:

```text
http://localhost:3000
```

## Variables de Entorno

| Variable | Requerida | Ejemplo | Descripcion |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Si | `http://localhost:4000/api` | Base URL del backend para todas las llamadas Axios. |

## Scripts Disponibles

```bash
npm run dev    # entorno local
npm run build  # build de produccion
npm run start  # correr build
npm run lint   # analisis estatico
```

## Rutas Relevantes

| Ruta | Tipo | Descripcion |
| --- | --- | --- |
| `/` | Publica | Redirecciona segun cookie `auth_token` a `/gestion` o `/auth/login`. |
| `/auth/login` | Publica | Inicio de sesion. |
| `/inscripcion` | Publica | Portal de inscripcion para cohortes habilitadas. |
| `/gestion/*` | Privada | Backoffice protegido por middleware y cookie. |

## Integracion con Backend

- El frontend usa `withCredentials: true` en Axios.
- Se espera cookie `auth_token` para acceso a rutas privadas.
- Configuracion recomendada de CORS en backend:
  - `origin: http://localhost:3000`
  - `credentials: true`
- Endpoints usados incluyen, entre otros:
  - `POST /auth/login`
  - `POST /auth/logout`
  - `GET /auth/me`
  - `GET /public/cohortes-en-inscripcion`
  - `GET /public/cohortes/:id`

## Estructura del Proyecto

```text
src/
  app/
    auth/login/          # login
    gestion/             # area privada
    inscripcion/         # area publica de postulacion
  components/            # UI, layout y providers
  constants/             # menu, colores y reglas de dominio
  services/              # cliente API (Axios)
  theme/                 # configuracion MUI
  types/                 # modelos TypeScript
  utils/                 # helpers
```

## Convenciones Tecnicas

- Alias de imports: `@/` -> `src/`
- App Router con componentes cliente donde aplica.
- Tipado fuerte de entidades de dominio en `src/types`.
- Middleware para proteger `/gestion/:path*`.

## Troubleshooting Rapido

- Error 401 al navegar gestion:
  - Verificar login y presencia de cookie `auth_token`.
- No conecta al backend:
  - Confirmar `NEXT_PUBLIC_API_URL` y puerto activo del backend.
- Sesion no persiste:
  - Revisar CORS con `credentials: true` y dominio/origen correctos.

## Calidad de Codigo

- Ejecutar lint antes de subir cambios:

```bash
npm run lint
```

- Mantener componentes pequenos y tipados.
- Evitar logica de negocio en vistas cuando pueda ir a servicios/utilidades.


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
