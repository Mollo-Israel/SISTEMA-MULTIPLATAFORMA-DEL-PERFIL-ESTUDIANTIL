# Parte 9 · Variables de entorno: todas, con dónde se leen

Se buscaron todas las lecturas `config.get('X')`, `process.env.X` e `import.meta.env.X` en API, web y móvil, y se cruzaron con los comentarios de `.env.example` y `.env.production.example`. La línea de código muestra el valor por omisión cuando existe. **110** variables.

### `ACCESS_TOKEN_TTL_MINUTES`

El access token es corto; la sesión larga vive en el refresh token, que sí puede revocarse.

Ejemplo en `.env.example`: `15`

_Declarada en la plantilla; no se lee directamente en el código de la aplicación (la usan scripts, Docker o el hosting)._

### `ACTIVATION_CODE_MAX_ATTEMPTS`

(Alias antiguo aceptado como respaldo: ACCOUNT_EMAILS_MAX_PER_DAY.) Intentos con el código de 6 dígitos antes de anularlo (hay que pedir otro).

Ejemplo en `.env.example`: `10`

_Declarada en la plantilla; no se lee directamente en el código de la aplicación (la usan scripts, Docker o el hosting)._

### `ACTIVATION_RESEND_COOLDOWN_SECONDS`

Pausa antispam entre dos correos de la misma cuenta, y tope por día. Sin ellos, pulsar «reenviar» diez veces manda diez correos al mismo buzón, y eso basta para que Outlook marque a Afinia como spam.

Ejemplo en `.env.example`: `120`

_Declarada en la plantilla; no se lee directamente en el código de la aplicación (la usan scripts, Docker o el hosting)._

### `ACTIVATION_RESEND_MAX_PER_DAY`

Ejemplo en `.env.example`: `5`

_Declarada en la plantilla; no se lee directamente en el código de la aplicación (la usan scripts, Docker o el hosting)._

### `ACTIVATION_TOKEN_TTL_HOURS`

Activación y recuperación (V2 §15.3) Cuánto sirven el enlace y el código del correo.

Ejemplo en `.env.example`: `48`

_Declarada en la plantilla; no se lee directamente en el código de la aplicación (la usan scripts, Docker o el hosting)._

### `ACTIVITY_LIFECYCLE_INTERVAL_MS`

Ciclo de vida de las actividades (V3.2 §21.4–§21.5) Cada cuántos milisegundos se cierran las inscripciones de lo que ya empezó y se finaliza lo que ya terminó. 0 lo desactiva.

Ejemplo en `.env.example`: `60000`

- `api/src/activities/activity-lifecycle.worker.ts` línea `26: const valor = Number(config.get<string>('ACTIVITY_LIFECYCLE_INTERVAL_MS') ?? 60000);`

### `ACTIVITY_START_TOLERANCE_MINUTES`

- `api/src/activities/activities.service.ts` línea `868: const v = Number(this.config.get<string>('ACTIVITY_START_TOLERANCE_MINUTES'));`

### `ADMIN_EMAIL`

Administrador inicial (seed)

Ejemplo en `.env.example`: `admin@univalle.edu`

- `api/src/database/seeds/users.seed.ts` línea `12: const email = process.env.ADMIN_EMAIL ?? 'admin@univalle.edu';`

### `ADMIN_PASSWORD`

§13 exige 12 caracteres como mínimo.

Ejemplo en `.env.example`: `AfiniaAdmin2026*`

- `api/src/database/seeds/users.seed.ts` línea `26: if (process.env.NODE_ENV === 'production' && !process.env.ADMIN_PASSWORD) {`
- `api/src/database/seeds/users.seed.ts` línea `29: const password = process.env.ADMIN_PASSWORD ?? 'AfiniaAdmin2026*';`

### `AFFINITY_BACKFILL_ON_BOOT`

Motor de Afinidad V2 (§48 a §57, §131) Al arrancar, la API recalcula los perfiles cuyo puntaje todavía lleva la versión anterior del motor. Es necesario porque V1 guardaba puntos crudos sin techo y V2 un porcentaje sobre 100: dejarlos sin tocar haría que el mismo número significara otra cosa sin que nadie lo notara. Se agota solo: una vez recalculados, no encuentra nada que hacer. Ponerlo en false solo tiene sentido si se prefiere lanzarlo a mano con POST /affinity/recalculate-all, por ejemplo para no cargar la base durante un despliegue.

Ejemplo en `.env.example`: `true`

- `api/src/affinity-recalc/affinity-backfill.service.ts` línea `40: if (this.config.get<string>('AFFINITY_BACKFILL_ON_BOOT') === 'false') {`

### `AI_API_KEY`

Ejemplo en `.env.example`: `(vacío)`

- `api/src/ai/ai.module.ts` línea `32: apiKey: (config.get<string>('AI_API_KEY') ?? '').trim() || null,`

### `AI_BASE_URL`

Ejemplo en `.env.example`: `(vacío)`

- `api/src/ai/ai.module.ts` línea `23: const baseUrl = (config.get<string>('AI_BASE_URL') ?? '').trim();`

### `AI_MAX_INPUT_CHARS`

Ejemplo en `.env.example`: `4000`

- `api/src/ai/ai.service.ts` línea `90: this.maxChars = Math.min(20000, Math.max(200, Number(config.get('AI_MAX_INPUT_CHARS') ?? 4000) || 4000));`

### `AI_MODEL`

Ejemplo en `.env.example`: `(vacío)`

- `api/src/ai/ai.module.ts` línea `24: const model = (config.get<string>('AI_MODEL') ?? '').trim();`

### `AI_PROVIDER`

Asistente de IA (V2 §43) — opcional Con AI_PROVIDER=none el sistema funciona completo: la IA solo sugiere, nunca decide afinidad, respaldo, aprobaciones ni participación. openai_compatible = cualquier API compatible con /v1/chat/completions.

Ejemplo en `.env.example`: `none`

- `api/src/ai/ai.module.ts` línea `21: const provider = (config.get<string>('AI_PROVIDER') ?? 'none').trim().toLowerCase();`
- `api/src/config/environment.check.ts` línea `109: const proveedor = (config.get<string>('AI_PROVIDER') ?? 'none').trim().toLowerCase() || 'none';`

### `AI_RATE_LIMIT_PER_MINUTE`

Pedidos de sugerencia por persona y minuto (cada uno es una llamada al modelo).

Ejemplo en `.env.example`: `20`

- `api/src/ai/ai.controller.ts` línea `12: const AI_RATE_LIMIT = { limit: Number(process.env.AI_RATE_LIMIT_PER_MINUTE ?? 20) || 20, ttl: 60_000 };`

### `AI_TIMEOUT_MS`

Ejemplo en `.env.example`: `15000`

- `api/src/ai/ai.module.ts` línea `33: timeoutMs: Math.min(120_000, Math.max(1000, Number(config.get('AI_TIMEOUT_MS') ?? 15000) || 15000)),`

### `ANALYTICS_MIN_GROUP_SIZE`

Tamaño mínimo de grupo para publicar un agregado en analítica (§65).

Ejemplo en `.env.example`: `5`

- `api/src/reports/analytics-privacy.service.ts` línea `39: const crudo = Number(this.config.get<string>('ANALYTICS_MIN_GROUP_SIZE'));`

### `API_PORT`

Ejemplo en `.env.example`: `3010`

- `api/src/main.ts` línea `101: const port = (enProduccion ? config.get('PORT') ?? config.get('API_PORT') : config.get('API_PORT')) ?? 3000;`
- `api/src/main.ts` línea `101: const port = (enProduccion ? config.get('PORT') ?? config.get('API_PORT') : config.get('API_PORT')) ?? 3000;`
- `api/src/verifiable-credentials/credentials.config.ts` línea `25: const puerto = config.get<string>('API_PORT') ?? '3000';`

### `APP_TIMEZONE`

Zona horaria de las fechas que se escriben en los correos.

Ejemplo en `.env.example`: `America/La_Paz`

- `api/src/config/identity.config.ts` línea `113: return config.get<string>('APP_TIMEZONE')?.trim() || 'America/La_Paz';`

### `ATTENDANCE_WINDOW_DAYS`

- `api/src/activities/activities.service.ts` línea `874: const v = Number(this.config.get<string>('ATTENDANCE_WINDOW_DAYS'));`

### `BREVO_API_KEY`

Ejemplo en `.env.production.example`: `(vacío)`

- `api/src/mail/mail.settings.ts` línea `52: const brevoKey = get('BREVO_API_KEY');`
- `api/src/mail/mail.settings.ts` línea `211: const brevoKey = get('BREVO_API_KEY');`

### `BREVO_API_URL`

- `api/src/mail/mail.settings.ts` línea `217: ? { apiKey: brevoKey, apiUrl: get('BREVO_API_URL') || 'https://api.brevo.com/v3/smtp/email' }`

### `CORS_ORIGINS`

Alias histórico de WEB_ORIGINS; se mantiene por compatibilidad.

Ejemplo en `.env.example`: `http://localhost:5173`

- `api/src/config/identity.config.ts` línea `104: const primero = (config.get<string>('WEB_ORIGINS') ?? config.get<string>('CORS_ORIGINS') ?? '')`
- `api/src/config/security.config.ts` línea `55: const raw = (config.get<string>('WEB_ORIGINS') ?? config.get<string>('CORS_ORIGINS'))?.trim();`

### `CREDENTIALS_ISSUER_NAME`

- `api/src/verifiable-credentials/credentials.config.ts` línea `30: const issuerName = config.get<string>('CREDENTIALS_ISSUER_NAME')?.trim() || 'Afinia · Registro de trayectoria estudiantil';`

### `CREDENTIALS_PUBLIC_API_URL`

- `api/src/verifiable-credentials/credentials.config.ts` línea `24: const configurada = config.get<string>('CREDENTIALS_PUBLIC_API_URL')?.trim();`

### `CREDENTIALS_SIGNING_KEY`

- `api/src/verifiable-credentials/credential-keys.service.ts` línea `51: const configurada = this.config.get<string>('CREDENTIALS_SIGNING_KEY')?.trim();`

### `DATABASE_SSL`

Ejemplo en `.env.production.example`: `false`

- `api/src/config/database-connection.ts` línea `10: const ssl = valor('DATABASE_SSL')?.toLowerCase() === 'true'`

### `DATABASE_SSL_REJECT_UNAUTHORIZED`

- `api/src/config/database-connection.ts` línea `11: ? { rejectUnauthorized: valor('DATABASE_SSL_REJECT_UNAUTHORIZED')?.toLowerCase() !== 'false' }`

### `DATABASE_URL`

Base de datos: Railway entrega esta referencia al agregar PostgreSQL.

Ejemplo en `.env.production.example`: `${{Postgres.DATABASE_URL}}`

- `api/src/config/database-connection.ts` línea `13: const url = valor('DATABASE_URL');`
- `api/src/config/environment.check.ts` línea `44: if (!config.get<string>('DATABASE_URL')?.trim()) {`

### `DEV`

- `web/src/navigation.ts` línea `33: export const MODO_TECNICO = import.meta.env.DEV || import.meta.env.VITE_TECHNICAL_MODE === 'true';`
- `web/src/pages/auth/SetPasswordPage.tsx` línea `45: const PEGAR_ENLACE = import.meta.env.DEV || import.meta.env.VITE_ACTIVATION_PASTE_LINK === 'true';`

### `EXPO_PUBLIC_API_URL`

- `mobile/src/config.ts` línea `43: const fromEnv = process.env.EXPO_PUBLIC_API_URL;`

### `GAMIFICATION_ACTIVITY_MAX_POINTS`

Gamificación por actividad (V2 §31.2) Techo de puntos que una actividad puede dar por participación confirmada. Quien la propone lo fija dentro de este rango y Dirección lo aprueba junto con la actividad. Los puntos nunca tocan afinidad ni nota.

Ejemplo en `.env.example`: `50`

- `api/src/activities/activities.service.ts` línea `1486: const max = Number(this.config.get<string>('GAMIFICATION_ACTIVITY_MAX_POINTS') ?? 50) || 50;`

### `GITHUB_API_BASE_URL`

Base de la API de GitHub (V3 §22). Vacío = la pública. Sirve para GitHub Enterprise y, en las pruebas, para el GitHub simulado de scripts/lib: GITHUB_API_BASE_URL=http://127.0.0.1:3996

Ejemplo en `.env.example`: `(vacío)`

- `api/src/projects/repository-inspector.service.ts` línea `98: this.apiBase = quitarBarrasFinales(config.get<string>('GITHUB_API_BASE_URL') || 'https://api.github.com');`

### `GITHUB_CACHE_TTL_SECONDS`

V3 §24.6: segundos en que una respuesta de GitHub se reutiliza sin volver a preguntar. Pasado el plazo se pregunta con ETag (un 304 no gasta cuota).

Ejemplo en `.env.example`: `600`

- `api/src/projects/repository-inspector.service.ts` línea `104: const ttl = Number(config.get<string>('GITHUB_CACHE_TTL_SECONDS'));`

### `GITHUB_TOKEN`

Integraciones opcionales Token de GitHub para corroborar repositorios públicos (§37). Opcional: sin él se consulta la API pública, con menos cuota.

Ejemplo en `.env.example`: `(vacío)`

- `api/src/projects/repository-inspector.service.ts` línea `101: const raw = config.get<string>('GITHUB_TOKEN', '').trim();`

### `HELP_VIDEO_URL`

Centro de ayuda (V2 §65) Video explicativo opcional que se muestra en «Ayuda» (YouTube, Stream, etc.).

Ejemplo en `.env.example`: `(vacío)`

- `api/src/config/environment.check.ts` línea `127: const video = config.get<string>('HELP_VIDEO_URL')?.trim();`
- `api/src/help/help.controller.ts` línea `21: return { video: helpVideo(this.config.get<string>('HELP_VIDEO_URL')) };`

### `IMPORT_PREVIEW_TTL_HOURS`

Importación de padrón (V3.2 §7.5) Una previsualización es temporal: si nadie la aplica en estas horas, se borra con sus filas. El historial solo guarda lo aplicado y lo que falló.

Ejemplo en `.env.example`: `24`

- `api/src/imports/imports.service.ts` línea `552: const horas = Number(this.config.get<string>('IMPORT_PREVIEW_TTL_HOURS') ?? 24);`

### `INSTITUTIONAL_EMAIL_DOMAINS`

Identidad institucional (§11) Dominios autorizados, separados por coma. Obligatorio en producción; si se deja vacío en desarrollo, no se restringe el dominio y se avisa por consola. No se codifica ningún dominio en el código fuente.

Ejemplo en `.env.example`: `univalle.edu,est.univalle.edu`

- `api/src/config/environment.check.ts` línea `56: if (!config.get<string>('INSTITUTIONAL_EMAIL_DOMAINS')?.trim()) {`
- `api/src/config/environment.check.ts` línea `87: if (!config.get<string>('INSTITUTIONAL_EMAIL_DOMAINS')?.trim()) {`
- `api/src/config/identity.config.ts` línea `124: const raw = config.get<string>('INSTITUTIONAL_EMAIL_DOMAINS')?.trim();`

### `JWT_ACCESS_SECRET`

Sesiones (§14) En producción ambos secretos son obligatorios, deben tener al menos 16 caracteres y ser distintos entre sí: la API no arranca si no es así.

Ejemplo en `.env.example`: `cambiar_este_secreto_de_acceso`

- `api/src/config/security.config.ts` línea `19: const secret = config.get<string>('JWT_ACCESS_SECRET')?.trim();`

### `JWT_REFRESH_SECRET`

Ejemplo en `.env.example`: `cambiar_este_secreto_de_refresco`

- `api/src/config/identity.config.ts` línea `149: const secret = config.get<string>('JWT_REFRESH_SECRET')?.trim();`

### `LINK_CHECK_ENABLED`

Comprobación de enlaces externos (§31). Apagarlo deja todo en UNVERIFIED, que es honesto donde no hay salida a internet. Nunca alcanza direcciones internas ni el servicio de metadata de la nube, esté encendido o apagado.

Ejemplo en `.env.example`: `true`

- `api/src/validation/link-checker.service.ts` línea `103: this.enabled = config.get<string>('LINK_CHECK_ENABLED', 'true') !== 'false';`

### `LINK_CHECK_TEST_ORIGINS`

SOLO PRUEBAS (V3 §18): orígenes locales que simulan un verificador oficial. `host:puerto` o `nombre:puerto=ip:puerto`. Se ignora siempre con NODE_ENV=production. La suite e2e-v3 (batch9) necesita: LINK_CHECK_TEST_ORIGINS=verificador.afinia-pruebas.org:3997=127.0.0.1:3997

Ejemplo en `.env.example`: `(vacío)`

- `api/src/validation/link-checker.service.ts` línea `104: const pruebas = (config.get<string>('LINK_CHECK_TEST_ORIGINS') ?? '')`

### `LINK_CHECK_TIMEOUT_MS`

Ejemplo en `.env.example`: `8000`

- `api/src/validation/link-checker.service.ts` línea `99: const raw = Number(config.get<string>('LINK_CHECK_TIMEOUT_MS'));`

### `MAIL_CAPTURE_DIR`

Copia local de cada correo (solo fuera de producción). Vacío = api/.mail-outbox

Ejemplo en `.env.example`: `(vacío)`

- `api/src/mail/mail.settings.ts` línea `209: : resolve(get('MAIL_CAPTURE_DIR') || resolve(process.cwd(), '.mail-outbox'));`

### `MAIL_DIAGNOSTICS_ENABLED`

- `api/src/mail/mail.controller.ts` línea `37: const habilitado = this.config.get<string>('MAIL_DIAGNOSTICS_ENABLED') === 'true';`

### `MAIL_FROM`

Ejemplo en `.env.production.example`: `no-responder@TU-DOMINIO.com`

- `api/src/mail/mail.settings.ts` línea `75: let fromAddress = get('MAIL_FROM') || get('SMTP_FROM');`

### `MAIL_FROM_NAME`

Ejemplo en `.env.production.example`: `Afinia`

- `api/src/mail/mail.settings.ts` línea `74: let fromName = get('MAIL_FROM_NAME') || get('SMTP_FROM_NAME') || 'Afinia';`

### `MAIL_TRANSPORT`

Correo (§101) — guía completa en docs/CORREO_REAL.md Con SMTP_HOST vacío el correo se SIMULA: los mensajes se escriben en el registro de la API y en api/.mail-outbox, pero no llegan a ningún buzón. Para que lleguen de verdad basta rellenar este bloque y reiniciar la API. Pruebe la configuración con: npm run mail:test -- su.correo@dominio.com MAIL_TRANSPORT: auto (SMTP si hay SMTP_HOST) | smtp | console

Ejemplo en `.env.example`: `auto`

- `api/src/mail/mail.settings.ts` línea `53: const elegido = (get('MAIL_TRANSPORT') || 'auto').toLowerCase();`
- `api/src/reports/home-overview.service.ts` línea `52: const transporte = (this.config.get<string>('MAIL_TRANSPORT') || 'auto').toLowerCase();`

### `MAIL_WORKER_ENABLED`

La cola de correos de cuenta. Solo se desactiva para depurar.

Ejemplo en `.env.example`: `true`

- `api/src/identity/account-mail.service.ts` línea `71: this.enabled = config.get<string>('MAIL_WORKER_ENABLED', 'true') !== 'false';`

### `MAX_UPLOAD_MB`

Solo con STORAGE_DRIVER=r2. R2_ENDPOINT reemplaza a R2_ACCOUNT_ID (scripts/pruebas/r2-simulado.mjs). R2_ACCOUNT_ID= R2_BUCKET=afinia-archivos R2_ACCESS_KEY_ID= R2_SECRET_ACCESS_KEY= R2_ENDPOINT=

Ejemplo en `.env.example`: `10`

- `api/src/config/environment.check.ts` línea `99: const maxUpload = Number(config.get<string>('MAX_UPLOAD_MB') ?? 10);`

### `NODE_ENV`

Entorno y API

Ejemplo en `.env.example`: `development`

- `api/src/auth/refresh-cookie.ts` línea `37: const production = (config.get<string>('NODE_ENV') ?? 'development') === 'production';`
- `api/src/common/http-exception.filter.ts` línea `131: return (this.config.get<string>('NODE_ENV') ?? 'development') === 'production';`
- `api/src/config/environment.check.ts` línea `17: const isProduction = (config.get<string>('NODE_ENV') ?? 'development') === 'production';`
- `api/src/config/identity.config.ts` línea `150: const isProduction = (config.get<string>('NODE_ENV') ?? 'development') === 'production';`
- `api/src/config/security.config.ts` línea `8: return (config.get<string>('NODE_ENV') ?? 'development') === 'production';`
- `api/src/database/seeds/users.seed.ts` línea `26: if (process.env.NODE_ENV === 'production' && !process.env.ADMIN_PASSWORD) {`
- `api/src/mail/mail.controller.ts` línea `36: const produccion = (this.config.get<string>('NODE_ENV') ?? 'development') === 'production';`
- `api/src/mail/mail.settings.ts` línea `190: const production = (get('NODE_ENV') || 'development') === 'production';`
- … y 6 lecturas más.

### `NOTIFICATION_REMINDERS_ENABLED`

Notificaciones (V3 §33) Las notificaciones se guardan en la base y se ven en la campana. Los recordatorios de actividades corren cada tantos minutos: el día antes y unas horas antes a inscritos; un solo aviso a interesados. La clave de deduplicación evita repetir un aviso aunque la vuelta corra varias veces.

Ejemplo en `.env.example`: `true`

- `api/src/notifications/activity-reminders.service.ts` línea `35: this.enabled = config.get<string>('NOTIFICATION_REMINDERS_ENABLED', 'true') !== 'false';`

### `NOTIFICATION_REMINDERS_INTERVAL_MINUTES`

Ejemplo en `.env.example`: `30`

- `api/src/notifications/activity-reminders.service.ts` línea `36: const min = Number(config.get<string>('NOTIFICATION_REMINDERS_INTERVAL_MINUTES'));`

### `OCR_ENABLED`

OCR (§29, paso 2). El adaptador usa tesseract.js si está instalado; no es dependencia del proyecto porque descarga unos 15 MB de modelo en su primer uso. Sin él, los documentos ilegibles quedan INCONCLUSIVE, que es lo que §29 manda: el recurso se conserva y nadie afirma nada sobre él.

Ejemplo en `.env.example`: `true`

- `api/src/validation/ocr.port.ts` línea `46: this.enabled = config.get<string>('OCR_ENABLED', 'true') !== 'false';`

### `OCR_LANGUAGES`

Ejemplo en `.env.example`: `spa+eng`

- `api/src/validation/ocr.port.ts` línea `47: this.languages = config.get<string>('OCR_LANGUAGES', 'spa+eng');`

### `ORPHAN_CLEANUP_BATCH`

Ejemplo en `.env.example`: `200`

_Declarada en la plantilla; no se lee directamente en el código de la aplicación (la usan scripts, Docker o el hosting)._

### `ORPHAN_CLEANUP_ENABLED`

Limpieza de archivos subidos que nunca se adjuntaron (§136). La gracia separa «abandonado» de «todavía en curso»: no baje de unas horas.

Ejemplo en `.env.example`: `true`

- `api/src/storage/orphan-files.service.ts` línea `56: this.enabled = config.get<string>('ORPHAN_CLEANUP_ENABLED', 'true') !== 'false';`

### `ORPHAN_CLEANUP_GRACE_HOURS`

Ejemplo en `.env.example`: `24`

_Declarada en la plantilla; no se lee directamente en el código de la aplicación (la usan scripts, Docker o el hosting)._

### `ORPHAN_CLEANUP_INTERVAL_MS`

Ejemplo en `.env.example`: `21600000`

_Declarada en la plantilla; no se lee directamente en el código de la aplicación (la usan scripts, Docker o el hosting)._

### `PASSWORD_RESET_TOKEN_TTL_MINUTES`

Ejemplo en `.env.example`: `30`

_Declarada en la plantilla; no se lee directamente en el código de la aplicación (la usan scripts, Docker o el hosting)._

### `PORT`

- `api/src/main.ts` línea `101: const port = (enProduccion ? config.get('PORT') ?? config.get('API_PORT') : config.get('API_PORT')) ?? 3000;`

### `POSTGRES_DB`

Ejemplo en `.env.example`: `perfil_estudiantil`

- `api/src/config/database-connection.ts` línea `20: database: valor('POSTGRES_DB') ?? 'perfil_estudiantil',`

### `POSTGRES_HOST`

Base de datos (PostgreSQL) Puerto del HOST donde se publica el contenedor (dentro sigue siendo 5432). 5435 evita chocar con un PostgreSQL instalado en la máquina (V2 §10.1). Si su base ya corre en otro puerto, ponga aquí ese.

Ejemplo en `.env.example`: `localhost`

- `api/src/config/database-connection.ts` línea `16: host: valor('POSTGRES_HOST') ?? 'localhost',`

### `POSTGRES_PASSWORD`

Ejemplo en `.env.example`: `perfil_pass`

- `api/src/config/database-connection.ts` línea `19: password: get('POSTGRES_PASSWORD') ?? 'perfil_pass',`

### `POSTGRES_PORT`

Ejemplo en `.env.example`: `5435`

- `api/src/config/database-connection.ts` línea `17: port: Number(valor('POSTGRES_PORT') ?? 5432),`

### `POSTGRES_USER`

Ejemplo en `.env.example`: `perfil_user`

- `api/src/config/database-connection.ts` línea `18: username: valor('POSTGRES_USER') ?? 'perfil_user',`

### `R2_ACCESS_KEY_ID`

Ejemplo en `.env.production.example`: `(vacío)`

- `api/src/storage/r2-storage.driver.ts` línea `28: accessKeyId: get('R2_ACCESS_KEY_ID'),`

### `R2_ACCOUNT_ID`

Ejemplo en `.env.production.example`: `(vacío)`

- `api/src/storage/r2-storage.driver.ts` línea `23: const accountId = get('R2_ACCOUNT_ID');`

### `R2_BUCKET`

Ejemplo en `.env.production.example`: `afinia-archivos`

- `api/src/storage/r2-storage.driver.ts` línea `27: bucket: get('R2_BUCKET'),`

### `R2_ENDPOINT`

- `api/src/storage/r2-storage.driver.ts` línea `24: const endpoint = get('R2_ENDPOINT') || (accountId ? 'https://${accountId}.r2.cloudflarestorage.com' : '');`

### `R2_SECRET_ACCESS_KEY`

Ejemplo en `.env.production.example`: `(vacío)`

- `api/src/storage/r2-storage.driver.ts` línea `29: secretAccessKey: get('R2_SECRET_ACCESS_KEY'),`

### `RATE_LIMIT_ACTIVATION_PER_MINUTE`

Ejemplo en `.env.example`: `2000`

_Declarada en la plantilla; no se lee directamente en el código de la aplicación (la usan scripts, Docker o el hosting)._

### `RATE_LIMIT_AUTH_PER_MINUTE`

Ejemplo en `.env.example`: `2000`

_Declarada en la plantilla; no se lee directamente en el código de la aplicación (la usan scripts, Docker o el hosting)._

### `RATE_LIMIT_GLOBAL_PER_MINUTE`

Protección de abuso (§15) Peticiones por minuto y por IP. Los valores por defecto del código son los de producción (300 global, 10 en login, 60 en renovación, 5 en activación). En desarrollo conviene elevarlos: una suite de integración hace decenas de inicios de sesión seguidos desde la misma IP y se bloquearía a sí misma.

Ejemplo en `.env.example`: `5000`

_Declarada en la plantilla; no se lee directamente en el código de la aplicación (la usan scripts, Docker o el hosting)._

### `RATE_LIMIT_REFRESH_PER_MINUTE`

Renovación de sesión (/auth/refresh). Por defecto 60: el token no se adivina.

Ejemplo en `.env.example`: `2000`

_Declarada en la plantilla; no se lee directamente en el código de la aplicación (la usan scripts, Docker o el hosting)._

### `REFRESH_COOKIE_SAMESITE`

La web recibe el refresh token en una cookie HttpOnly (V2 §18). Con la web y la API en el mismo sitio (mismo dominio raíz) basta «lax». Si están en sitios distintos, use «none» (exige HTTPS; la cookie se marca Secure).

Ejemplo en `.env.example`: `lax`

- `api/src/auth/refresh-cookie.ts` línea `38: const sameSiteRaw = (config.get<string>('REFRESH_COOKIE_SAMESITE') ?? 'lax').toLowerCase();`

### `REFRESH_COOKIE_SECURE`

Secure se activa solo en producción; true lo fuerza también en desarrollo.

Ejemplo en `.env.example`: `false`

- `api/src/auth/refresh-cookie.ts` línea `41: const secureEnv = config.get<string>('REFRESH_COOKIE_SECURE');`

### `REFRESH_TOKEN_REUSE_GRACE_SECONDS`

Segundos en que el refresh token recién reemplazado sigue sirviendo. Cubre la recarga de la página (F5) en medio de una renovación, cuando el navegador descarta la cookie nueva. 0 la desactiva; máximo 300.

Ejemplo en `.env.example`: `60`

- `api/src/config/identity.config.ts` línea `74: const raw = c.get<string>('REFRESH_TOKEN_REUSE_GRACE_SECONDS');`

### `REFRESH_TOKEN_TTL_DAYS`

Ejemplo en `.env.example`: `7`

_Declarada en la plantilla; no se lee directamente en el código de la aplicación (la usan scripts, Docker o el hosting)._

### `REPOSITORY_CHECK_ENABLED`

Inspección de repositorios (§37, §38) GitHub es opcional: un proyecto no necesita repositorio para existir. Cuando lo hay, se consulta solo metadata pública y la presencia de manifiestos; nunca se descarga ni se analiza el repositorio completo.

Ejemplo en `.env.example`: `true`

- `api/src/projects/repository-inspector.service.ts` línea `103: this.enabled = config.get<string>('REPOSITORY_CHECK_ENABLED', 'true') !== 'false';`

### `SMTP_AUTH`

login (usuario y contraseña) | oauth2 | none

Ejemplo en `.env.example`: `login`

- `api/src/mail/mail.settings.ts` línea `128: const authType = (get('SMTP_AUTH') || (user ? 'login' : 'none')).toLowerCase();`

### `SMTP_FROM`

Remitente. Con Gmail y Outlook debe ser la MISMA cuenta de SMTP_USER.

Ejemplo en `.env.example`: `(vacío)`

- `api/src/mail/mail.settings.ts` línea `75: let fromAddress = get('MAIL_FROM') || get('SMTP_FROM');`

### `SMTP_FROM_NAME`

Ejemplo en `.env.example`: `Afinia · Univalle`

- `api/src/mail/mail.settings.ts` línea `74: let fromName = get('MAIL_FROM_NAME') || get('SMTP_FROM_NAME') || 'Afinia';`

### `SMTP_HOST`

Ejemplo en `.env.example`: `(vacío)`

- `api/src/config/environment.check.ts` línea `64: if (correo.transport !== 'brevo' && !config.get<string>('SMTP_HOST')?.trim()) {`
- `api/src/config/environment.check.ts` línea `90: if (!config.get<string>('SMTP_HOST')?.trim()) {`
- `api/src/mail/mail.settings.ts` línea `51: const host = get('SMTP_HOST');`
- `api/src/mail/mail.settings.ts` línea `98: const proveedorEstricto = /gmail\.com|googlemail\.com|outlook\.com|office365\.com|hotmail\.com/i.test(get('SMTP_HOST'));`
- `api/src/mail/mail.settings.ts` línea `159: const host = get('SMTP_HOST');`
- `api/src/mail/mail.settings.ts` línea `197: const smtp = transport === 'smtp' && get('SMTP_HOST') ? leerSmtp(config, get, problems, warnings) : null;`
- `api/src/reports/home-overview.service.ts` línea `53: const smtp = !!this.config.get<string>('SMTP_HOST');`

### `SMTP_MAX_PER_MINUTE`

Ritmo máximo de envío, para no disparar los filtros del proveedor.

Ejemplo en `.env.example`: `20`

- `api/src/mail/mail.settings.ts` línea `162: const maxPerMinute = Number(get('SMTP_MAX_PER_MINUTE') || 20);`

### `SMTP_OAUTH_CLIENT_ID`

Solo con SMTP_AUTH=oauth2 (p. ej. Microsoft 365 sin SMTP AUTH básico).

Ejemplo en `.env.example`: `(vacío)`

- `api/src/mail/mail.settings.ts` línea `140: const clientId = get('SMTP_OAUTH_CLIENT_ID');`

### `SMTP_OAUTH_CLIENT_SECRET`

Ejemplo en `.env.example`: `(vacío)`

- `api/src/mail/mail.settings.ts` línea `141: const clientSecret = get('SMTP_OAUTH_CLIENT_SECRET');`

### `SMTP_OAUTH_REFRESH_TOKEN`

Ejemplo en `.env.example`: `(vacío)`

- `api/src/mail/mail.settings.ts` línea `142: const refreshToken = get('SMTP_OAUTH_REFRESH_TOKEN');`

### `SMTP_PASSWORD`

Ejemplo en `.env.example`: `(vacío)`

- `api/src/mail/mail.settings.ts` línea `132: const pass = config.get<string>('SMTP_PASSWORD') ?? '';`

### `SMTP_PORT`

Ejemplo en `.env.example`: `587`

- `api/src/mail/mail.settings.ts` línea `110: const port = Number(get('SMTP_PORT') || 587);`

### `SMTP_REPLY_TO`

Ejemplo en `.env.example`: `(vacío)`

- `api/src/mail/mail.settings.ts` línea `199: const replyTo = get('SMTP_REPLY_TO');`

### `SMTP_SECURE`

Vacío = automático: true con el puerto 465, false (STARTTLS) con el 587.

Ejemplo en `.env.example`: `(vacío)`

- `api/src/mail/mail.settings.ts` línea `114: const secureRaw = get('SMTP_SECURE').toLowerCase();`

### `SMTP_TLS_REJECT_UNAUTHORIZED`

Solo para servidores de prueba locales con certificado propio. Nunca en real.

Ejemplo en `.env.example`: `true`

- `api/src/mail/mail.settings.ts` línea `168: rejectUnauthorized: get('SMTP_TLS_REJECT_UNAUTHORIZED').toLowerCase() !== 'false',`

### `SMTP_USER`

Ejemplo en `.env.example`: `(vacío)`

- `api/src/mail/mail.settings.ts` línea `73: const user = get('SMTP_USER');`
- `api/src/mail/mail.settings.ts` línea `89: const user = get('SMTP_USER');`
- `api/src/mail/mail.settings.ts` línea `127: const user = get('SMTP_USER');`

### `STORAGE_DRIVER`

Almacenamiento de archivos (§27) Los archivos NO se sirven como estáticos: la descarga pasa por GET /api/files/:key, que exige sesión y comprueba autorización. Driver de almacenamiento: «local» (disco) o «r2» (Cloudflare R2). Otro valor detiene el arranque con un mensaje claro.

Ejemplo en `.env.example`: `local`

- `api/src/config/environment.check.ts` línea `77: if ((config.get<string>('STORAGE_DRIVER') ?? 'local').trim().toLowerCase() === 'local') {`
- `api/src/storage/local-storage.driver.ts` línea `30: if ((this.config.get<string>('STORAGE_DRIVER') ?? 'local').trim().toLowerCase() === 'r2') return;`
- `api/src/storage/storage-driver.factory.ts` línea `13: const driver = (config.get<string>('STORAGE_DRIVER') ?? 'local').trim().toLowerCase() || 'local';`

### `STORAGE_LOCAL_PATH`

Ejemplo en `.env.example`: `./uploads`

- `api/src/storage/local-storage.driver.ts` línea `22: const configured = config.get<string>('STORAGE_LOCAL_PATH', './uploads');`

### `SWAGGER_ENABLED`

Swagger queda deshabilitado en producción salvo que se ponga true.

Ejemplo en `.env.example`: `(vacío)`

- `api/src/main.ts` línea `76: (config.get<string>('SWAGGER_ENABLED') ?? '').toLowerCase() === 'true'`

### `TEAM_NAME_FORBIDDEN_TERMS`

Moderación de nombres de equipo (V2 §44) Primera barrera, por reglas: longitud (3-60), caracteres, sin enlaces, correos ni teléfonos, y términos prohibidos por palabra completa (también con números en lugar de letras o letras separadas). La API trae una lista base; aquí se agregan términos propios, separados por coma, sin distinguir mayúsculas ni tildes. Con IA configurada, lo que pasa las reglas puede quedar «marcado» y no se comparte hasta corregirlo; si la IA falla, no bloquea.

Ejemplo en `.env.example`: `(vacío)`

- `api/src/collaboration/teams.service.ts` línea `72: const regla = checkTeamName(raw, forbiddenTerms(this.config.get<string>('TEAM_NAME_FORBIDDEN_TERMS')));`

### `TRUST_PROXY_HOPS`

2 si api.TU-DOMINIO.com pasa por el proxy de Cloudflare (nube naranja); 1 si no.

Ejemplo en `.env.production.example`: `1`

- `api/src/main.ts` línea `72: app.set('trust proxy', Number(config.get<string>('TRUST_PROXY_HOPS') ?? 1));`

### `VALIDATION_WORKER_BATCH`

Cuántos trabajos procesa por vuelta.

Ejemplo en `.env.example`: `3`

_Declarada en la plantilla; no se lee directamente en el código de la aplicación (la usan scripts, Docker o el hosting)._

### `VALIDATION_WORKER_ENABLED`

Motor de Validación (§26, §29, §31, §76) El worker vive dentro de la API: la cola es una tabla y un temporizador la atiende. §76 permite esta vía para no tener que levantar Redis.

Ejemplo en `.env.example`: `true`

- `api/src/validation/validation.worker.ts` línea `49: this.enabled = config.get<string>('VALIDATION_WORKER_ENABLED', 'true') !== 'false';`

### `VALIDATION_WORKER_POLL_MS`

Cada cuánto mira la cola cuando está vacía.

Ejemplo en `.env.example`: `5000`

_Declarada en la plantilla; no se lee directamente en el código de la aplicación (la usan scripts, Docker o el hosting)._

### `VALIDATION_WORKER_STALE_MS`

Pasado este tiempo, un trabajo reclamado por un proceso que ya no existe vuelve a la cola. Es lo que impide perder trabajo al reiniciar.

Ejemplo en `.env.example`: `300000`

_Declarada en la plantilla; no se lee directamente en el código de la aplicación (la usan scripts, Docker o el hosting)._

### `VITE_ACTIVATION_PASTE_LINK`

- `web/src/pages/auth/SetPasswordPage.tsx` línea `45: const PEGAR_ENLACE = import.meta.env.DEV || import.meta.env.VITE_ACTIVATION_PASTE_LINK === 'true';`

### `VITE_API_URL`

- `web/src/api/client.ts` línea `52: baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3010/api',`
- `web/src/services/index.ts` línea `991: const base = (import.meta.env.VITE_API_URL ?? 'http://localhost:3010/api').replace(/\/api$/, '');`

### `VITE_APP_TIMEZONE`

- `web/src/lib/fechas.ts` línea `10: export const ZONA_HORARIA: string = import.meta.env.VITE_APP_TIMEZONE || 'America/La_Paz';`

### `VITE_TECHNICAL_MODE`

- `web/src/navigation.ts` línea `33: export const MODO_TECNICO = import.meta.env.DEV || import.meta.env.VITE_TECHNICAL_MODE === 'true';`

### `WEB_APP_URL`

V3.2 §60: la pantalla «Correo (configuración técnica)» y /api/mail/* no son parte del producto. En producción responden 404 salvo que se active este modo técnico (y en la web, VITE_TECHNICAL_MODE=true). Nunca devuelven la contraseña. MAIL_DIAGNOSTICS_ENABLED=false Dirección pública de la web: es la que va dentro del botón del correo.

Ejemplo en `.env.example`: `http://localhost:5173`

- `api/src/config/environment.check.ts` línea `73: const web = config.get<string>('WEB_APP_URL')?.trim();`
- `api/src/config/identity.config.ts` línea `102: const explicita = config.get<string>('WEB_APP_URL')?.trim();`
- `api/src/verifiable-credentials/credentials.config.ts` línea `29: const webBase = quitarBarrasFinales(config.get<string>('WEB_APP_URL')?.trim() || 'http://localhost:5173');`

### `WEB_ORIGINS`

Orígenes del cliente web, separados por coma. Obligatorio en producción.

Ejemplo en `.env.example`: `http://localhost:5173`

- `api/src/collaboration/public-profile.service.ts` línea `115: const origenes = (this.config.get<string>('WEB_ORIGINS') ?? '').split(',');`
- `api/src/config/environment.check.ts` línea `53: if (!config.get<string>('WEB_ORIGINS')?.trim()) {`
- `api/src/config/identity.config.ts` línea `104: const primero = (config.get<string>('WEB_ORIGINS') ?? config.get<string>('CORS_ORIGINS') ?? '')`
- `api/src/config/security.config.ts` línea `55: const raw = (config.get<string>('WEB_ORIGINS') ?? config.get<string>('CORS_ORIGINS'))?.trim();`

