# Afinia — Manual técnico completo

**Sistema Multiplataforma para la Construcción del Perfil Estudiantil Dinámico**
Ingeniería en Sistemas Informáticos · Univalle

| | |
|---|---|
| Estado descrito | Rama `feature/afinia-v7-cierre-final` después del contrato V7.1 (cierre del 27/11/2026) |
| Fuente | Escrito leyendo el **código vigente**, no documentos anteriores. Cada cifra (pesos, topes, tiempos, límites) sale del archivo que se cita |
| Público | Equipo de desarrollo, tribunal de defensa y quien herede el mantenimiento |

> **Este manual explica cómo y por qué funciona el sistema.** El **inventario completo de cada pieza** está en la carpeta [`MANUAL_TECNICO/`](MANUAL_TECNICO/00-INDICE.md), generada del código:
> - las 313 rutas;
> - los 112 DTO con sus validaciones;
> - las 92 tablas con cada columna;
> - las 86 migraciones;
> - los 1.318 métodos de servicio con sus errores, tablas y auditoría;
> - cada pantalla web y móvil;
> - las 110 variables de entorno;
> - los 3.303 casos de prueba;
> - las trazas de cada acción desde la pantalla hasta la tabla.
>
> Empieza por [`MANUAL_TECNICO/00-INDICE.md`](MANUAL_TECNICO/00-INDICE.md).

> Documentos anteriores como `docs/AFINIA_FLUJO_COMPLETO_Y_MOTORES.md` y `docs/EL_SISTEMA_COMPLETO.md` son del 9/11/2026. Describen versiones anteriores de los motores (afinidad V3, credenciales sin revisión obligatoria, registros verificables propios). Si algo de aquí los contradice, vale este manual.

---

## Índice

1. [Qué es Afinia y qué no es](#1-qué-es-afinia-y-qué-no-es)
2. [Pila tecnológica](#2-pila-tecnológica)
3. [Arquitectura](#3-arquitectura)
4. [Recorrido de una petición por la API](#4-recorrido-de-una-petición-por-la-api)
5. [Identidad, cuentas y sesiones](#5-identidad-cuentas-y-sesiones)
6. [Roles, permisos y alcance](#6-roles-permisos-y-alcance)
7. [Base de datos](#7-base-de-datos)
8. [Archivos: subida, almacenamiento y descarga](#8-archivos-subida-almacenamiento-y-descarga)
9. [Trabajos en segundo plano](#9-trabajos-en-segundo-plano)
10. [Flujos funcionales de punta a punta](#10-flujos-funcionales-de-punta-a-punta)
11. [Motor de afinidad (versión 7)](#11-motor-de-afinidad-versión-7)
12. [Motor de respaldo de proyectos e inspector de repositorios](#12-motor-de-respaldo-de-proyectos-e-inspector-de-repositorios)
13. [Motor de validación de credenciales externas](#13-motor-de-validación-de-credenciales-externas)
14. [Motor de recomendaciones](#14-motor-de-recomendaciones)
15. [Motores menores](#15-motores-menores)
16. [Asistente de IA](#16-asistente-de-ia)
17. [Cliente web](#17-cliente-web)
18. [Aplicación móvil](#18-aplicación-móvil)
19. [Seguridad transversal](#19-seguridad-transversal)
20. [Configuración](#20-configuración)
21. [Despliegue](#21-despliegue)
22. [Pruebas y calidad](#22-pruebas-y-calidad)
23. [Limitaciones conocidas y decisiones pendientes](#23-limitaciones-conocidas-y-decisiones-pendientes)
24. [Glosario](#24-glosario)
25. [Mapa de carpetas](#25-mapa-de-carpetas)

---

## 1. Qué es Afinia y qué no es

Afinia construye el **perfil dinámico** de cada estudiante de la carrera a partir de lo que **hizo y está respaldado**:
- participaciones confirmadas en actividades;
- proyectos corroborados técnicamente;
- credenciales externas revisadas por Dirección.

Con ese perfil hace tres cosas:
1. calcula una **afinidad por área académica** explicable;
2. **recomienda** actividades, recursos y compañeros;
3. permite **colaborar** (contactos, equipos), **exportar** una trayectoria o CV, y a la carrera **analizar** en agregado.

### Principios que gobiernan todo el código

| Principio | Cómo se materializa |
|---|---|
| Lo declarado no es experiencia | Intereses, tecnologías de interés y áreas a mejorar **no suman afinidad**. Solo orientan recomendaciones (`AFFINITY_CAPS.PREFERENCE = 0`) |
| Determinismo y explicabilidad | Ningún motor usa aprendizaje automático. Mismos datos, mismo resultado. Cada punto tiene un motivo legible guardado en base |
| La máquina ayuda, la persona decide | El validador de credenciales deja hallazgos; solo Dirección aprueba (D01). La IA sugiere; nada de lo que devuelve escribe afinidad, respaldo ni aprobaciones |
| Gamificación ≠ afinidad | Los puntos reconocen hechos. El motor de afinidad no lee la tabla de puntos por ningún camino |
| Nada se borra en silencio | Cuentas a `inactive`, proyectos a `flagged`, credenciales `rejected`, resultados anteriores archivados, migraciones solo aditivas |
| Privacidad por omisión | El perfil compartible nace apagado y campo por campo; la analítica suprime grupos pequeños; las respuestas no filtran existencia de cuentas |
| Sin chat | La colaboración enlaza canales externos que el estudiante elige (Teams, WhatsApp, LinkedIn, correo, enlace) |

### Lo que Afinia no hace

- No predice notas, abandono ni éxito profesional. La analítica es solo descriptiva.
- No certifica autenticidad legal de documentos.
- Desde V7-6 no emite ni verifica registros verificables propios.
- No tiene registro público de cuentas: toda cuenta nace provisionada por Administración.

---

## 2. Pila tecnológica

| Capa | Tecnología | Versión (package.json) | Para qué |
|---|---|---|---|
| Lenguaje | TypeScript | 5.5 (API, web) · 5.9 (móvil) | Todo el sistema |
| Runtime | Node.js | ≥ 20 (`.nvmrc` = 24; imagen Docker `node:22-bookworm-slim`) | API y herramientas |
| API | NestJS | 10.4 | Framework modular: módulos, inyección de dependencias, guards, pipes, filtros |
| HTTP | Express (vía `@nestjs/platform-express`) | 4 | Servidor HTTP subyacente |
| ORM | TypeORM | 0.3.20 | Entidades, repositorios, migraciones, transacciones |
| Base de datos | PostgreSQL | 16 (`postgres:16-alpine` en Docker) | Persistencia única; también hace de cola de trabajos |
| Autenticación | `@nestjs/jwt`, `passport-jwt`, `bcryptjs` | 10.2 · 4.0 · 2.4 | JWT de acceso, hash de contraseñas |
| Validación de entrada | `class-validator`, `class-transformer` | 0.14 · 0.5 | DTOs con lista blanca estricta |
| Seguridad HTTP | `helmet`, `@nestjs/throttler`, `compression` | 8.3 · 6.7 · 1.8 | Cabeceras, límite de peticiones, gzip |
| Documentación API | `@nestjs/swagger` | 7.4 | OpenAPI en `/api/docs` (desactivable en producción) |
| Almacenamiento | Disco local o Cloudflare R2 (`@aws-sdk/client-s3`) | 3.x | Archivos privados |
| Correo | `nodemailer` (SMTP) o API HTTPS de Brevo | 10 | Activación, recuperación |
| Lectura de documentos | `jsqr`, `pngjs`, `jpeg-js`, extractor PDF propio sobre `zlib` | 1.4 · 7 · 0.4 | QR, píxeles de imagen y texto de PDF |
| Criptografía de firmas | `pkijs`, `asn1js` | 3.2 · 3.0 | Verificar firmas PAdES de PDFs |
| OCR (opcional) | `tesseract.js`, cargado perezosamente | no declarado | Solo si se instala a mano |
| Web | React + Vite | 18.3 · 5.4 | SPA |
| Ruteo web | `react-router-dom` | 6.26 | Rutas por rol |
| HTTP web | `axios` | 1.7 | Cliente con renovación de sesión |
| Gráficos web | `recharts` | 2.12 | Analítica |
| Animación web | `framer-motion` | 11 | Transiciones |
| Íconos web | `react-icons` | 5.3 | — |
| Móvil | React Native + Expo | 0.81.5 · SDK 54 (React 19.1) | App Android/iOS del estudiante |
| Navegación móvil | React Navigation (stack + bottom tabs) | 6 | — |
| Módulos Expo | `expo-secure-store`, `expo-camera`, `expo-document-picker`, `expo-file-system`, `expo-sharing` | SDK 54 | Tokens cifrados, QR, archivos |
| Paquete común | `@perfil/shared` | workspace | Enums, reglas y constantes compartidas por API, web y móvil |
| Contenedores | Docker, Docker Compose | — | PostgreSQL local, Mailpit opcional, imagen de la API |
| Hosting previsto | Railway (API + PostgreSQL), Cloudflare Pages (web), Cloudflare R2 (archivos), Brevo (correo) | — | Ver §21 |
| Pruebas | `node:test`, Jest + SuperTest, Playwright, Newman, k6, OWASP ZAP, SonarQube, Maestro | — | Ver §22 |
| CI | GitHub Actions (`.github/workflows/ci.yml`) | — | Build, unitarias, `tsc` de web y móvil |

### Decisión deliberada: pocas dependencias

Varias piezas están **escritas a mano**, y el código explica por qué:
- extractor de texto PDF (`api/src/validation/pdf-text.ts`, unas 150 líneas sobre `zlib`);
- generador de PDF del CV (`api/src/trajectory/pdf-writer.ts`);
- codificador de QR (`api/src/collaboration/qr-encoder.ts`);
- lector CSV (`api/src/imports/csv.parser.ts`);
- detector de tipo de archivo por firma (`api/src/storage/file-signature.ts`);
- lector forense de PDF e imágenes (`api/src/validation/forensics/`).

Hay dos razones:
1. las librerías equivalentes pesan entre 1 y 33 MB;
2. una comprobación de seguridad que se puede leer entera vale más que una caja negra.

Cada pieza escrita a mano se verifica contra su par: el QR generado se relee con `jsqr` y el PDF generado se relee con el extractor propio.

---

## 3. Arquitectura

### 3.1 Vista general

```
                    ┌──────────────────────────┐        ┌───────────────────────────┐
                    │ Web (React + Vite, SPA)  │        │ Móvil (Expo / React Native)│
                    │ todos los roles          │        │ solo Estudiante            │
                    │ access token en memoria  │        │ tokens en SecureStore      │
                    │ refresh en cookie HttpOnly│       │ X-Afinia-Client: mobile    │
                    └────────────┬─────────────┘        └──────────────┬────────────┘
                                 │ HTTPS  /api/*  (JSON, Bearer)        │
                                 └──────────────────┬──────────────────┘
                                                    ▼
┌───────────────────────────────────────────────────────────────────────────────────────┐
│ API NestJS (monolito modular, un solo proceso)                                         │
│                                                                                        │
│  Middleware RequestId → Throttler → JwtAuthGuard → RolesGuard → ValidationPipe →       │
│  Controlador → Servicio(s) → TypeORM → PostgreSQL     · HttpExceptionFilter · Logging  │
│                                                                                        │
│  Módulos de dominio: identidad, usuarios, padrón, perfiles, onboarding, actividades,   │
│  constancias, proyectos, evidencias, certificados, validación, afinidad, trayectoria,  │
│  recomendaciones, colaboración, gamificación, biblioteca, catálogos, reportes,         │
│  notificaciones, correo, auditoría, IA, ayuda, almacenamiento, acceso (autonomía)      │
│                                                                                        │
│  Trabajadores en proceso (setTimeout encadenado):                                      │
│   cola de correo · worker de validación · ciclo de actividades · recordatorios ·       │
│   limpieza de huérfanos · migración de afinidad al arrancar                            │
└──────────────┬───────────────────────────┬─────────────────────────┬──────────────────┘
               ▼                           ▼                         ▼
        PostgreSQL 16              Disco local / R2           SMTP / Brevo · GitHub API ·
   (datos + colas + caché)         (bucket privado)           proveedor IA opcional ·
                                                              páginas de verificación
```

### 3.2 Monorepo

- La raíz es un workspace npm con `shared` y `api`.
- `web` y `mobile` tienen su propio `package-lock.json`. Se instalan con `--prefix` y consumen `@perfil/shared` como dependencia local.
- `shared` se compila a `shared/dist` (`npm run shared:build`) **antes** que la API.

### 3.3 Decisiones estructurales

| Decisión | Por qué |
|---|---|
| **Monolito modular** en un único proceso | Una carrera universitaria no necesita microservicios: menos piezas que levantar, transacciones reales entre módulos |
| **PostgreSQL como cola** (`mail_jobs`, `validation_records`) en lugar de Redis | La especificación (§76) lo permite. El reclamo seguro se hace con `UPDATE` condicional o `FOR UPDATE SKIP LOCKED`, sin infraestructura extra |
| **Puertos y adaptadores** para lo reemplazable | `StoragePort` (local o R2), `MailPort` (SMTP, Brevo o consola), `OcrPort` (Tesseract o nada), `AiAssistancePort` (none u OpenAI-compatible), `TrajectoryRecalculationPort` (rompe la dependencia circular entre proyectos y afinidad) |
| **Reglas puras separadas de servicios** | Archivos `*.rules.ts` sin base ni red (`project-backing.rules.ts`, `credential-route.rules.ts`, `registration.rules.ts`, `recommendation.rules.ts`…), probados por la batería unitaria |
| **`shared` como fuente única de reglas visibles** | Las constantes del motor de afinidad, estados, etiquetas y máquinas de estado están en `shared`. La pantalla «Cómo se calcula» muestra exactamente las cifras con que se calcula |
| **Sin sincronización automática del esquema** | `synchronize: false`, `migrationsRun: false`. El esquema solo cambia con migraciones explícitas |

---

## 4. Recorrido de una petición por la API

Archivo de arranque: `api/src/main.ts`.

1. **`load-env.ts`** carga `.env` antes de importar la aplicación. Los límites de `@Throttle` se evalúan al importar los controladores, antes de que exista el contenedor. Prueba `./.env` y `../.env`.
2. **`assertEnvironment`** (`config/environment.check.ts`) valida el entorno:
   - en **producción**, cualquier ausencia detiene el arranque: `WEB_ORIGINS`, `INSTITUTIONAL_EMAIL_DOMAINS`, SMTP o Brevo, `WEB_APP_URL` con `https://`, `MAIL_TRANSPORT≠console`;
   - en desarrollo solo avisa.
3. **Prefijo global** `/api`.
4. **`helmet`** pone las cabeceras de seguridad. La CSP se desactiva porque la API no sirve HTML.
5. **`compression`** comprime las respuestas de más de 1 KB.
6. **Límite de cuerpo** JSON y urlencoded: **256 KB**. Las subidas van por `multipart` con su propio tope.
7. **`ValidationPipe` global** con:
   - `whitelist`: elimina propiedades no declaradas en el DTO;
   - `forbidNonWhitelisted`: rechaza con 400 si llegan;
   - `transform`;
   - mensajes traducidos al español en un solo sitio (`common/validation-messages.ts`).
8. **`HttpExceptionFilter`** da una sola forma de error para toda la API: `{ code?, message, fields? }` con el campo culpable.
9. **`RequestLoggingInterceptor`** registra cada petición sin cuerpos ni cabeceras.
10. **`RequestIdMiddleware`** se aplica a todas las rutas. Es middleware y no interceptor para que también los errores de guards lleven identificador.
11. **CORS** con lista explícita (`WEB_ORIGINS`):
    - un comodín `*` nunca se combina con credenciales;
    - en desarrollo, sin lista, acepta cualquier origen y avisa.
12. **`trust proxy`** = `TRUST_PROXY_HOPS` (1 por omisión; 2 detrás de Cloudflare más Railway). Hace falta para ver la IP real en el limitador y en las sesiones.
13. **Guards globales, en este orden** (`app.module.ts`):
    1. `ThrottlerGuard`: primero se descarta el abuso;
    2. `JwtAuthGuard`: luego se identifica; respeta `@Public()`;
    3. `RolesGuard`: por último se autoriza con `@Roles(...)`.
14. **`JwtStrategy.validate`** relee el usuario de la base en **cada petición**. Consecuencias:
    - una cuenta suspendida pierde acceso al instante;
    - un cambio de rol surte efecto de inmediato;
    - un rol manipulado dentro del token no tiene efecto.
15. **Swagger** en `/api/docs` si `NODE_ENV≠production` o `SWAGGER_ENABLED=true`.
16. **Puerto:** `PORT` en producción (lo asigna el hosting) o `API_PORT` en local (3010 por convención). Con `enableShutdownHooks()` en producción, los trabajadores cierran bien ante `SIGTERM`.

`GET /api/health` es público y lo usa Railway como *healthcheck*.

---

## 5. Identidad, cuentas y sesiones

Módulos: `identity/`, `auth/`, `users/`, `imports/`. Estados de cuenta en `shared/src/enums/user.enum.ts`.

### 5.1 Estados de una cuenta

```
            provisión (padrón o alta)
                     │
                     ▼
         ┌──────────────────────┐   activa su titular   ┌────────┐
         │ pending_activation   │ ─────────────────────▶│ active │◀──┐
         └──────────────────────┘                        └───┬────┘   │ reactivar
                                                             │ suspender
                                                             ▼        │
                                                        ┌──────────┐  │
                                                        │suspended │──┘
                                                        └────┬─────┘
                                                             ▼ baja definitiva
                                                        ┌──────────┐
                                                        │ inactive │ (conserva historial)
                                                        └──────────┘
```

Solo `active` permite iniciar sesión. Una cuenta con historial nunca se borra físicamente.

### 5.2 Provisión: no hay registro público

- **Padrón de estudiantes** (`imports.service.ts`): CSV con cabecera.
  - Columnas mínimas en `REQUIRED_HEADERS`. Se acepta `current_semester` como alias, y la plantilla nueva con `first_surname` y `second_surname`.
  - Separador `,` o `;`, comillas con escape duplicado (lector propio).
  - Se detectan problemas de codificación antes de leer.
  - **Previsualizar** (`preview`) evalúa cada fila y **persiste el veredicto** (`import_batches`, `import_batch_rows`, con el SHA-256 del archivo). Así lo que se aplica es exactamente lo que se mostró.
  - **Aplicar** (`apply`) crea o actualiza en orden de fila. Es idempotente: un lote aplicado o descartado no se vuelve a aplicar.
  - Las previsualizaciones caducan a las `IMPORT_PREVIEW_TTL_HOURS` (24 h).
  - D07: el archivo original no se guarda; solo su huella y el resumen.
- **Padrón de docentes** (`teacher-import.service.ts`): mismo circuito, con `kind = 'teachers'`. La columna de semestres autorizados (`1;5`, `1|5`, `1 5`…) se convierte en el alcance del docente (`teacher_semester_access`).
- **Alta individual** desde la pantalla de Usuarios (Administración).

Cada cuenta creada queda en `pending_activation`, y su correo de activación se **encola**.

### 5.3 Activación y recuperación (`identity/activation.service.ts`)

| Paso | Mecánica |
|---|---|
| Solicitar | `POST /activation/request` (público). Exige dominio institucional (`INSTITUTIONAL_EMAIL_DOMAINS`, por sufijo de dominio). La respuesta es **idéntica exista o no la cuenta**, y además se devuelve al instante: el correo se encola. Excepción: si la cuenta ya está activa, se dice (`ALREADY_ACTIVE`) sin enviar nada |
| Espera entre pedidos | `retryAfterSeconds` real. Combina un mapa en memoria por correo (vale también para correos inexistentes, para no delatar nada) con lo que dicen los tokens de la cuenta |
| Token | `account-tokens.service.ts`: **enlace** de 32 bytes aleatorios (`base64url`), guardado como SHA-256, y **código de 6 dígitos** con `crypto.randomInt`, guardado como **HMAC-SHA256** con clave derivada del secreto JWT y atado a `userId:propósito:código` |
| Reemplazo | Emitir uno nuevo revoca los anteriores del mismo propósito (`revokedReason='replaced'`) |
| Comprobar | `POST /activation/check` devuelve el estado (`valid`, `used`, `expired`, `replaced`, `locked`, `suspended`, `invalid`) con un mensaje humano, antes de pedir la contraseña |
| Activar | `POST /activation/activate` con enlace, o con correo + código. Aplica la política de contraseña. En **una transacción**: `bcrypt.hash(…,10)`, estado `active`, token consumido y auditoría |
| Recuperar | `POST /activation/forgot-password`, con la misma respuesta genérica. A una cuenta pendiente se le reenvía la activación. `POST /activation/reset-password` cambia la clave y **revoca todas las sesiones** |
| Comparación | Los hashes se comparan en tiempo constante |

**Valores por omisión** (`config/identity.config.ts`; todos configurables):

| Parámetro | Valor |
|---|---|
| Vigencia de la activación | 48 h |
| Vigencia de la recuperación | 30 min |
| Espera entre reenvíos | 120 s |
| Envíos por día y tipo | 5 |
| Intentos con el código | 10 (luego se anula) |

**Política de contraseña** (`common/validation.ts`):
- de 12 a 128 caracteres;
- al menos una mayúscula, una minúscula, un número y un símbolo;
- sin espacios;
- no puede contener el correo (ni su parte local de ≥ 4 caracteres) ni el código universitario.

### 5.4 Cola de correos de cuenta (`identity/account-mail.service.ts`)

- Tabla `mail_jobs`. El **token se emite al enviar**, no al encolar: la cola nunca guarda un enlace utilizable.
- **Reclamo:**
  ```sql
  UPDATE mail_jobs SET status='sending', attempts=attempts+1
   WHERE id = (SELECT id … WHERE status='pending' AND next_attempt_at<=now() … FOR UPDATE SKIP LOCKED)
  ```
  Dos procesos nunca envían el mismo correo.
- **Reintentos** a 1, 5, 15 y 60 min (máximo 5 intentos). Un `RecipientRejectedError` (destinatario rechazado) no se reintenta.
- Un envío «enviándose» desde hace más de **5 min** pertenece a un proceso que murió: se devuelve a la cola al arrancar.
- El worker se despierta en cuanto alguien encola, y además barre cada medio minuto.
- **Transportes** (`mail/mail.settings.ts`, `MAIL_TRANSPORT=auto|smtp|brevo|console`):
  - SMTP con usuario y contraseña, o con OAuth2;
  - API HTTPS de Brevo, para hostings que bloquean el puerto SMTP;
  - consola en desarrollo, con copia en `api/.mail-outbox`.
  - Hay un tope de `SMTP_MAX_PER_MINUTE` (20).
- Mailpit opcional: `npm run mail:preview`, que se abre en `http://localhost:8025`.

### 5.5 Inicio de sesión y sesiones (`auth/`, `identity/auth-sessions.service.ts`)

```
POST /auth/login {email,password}            (límite: 10/min por IP)
  ├─ usuario inexistente o clave mala → 401 «Credenciales inválidas.» (mismo mensaje)
  ├─ estado ≠ active → 401 explicado (solo tras acreditar la contraseña)
  ├─ X-Afinia-Client: mobile y rol ≠ STUDENT → 403 MOBILE_STUDENT_ONLY (antes de crear sesión)
  ├─ crea fila auth_sessions: refresh = 48 bytes aleatorios; se guarda SHA-256
  └─ responde { accessToken (JWT 15 min), refreshToken, expiresIn, user }
        · web: con cabecera X-Session-Transport: cookie → refresh va en cookie HttpOnly
          `afinia_rt` (path=/api/auth, SameSite=lax, Secure en producción) y sale del cuerpo
        · móvil: refresh en el cuerpo → lo guarda en Expo SecureStore
```

- **Access token:** JWT HS256 firmado con `JWT_ACCESS_SECRET` (en producción, ≥ 16 caracteres y distinto del valor de ejemplo). La carga útil es `{ sub, email, role }`, pero el rol se relee de la base en cada petición.
- **Refresh rotatorio** (`POST /auth/refresh`, 60/min):
  - cada canje emite uno nuevo;
  - la rotación es un `UPDATE … WHERE refresh_token_hash = <vigente> AND revoked_at IS NULL`, así que dos canjes del mismo token no pueden ganar ambos.
- **Gracia de reutilización** (`REFRESH_TOKEN_REUSE_GRACE_SECONDS`, 60 s, máximo 300):
  - durante esa ventana el token recién reemplazado sigue sirviendo;
  - cubre el caso de una recarga (F5) en medio de una renovación, que pierde la cookie nueva;
  - la ventana queda anclada a la primera rotación y no se alarga con F5 repetidos.
- **Vigencia del refresh:** `REFRESH_TOKEN_TTL_DAYS` (7 días).
- **Cerrar sesión:**
  - `POST /auth/logout` revoca la sesión presentada y borra la cookie;
  - `DELETE /auth/sessions` cierra todas;
  - `GET /auth/sessions` lista las vivas, con agente e IP.
- **Revocación inmediata:** cambiar la contraseña o suspender la cuenta revoca todas las sesiones, sin esperar a que expire el JWT.

---

## 6. Roles, permisos y alcance

### 6.1 Roles (`shared/src/enums/role.enum.ts`)

| Rol | Código | Cliente | Responsabilidad |
|---|---|---|---|
| Estudiante | `STUDENT` | Web y móvil | Construye su perfil, participa, registra proyectos y credenciales, colabora |
| Docente | `TEACHER` | Web | Propone actividades académicas, gestiona las suyas, ve estudiantes **de sus semestres**, retroalimenta proyectos, propone puntos, da fe de recursos completados |
| Dirección de carrera | `CAREER_DIRECTOR` | Web | **Única autoridad académica de revisión**: aprueba actividades y credenciales externas, concede autonomía, decide propuestas de puntos, analítica de la carrera |
| Sociedad científica | `SCIENTIFIC_SOCIETY` | Web | Actividades extracurriculares y sus métricas |
| Administración | `ADMIN` | Web | Técnica: cuentas, padrón, catálogos, auditoría, correo. **No** decide revisiones académicas: las consulta en solo lectura |

### 6.2 Tres capas de autorización

1. **Ruta:** `@Roles(...)` en el controlador, comprobado por `RolesGuard`. La matriz completa de rutas está en `MANUAL_TECNICO/01-API-RUTAS.md` (313, contando la del chat retirado que responde 410) y en `docs/qa/V7_13_MATRIZ_PERMISOS_API.md` (312, sin esa ruta).
2. **Alcance**, dentro del servicio:
   - **Docente:** `access/teacher-scope.service.ts` limita a los semestres habilitados (`teacher_semester_access`). Un estudiante entra en el alcance si su semestre actual **o** uno de arrastre está habilitado. Hay una versión SQL de la misma regla para los listados.
   - **Responsable de actividad:** `activity_responsibles` define, por persona, qué semestres de la audiencia cubre.
   - **Propietario:** proyectos, credenciales, evidencias y recomendaciones son del estudiante. Una recomendación ajena responde **404**, no 403, para no revelar que existe.
3. **Visibilidad del dato:**
   - proyectos `private | team | profile | teachers | public_link`;
   - campos del perfil compartible activados uno a uno;
   - umbral de privacidad en la analítica.

### 6.3 Autonomía docente (`access/approval-policies.service.ts`)

- Por omisión todo docente está en **revisión obligatoria**.
- Dirección puede conceder excepciones **por docente y por módulo**.
- Solo Dirección concede y revoca; Administración ve el listado pero no decide.
- La sociedad científica no hereda excepciones.
- El módulo `ACTIVITY` **no admite excepción**: la API la rechaza con `ACTIVITY_OVERRIDE_NOT_ENABLED`. Toda actividad docente pasa por Dirección.
- Revocar afecta solo a lo que venga después; lo otorgado con la excepción se conserva y queda trazado.

### 6.4 Restricciones de rol notables

| Acción | Quién | Quién **no** |
|---|---|---|
| Aprobar, observar o rechazar una actividad | Dirección | Administración: 403 `ACTIVITY_PROPOSAL_READ_ONLY` |
| Decidir una credencial externa | Dirección | Administración: 403 `CREDENTIAL_REVIEW_DIRECTION_ONLY` |
| Registrar admisión o asistencia | Responsable de la actividad | Administración: «la confirma el responsable» |
| Corrección excepcional de asistencia con motivo | Dirección o Administración | — |
| Iniciar sesión en el móvil | Estudiante | Resto de roles: 403 `MOBILE_STUDENT_ONLY` |

---

## 7. Base de datos

### 7.1 Datos generales

| | |
|---|---|
| Motor | PostgreSQL 16 |
| Conexión | `DATABASE_URL` (hosting) o `POSTGRES_HOST/PORT/USER/PASSWORD/DB` (local); TLS con `DATABASE_SSL=true` |
| ORM | TypeORM 0.3, 92 entidades (`api/src/entities`) |
| Migraciones | 86 en `api/src/database/migrations`, desde `1780171623169-InitialSchema` hasta `1780920000000-V71InstitutionCertificates`. **Política: solo aditivas** (nunca destruyen datos) |
| Comandos | `npm --prefix api run migration:run`, `migration:revert`; en producción `migration:run:prod` |
| Semillas | `seed.ts`: roles, áreas académicas, catálogo de tecnologías y cuenta de Administración desde `ADMIN_EMAIL`/`ADMIN_PASSWORD`. `populate.seed.ts`: datos de demostración, **nunca en producción** |

### 7.2 Tablas por dominio

| Dominio | Tablas |
|---|---|
| Identidad | `users`, `roles`, `auth_sessions`, `account_tokens`, `mail_jobs`, `teacher_semester_access`, `import_batches`, `import_batch_rows` |
| Perfil | `student_profiles`, `student_interests`, `student_free_interests`, `student_skill_interests`, `student_skills`, `student_contact_channels`, `student_verified_emails`, `onboarding_runs`, `onboarding_answers` |
| Catálogos | `academic_areas`, `skills`, `skill_area_relations`, `skill_requests`, `activity_categories` |
| Actividades | `activities`, `activity_areas`, `activity_skills`, `activity_responsibles`, `activity_contacts`, `activity_images`, `activity_reviews`, `activity_registrations`, `activity_gamification_rules`, `internal_constancies` |
| Proyectos | `projects`, `project_areas`, `project_skills`, `project_members`, `project_member_skills`, `project_invitations`, `project_evidences`, `project_images`, `project_feedback`, `project_events`, `project_repository_checks`, `project_link_checks`, `github_api_cache` |
| Credenciales externas | `external_certificates`, `external_certificate_areas`, `external_certificate_skills`, `external_opportunity_validation_references`, `validation_reference_versions`, `validation_records` |
| Afinidad | `affinity_weights`, `affinity_results`, `affinity_contributions`, `affinity_snapshots`, `affinity_snapshot_items` |
| Recomendaciones | `recommendations` |
| Biblioteca | `learning_resources`, `learning_resource_areas`, `learning_resource_skills`, `learning_resource_favorites` |
| Colaboración | `contacts`, `contact_requests`, `contact_notes`, `teams`, `team_members`, `team_needs`, `team_need_areas`, `team_need_skills`, `team_applications`, `team_invitations` |
| Gamificación | `gamification_criteria`, `gamification_events`, `student_points`, `badges`, `student_badges`, `gamification_challenges`, `gamification_rewards`, `reward_redemptions`, `gamification_proposals`, `approval_policies` |
| Transversal | `stored_files`, `notifications`, `audit_events`, `ai_assistance_runs` |
| Histórico, sin uso activo | `conversations`, `messages` (chat retirado: ningún servicio los usa); `verifiable_credentials`, `credential_ledger`, `credential_signing_keys`, `credential_issuance_policies` (registros verificables propios retirados en V7-6, conservados como histórico) |

### 7.3 Técnicas de concurrencia e integridad usadas

| Técnica | Dónde | Para qué |
|---|---|---|
| `pg_advisory_xact_lock(hashtext('affinity:'+perfil))` | Persistencia de afinidad | Serializar recálculos del mismo perfil entre procesos sin bloquear a otros perfiles |
| `UPDATE … WHERE status='pending'` condicional | Reclamo de `validation_records` | Que dos workers no tomen el mismo trabajo |
| `FOR UPDATE SKIP LOCKED` | Cola `mail_jobs` | Reclamo concurrente sin espera |
| `SELECT … FOR UPDATE` sobre la actividad o la inscripción | Revisión de actividades, cupo, entrega de certificado general | Evitar dobles decisiones y sobrerreserva |
| `INSERT … ON CONFLICT DO NOTHING` | Notificaciones (`dedupe_key`), eventos de gamificación | Idempotencia: emitir dos veces no duplica |
| `ON CONFLICT … DO UPDATE` | `student_points` | Totales recalculados por agregación |
| Transacciones | Activación, recuperación, aplicar padrón, persistir afinidad, decisiones | Todo o nada |
| SHA-256 de archivos | `stored_files.sha256`, `validation_records.file_sha256` | Detectar duplicados y descartar resultados de un archivo ya reemplazado |

---

## 8. Archivos: subida, almacenamiento y descarga

Módulo `storage/`.

### 8.1 Subida (`POST /uploads`, `uploads.service.ts`)

1. `multer` con `memoryStorage`: el archivo **no toca el disco** hasta validarse.
2. Tope de **10 MB** (`MAX_FILE_BYTES`; `MAX_UPLOAD_MB` entre 1 y 100).
3. **Tipo real por firma** (`file-signature.ts`). Solo se aceptan:

   | Formato | Firma |
   |---|---|
   | PDF | `%PDF-` |
   | PNG | `89 50 4E 47 0D 0A 1A 0A` |
   | JPEG | `FF D8 FF` |
   | WEBP | `RIFF…WEBP` |
4. Si el `Content-Type` declarado no coincide con el real, se **rechaza**: un archivo que miente sobre lo que es no tiene motivo legítimo.
5. Se calcula el **SHA-256**. Si el mismo contenido ya lo subió la misma persona, se anota `duplicate_of_id`: no se rechaza, pero luego no respalda dos veces.
6. Se guarda en el driver y se registra `stored_files` con su **dueño**. La respuesta es un **identificador**, nunca una URL: adjuntar exige ser el dueño (`requireOwned`).

### 8.2 Drivers (`StoragePort`)

- **`local`**: disco (`STORAGE_LOCAL_PATH`, por omisión `api/uploads`).
- **`r2`**: Cloudflare R2 por su API compatible con S3, con **bucket privado**.
- Un valor desconocido o una configuración incompleta **detiene el arranque**.

### 8.3 Descarga (`GET /api/files/:key`)

- Nunca hay servidor de estáticos. `FileAccessService.authorize` responde la misma pregunta que «¿puedes ver la entidad que lo contiene?»:
  - evidencia de proyecto;
  - certificado externo;
  - certificado modelo de una oportunidad;
  - recurso de biblioteca;
  - constancia entregada;
  - imagen de actividad o de proyecto.
- Un archivo que ninguna entidad referencia es **inalcanzable** aunque exista.
- La clave se valida como nombre plano: cualquier separador o `..` se rechaza.
- Solo PDF, PNG, JPEG y WEBP se entregan con su `Content-Type` para verse en el navegador. Cualquier otro tipo se entrega como binario y nunca se interpreta (ni HTML ni SVG).

### 8.4 Limpieza de huérfanos (`orphan-files.service.ts`)

- Huérfano: un archivo que no menciona ningún certificado ni evidencia y que no es el original de un duplicado.
- Período de gracia: **24 h**.
- Una vuelta cada **6 h**.
- Orden: primero el archivo, después la fila. Una caída a mitad deja algo recuperable en la siguiente vuelta.
- Administración puede forzar una vuelta con `POST /uploads/cleanup-orphans`.

---

## 9. Trabajos en segundo plano

Todos viven **dentro del proceso** de la API. Se agendan con `setTimeout` encadenado, nunca `setInterval`, para que una vuelta lenta no se solape con la siguiente. Usan `unref()` y se detienen en `onApplicationShutdown`.

| Trabajo | Archivo | Frecuencia | Variable | Qué hace |
|---|---|---|---|---|
| Cola de correo | `identity/account-mail.service.ts` | Al encolar, y un barrido cada 30 s | `MAIL_WORKER_ENABLED` | Envía activaciones y recuperaciones con reintentos |
| Worker de validación | `validation/validation.worker.ts` | Cada 5 s, hasta 3 por vuelta; 250 ms si hubo trabajo | `VALIDATION_WORKER_ENABLED`, `_POLL_MS`, `_BATCH`, `_STALE_MS` | Procesa credenciales y evidencias; al arrancar rescata los trabajos de más de 5 min en `processing` |
| Ciclo de actividades | `activities/activity-lifecycle.worker.ts` | 60 s (0 lo apaga) | `ACTIVITY_LIFECYCLE_INTERVAL_MS` | Pasa a `finished` lo que terminó (`end_at ≤ now`) y a `closed` lo que empezó (`event_date ≤ now`); anuncia la elegibilidad de credenciales; entrega el certificado general |
| Recordatorios | `notifications/activity-reminders.service.ts` | 30 min | `NOTIFICATION_REMINDERS_ENABLED`, `_INTERVAL_MINUTES` | Inscrito o aceptado: aviso el día antes y unas horas antes. Interesado: un aviso el día antes. Deduplicados |
| Huérfanos | `storage/orphan-files.service.ts` | 6 h | `ORPHAN_CLEANUP_*` | Ver §8.4 |
| Migración de afinidad | `affinity-recalc/affinity-backfill.service.ts` | Una vez al arrancar, sin bloquear | `AFFINITY_BACKFILL_ON_BOOT` | Recalcula perfiles con resultados de **versión de motor < 5** (cambios estructurales). Lotes de 25; un perfil que falla no detiene a los demás. Los cambios de regla (v6 D04, v7 D01) **no** se aplican en silencio |
| Limpieza de previsualizaciones del padrón | `imports.service.ts` | Al previsualizar | `IMPORT_PREVIEW_TTL_HOURS` | Descarta previsualizaciones vencidas |

---

## 10. Flujos funcionales de punta a punta

### 10.1 Primer ingreso del estudiante

```
Administración importa el padrón ─▶ cuenta pending_activation ─▶ correo encolado
      │
      ▼
Estudiante abre /activar?token=…  (o /activar con correo + código)
      │  POST /activation/check   → muestra nombre, correo enmascarado, vencimiento
      │  POST /activation/activate → contraseña con política → active
      ▼
/login ─▶ sesión ─▶ OnboardingGate: si no completó la bienvenida → /student/bienvenida
      │
      ▼
Cuestionario de orientación (§10.2) ─▶ confirma áreas ─▶ intereses (source=onboarding)
      │
      ▼
Inicio del estudiante: «Para ti», actividades recomendadas, progreso, afinidad
```

### 10.2 Orientación académica (bienvenida)

Archivos: `onboarding/questionnaire.ts` y `onboarding.service.ts`.

**El cuestionario:**
- Versión **2**, versionada en código.
- Se persisten la ejecución, las respuestas literales y las áreas sugeridas, para poder releer un resultado años después con su versión.
- Tiene preguntas `single` y `multiple`. Cada opción aporta `{ tag, weight }` a etiquetas de área estables: `desarrollo-web`, `datos`, `ciberseguridad`, etc. Nunca UUID, para no depender de los identificadores de una base concreta.
- Hay **preguntas de profundización** por área ya declarada (`DEEP_DIVES`).
- Se aceptan respuestas parciales desde `MIN_ANSWERS = 6`.

**Cálculo de sugerencias** (`computeSuggestions`):
1. Suma los pesos por etiqueta.
2. Resuelve cada etiqueta contra el catálogo **vigente**, en este orden:
   1. etiqueta declarada en el área (`tags`);
   2. nombre exacto;
   3. el nombre contiene un sinónimo de ≥ 5 letras, para no emparejar por «ia» o «ux».

   Todo sin tildes y en minúsculas.
3. Si dos etiquetas caen en la misma área, se suman.
4. Ordena por puntaje y nombre, y devuelve las **5 primeras**.

**Confirmación:**
- El estudiante elige. Las áreas confirmadas entran como **intereses con prioridad 1** y fuente `onboarding`.
- Desde ahí orientan las recomendaciones; **no suman afinidad**.

### 10.3 Perfil del estudiante

- **Datos y declaraciones:**
  - áreas de interés con intensidad «Mucho / Bastante / Un poco», guardadas como prioridades 1 / 3 / 5;
  - intereses libres;
  - áreas a mejorar;
  - tecnologías de interés o a mejorar;
  - disponibilidad: `looking | open | busy | unspecified`;
  - modos de colaboración: `remote | in_person | hybrid`;
  - intereses de colaboración.
- **Tecnologías respaldadas** (`backed-skills/backed-skills.service.ts`):
  - **no se editan a mano**; se derivan con la misma elegibilidad que la afinidad (§11.6);
  - cada chip dice su procedencia («relacionada con tu proyecto», «… con una actividad», «… con una credencial aprobada»).
- **Pedido de tecnología nueva:** el estudiante pide una tecnología que no existe (`skill_requests`). Administración la clasifica con ayuda del clasificador determinista (§15.4) y decide.
- **Correos personales comprobados** (V9): un código enviado a ese buzón demuestra que es suyo. Solo sirven para reconocer al destinatario de insignias de Credly u Open Badges, que guardan el correo como hash con sal.
- **Perfil compartible y QR** (`collaboration/public-profile.service.ts`): ver §10.10.

### 10.4 Actividades: de la propuesta a la asistencia

Archivos: `activities/activities.service.ts` (unas 3.500 líneas), `registration.rules.ts` y `shared/src/enums/activity.enum.ts`.

#### Tipos y orígenes

| Eje | Valores |
|---|---|
| Origen | `internal`: la organiza la carrera. `external`: proveedor como Cisco o Coursera |
| Tipo | `academica`: responde Dirección y la gestionan docentes de su alcance. `extracurricular`: responde la sociedad científica |
| Categoría | `taller_academico`, `clase_espejo`, `seminario`, `charla`, `hackathon`, `reto`, `convocatoria`, `investigacion`, `club_estudio`, `tutoria`… (catálogo administrable) |
| Modalidad | `presencial`, `virtual`, `hibrida` |
| Modo de admisión | `open` (automática si no hay cupo) o `approval` (decide el responsable) |
| Resultado (`outcome_policy`) | `none` («Sin resultado»), `participation_only`, `internal_constancy` (histórica, se lee como «Solo participación»), `institution_issued_certificate`, `external_credential_expected` |

#### Dos ejes independientes: ciclo de vida y revisión

```
CICLO DE VIDA (ACTIVITY_TRANSITIONS, tabla explícita)

  draft ──▶ published ──▶ open ──▶ closed ──▶ finished (final)
    │          │  ▲         │        │  │
    │          │  └── draft (solo si nadie confirmado)
    │          └──────────────┴────────┴──▶ cancelled (final)
    └──▶ open (publicar y abrir a la vez) · closed ──▶ open (reabrir)

REVISIÓN (review_status, aparte)

  null (sin enviar) ─submit─▶ pending ─approve─▶ approved
                                 │  └─observe─▶ observed ─(editar y reenviar)─▶ pending
                                 └─reject─▶ rejected
  not_required: la crea Dirección (no necesita una segunda autoridad)
```

Publicar exige que la revisión esté en `not_required` o `approved`.

#### Aprobar publica y abre (D02, V7-2)

`review(...)` en `activities.service.ts`:
1. Solo `CAREER_DIRECTOR`.
2. Antes de aprobar, `assertAprobablePublicable`:
   - si ya terminó: 409 `ACTIVITY_APPROVAL_EXPIRED`;
   - si ya empezó (comparado al minuto con tolerancia de 2 min): 409 `ACTIVITY_APPROVAL_STARTED`;
   - la actividad debe estar completa (áreas, tecnologías, responsables con cobertura de semestres).
3. En **una transacción**, con `SELECT review_status … FOR UPDATE`:
   - cambia la revisión;
   - si estaba en `draft`, la pasa a **`open`**;
   - guarda la fila en `activity_reviews`;
   - audita.
4. Notifica una sola vez al creador y al responsable (`dedupe_key` por decisión).
5. Observar o rechazar exige un comentario.

#### Inscripción, admisión y asistencia (V5 §6, V6 §4.1)

```
interested ──▶ registered ──▶ accepted ──(evento empezado)──▶ confirmed  (experiencia)
   («Me interesa»)  (solicitud)  (admisión)                 └─▶ absent
                       └──────▶ rejected (con motivo; no es ausencia)
cancelled: el estudiante se dio de baja antes
```

- **Admisión automática** (`admisionAutomatica`): solo en una interna en modo `open`. Sin cupo, entran todos. Con cupo, se adjudica por orden de solicitud de forma **atómica**: se bloquea la fila de la actividad y se cuenta dentro de la transacción. En una **externa**, la aceptación es del proveedor y nunca es automática.
- **Asistencia** (`bloqueoAsistencia`):
  - se registra cuando el evento **ya empezó**;
  - hasta `ATTENDANCE_WINDOW_DAYS_DEFAULT = 7` días después del fin;
  - mientras la lista no esté cerrada (`attendance_status ≠ 'locked'`).
- En una **externa** no se confirma asistencia: se registra la aceptación (`EXTERNAL_USES_ACCEPTANCE`).
- **Cierre de lista** (`closeAttendance`): solo con la actividad en `finished`. Deja `attendance_status='locked'` y dispara la entrega del certificado general.
- **Corrección excepcional** (`correctParticipation`):
  - solo Dirección o Administración, con motivo;
  - funciona con la lista cerrada;
  - primero mueve los puntos (reverso o restitución auditables), luego cambia el estado, sincroniza la constancia y recalcula la trayectoria.
- Toda confirmación o corrección dispara `TrajectoryRecalculationService.requestRecalculation`, que recalcula afinidad, invalida recomendaciones y sincroniza puntos.

#### Regla D04: qué cuenta como trayectoria

`cuentaComoTrayectoria(policy)` devuelve `policy !== 'none'`. Con «Sin resultado», la asistencia queda registrada **solo como operación**:
- no suma afinidad ni respaldo;
- no respalda tecnologías;
- no entra al CV.

#### Favoritos

`setFavorite` marca o desmarca. **No** interviene en recomendaciones ni en afinidad (V6 §9).

### 10.5 Certificados institucionales (D05, V7-5)

Módulo `constancies/`. Hay dos variantes según `institution_certificate_type`:

| Tipo | Archivo | Entrega |
|---|---|---|
| **General** | Un archivo real, común a todos | **Automática e idempotente** a cada asistente `confirmed` cuando se cumplen **las dos** condiciones: actividad `finished` **y** lista cerrada |
| **Individual** | Uno por estudiante, nominal | El responsable sube el de cada persona; nunca se reparte un documento nominal |

**Disparadores de la entrega general** (`certificado-general.service.ts`):
- cierre de la lista;
- fin automático o manual de la actividad;
- carga tardía del archivo general.

**Reglas de la entrega:**
- Cada entrega se hace en una transacción con `FOR UPDATE` sobre la inscripción. Quien ya tiene certificado no recibe otro.
- Sin archivo, queda **pendiente** y se explica el motivo. **Nunca se fabrica un PDF.**
- Ausentes, no admitidos y externos no reciben nada.
- Solo se entrega con la actividad terminada (DOC-03).
- Reemplazar un certificado exige motivo y versiona (I05).
- El estudiante abre su certificado con su sesión (`BotonArchivo`; descarga autorizada §8.3).

### 10.6 Proyectos

Archivos: `projects/` (servicio de unas 1.800 líneas), `project-readiness.rules.ts`, `project-backing.*` y `repository-inspector.service.ts`.

**Estados:** `draft` → `active` → `archived`.

**Requisitos para pasar a `active`** (`projectReadiness`, compartido con la web mediante `PROJECT_READINESS_ROWS`):

| Código | Requisito |
|---|---|
| `title` | Título de ≥ 3 caracteres |
| `area` | ≥ 1 área |
| `skill` | ≥ 1 tecnología del catálogo |
| `skill_per_area` | Cada área con al menos una tecnología usada en ella |
| `repository` / `repository_invalid` / `repository_not_public` | Enlace a GitHub, GitLab o Bitbucket con forma `usuario/repo`, público y existente |
| `members_pending` | Sin invitaciones pendientes |
| `members_unconfirmed` | Todos los integrantes confirmaron su contribución |
| `own_contribution` | El responsable confirmó la suya |
| `evidence` | ≥ 1 evidencia (captura, documentación, presentación) **o** demo accesible |

Si GitHub no responde (cuota o caída), no se bloquea: queda un **aviso** («se volverá a intentar»).

**Integrantes** (`project-members.service.ts`):
- Se invita a un estudiante, que **solo es integrante al aceptar**.
- El integrante **confirma su contribución** y las tecnologías que **él** usó (`project_member_skills`). Mientras no confirme, lo escrito por otra persona no le atribuye nada.
- Puede pedir que se corrija lo que le propusieron.

**Bitácora:** `project_events` registra creado, invitado, aceptado, contribución confirmada, repositorio comprobado, cambio de nivel de respaldo, etc. Guarda actor y metadato mínimo, nunca secretos.

**Visibilidad:**
- `private`, `team`, `profile` (comunidad con sesión), `teachers` y `public_link`.
- `public_link` usa un token aleatorio de 24 bytes y se ve en `/proyecto/:token`.

**Imágenes de muestra:** de 0 a 5, PNG, JPG o WEBP, con portada. No son evidencias y solo se ven donde se ve el proyecto.

**Galería «Proyectos de la carrera»:**
- Muestra proyectos `active` con visibilidad `profile` o `public_link`.
- Un docente ve además los `teachers` de su alcance.
- Nunca muestra borradores, correos ni evidencias.
- Tiene filtro por **responsable** (V7-9: `GET /projects/community/owners`, `?ownerId=`). Solo se ofrece a quien es responsable de proyectos visibles para el que consulta.

**Retroalimentación docente** (`project-feedback`):
- La registra solo un docente, sobre proyectos visibles para docentes y de su alcance.
- Eleva el respaldo a `REVIEWED` (§12) y lo ven los integrantes.

**Detalle técnico del respaldo y del inspector de repositorios:** §12.

### 10.7 Credenciales externas

Archivos: `certificates/`, `validation/` y `activities/credential-eligibility.*`.

#### Dos orígenes

| | Vinculada (`opportunity`) | Histórica (`historical_external`) |
|---|---|---|
| De dónde | Oportunidad de Afinia en la que el estudiante fue **aceptado** (externa) o **confirmado** (interna con `external_credential_expected`), ya terminada | Obtenida antes de Afinia o fuera de ella |
| Datos | Nombre, emisor, áreas y tecnologías **se heredan de la oportunidad**; lo que mande el cuerpo se ignora | Los declara el estudiante, validados contra el catálogo |
| Archivo | Obligatorio | Archivo o enlace individual (evidencia mínima) |
| Fases 1 y 2 | Se ejecutan **si la oportunidad tiene certificado modelo**; si no, se omiten (`NO_REFERENCE_MODEL`) | No aplican (`HISTORICAL`) |
| Fase 3 | Revisión de Dirección | Revisión de Dirección |

**Elegibilidad** (`credential-eligibility.rules.ts`):
- `esperaCredencial`: oportunidad externa o con `external_credential_expected`.
- `estadoQueHabilita`: `accepted` en una externa, `confirmed` en una interna.
- `terminada`: `finished`, o fin pasado; nunca si está cancelada.

**Duplicados:** son el mismo certificado si coinciden nombre, emisor y fecha, o si es el mismo archivo (SHA-256) del mismo estudiante. Un título común no basta para bloquear.

#### Envío y revisión humana obligatoria (D01, V7-3/V7-4)

```
Estudiante envía credencial
   │
   ▼
encaminarCredencial()  (validation.service.ts)
   ├─ archiva el resultado anterior (hasta 10 intentos con su hash)
   ├─ ruta = rutaDeCredencial(source, tieneModelo)
   │     procesar → validation_records.status = pending  (cola del worker)
   │     no       → status = not_applicable + skipped_reason
   ├─ si tiene evidencia mínima (archivo o enlace) → manual_review_status = requested
   └─ respaldo inicial = declared
   │
   ▼  (si procesa)  worker: Fase 1 + Fase 2 → hallazgos. Nunca corrobora con la revisión pedida.
   │
   ▼
Dirección (/director/credential-reviews) decide:
   corroborated  (con método independiente + prueba externa ≠ URL del certificado)  → respaldo CORROBORATED
   approved      (revisó el documento; respaldo parcial)                           → SUPPORTED
   observed      (pide corrección con motivo; el estudiante reenvía)               → no cuenta
   rejected      (contradicción documentada)                                       → FLAGGED
   inconclusive  (revisó, sin fuente externa)                                      → sin corroboración
   │
   ▼
recálculo de trayectoria + notificación al estudiante (deduplicada)
```

- **Solo Dirección decide** (`decideManualReview`). Administración ve la bandeja en solo lectura.
- **Prueba externa** (`exigirPruebaExterna`) para `corroborated`:
  - método `issuer_official_lookup`, `issuer_confirmation` o `institutional_registry`;
  - prueba de ≥ 10 caracteres;
  - la prueba no puede ser la misma URL del certificado.
- **Regla única de cómputo** (`credencialCuenta`, en `shared`): una credencial `requested`, `observed` o `rejected` **no suma** afinidad ni respaldo, no respalda tecnologías y no se exporta. Las anteriores a la revisión obligatoria (sin revisión pedida) conservan su comportamiento (C23).
- **La decisión manda sobre resultados tardíos:**
  - el worker nunca escribe las columnas de revisión (`CAMPOS_DE_REVISION`);
  - un resultado se aplica solo si la fila sigue siendo **suya**: mismo `claimed_by` y mismo `file_sha256` (`resultadoVigente`, C19/C28).
- **«Comprobar información»** (`POST /certificates/external/:id/check`; Dirección usa `POST /validation/manual-reviews/:certificateId/recheck`): vuelve a pasar una vinculada con modelo por las fases 1 y 2. No aplica a históricas ni a vinculadas sin modelo, ni después de que Dirección decidió.
- **Certificado modelo** (D03):
  - solo Dirección lo adjunta o actualiza, con motivo;
  - queda **versionado** en `validation_reference_versions` (versión, hash, autor, motivo);
  - la versión que se usó queda guardada en cada validación (`reference_version_id`).

**Pantalla de fases** (`credential-phases.rules.ts`): cada fase dice lo que de verdad pasó, sin checks verdes ficticios ni códigos internos.
- Fases 1 y 2: `no_aplica`, `omitida`, `pendiente`, `procesando`, `completada`, `inconclusa` o `error`.
- Fase 3: `sin_solicitud`, `pendiente`, `observada` o `decidida`.

**Detalle técnico del validador:** §13.

### 10.8 Biblioteca de recursos

`library/library.service.ts` y `catalogs`.

- Un recurso es **material permanente**: documentación, guía, video, herramienta, curso de autoaprendizaje sin acreditación, práctica…
- No tiene fechas, inscripción ni certificado. Consultarlo **no suma afinidad**.
- **Ciclo:**
  - lo publica el personal;
  - un docente sin autonomía lo **propone** y Dirección lo aprueba (`review_status`);
  - solo se listan los recursos con `review_status IN ('not_required','approved')`, vigentes (`status='active'`) y de la audiencia del estudiante.
- **Filtros:**
  - texto, área, tecnología, tipo, «Para ti» y «Mis favoritos»;
  - por **publicador** (V7-9: `GET /library/publishers?q=`, `?publisherId=`). Solo sugiere a quien publicó recursos visibles para quien consulta, con nombre y sin correo, y filtra en el servidor antes de paginar.
- Un docente puede **dar fe** de que un estudiante completó un recurso, con sustento. Eso genera puntos (§10.11). Abrir, descargar o marcar favorito nunca los genera.

### 10.9 Recomendaciones

- `GET /recommendations/me` **recalcula al consultar**: una actividad en la que el estudiante se acaba de inscribir no debe seguir recomendándose.
- El recálculo de trayectoria además **invalida** las vigentes (`is_current=false`), una operación barata.
- Guardar o descartar es decisión del estudiante y **sobrevive** a cualquier recálculo (RN-16).
- **Detalle del motor:** §14.

### 10.10 Colaboración (sin chat)

Archivos: `collaboration/`.

**Perfil compartible:**
- Identificador **opaco** de 12 caracteres con alfabeto `23456789bcdfghjkmnpqrstvwxyz` (sin vocales ni caracteres confundibles). Rotarlo invalida los QR impresos.
- Nace **apagado**. Cada campo se activa por separado: `bio`, `areas`, `affinities`, `support_level`, `projects`, `skills`, `availability`, `trajectory`, `photo`.
- Lo que nunca se expone (correo, archivos, certificados completos, identificadores internos) **ni siquiera se lee** en ese servicio.
- La foto de perfil es opcional, con tipos y tamaño acotados.

**QR:**
- Codificador propio: modo byte, corrección M, versiones 1 a 10 (hasta 213 bytes).
- Contiene **únicamente** la URL `…/p/<slug>`.
- **Escanear no crea contacto**: lleva al perfil, desde donde se puede «Solicitar contacto».

**Contactos:**
- Solicitud y respuesta (`contact_requests`). Se guarda **una sola fila por pareja**, con los identificadores ordenados.
- **Búsqueda por nombre** (V7-10, `common/busqueda-nombre.ts`):
  - normaliza tildes, mayúsculas, comas y orden («Quispe, Ana» = «ana quispe»);
  - cada palabra va como **parámetro** SQL, sin interpolar;
  - exige ≥ 3 caracteres para contactos;
  - sin extensiones de PostgreSQL.
- Ya no se busca por identificador.
- **Notas privadas** sobre un contacto: alias de hasta 60 caracteres y contexto de hasta 300.

**Canales externos** (`contact-channel.rules.ts`): Teams (correo UPN o enlace), WhatsApp (número con código de país), LinkedIn (`/in/…`), correo o enlace `https`. Cada canal se valida y se convierte en **un único enlace seguro** `https:` o `mailto:`.

**Equipos:**
- **Necesidades de equipo** con áreas, tecnologías y cupos.
- Las ven los estudiantes del semestre, con las vistas «Para ti», «Todas», «Mis necesidades» y «Mis equipos», de 10 en 10.
- **Postulaciones** (`team-applications.service.ts`):
  - una fila por (necesidad, estudiante);
  - retirarse permite volver a postular, un rechazo no;
  - el rechazo lleva un motivo predefinido;
  - al llenarse los cupos, las pendientes se rechazan con «equipo completo».
- **Sugerencia de integrantes:** ver §15.2. Solo sugiere; **nunca invita sola**.
- **Moderación de nombres de equipo:** ver §15.5.

### 10.11 Gamificación

`gamification/` y `shared/src/enums/gamification.enum.ts`.

**Hechos premiados** (V5 §10). Solo tres familias generan eventos nuevos:

| Disparador | Cuándo | Puntos base |
|---|---|---|
| `participacion_confirmada` | Asistencia confirmada (nunca por interés, solicitud ni admisión) | 10, o el criterio de la actividad (`activity_gamification_rules`, tope `GAMIFICATION_ACTIVITY_MAX_POINTS` = 50) |
| `proyecto_corroborado` | **Reconocimiento docente motivado** sobre un proyecto (propuesto por el docente y aprobado por Dirección, o directo con autonomía) | 20 |
| `recurso_completado_atestiguado` | Un docente da fe, con sustento, de que el estudiante completó un recurso | 10 |

- Los disparadores anteriores (proyecto registrado, evidencia adjunta, certificado externo, perfil completo) están **retirados**. Sus eventos pasados se conservan.
- **Idempotencia sin contador:**
  - `sync(perfil)` **deriva** los hechos del estado actual;
  - los inserta con `ON CONFLICT DO NOTHING` sobre `(perfil, clave)`;
  - recalcula el total con `SUM(points)` y un upsert en `student_points`.

  Correrlo una o cien veces da lo mismo.
- **Criterios administrables** por área (`gamification_criteria`). Gana el de mayor puntaje del área; si no hay, el general.
- **Insignias:** primera participación, cinco participaciones, primer respaldo, tres proyectos corroborados, primera colaboración, equipo formado, trayectoria respaldada. Ninguna depende del total de puntos.
- **Retos docentes, recompensas y canjes:**
  - un docente define retos y los reconoce solo a estudiantes de su alcance;
  - los canjes **reservan** puntos y los devuelven si la recompensa se rechaza;
  - hay totales por semana (desde el lunes), mes y año.
- **Sin ranking público:**
  - el docente ve los puntos de **sus** estudiantes;
  - ningún estudiante ve los de otro.
- **Correcciones:** una corrección de asistencia mueve los puntos con un evento de reverso o restitución auditable. Nada se borra.
- Dirección (y Administración en consulta) decide las propuestas de puntos de los docentes.

### 10.12 Trayectoria y CV

`trajectory/` y `cv-eligibility.rules.ts`.

**«Mi trayectoria»:**
- Muestra todo lo registrado, con su nivel explicado en lenguaje natural.
- Las secciones (`TRAJECTORY_SECTIONS`) agrupan proyectos, participaciones, credenciales, constancias, etc.

**CV seleccionable** en dos niveles: secciones y, dentro de cada una, ítems concretos.
- Solo se ofrecen ítems **elegibles**:
  - proyectos corroborados o revisados;
  - participaciones confirmadas con resultado (D04);
  - credenciales que **cuentan** (`credencialCuenta`) y con respaldo suficiente.
- Un id no elegible que llegue en la selección se **rechaza**, no se cuela.

**PDF:**
- Lo genera el escritor propio:
  - A4 y Helvetica o Times (fuentes estándar no embebidas, así el archivo pesa pocos KB);
  - paginación y saltos por ancho;
  - un **tema por plantilla** (`CV_TEMPLATES`).
- Incluye **la advertencia** sobre qué es y qué no es, porque el PDF circula solo.

**Resumen con IA:** el texto generado se exporta solo si su autor lo **aprobó** (`assertTextoAprobado`).

### 10.13 Notificaciones

- `notifications.service.ts` inserta con `ON CONFLICT DO NOTHING` sobre `(destinatario, dedupe_key)`: la misma alerta no se repite.
- La bandeja de cada usuario solo contiene las suyas.
- La campana web refresca cada **60 s** y al volver a la pestaña (`visibilitychange`).
- El móvil muestra el número de no leídas en la pestaña «Avisos».
- **Una notificación nunca deshace la operación que la originó:** emitir va en `try/catch` después de confirmar.

### 10.14 Analítica e Inicios por rol

`reports/`.

**Analítica descriptiva** (`analytics.service.ts`):
- participación por semestre;
- mapa de afinidad;
- resumen de proyectos;
- tendencias por período;
- métricas de la sociedad;
- evolución de un estudiante.

**Por diseño no hay lenguaje ni cálculos predictivos.**

**Umbral de privacidad** (`analytics-privacy.service.ts`, `ANALYTICS_MIN_GROUP_SIZE` = 5): en un grupo más pequeño se **suprime la distribución**, no la existencia del grupo. Se sabe que octavo tiene dos estudiantes, pero no cómo se reparten sus afinidades.

**Inicio de Administración (V7-11) e Inicio de Dirección (V7-12)** comparten la base abstracta `ConsultasDeInicio` (`inicio-consultas.ts`):

| Elemento | Comportamiento |
|---|---|
| `GET reports/{admin\|director}/home` | Totales por tarjeta. **Cada tarjeta falla por separado**: si una consulta falla, esa tarjeta llega con `{ error }` y las demás con su total |
| `GET …/home/:tarjeta/:segmento` | «Detalles» de solo lectura: total real y **últimos 10** (`MAX_FILAS`), con orden estable (`fecha DESC, id DESC`) |
| Lista cerrada | Tarjeta y segmento se validan con `hasOwnProperty` contra el diccionario `SEGMENTOS` o `SEGMENTOS_DIRECCION`. Cualquier otro valor es 404 sin tocar la base, lo que impide inyección y elevación |
| Alcance | Dirección usa **su propio predicado de visibilidad**: creador, o responsable (salvo borrador de otra autoridad), o no requiere revisión y no es borrador, o requiere revisión y está aprobada. No usa el de Administración |
| Destinos | «Ir a gestionar» abre la página ya filtrada por URL (`/director/approvals?tipo=…`, `/admin/users?status=…`) |
| Privacidad | Las tarjetas de estudiantes no leen correos, códigos ni contraseñas (verificado por prueba unitaria) |

| Inicio | Tarjetas |
|---|---|
| Administración (16) | cuentas, roles, padrón, auditoría, catálogo, pedidos, categorías, revisión, académicas, extracurriculares, externas, credenciales, recursos, puntos, gamificación, proyectos |
| Dirección (10) | aprobaciones, credenciales, estudiantes, proyectos, actividades, participaciones, recursos, autonomía, puntos, analítica (5 indicadores agregados) |

### 10.15 Auditoría

`audit/audit.service.ts`:
- Unos 90 verbos constantes (`AuditEventType`), para que el conjunto sea finito y filtrable.
- **Claves que nunca se guardan:** `password`, `passwordhash`, `token`, `tokenhash`, `accesstoken`, `refreshtoken`… Se eliminan del metadato antes de escribir.
- Se audita:
  - inicio y cierre de sesiones;
  - activaciones;
  - subidas;
  - cambios de estado de actividades, incluidos los automáticos (con `automatico: 'end_at'`);
  - revisiones;
  - asistencia y correcciones;
  - cada recálculo de afinidad (sin puntajes);
  - comprobaciones y decisiones de credenciales;
  - credenciales compartidas entre estudiantes.
- Administración consulta la bitácora en `/admin/audit`.

### 10.16 Registros verificables propios: retirados (V7-6)

- El módulo `verifiable-credentials/` registra **solo** `RetiredCredentialsController`. Todas las rutas anteriores (`credentials/*`, `public/credentials/*`) responden **410** con un texto neutro: no confirman ni niegan vigencia y no devuelven datos.
- `/verificar` en la web muestra un aviso neutro.
- Las tablas, claves y migraciones se conservan como histórico interno.
- La criptografía se sigue usando para **leer** insignias de **otros** emisores (V9).
- El QR del perfil no depende de este módulo.

---

## 11. Motor de afinidad (versión 7)

**Archivos:**
- constantes: `shared/src/enums/affinity-engine.ts`;
- cálculo: `api/src/affinity-recalc/affinity.engine.ts` (unas 1.750 líneas);
- migración al arrancar: `affinity-backfill.service.ts`;
- coordinador: `trajectory/trajectory-recalculation.service.ts`.

### 11.1 Qué pregunta responde

«¿Qué tan relacionada está la trayectoria **respaldada** del estudiante con esta área académica?», en una escala **absoluta de 0 a 100 por área**.

No se normaliza contra el área más fuerte del propio estudiante: el número tiene que poder compararse en el tiempo.

### 11.2 Historia de versiones (`AFFINITY_ENGINE_VERSION = 7`)

| Versión | Cambio |
|---|---|
| 2 | Puntos con techo, porcentaje sobre 100 |
| 3 | Lo declarado deja de sumar; solo trayectoria |
| 4 | Solo puntúan participación confirmada, proyectos `corroborated`/`reviewed` (con las tecnologías que **cada integrante** confirmó y que están corroboradas) y credenciales `corroborated` |
| 5 | El área de cada experiencia sale de su contexto explícito (área + tecnología), nunca de etiquetas ni texto |
| 6 (D04) | La participación en una actividad «Sin resultado» no suma |
| 7 (D01) | Una credencial pendiente de Dirección, observada o rechazada no suma |

Pesos, topes y rendimientos decrecientes **no cambiaron** entre las versiones 4 y 7.

### 11.3 Algoritmo en dos tiempos

**Tiempo 1. Reunir señales** (`reunirSenales`). Cada señal lleva:
- área;
- **familia**: `activity`, `project`, `external_certificate`, `academic_review`, `preference` u `other`;
- tipo y código de peso;
- tipo de coincidencia;
- entidad origen e id;
- `base` (puntos de afinidad) y `supportBase` (puntos de respaldo);
- cubeta de tope y escala de rendimientos;
- motivo legible (hasta 300 caracteres).

| Fuente | Regla de elegibilidad | Área(s) | Base afinidad | Base respaldo |
|---|---|---|---|---|
| Preferencias (intereses, mejora) | Se registran para explicar | Declaradas | 0 | 0 |
| Inscripción no confirmada (`interested`, `registered`) | Se registra con motivo «no suma» | Todas las áreas de la actividad | 0 | 0 |
| Participación `confirmed` con resultado ≠ `none` | `cuentaComoTrayectoria` | **Todas** las áreas configuradas de la actividad (`activity_areas` + principal) | **10** | 8 |
| Participación `confirmed` en «Sin resultado» | Se registra con motivo | Ídem | 0 | 0 |
| Proyecto propio o como integrante | No borrador. Si es integrante, con contribución **confirmada**. Nivel `corroborated` (18) o `reviewed` (22). Solo cuentan las tecnologías que **él** confirmó y que están corroboradas en el proyecto | El área **del contexto** de cada tecnología en el proyecto (`project_skills.academic_area_id`), o la principal de la tecnología si es un dato anterior | 18 / 22 | 15 / 20 (`supported` 8) |
| Proyecto sin tecnologías propias corroboradas | Respaldo sí, afinidad no; motivo explicado | Áreas de sus tecnologías confirmadas o el área explícita del proyecto | 0 | según nivel |
| Evidencia de proyecto | Mejora el respaldo del proyecto, no crea otro | Área explícita, de su actividad o de su proyecto | 0 | 0 |
| Evidencia de actividad con respaldo > declarado | Trazabilidad no contada en otro lado | Ídem | 0 | 3 (cubeta «otros») |
| Credencial externa | Nivel `corroborated` **y** `credencialCuenta(revisión)`. Un contenido duplicado se degrada a `declared` | Áreas explícitas de la credencial (`academic_area_id` + `external_certificate_areas`); nunca se adivinan por el nombre | **15** | 15 (`supported` 8) |
| Constancia interna autorizada | Refuerza la participación del área si ya fue contada; si no, es una señal suelta | Área de la actividad emisora | 0 | 4 (en «actividad» si refuerza, en «otros» si es suelta) |
| Retroalimentación docente | Si el proyecto ya es `reviewed`, ya está contada en el proyecto (base 0) | Áreas del proyecto para ese estudiante | 0 | 5 (cubeta «otros») si el proyecto no es `reviewed` |

**Tiempo 2. Puntuar** (`puntuar`), área por área. Una sola función recorre afinidad y respaldo, para que no diverjan.

1. **Ordenar** las señales de cada cubeta de mayor a menor base, con desempate por `sourceId`. Así el factor del 100 % siempre le toca a la señal más fuerte y el resultado es reproducible.
2. **Rendimientos decrecientes:**
   - actividades: ×1 · ×0,7 · ×0,5 · ×0,3 (y ×0,3 desde la cuarta);
   - proyectos y credenciales: ×1 · ×0,75 · ×0,5 · ×0,25.
3. **Topes de afinidad por área:**

   | Familia | Tope |
   |---|---|
   | Actividades | 25 |
   | Proyectos | 50 |
   | Credenciales | 25 |
   | **Máximo** | **100** |

   Cada aporte se redondea a 2 decimales. Si no cabe entero, entra la parte que cabe y el motivo se anota «tope del área alcanzado».
4. **Respaldo:**
   - topes: actividades 20, proyectos 45, credenciales 25, otros 10 (suman 100);
   - rendimientos decrecientes solo en actividades y proyectos;
   - en credenciales y «otros» actúa solo el tope.
5. **Regla de diversidad:**
   - un respaldo «alto» con **menos de dos familias independientes** (actividad, proyecto, credencial externa, revisión académica) se baja a **medio**;
   - las señales cuentan aunque su tope ya estuviera lleno.

```
afinidad(área) = round( min(100, Σ_familias min(tope_f, Σ_i round2(base_i × factor_i))) )
respaldo(área) = round( min(100, Σ_cubetas min(tope_c, Σ_i round2(base_i × factor_i*))) )   *solo act./proy.
nivel: 0–24 bajo · 25–59 medio · 60–100 alto   (el mismo corte para afinidad y respaldo)
```

**Ejemplo ejecutado** (pruebas V7.8.1, actividades confirmadas en una misma área):

| Actividades | Cálculo | Afinidad |
|---|---|---|
| 1 | 10 | 10 |
| 2 | 10 + 7 | 17 |
| 3 | 10 + 7 + 5 | 22 |
| 4 | 10 + 7 + 5 + 3 | 25 (tope) |
| 5 | el tope ya está alcanzado | 25 |

### 11.4 Persistencia

Archivo: `persist`. Se hace en **una transacción**:
1. `pg_advisory_xact_lock(hashtext('affinity:<perfil>'))` serializa los recálculos del mismo perfil, incluso entre instancias de la API.
2. Borra y reinserta `affinity_results` (solo las áreas con afinidad **o** respaldo > 0).
3. Borra y reinserta `affinity_contributions` **completas**, incluidas las de 0 puntos. Es lo que permite mostrar «qué no sumó y por qué».
4. Inserta una **instantánea**: `affinity_snapshots` con estado `calculated` o `insufficient_data`, total, conteos, `rules_version`, `engine_version` y respaldo promedio, más `affinity_snapshot_items` con el ranking.
5. **Poda:** conserva las últimas **30** instantáneas de la versión vigente. Las de versiones anteriores son historia y no se podan.

**Huella de reglas** (`rules_version`): primeros 16 caracteres hexadecimales del SHA-256 de:
- versión del motor;
- todos los pesos;
- topes;
- respaldo;
- rendimientos;
- umbrales;
- máximo.

Si cambia la estructura, cambia la huella: el historial distingue «el estudiante hizo algo» de «cambió la regla».

**Pesos:** los puntos base se leen de `affinity_weights` (auditable, ajustable sin desplegar). Si falta una fila, se usa el valor del código. La **estructura** (topes, rendimientos, umbrales) solo cambia con una versión nueva del motor.

### 11.5 Cuándo se recalcula

`TrajectoryRecalculationService.requestRecalculation(perfil)` ejecuta tres pasos en orden:
1. **afinidad**: si falla, falla todo;
2. **invalidar recomendaciones**: un fallo se registra y no deshace la afinidad;
3. **sincronizar gamificación**: un fallo se registra; la gamificación **lee** la trayectoria, nunca al revés.

Lo invocan:
- actividades: confirmar o corregir asistencia;
- constancias y certificado general;
- certificados: crear, editar, borrar;
- validación: veredicto y decisión de Dirección;
- evidencias;
- perfil;
- proyectos: unas 9 operaciones, entre ellas activar, confirmar contribución y archivar;
- integrantes;
- cambio de nivel de respaldo de un proyecto, que recalcula a **todo el equipo**.

**No hay decaimiento temporal:** la afinidad baja solo si cambia un dato que la sustenta.

`simulate(perfil)` hace el mismo cálculo **sin escribir nada**. Se usó para medir el impacto de D04 (2.116 estudiantes afectados en desarrollo, `docs/qa/IMPACTO_D04_AFINIDAD.md`) antes de cualquier recálculo masivo.

**Recálculo masivo:**
- `POST /affinity/recalculate-all` (Administración) aplica las reglas vigentes a todo el padrón;
- al arrancar, solo se migra lo estructural (versión < 5).

### 11.6 Tecnologías respaldadas

Archivo: `backed-skills.service.ts`. Usan la **misma elegibilidad** que la afinidad (V7-8):

| Fuente | Entra si… |
|---|---|
| Proyecto | Contribución confirmada · proyecto con respaldo y no borrador · esa tecnología tiene **señal técnica en ese proyecto** (lenguaje o manifiesto del repositorio, o revisión docente) |
| Actividad | Participación confirmada · resultado ≠ «Sin resultado» · la actividad declara esa tecnología |
| Credencial | `corroborated` y `credencialCuenta` |

Se deduplican por tecnología y conservan todas sus procedencias.

### 11.7 Lo que ve el estudiante

- `/student/affinity` muestra las áreas con nivel, respaldo y familias.
- **«Cómo se calcula»** explica en palabras, con los números reales del motor:
  - qué suma;
  - qué no suma;
  - cuándo baja;
  - qué significa el tope;
  - ejemplos con sus propias áreas.
- La tabla técnica queda en un detalle plegable.
- El desglose por área (`getBreakdown`) muestra cada contribución con su motivo, en dos listas: «contribuye» y «no contribuye».
- Docentes y personal ven el desglose con un filtro de privacidad por tipo de visor.

---

## 12. Motor de respaldo de proyectos e inspector de repositorios

### 12.1 Niveles (`project-backing.rules.ts`, `decideProjectBacking`)

El nivel **se deriva, nunca se fija a mano**. No mide calidad académica.

```
si hay problemas graves                                   → FLAGGED (manda sobre todo)
si el repositorio NO es accesible (comprobado, el actual)  → DECLARED
independiente = demo accesible  O  ≥1 integrante (no dueño) con contribución confirmada
SUPPORTED     si ≥1 corroboración técnica  O  independiente  O  ≥1 evidencia
CORROBORATED  si ≥1 corroboración técnica  Y  independiente  Y  atribución no disputada
REVIEWED      si nivel ≥ SUPPORTED  Y  ≥1 retroalimentación docente
```

Matices:
- Varias señales del **mismo** repositorio (lenguaje y manifiesto) cuentan como **una sola fuente**.
- Una captura no es una fuente independiente: activar ya exige una.
- **Atribución disputada:** el mismo repositorio normalizado (host + dueño/nombre en minúsculas, sin `.git`) figura en el proyecto de otra persona. Sus señales no se atribuyen automáticamente.
- **Problemas graves** (`FLAGGED`):
  - repositorio o demo que apuntan a una dirección bloqueada (red interna);
  - repositorio declarado que no existe o dejó de ser público.

  El proyecto no se borra: un servidor caído un fin de semana no es fraude.
- **Solo vale la comprobación del repositorio declarado hoy**, no la de una URL anterior.
- Cuando el nivel cambia, se registra `BACKING_TIER_CHANGED` en la bitácora y se recalcula la afinidad de **todo el equipo**.
- `recalculateAll(apply)` (Administración) informa el antes y después por nivel. Sin `apply` no guarda nada.

### 12.2 Estado de cada tecnología declarada

Archivo: `skillEvidenceFromSignal`.

| Señal | Estado |
|---|---|
| Encontrada por lenguaje de GitHub | `corroborated_by_github_language` |
| Encontrada en un manifiesto | `corroborated_by_manifest` |
| Sin rastro, pero con revisión docente | `corroborated_by_academic_review` |
| Ninguna | `declared` |

- Solo las dos primeras son **corroboración técnica**.
- La revisión docente se conserva aunque el repositorio no la respalde.
- V7-7:
  - una señal del repositorio **actual** respalda la tecnología aunque se haya detectado **antes** de declararla (P07);
  - la coincidencia es por **alias exacto** del catálogo, nunca por subcadena (P08);
  - la señal de un repositorio anterior no cuenta (P09).

### 12.3 Inspector de GitHub (`repository-inspector.service.ts`)

**Qué consulta, y nada más** (por la API REST de GitHub):
1. `GET /repos/{owner}/{repo}`: existe, dueño y nombre, rama por omisión, fechas, si es privado;
2. lenguajes (bytes por lenguaje: presencia, no dominio);
3. listado de la **raíz** (un solo nivel);
4. el texto de los **manifiestos controlados**, con un tope de **1 MB** cada uno:
   `package.json`, `package-lock.json`, `pnpm-lock.yaml`, `yarn.lock`, `requirements.txt`, `pyproject.toml`, `pom.xml`, `build.gradle`, `Dockerfile`, `docker-compose.yml/.yaml` y `compose.yml`.
   La sola presencia de `composer.json`, `Gemfile`, `go.mod` o `Cargo.toml` ya es señal (PHP, Ruby, Go, Rust);
5. reglas **deterministas** de dependencia a tecnología (`dependency-map.ts`): `react` → React, `@nestjs/core` → NestJS, `pg` → PostgreSQL, `mongoose` → MongoDB…

**Nunca clona, instala ni ejecuta** nada del repositorio. Una dependencia presente **no es** dominio profesional.

**Resiliencia:**
- **Caché** en `github_api_cache` con su **ETag**:
  - dentro del plazo de frescura (`GITHUB_CACHE_TTL_SECONDS`, 600 s) no se vuelve a preguntar;
  - después se pregunta con `If-None-Match`, y un 304 no gasta cuota.
- **Cuota agotada** (403 con `x-ratelimit-remaining: 0`, o 429): no se insiste hasta la hora de reinicio.
- **Fallo de red:** 2 reintentos (300 ms y 900 ms); tiempo máximo de 8 s por llamada.
- Si aun así no responde, el resultado es «**sin comprobar**» (`unverified`): no poder preguntar no prueba que el repositorio no exista.

**Configuración y seguridad:**
- `GITHUB_TOKEN` es opcional: sin él se usa la cuota pública.
- `GITHUB_API_BASE_URL` permite GitHub Enterprise, o un simulador en las pruebas.
- Los lectores de manifiestos (`manifiestos.ts`) están escritos **sin expresiones regulares de costo no lineal** (SonarQube S8786). El texto viene de un repositorio ajeno y una entrada preparada no debe poder trabar el servidor. Una prueba con miles de entradas verifica que equivalen a las expresiones que reemplazan.

**Otros proveedores:** GitLab y Bitbucket se aceptan como enlace pero no se inspeccionan.

---

## 13. Motor de validación de credenciales externas

**Archivos:** `api/src/validation/`:
- servicio de unas 1.700 líneas;
- reglas puras;
- `forensics/`;
- `fraud/`;
- extractor, OCR, verificador y comprobador de enlaces.

**Responsabilidad:** determinar qué puede **corroborarse técnicamente** y cuánto respaldo tiene una señal. Es independiente del motor de afinidad.

**No afirma autenticidad legal.** Desde V7.1, **la máquina nunca aprueba**: deja hallazgos para Dirección.

**Versión del validador:** `VALIDATOR_VERSION = 4`. `POST /validation/reprocess-outdated` vuelve a encolar lo validado con una versión anterior, excepto las históricas y las vinculadas sin modelo.

### 13.1 La cola

| Aspecto | Mecanismo |
|---|---|
| Tabla | `validation_records` (una por recurso: certificado externo, evidencia de proyecto, evidencia de actividad) |
| Estados | `pending → processing → completed / inconclusive / failed`, más `not_applicable` (V7.1) |
| Reclamo | Lee el candidato más antiguo con `next_attempt_at ≤ now()` y hace `UPDATE … SET status='processing', claimed_by=<worker>, attempts=attempts+1 WHERE id=… AND status='pending'`. Si afecta 0 filas, otro worker se adelantó |
| Identidad del worker | `pid-uuid8` |
| Reintentos | Hasta 3, con espera de 30 s, 120 s y 600 s. Agotados: `failed`, y la revisión de Dirección sigue disponible |
| Rescate | Al arrancar, lo que está en `processing` desde hace más de 5 min vuelve a `pending` |
| Historial | Antes de reiniciar se **archiva** el resultado vigente en `previous_results` (hasta 10), con su hash, motivo y revisión |
| Aplicación | `aplicarSiVigente`: solo si la fila sigue en `processing`, la reclamó este worker y el `file_sha256` no cambió |

### 13.2 Pipeline de una credencial vinculada con modelo

Función: `evaluateCredential`.

```
 1. Leer el documento (DocumentExtractionService.extractFull)
      a. PDF → texto nativo (extractor propio sobre zlib; FlateDecode; ≥ 40 caracteres útiles; máx. 20.000)
               + enlaces de anotaciones (/URI), a menudo la URL de verificación
      b. PNG/JPEG → píxeles (pngjs / jpeg-js, con tope de tamaño) → QR con jsqr (hasta 500 caracteres)
      c. si el texto no alcanza → OCR (tesseract.js 'spa+eng' si está instalado; solo imágenes)
      d. normalizar + extraer metadata candidata (titular, emisor, fechas, código, URL de verificación)
      e. PNG → insignia Open Badges «horneada» (iTXt openbadges), si la hay
      f. titular del archivo vs. estudiante → MATCH / PARTIAL_MATCH / MISMATCH / UNKNOWN
      g. ¿el mismo contenido ya está registrado? (duplicate_of_id)
 2. Forense del archivo (§13.4)
 3. Verificación externa (CredentialVerifierService.verify)
      candidatos por preferencia: URL declarada → QR → URL del documento → URL de la insignia
      cada consulta pasa por LinkCheckerService (anti-SSRF, §13.5)
      la página: si es JSON → aserción Open Badges (emisor, destinatario por hash de correo, revocación)
                 si es HTML → texto comparado con titular, código, curso y emisor (comparePage)
      Credly: de la página pública de la insignia a su aserción oficial Open Badges 2.0 por API
      ¿dominio oficial? (dominios del emisor + los esperados por la oportunidad)
      resultado: VERIFIED_MATCH | REACHABLE_NO_STRUCTURED_PROOF | MISMATCH | INCONCLUSIVE | UNREACHABLE | NO_VERIFIER
 4. Fase 1: comparación con el certificado modelo vigente (document-comparison.rules.ts)
 5. Contradicciones (cualquiera → FLAGGED)
 6. decideCredentialBacking + ajuste por la revisión de Dirección
 7. Guardar (solo si sigue vigente) + auditoría + aviso si quedó señalada
```

En el `pipeline` del resultado queda registrado cada paso, incluidos `ai:not_used` y `backing:deterministic`.

### 13.3 Fase 1: comparación documental con el modelo

Archivo: `document-comparison.rules.ts`.

- Compara las **líneas estables** del modelo (curso, proveedor, estructura) con el texto del archivo.
- **No** compara lo variable:
  - el titular del modelo, que es otra persona: sus líneas se excluyen;
  - fechas, códigos y números largos.
- El resultado tiene tres listas:
  - **coinciden**;
  - **varían**: comparten palabras de ≥ 3 letras en proporción suficiente, «X aparece como Y»;
  - **faltan**.

  Más las limitaciones de lectura (por ejemplo, si alguno se leyó por OCR).
- **No es un porcentaje de autenticidad ni decide nada.**
- Si el modelo o el archivo no se pueden leer, la fase queda «inconclusa» con el motivo.

### 13.4 Forense y antifraude (V9)

**Lectura forense de PDF** (`pdf-forensics.ts`, sin dependencias):
- `/Info` de todas las revisiones (Producer, Creator, fechas) y XMP (CreatorTool, historial, origen IA);
- **actualizaciones incrementales**: cada `%%EOF`, descontando el doble de un PDF linealizado;
- localización de **firmas** (`/ByteRange`, `/Contents`);
- lo agregado **después** de la última firma:
  - solo es benigno si es información de validación a largo plazo (DSS/VRI, certificados, OCSP, CRL en objetos **nuevos**);
  - redefinir un objeto existente es una **edición posterior a la firma**.
- Todo acotado en bytes y cantidad de firmas.

**Firma PAdES** (`pdf-signature.ts`, `pkijs` + `asn1js`). Tres preguntas por separado:
1. **Integridad**: ¿el resumen firmado corresponde a los bytes de `/ByteRange`?
2. **Firma**: ¿es válida la firma del firmante?
3. **Confianza**: ¿la cadena llega a una raíz pública (almacén de Mozilla incluido en Node)?

Solo las tres juntas, más un **firmante que corresponde al emisor** declarado (por organización, nombre o dominio de correo), cuentan como «firmado por el emisor». Firmas que encadenan a AATL (Adobe) quedan «sin confianza verificable», **nunca «falsas»**.

**Imágenes** (`image-forensics.ts`):
- PNG: bloques tEXt, iTXt y zTXt; EXIF; C2PA.
- JPEG: EXIF, XMP, Photoshop APP13, C2PA/JUMBF.
- **Marcas de IA explícitas** escritas por la herramienta:
  - IPTC `trainedAlgorithmicMedia`;
  - `claim_generator` de C2PA;
  - parámetros de Stable Diffusion, ComfyUI, InvokeAI o NovelAI.
- **No hay detector estadístico**: daría falsos positivos contra estudiantes honestos.
- El nombre del generador se busca solo en campos de **programa**, nunca en el título: un curso «Generative AI with Gemini» no es una imagen generada.
- **Hash perceptual dHash de 256 bits** (gris 17×16): reconoce la misma imagen recomprimida o redimensionada.

**Severidad de las señales:**

| Severidad | Ejemplos | Efecto |
|---|---|---|
| `critical` | Firma rota, edición posterior a la firma, marca de IA explícita | **Contradicción** |
| `warning` | Editor de imágenes, ediciones sucesivas, casi duplicado de otro estudiante | No acusa, pero el documento solo ya no respalda: hace falta fuente oficial o persona |
| `info` | — | Se muestra y no cambia nada |

**Antifraude entre estudiantes** (`fraud/shared-credential.service.ts`):
- Busca el mismo archivo (SHA-256), el mismo código, el mismo enlace individual (normalizado) o una imagen casi idéntica (dHash) **en otro perfil**.
- Solo se **cuentan** coincidencias: ni el estudiante ni el informe guardan quién es el otro. Dirección lo encuentra en la auditoría (`EXTERNAL_CREDENTIAL_SHARED`).
- Solo se marca a quien registra **después**. Si no, cualquiera podría perjudicar a otro registrando su código.

**Coherencia QR/código** (`credential-integrity.rules.ts`): el QR lleva un código de **la misma forma** (letras iniciales y largo) que el impreso, pero distinto. Es la huella típica de una edición.

### 13.5 Comprobador de enlaces anti-SSRF

Archivo: `link-checker.service.ts`.

- Solo `http` y `https`.
- **Resuelve el DNS antes de conectar** y rechaza toda IP:
  - privada (10/8, 172.16/12, 192.168/16);
  - de bucle local;
  - enlace-local (169.254/16);
  - compartida de operador (100.64/10);
  - reservada o multidifusión;
  - los equivalentes IPv6;
  - y explícitamente los **metadatos de nube** `169.254.169.254`, `fd00:ec2::254` y `100.100.100.200`.
- **Comprueba cada salto de redirección** (máximo 3), porque un servidor externo puede redirigir a `127.0.0.1`.
- Tiempo máximo de 8 s y cuerpo de hasta 256 KB. El cuerpo se usa para comparar y **nunca se guarda**.
- `BLOCKED` es un estado distinto de `UNAVAILABLE`. Si fueran el mismo, el verificador serviría para escanear la red interna.

### 13.6 Decisión del respaldo

```
decideCredentialBacking:
  contradicciones > 0                                        → FLAGGED
  verificación = VERIFIED_MATCH                              → CORROBORATED
  metadata coherente  O  encaja con la oportunidad  O  fuente oficial alcanzable → SUPPORTED
  si no                                                      → DECLARED

ajustarPorRevisionManual (después):
  revisión corroborated (y no FLAGGED) → CORROBORATED
  revisión rejected                    → FLAGGED
  revisión approved                    → SUPPORTED
  requested / observed / inconclusive  → la máquina no corrobora (CORROBORATED baja a SUPPORTED)
  sin revisión (anterior a V7.1)       → se conserva (C23)
```

**Contradicciones que llevan a `FLAGGED`:**
- nombre distinto;
- curso o emisor distintos;
- dominio no permitido;
- destinatario de otra persona en la fuente oficial (`official_holder_mismatch`);
- insignia de otro emisor (`badge_issuer_mismatch`);
- QR con un código distinto del impreso (`qr_code_mismatch`);
- documento generado con IA;
- documento manipulado;
- compartida con otro estudiante.

**Sin conclusión:** si no se pudo leer el documento **y** la fuente no respondió (o no hay verificador ni insignia), el estado es `inconclusive` con `NO_CONCLUSIVE_SIGNAL`. **La credencial se conserva**: indisponibilidad no es falsedad.

**Estado de validación para la interfaz** (`deriveCredentialValidationStatus`, un eje aparte del respaldo):
`PENDING`, `AUTO_VERIFIED` (anterior a la revisión obligatoria), `MANUAL_REVIEW_REQUIRED`, `MANUALLY_VERIFIED`, `APPROVED`, `OBSERVED`, `INCONCLUSIVE`, `REJECTED`. Cada uno tiene su etiqueta honesta («Aprobada por Dirección con una prueba externa», etc.).

---

## 14. Motor de recomendaciones

**Archivos:** `api/src/recommendations/recommendations.engine.ts` (unas 1.150 líneas) y `recommendation.rules.ts`.

Las **reglas** tienen huella SHA-256: `RULES_VERSION`.

### 14.1 Flujo de `generate(perfil)`

1. **Lee:**
   - afinidad por área;
   - áreas preferidas con prioridad;
   - intereses libres;
   - tecnologías de interés o mejora;
   - áreas a mejorar;
   - catálogo de áreas;
   - recomendaciones guardadas o descartadas.
2. **Sin ninguna información:** no recomienda nada y las anteriores dejan de estar vigentes (flujo 2a de la Tabla 2.27).
3. **Candidatos:**
   - **actividades y oportunidades**, después de filtros duros que no puntúan:
     - publicada o abierta;
     - fecha no pasada;
     - con cupo confirmable;
     - dirigida a su semestre;
     - en la que aún no participa;
   - **recursos** del catálogo;
   - **áreas por fortalecer**;
   - **compañeros sugeridos**.
4. **Puntúa** cada elemento (§14.2) y descarta los de **< 10**.
5. **Limita por tipo:**

   | Tipo | Máximo |
   |---|---|
   | Actividades | 8 |
   | Oportunidades | 5 |
   | Cursos externos | 5 |
   | Recursos | 5 |
   | Áreas por fortalecer | 3 |
   | Compañeros | 5 |

   Orden: puntaje descendente; empate por clave (fecha próxima y luego título).
6. **Persiste en una transacción:**
   - actualiza el **contenido** de las existentes, nunca su estado (guardada o descartada);
   - lo que ya no se produce deja de estar vigente;
   - lo no vigente que nadie abrió ni decidió se elimina.

### 14.2 Puntaje de un elemento: 0 a 95 alcanzable

Cada componente tiene un techo, y las señales de un mismo componente **lo comparten**: la segunda solo llena lo que dejó la primera. La suma de los motivos **es** el puntaje.

| Componente | Techo | Señal | Factor |
|---|---|---|---|
| Interés explícito | 40 | Área preferida, según intensidad: Mucho (prioridad 1) / Bastante (3) / Un poco (5) | 1,0 / 0,8 / 0,6 (las prioridades heredadas 2 y 4: 0,9 / 0,7) |
| | | Interés libre que aparece en el texto del elemento (≥ 4 letras) | 0,5 |
| Área a mejorar | 30 | El área del elemento es una de sus áreas a mejorar | 1,0 |
| Tecnologías | 15 | Tecnología de interés o de mejora **vinculada por id** al elemento | 1,0 |
| | | Solo aparece en el texto (≥ 3 letras) | 0,4 |
| Orientación confirmada | 10 | El área viene del cuestionario y la confirmó | 1,0 |
| Contexto | 0 | Fecha próxima (≤ 30 días), semestre, modalidad, disponibilidad | Solo **explica** («Encaja con tu contexto…») |

- Si el elemento toca **varias áreas**, cuenta la que mejor puntúa.
- **No intervienen:**
  - la afinidad: se recomienda lo que la persona quiere explorar o mejorar, no lo que ya hizo;
  - favoritos, guardados, clics, inscripciones y «Me interesa»: `ranking.feedback = 0` (V6 §9);
  - puntos.
- El refuerzo por régimen (`applyRegime`) existe como punto de enganche, pero hoy **no modifica** el puntaje.

Ejemplos ejecutados (V7.8.4):
- tres talleres de tres áreas con Mucho, Bastante y Un poco puntúan 40, 32 y 24, en ese orden;
- con solo una tecnología de interés vinculada, el elemento puntúa 15.

### 14.3 Áreas por fortalecer y compañeros

**Áreas por fortalecer.** Motivos con puntos propios:

| Motivo | Puntos |
|---|---|
| Es área a mejorar | 5 |
| Sin trayectoria | 3 |
| Afinidad baja | 2 |
| Respaldo bajo pese a tener afinidad | 4 |

La tarjeta dice cuántas actividades o recursos hay disponibles en esa área.

**Compañeros:**

| Motivo | Puntos |
|---|---|
| Cubre tecnologías respaldadas que el estudiante no tiene, en áreas que le importan | 5 (máximo 3 tecnologías) |
| Tiene respaldo en un área compartida | 4 |
| Área fuerte en común | 3 (máximo 3) |
| Está por delante donde el estudiante quiere fortalecerse | 4 (máximo 2) |
| Declaró que busca equipo o escucha propuestas | 2 |

- Puntaje mínimo: 3.
- «Áreas fuertes» son las **3 primeras** por puntaje de cada perfil, no un nivel absoluto: casi nadie de primeros semestres supera 25.
- Se excluye a los compañeros actuales.

### 14.4 Hallazgos pendientes de decisión (D06)

Documentados en `docs/AFINIDAD_Y_RECOMENDADOR_V7.md`. **No se cambió ningún peso.**

| ID | Hallazgo |
|---|---|
| REC-H1 | Un área confirmada desde el test recibe interés (hasta 40) **y además** +10 de orientación: es un doble conteo |
| REC-H2 | Una tecnología de nombre compuesto puede coincidir por **una sola palabra** del texto |
| REC-H3 | El «10 % de contexto» no suma (máximo real 95); es solo documental |
| REC-H4 | Interés y mejora de tecnologías comparten el techo de 15 |

---

## 15. Motores menores

### 15.1 Cuestionario de orientación

Ver §10.2: pesos por etiqueta, resolución contra el catálogo y las 5 mejores áreas.

### 15.2 Sugerencia de integrantes para una necesidad de equipo

Archivo: `teams.service.ts`. Ponderación `TEAM_SUGGESTION_WEIGHTS` sobre 100:

| Factor | Peso | Cálculo |
|---|---|---|
| Cobertura de lo que falta | 50 | 50 × proporción de tecnologías pedidas que cubre con **tecnologías respaldadas** |
| Afinidad con el área de la necesidad | 20 | 20 × (afinidad del mejor área / 100) |
| Disponibilidad declarada | 15 | 15 si busca o escucha propuestas |
| Respaldo relacionado | 15 | 15 × (respaldo / 100) |

Cada candidato viene con sus razones. **Solo sugiere**: invitar es una acción aparte de una persona.

### 15.3 Ciclo automático de actividades

Archivo: `avanzarCicloDeVida`.

- `published`, `open` o `closed` con `end_at ≤ now()` pasan a `finished` (hasta 200 por vuelta).
- Si la actividad espera credencial, se avisa a los habilitados.
- Luego se intenta la entrega del certificado general.
- `published` u `open` con `event_date ≤ now()` y sin terminar pasan a `closed`: la inscripción se cierra al inicio.
- Cada cambio queda auditado como automático.

### 15.4 Clasificador de tecnologías nuevas

Archivo: `catalogs/skill-classification.ts`. Clasifica contra el **catálogo vigente**, con una prioridad estricta:
1. coincidencia exacta con el nombre o alias de una tecnología ya clasificada;
2. coincidencia exacta con una etiqueta de área;
3. contiene, como palabras completas, el nombre de una existente («React Router» ⊃ «React»);
4. comparte una palabra significativa con etiquetas o nombre de un área;
5. sin confianza: no sugiere nada.

Reglas adicionales:
- Nunca hay coincidencia por subcadena bruta.
- Los términos cortos («C», «R», «JS») solo coinciden completos.
- Se ignoran etiquetas demasiado genéricas.
- El administrador decide.

### 15.5 Moderación de nombres de equipo

**Primera barrera determinista** (`team-name.rules.ts`):
- longitud y caracteres;
- sin enlaces, correos ni teléfonos;
- lista de términos prohibidos: la base más `TEAM_NAME_FORBIDDEN_TERMS`;
- comparación **por palabra completa normalizada** (sin tildes, sin «leet», sin letras repetidas, uniendo letras sueltas «p u t a»), así no bloquea «Computación».

**Segunda barrera opcional:** IA para lo ambiguo. Un nombre marcado queda `flagged` y no se comparte hasta corregirlo.

### 15.6 Gamificación

Ver §10.11: derivación idempotente y upsert de totales.

### 15.7 Generadores propios

| Generador | Archivo | Detalle |
|---|---|---|
| PDF del CV | `pdf-writer.ts` | Ver §10.12 |
| QR | `qr-encoder.ts` | Modo byte, ECC M, versiones 1 a 10; verificado releyendo con `jsqr` |

---

## 16. Asistente de IA

Archivos: `api/src/ai/`.

| Aspecto | Detalle |
|---|---|
| Proveedor | `AI_PROVIDER=none` (por omisión: todo funciona sin IA) u `openai_compatible` (cualquier servicio con `/chat/completions`: `AI_BASE_URL`, `AI_MODEL`, `AI_API_KEY`). Una configuración incompleta cae a `none` |
| Tareas permitidas | `TAG_SUGGESTION` (personal), `EVIDENCE_SUMMARY` y `INCONSISTENCY_EXPLANATION` (estudiante, docente, administración), `CV_TEXT_ASSIST` (estudiante: mejorar, resumir, reorganizar, alternativas), `ANALYTICS_NARRATIVE` (Dirección, sociedad), `CONTENT_MODERATION_FLAG` (interna, nadie la pide) |
| Antes de enviar | `sanitizeForAi` quita correos, teléfonos, tokens (JWT, `Bearer`, cadenas tipo clave) y parámetros de URL; recorta a `AI_MAX_INPUT_CHARS` (4.000) |
| Reglas antes que IA | Si una regla determinista resuelve, no se llama al modelo |
| Al recibir | Se extrae el primer objeto JSON; validación determinista de forma; **se rechaza si trae números que la fuente no tenía** (no inventar «2 años de experiencia») |
| Límites | `AI_TIMEOUT_MS` (15 s); `AI_RATE_LIMIT_PER_MINUTE` (20 por persona) |
| Registro | `ai_assistance_runs` guarda la huella de la entrada saneada, sin el texto, para reconocer pedidos iguales |
| Efecto | **Ninguno por sí sola**. Devuelve una propuesta; la persona la acepta y la guarda por el camino normal, que aplica sus reglas. Nunca escribe afinidad, respaldo, aprobaciones, participación ni constancias |
| CV | El texto generado entra al PDF solo si su autor lo aprobó |

---

## 17. Cliente web

**Archivos:** `web/`: React 18 + Vite 5 + TypeScript, unos 31.000 líneas en `src`.

### 17.1 Sesión (`src/api/client.ts`, `auth/AuthContext.tsx`)

- **Access token solo en memoria**: una recarga lo pierde, a propósito.
- **Refresh en cookie HttpOnly.** JavaScript no lo ve; las llamadas de sesión llevan `withCredentials` y `X-Session-Transport: cookie`.
- En `localStorage` solo queda una **marca sin secreto** (`afinia_session`), para no pedir una renovación inútil a quien nunca inició sesión. Al cargar, borra los restos de versiones anteriores que guardaban tokens.
- **Renovación única:**
  - dentro de la página, una sola promesa compartida entre el arranque y el interceptor;
  - entre pestañas, un **Web Lock** (`navigator.locks`, `afinia-renovar-sesion`): la segunda pestaña espera y canjea la cookie ya actualizada.
- **Solo un 401 en la renovación cierra la sesión.** Sin red, un 429 o un 5xx se reintentan después.
- **Barra de progreso real:** el contador de peticiones en curso alimenta la barra superior.

### 17.2 Ruteo y roles (`App.tsx`, `navigation.ts`)

- **Rutas públicas:**
  - `/` (landing) y `/login`;
  - `/activar`, `/activar/solicitar`, `/recuperar`, `/restablecer`;
  - `/p/:slug` (perfil compartible) y `/proyecto/:token`;
  - `/verificar` (aviso de servicio retirado);
  - `/ayuda`.
- **Rutas por rol** bajo `RoleGate`:
  - `/student/*`;
  - `/teacher/*`;
  - `/director/*`;
  - `/society/*`;
  - `/admin/*`.

  Quien entra a una ruta de otro rol es redirigido a su inicio.
- **Rutas compartidas** con sesión: `/proyectos` (galería) y `/notificaciones`.
- **Redirecciones de compatibilidad:** las rutas viejas llevan a la pestaña nueva, por ejemplo `/student/interests` → `/student/profile?tab=intereses`.
- **Menú** agrupado por lo que la persona quiere hacer. El de Administración va por subtítulos: Identidad, Catálogos, Gestión y Seguimiento. En el teléfono hay barra inferior (4 + «Más»).
- `MODO_TECNICO`: el diagnóstico de correo solo aparece en desarrollo o con `VITE_TECHNICAL_MODE=true`.

### 17.3 Patrones de interfaz

| Patrón | Archivo | Qué resuelve |
|---|---|---|
| Caché de vista *stale-while-revalidate* | `hooks/viewCache.ts` | Al volver a una pantalla se pinta al instante con lo último visto y se refresca en segundo plano. Sin parpadeo «vacío → esqueleto → contenido». Solo en memoria; se borra al iniciar o cerrar sesión |
| Filtros en la URL | `hooks/useFiltroUrl.ts` | Se conservan al recargar o volver; se escriben con `replace`; un valor desconocido se lee como el de omisión; cambiar un filtro vuelve a la página 1 |
| Selector de estado excluyente | `FiltroEstado` | Reemplazó las casillas «Mostrar también…» (V7-1) |
| `DetallesInicio` / `TarjetaInicio` | `components/DetallesInicio.tsx` | Tarjetas de los Inicios con modal accesible (foco atrapado, Escape, reintento) |
| `FiltroPersona` | `components/FiltroPersona.tsx` | Combobox de búsqueda por nombre normalizado (Biblioteca, Proyectos) |
| `ComoSeCalculaAfinidad` | `components/ComoSeCalculaAfinidad.tsx` | Explicación con las constantes reales de `shared` |
| `ProjectReadiness` | `components/ProjectReadiness.tsx` | La misma lista de requisitos que la API (`PROJECT_READINESS_ROWS`) |
| `CertificadoInstitucional` | `components/CertificadoInstitucional.tsx` | Tipo general o individual, «Entregado», reemplazo con motivo |
| `ModeloDeReferencia` | `components/ModeloDeReferencia.tsx` | Carga y versión del certificado modelo (Dirección) |
| `ArchivoProtegido` | `components/ArchivoProtegido.tsx` | Descarga autenticada (blob) en lugar de un enlace directo |
| `OnboardingGate` / `Tutorial` | `components/` | Obliga a pasar por la bienvenida; recorrido de primera visita |
| `CambiosSinGuardar` | `components/CambiosSinGuardar.tsx` | Aviso al salir de un formulario modificado |
| Gráficos | `components/charts.tsx` | `recharts` para la analítica |

### 17.4 Construcción

- `npm --prefix web run build` ejecuta `tsc --noEmit` y luego `vite build`.
- `VITE_API_URL` apunta a la API (por omisión `http://localhost:3010/api`).

---

## 18. Aplicación móvil

**Archivos:** `mobile/`: Expo SDK 54, React Native 0.81.5, React 19.1, TypeScript. Unas 8.500 líneas en `src`.

| Aspecto | Detalle |
|---|---|
| Alcance | **Solo Estudiante**. Cada pedido lleva `X-Afinia-Client: mobile` y la API rechaza otros roles al iniciar sesión y al renovar |
| Tokens | Access **y** refresh en `expo-secure-store` (cifrados con la clave del dispositivo en Android) |
| Renovación | Una promesa compartida: varias peticiones con el access vencido canjean una sola vez |
| API | `EXPO_PUBLIC_API_URL`. En desarrollo se deduce del host que sirvió la app (IP de la red, `10.0.2.2` en el emulador Android, `localhost` en el simulador iOS); puerto 3010 |
| Navegación | Pestañas: Inicio, Perfil, Actividades, Proyectos, Afinidad, Avisos (con número de no leídas). Pilas internas: MiPerfil, Intereses, Habilidades (tecnologías), Evidencias, Colaboración, Progreso, Trayectoria, MiPortafolio, DetalleProyecto, ListaActividades, MisActividades, Biblioteca; fuera de sesión, Login y Bienvenida |
| Intereses | Selector de tres intensidades con nombre (Mucho, Bastante, Un poco), igual que la web |
| QR (V7-10) | `EscanerQr.tsx` con `expo-camera` ~17.0.10; el permiso se pide al tocar «Escanear QR». `qrPerfil.ts` **solo** acepta `http(s)://<mismo servidor que el enlace propio>/p/<slug válido>`. Rechaza otros sitios, credenciales en la URL, parámetros o slugs mal formados. **Nunca abre una URL**: extrae el slug y pide el perfil a la API. Probado por `api/test/unit/v7-qr-perfil.test.ts` |
| Archivos | `expo-document-picker` para subir; `expo-file-system` + `expo-sharing` para abrir lo descargado con sesión; `ImagenProtegida` para imágenes autenticadas |
| Identidad | `app.json`: paquete Android `com.afinia.app`, esquema `perfil`, color `#6b1220` |
| APK | `npm run mobile:apk` (`scripts/movil/construir-apk.mjs`) compila localmente; `eas.json` define los perfiles `preview` y `production` con `buildType: apk` |

---

## 19. Seguridad transversal

| Amenaza | Defensa | Dónde |
|---|---|---|
| Fuerza bruta en el login | 10/min por IP; mismo mensaje para «no existe» y «clave mala» | `AUTH_RATE_LIMIT`, `auth.service.ts` |
| Enumeración de cuentas | Respuestas genéricas e inmediatas en activación y recuperación; la espera informada no distingue cuentas | `activation.service.ts` |
| Envío masivo de correo | 5/min en activación; 120 s entre reenvíos; 5 por día; cola con reintentos | `identity.config.ts` |
| Robo de token por XSS (web) | Access en memoria; refresh en cookie HttpOnly con `path=/api/auth` | `refresh-cookie.ts`, `client.ts` |
| Robo de refresh | Rotación con detección: un token viejo deja de servir; revocación por sesión o total | `auth-sessions.service.ts` |
| Rol manipulado en el JWT | El rol y el estado se releen de la base en cada petición | `jwt.strategy.ts` |
| Secretos débiles en producción | El arranque falla si el JWT es de ejemplo o corto, o si el refresh es igual al de acceso | `security.config.ts`, `identity.config.ts` |
| Inyección SQL | Parámetros en toda consulta; listas cerradas para tarjetas y segmentos; palabras de búsqueda como parámetros sin comodines | `busqueda-nombre.ts`, `inicio-consultas.ts` |
| Asignación masiva | `ValidationPipe` con `whitelist` y `forbidNonWhitelisted` | `main.ts` |
| Subida maliciosa | Tipo por firma; tipo declarado = real; 10 MB; nombres planos; nunca servir HTML ni SVG | `file-signature.ts`, `files.controller.ts` |
| Acceso a archivos ajenos | Descarga autorizada por la entidad contenedora; archivo con dueño; huérfano inalcanzable | `file-access.service.ts`, `uploads.service.ts` |
| SSRF | DNS antes de conectar; bloqueo de rangos privados y de metadatos de nube; cada redirección comprobada | `link-checker.service.ts` |
| ReDoS con contenido ajeno | Lectores de manifiestos sin expresiones regulares no lineales | `manifiestos.ts` |
| Fuga de datos a la IA | Saneamiento de PII y tokens; tope de caracteres; IA opcional | `ai-text.ts` |
| Fuga de secretos en bitácora | Claves sensibles eliminadas del metadato | `audit.service.ts` |
| Reidentificación en analítica | Umbral mínimo de grupo (5) | `analytics-privacy.service.ts` |
| Exposición del perfil | Todo apagado por omisión; identificador opaco y rotable; campos prohibidos ni siquiera se leen | `public-profile.service.ts` |
| QR malicioso (móvil) | Solo enlaces `/p/<slug>` del propio servidor; nunca abre URLs | `qrPerfil.ts` |
| Cabeceras | `helmet`; CORS con lista explícita; `trust proxy` configurado | `main.ts` |
| JSON gigante | Cuerpo de 256 KB como máximo | `main.ts` |
| Fraude documental | Forense, firmas PAdES, antifraude entre estudiantes, revisión humana obligatoria | §13 |

Los riesgos residuales del capítulo III (R1–R12, por ejemplo sin 2FA o la CSP del hosting web) no cambiaron en V7.

---

## 20. Configuración

Plantillas:
- `.env.example`: desarrollo;
- `.env.production.example`: producción.

**Los secretos solo se escriben en el panel del servicio**, nunca en el código.

| Grupo | Variables | Por omisión o comentario |
|---|---|---|
| Servidor | `NODE_ENV`, `API_PORT`, `PORT`, `TRUST_PROXY_HOPS`, `SWAGGER_ENABLED`, `WEB_ORIGINS` (alias `CORS_ORIGINS`), `WEB_APP_URL`, `APP_TIMEZONE` | Zona `America/La_Paz` |
| Base de datos | `DATABASE_URL` o `POSTGRES_HOST/PORT/USER/PASSWORD/DB`, `DATABASE_SSL`, `DATABASE_SSL_REJECT_UNAUTHORIZED` | — |
| Sesión | `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `ACCESS_TOKEN_TTL_MINUTES`, `REFRESH_TOKEN_TTL_DAYS`, `REFRESH_TOKEN_REUSE_GRACE_SECONDS`, `REFRESH_COOKIE_SAMESITE`, `REFRESH_COOKIE_SECURE` | 15 min · 7 días · 60 s · `lax` |
| Cuentas | `INSTITUTIONAL_EMAIL_DOMAINS`, `ACTIVATION_TOKEN_TTL_HOURS`, `PASSWORD_RESET_TOKEN_TTL_MINUTES`, `ACTIVATION_RESEND_COOLDOWN_SECONDS`, `ACTIVATION_RESEND_MAX_PER_DAY`, `ACTIVATION_CODE_MAX_ATTEMPTS`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | 48 h · 30 min · 120 s · 5 · 10 |
| Límites | `RATE_LIMIT_GLOBAL_PER_MINUTE`, `RATE_LIMIT_AUTH_PER_MINUTE`, `RATE_LIMIT_REFRESH_PER_MINUTE`, `RATE_LIMIT_ACTIVATION_PER_MINUTE` | 300 · 10 · 60 · 5 |
| Correo | `MAIL_TRANSPORT`, `SMTP_HOST/PORT/SECURE/AUTH/USER/PASSWORD`, `SMTP_OAUTH_*`, `SMTP_FROM`, `SMTP_FROM_NAME`, `SMTP_REPLY_TO`, `SMTP_MAX_PER_MINUTE`, `SMTP_TLS_REJECT_UNAUTHORIZED`, `BREVO_API_KEY`, `MAIL_CAPTURE_DIR`, `MAIL_WORKER_ENABLED` | `auto` · 20/min |
| Archivos | `STORAGE_DRIVER` (`local`, `r2`), `STORAGE_LOCAL_PATH`, `R2_ACCOUNT_ID` (o `R2_ENDPOINT`), `R2_BUCKET`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `MAX_UPLOAD_MB`, `ORPHAN_CLEANUP_ENABLED`, `_INTERVAL_MS`, `_GRACE_HOURS`, `_BATCH` | `local` · 10 MB · 6 h · 24 h |
| Validación | `VALIDATION_WORKER_ENABLED`, `_POLL_MS`, `_BATCH`, `_STALE_MS`, `LINK_CHECK_ENABLED`, `LINK_CHECK_TIMEOUT_MS`, `LINK_CHECK_TEST_ORIGINS`, `OCR_ENABLED`, `OCR_LANGUAGES` | 5 s · 3 · 5 min · 8 s · `spa+eng` |
| GitHub | `REPOSITORY_CHECK_ENABLED`, `GITHUB_TOKEN`, `GITHUB_API_BASE_URL`, `GITHUB_CACHE_TTL_SECONDS` | 600 s |
| Actividades | `ACTIVITY_LIFECYCLE_INTERVAL_MS`, `GAMIFICATION_ACTIVITY_MAX_POINTS` | 60 s · 50 |
| Avisos | `NOTIFICATION_REMINDERS_ENABLED`, `NOTIFICATION_REMINDERS_INTERVAL_MINUTES` | 30 min |
| Padrón | `IMPORT_PREVIEW_TTL_HOURS` | 24 h |
| Afinidad | `AFFINITY_BACKFILL_ON_BOOT` | Activa salvo `false` |
| Analítica | `ANALYTICS_MIN_GROUP_SIZE` | 5 |
| IA | `AI_PROVIDER`, `AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL`, `AI_TIMEOUT_MS`, `AI_MAX_INPUT_CHARS`, `AI_RATE_LIMIT_PER_MINUTE` | `none` · 15 s · 4.000 · 20 |
| Equipos | `TEAM_NAME_FORBIDDEN_TERMS` | — |
| Ayuda | `HELP_VIDEO_URL` | Si no es `https` válido, se avisa y se omite |
| Web | `VITE_API_URL`, `VITE_TECHNICAL_MODE` | — |
| Móvil | `EXPO_PUBLIC_API_URL` | — |

---

## 21. Despliegue

### 21.1 Local

```bash
npm install                       # raíz (shared + api)
npm --prefix web install
npm --prefix mobile install
npm run db:up                     # PostgreSQL 16 en Docker (volumen perfil_pgdata)
npm run shared:build
npm run api:migrate               # migraciones
npm run seed                      # roles, áreas, tecnologías y Administración
npm run api:dev                   # API en :3010 (nest --watch)
npm run web:dev                   # web en :5173
npm run mobile:start              # Expo
```

- `npm run db:rebuild` reconstruye la base **desde cero**: borra el volumen. Nunca sobre datos reales.
- Mailpit: `npm run mail:preview`.

### 21.2 Producción prevista (`docs/DESPLIEGUE.md`)

| Parte | Servicio | Detalle |
|---|---|---|
| API + PostgreSQL | **Railway** | Construye el `Dockerfile` en dos etapas (`node:22-bookworm-slim`: compila `shared` y `api`, luego instala solo producción y corre como usuario `node`). `railway.json`: `preDeployCommand: npm run migration:run:prod`, *healthcheck* `/api/health`, reinicio ante fallo (5) |
| Web | **Cloudflare Pages** | Raíz `web`, `npm run build`, salida `dist`, `VITE_API_URL`, `NODE_VERSION=22` |
| Archivos | **Cloudflare R2** | Bucket privado; token con permiso solo sobre ese bucket |
| Correo | **Brevo** | API HTTPS; dominio autenticado; plan gratuito de 300 correos/día |

Reglas de producción:
- La primera publicación corre `migration:run:prod && seed:prod`; después, solo migraciones.
- La base de producción empieza vacía; **nunca** se ejecuta `seed:populate`.
- El arranque se niega a iniciar con una configuración incompleta (§4).

### 21.3 CI (`.github/workflows/ci.yml`)

1. `npm ci`
2. Build de `shared` y de la API.
3. Unitarias de la API.
4. `tsc` y build de la web.
5. `tsc` del móvil.

---

## 22. Pruebas y calidad

| Nivel | Herramienta | Dónde | Resultado del cierre V7-13 |
|---|---|---|---|
| Unitarias puras | `node:test` | `api/test/unit` (reglas, filtros, revisión, D04, Inicios, QR, búsqueda) | 252 / 252 |
| Integración API | Jest + SuperTest | `api/test/jest` | 18 suites, 197 casos |
| Seguridad (reglas y HTTP) | Jest | `api/test/seguridad` | 79 / 79 y 7 / 7 |
| E2E de API por versión | Scripts Node contra una API real aislada | `scripts/e2e-*.mjs` (`test:v7`, `test:v6`, `test:v5`, `test:v41`, `test:v32`, `test:v3`, `test:v2`, `test:qa`, objetivos, batches) | Sin fallas nuevas; 14 fallas anteriores a V7, fuera del contrato |
| E2E web | Playwright (scripts propios) | `e2e-web.mjs`, `e2e-web-gestion.mjs`, `e2e-v6-web.mjs`, `e2e-v7-web.mjs` | 106 · 47 · 63 · 79, 0 fallas |
| E2E navegadores | Playwright Test | `pruebas-e2e/*.spec.ts` | 54 / 54 (Chromium, Firefox, WebKit) |
| Colección API | Postman / Newman | `pruebas/04-postman-newman` | 34 solicitudes, 70 aserciones |
| Carga | k6 | `scripts/k6`, `pruebas/05-k6` | Corrida del capítulo III |
| Seguridad dinámica | OWASP ZAP | `scripts/zap`, `pruebas/06-zap` | Corrida del capítulo III |
| Calidad estática | SonarQube | `sonar-project.properties`, `pruebas/07-sonarqube` | Puerta aprobada |
| Móvil | Maestro | `pruebas/08-movil-maestro` | 3 / 3 flujos (Android 15, emulador) |
| Usabilidad | SUS | `pruebas/09-usabilidad-sus` | Capítulo III |
| Secretos | Gitleaks | — | 212 commits, 3 falsos positivos documentados |
| Tipos | `tsc` | API, web y móvil | Sin errores |

**Entorno aislado de pruebas:**
- `scripts/pruebas/entorno.mjs reconstruir` crea la base `afinia_test` y una API en otro puerto, sin tocar la base de desarrollo.
- `pruebas/` contiene la evidencia que cita el capítulo III y **no se reescribe**. La evidencia nueva va a `docs/qa/evidencias-v7-13/`.

**Trazabilidad:**
- `docs/qa/QA_V7_<n>.md`: un informe por batch;
- `docs/qa/QA_V7_13.md`: matriz de aceptación de 119 escenarios (116 PASS, 1 BLOCKED, 2 NE, 0 FAIL);
- `docs/qa/V7_13_MATRIZ_PERMISOS_API.md`.

---

## 23. Limitaciones conocidas y decisiones pendientes

**Limitaciones técnicas:**

| Tema | Situación |
|---|---|
| OCR | `tesseract.js` no es dependencia declarada. Sin él, una imagen sin texto legible queda `inconclusive`. Los PDF escaneados no se rasterizan |
| QR dentro de un PDF | No se lee (haría falta rasterizar); sí se lee en PNG y JPEG |
| Firmas institucionales AATL | Quedan «sin confianza verificable» porque Node no trae la lista de Adobe |
| GitLab y Bitbucket | Aceptados como enlace, no inspeccionados |
| Escala | Un solo proceso con trabajadores internos. El diseño admite varias instancias (cerrojos en base, reclamos condicionales), pero no se probó con varias réplicas |

**Decisiones pendientes del equipo:**

| Tema | Situación |
|---|---|
| D06: recomendador | Hallazgos REC-H1 a H4 sin corregir; M05 BLOCKED |
| Base de desarrollo | Faltan las migraciones `1780900000000`, `1780910000000` y `1780920000000` (`npm --prefix api run migration:run`) |
| Recálculo D04 | Pendiente de autorización en desarrollo |
| Credencial `approved` y tecnologías | Hoy no da chips (respaldo parcial). Cambiarlo es una línea en `backed-skills.service.ts` |
| Proyectos archivados | Siguen contando como trayectoria |
| Página de estudiantes para Dirección | No existe; la tarjeta lleva a Analítica › Participación |
| Hardware real | QR en un teléfono físico (T04/R05) y la caída de almacenamiento (I08) sin probar |

El detalle de cada decisión está en `AFINIA_V7_1_RESUMEN_Y_DECISIONES.md`.

---

## 24. Glosario

| Término | Significado en Afinia |
|---|---|
| **Afinidad** | Puntaje de 0 a 100 por área: cuánto se relaciona la trayectoria **respaldada** con esa área |
| **Respaldo** | Puntaje de 0 a 100 por área: cuánta prueba trazable y de qué familias sostiene esa trayectoria. Los niveles de un documento (`declared`, `supported`, `corroborated`, `flagged`) y de un proyecto (más `reviewed`) son escalas de corroboración, no de calidad |
| **Familia de señal** | Tipo de prueba: actividad, proyecto, credencial externa, revisión académica, preferencia u otros. La regla de diversidad exige dos independientes para un respaldo alto |
| **Rendimiento decreciente** | Factor que reduce el aporte de la segunda, tercera… señal de la misma familia y área |
| **Huella de reglas** | Hash de la configuración completa de un motor; permite saber con qué reglas se produjo un resultado |
| **Vinculada / histórica** | Credencial externa de una oportunidad de Afinia o de fuera de ella |
| **Certificado modelo** | Documento de referencia de una oportunidad, versionado, contra el que se compara (fase 1) |
| **Revisión de Dirección** | Fase 3: decisión humana obligatoria sobre toda credencial externa (D01) |
| **«Sin resultado»** | Política de una actividad cuya asistencia es solo operativa: no suma (D04) |
| **Certificado general / individual** | Certificado institucional común entregado automáticamente, o uno nominal por estudiante (D05) |
| **Alcance docente** | Semestres habilitados para un docente: actual o de arrastre del estudiante |
| **Autonomía** | Excepción de revisión que Dirección concede a un docente por módulo (nunca para actividades) |
| **Perfil compartible** | Página pública `/p/<slug>` con los campos que el estudiante activó; destino del QR |
| **Trayectoria** | Todo lo registrado del estudiante, con su nivel explicado; base del CV |
| **Recálculo de trayectoria** | Afinidad, luego invalidar recomendaciones, luego sincronizar puntos, en ese orden |

---

## 25. Mapa de carpetas

```
/
├─ api/                       API NestJS
│  ├─ src/
│  │  ├─ main.ts, app.module.ts, load-env.ts
│  │  ├─ config/              entorno, base, seguridad, identidad
│  │  ├─ common/              filtro de errores, request-id, logging, búsqueda por nombre, validaciones
│  │  ├─ auth/ identity/      login, sesiones, activación, cola de correo
│  │  ├─ users/ roles/ imports/ access/
│  │  ├─ profiles/ onboarding/ backed-skills/
│  │  ├─ activities/ constancies/ certificates/ evidences/
│  │  ├─ projects/ project-feedback/
│  │  ├─ validation/          motor de validación (forensics/, fraud/)
│  │  ├─ affinity-recalc/     motor de afinidad
│  │  ├─ trajectory/          coordinador de recálculo, trayectoria, CV y PDF
│  │  ├─ recommendations/     motor de recomendaciones
│  │  ├─ collaboration/       perfil público, QR, contactos, equipos
│  │  ├─ gamification/ library/ catalogs/ reports/ notifications/ audit/
│  │  ├─ ai/ help/ mail/ storage/ health/
│  │  ├─ verifiable-credentials/   retirado (410), histórico
│  │  ├─ entities/            92 entidades TypeORM
│  │  └─ database/            data-source, 86 migraciones, semillas
│  └─ test/                   unit (node:test), jest, seguridad
├─ shared/src/enums/          reglas y constantes comunes (afinidad, estados, etiquetas)
├─ web/src/                   React: api/, auth/, components/, hooks/, pages/<rol>/, navigation.ts
├─ mobile/src/                Expo: api/, auth/, navigation/, screens/student/, qrPerfil.ts
├─ docker/                    docker-compose (PostgreSQL, Mailpit)
├─ scripts/                   e2e por versión, pruebas/, k6/, zap/, movil/
├─ pruebas/                   evidencia del capítulo III (no se reescribe)
├─ pruebas-e2e/               Playwright Test
├─ docs/                      contratos, qa/, auditorías, despliegue, motores
├─ Dockerfile, railway.json   despliegue de la API
└─ AFINIA_V7_1_RESUMEN_Y_DECISIONES.md, este manual
```
