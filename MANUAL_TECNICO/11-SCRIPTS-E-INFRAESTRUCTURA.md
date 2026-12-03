# Parte 11 · Scripts, herramientas e infraestructura

## `package.json` — sistema-perfil-estudiantil

Afinia — Sistema Multiplataforma para la Construcción del Perfil Estudiantil Dinámico, Ingeniería en Sistemas Informáticos, Univalle.

| Script | Comando |
|---|---|
| `db:up` | `docker compose --env-file .env -f docker/docker-compose.yml up -d postgres` |
| `db:down` | `docker compose --env-file .env -f docker/docker-compose.yml down` |
| `db:reset` | `docker compose --env-file .env -f docker/docker-compose.yml down -v && docker compose --env-file .env -f docker/docker-compose.yml up -d postgres` |
| `db:logs` | `docker compose --env-file .env -f docker/docker-compose.yml logs -f postgres` |
| `db:wait` | `node scripts/db-wait.mjs` |
| `db:rebuild` | `npm run db:reset && npm run db:wait && npm run shared:build && npm run api:migrate && npm run seed` |
| `shared:build` | `npm run build --workspace shared` |
| `api:build` | `npm run build --workspace api` |
| `api:dev` | `npm run start:dev --workspace api` |
| `api:migrate` | `npm run migration:run --workspace api` |
| `seed` | `npm run seed --workspace api` |
| `seed:populate` | `npm run seed:populate --workspace api` |
| `mail:test` | `npm run mail:test --workspace api --` |
| `mail:preview` | `docker compose --env-file .env -f docker/docker-compose.yml --profile correo up -d mailpit` |
| `web:dev` | `npm run dev --prefix web` |
| `mobile:start` | `npm run start --prefix mobile` |
| `mobile:apk` | `node scripts/movil/construir-apk.mjs` |
| `test:40` | `node scripts/e2e-objectives-40.mjs` |
| `mobile:typecheck` | `npm run typecheck --prefix mobile` |
| `web:build` | `npm run build --prefix web` |
| `test:50` | `node scripts/e2e-objective-5.mjs` |
| `test:60` | `node scripts/e2e-objective-6.mjs` |
| `test:70` | `node scripts/e2e-objective-7.mjs` |
| `test:b1` | `node scripts/e2e-batch-1.mjs` |
| `test:b2` | `node scripts/e2e-batch-2.mjs` |
| `test:b3` | `node scripts/e2e-batch-3.mjs` |
| `test:b4` | `node scripts/e2e-batch-4.mjs` |
| `test:b5` | `node scripts/e2e-batch-5.mjs` |
| `test:b6` | `node scripts/e2e-batch-6.mjs` |
| `test:b7` | `node scripts/e2e-batch-7.mjs` |
| `test:b8` | `node scripts/e2e-batch-8.mjs` |
| `test:b9` | `node scripts/e2e-batch-9.mjs` |
| `test:b10` | `node scripts/e2e-batch-10.mjs` |
| `test:b11` | `node scripts/e2e-batch-11.mjs` |
| `test:qa` | `node scripts/e2e-qa.mjs` |
| `test:v2` | `node scripts/e2e-v2.mjs` |
| `test:v3` | `node scripts/e2e-v3.mjs` |
| `test:v32` | `node scripts/e2e-v3-2.mjs` |
| `test:v41` | `node scripts/e2e-v4-1.mjs` |
| `test:v5` | `node scripts/e2e-v5.mjs` |
| `test:v6` | `node scripts/e2e-v6.mjs` |
| `test:v6-web` | `node scripts/e2e-v6-web.mjs` |
| `test:v7` | `node scripts/e2e-v7.mjs` |
| `test:v7-web` | `node scripts/e2e-v7-web.mjs` |
| `test:web-gestion` | `node scripts/e2e-web-gestion.mjs` |
| `test:unit` | `npm --prefix api run test:unit` |
| `test:web` | `npm --prefix web run build && node scripts/e2e-web.mjs` |
| `test:ai` | `npm --prefix api run build:e2e && node scripts/e2e-ai-provider.mjs` |
| `test:load` | `node scripts/k6/run-k6.mjs` |
| `test:security` | `node scripts/zap/run-zap.mjs` |
| `test:all` | `npm run test:unit && node scripts/e2e-objectives-40.mjs && node scripts/e2e-objective-5.mjs && node scripts/e2e-objective-6.mjs && node scripts/e2e-objective-7.mjs && node scripts/e2e-batch-1.mjs && node scripts/e2e-batch-2.mjs && node scripts/e2e-batch-3.mjs && node scripts/e2e-batch-4.mjs && node scripts/e2e-batch-5.mjs && node scripts/e2e-batch-6.mjs && node scripts/e2e-batch-7.mjs && node scripts/e2e-batch-8.mjs && node scripts/e2e-batch-9.mjs && node scripts/e2e-batch-10.mjs && node scripts/e2e-batch-11.mjs && node scripts/e2e-qa.mjs && node scripts/e2e-v2.mjs && node scripts/e2e-v3.mjs && node scripts/e2e-v3-2.mjs && node scripts/e2e-v4-1.mjs && node scripts/e2e-v5.mjs && npm run test:ai && npm run test:web` |
| `pruebas:entorno` | `node scripts/pruebas/entorno.mjs reconstruir` |
| `pruebas:api` | `node scripts/pruebas/entorno.mjs api` |
| `pruebas:web` | `node scripts/pruebas/entorno.mjs web` |
| `pruebas:jest` | `node scripts/pruebas/jest.mjs` |
| `pruebas:playwright` | `playwright test` |
| `pruebas:postman` | `node scripts/pruebas/newman.mjs` |
| `pruebas:k6` | `node scripts/pruebas/k6.mjs` |
| `pruebas:zap` | `node scripts/pruebas/zap.mjs` |
| `pruebas:sonar` | `node scripts/pruebas/sonar.mjs` |
| `pruebas:seguridad` | `node scripts/pruebas/seguridad.mjs` |
| `pruebas:capturas` | `node scripts/pruebas/capturar-reportes.mjs` |

**Dependencias de desarrollo:** `@playwright/test@^1.63.0`, `newman@^6.2.1`, `newman-reporter-htmlextra@^1.23.1`, `playwright-core@^1.63.0`, `qrcode@^1.5.4`

## `api/package.json` — @perfil/api

API central NestJS del Sistema de Perfil Estudiantil Dinámico

| Script | Comando |
|---|---|
| `build` | `nest build` |
| `build:e2e` | `tsc -p tsconfig.build.json --outDir dist-e2e` |
| `test:unit` | `node --require ./test/register.js --test test/unit/*.test.ts` |
| `start` | `nest start` |
| `start:dev` | `nest start --watch` |
| `start:prod` | `node dist/main` |
| `lint` | `eslint "src/**/*.ts" --fix` |
| `test` | `jest` |
| `typeorm` | `typeorm-ts-node-commonjs -d src/database/data-source.ts` |
| `migration:generate` | `npm run typeorm -- migration:generate src/database/migrations/InitialSchema` |
| `migration:run` | `npm run typeorm -- migration:run` |
| `migration:revert` | `npm run typeorm -- migration:revert` |
| `migration:run:prod` | `typeorm -d dist/database/data-source.js migration:run` |
| `seed:prod` | `node dist/database/seeds/seed.js` |
| `seed` | `ts-node src/database/seeds/seed.ts` |
| `seed:populate` | `ts-node src/database/seeds/populate.seed.ts` |
| `mail:test` | `ts-node src/mail/mail-test.cli.ts` |
| `test:cov` | `jest --coverage --forceExit` |

**Dependencias:** `@aws-sdk/client-s3@^3.1164.0`, `@nestjs/common@^10.4.4`, `@nestjs/config@^3.2.3`, `@nestjs/core@^10.4.4`, `@nestjs/jwt@^10.2.0`, `@nestjs/passport@^10.0.3`, `@nestjs/platform-express@^10.4.4`, `@nestjs/swagger@^7.4.2`, `@nestjs/throttler@^6.7.0`, `@nestjs/typeorm@^10.0.2`, `asn1js@^3.0.5`, `bcryptjs@^2.4.3`, `class-transformer@^0.5.1`, `class-validator@^0.14.1`, `compression@^1.8.2`, `dotenv@^16.4.5`, `helmet@^8.3.0`, `jpeg-js@^0.4.4`, `jsqr@^1.4.0`, `nodemailer@^10.0.13`, `passport@^0.7.0`, `passport-jwt@^4.0.1`, `pg@^8.12.0`, `pkijs@^3.2.4`, `pngjs@^7.0.0`, `reflect-metadata@^0.2.2`, `rxjs@^7.8.1`, `typeorm@^0.3.20`

**Dependencias de desarrollo:** `@nestjs/cli@^10.4.5`, `@nestjs/schematics@^10.1.4`, `@nestjs/testing@^10.4.15`, `@types/bcryptjs@^2.4.6`, `@types/compression@^1.8.1`, `@types/express@^4.17.21`, `@types/jest@^29.5.14`, `@types/multer@^2.2.0`, `@types/node@^22.7.4`, `@types/nodemailer@^8.0.2`, `@types/passport-jwt@^4.0.1`, `@types/supertest@^6.0.2`, `jest@^29.7.0`, `jest-html-reporters@^3.1.7`, `supertest@^7.0.0`, `ts-jest@^29.2.5`, `ts-loader@^9.5.1`, `ts-node@^10.9.2`, `tsconfig-paths@^4.2.0`, `typescript@^5.5.4`

## `web/package.json` — @perfil/web

| Script | Comando |
|---|---|
| `dev` | `vite` |
| `build` | `tsc --noEmit -p tsconfig.json && vite build` |
| `preview` | `vite preview` |

**Dependencias:** `axios@^1.7.7`, `framer-motion@^11.5.6`, `react@^18.3.1`, `react-dom@^18.3.1`, `react-icons@^5.3.0`, `react-router-dom@^6.26.2`, `recharts@^2.12.7`

**Dependencias de desarrollo:** `@types/react@^18.3.10`, `@types/react-dom@^18.3.0`, `@vitejs/plugin-react@^4.3.2`, `typescript@^5.5.4`, `vite@^5.4.8`

## `mobile/package.json` — @perfil/mobile

| Script | Comando |
|---|---|
| `start` | `expo start` |
| `android` | `expo start --android` |
| `ios` | `expo start --ios` |
| `web` | `expo start --web` |
| `typecheck` | `tsc --noEmit` |

**Dependencias:** `@expo/vector-icons@^15.0.3`, `@react-navigation/bottom-tabs@^6.6.1`, `@react-navigation/native@^6.1.18`, `@react-navigation/native-stack@^6.11.0`, `axios@^1.7.7`, `expo@~54.0.37`, `expo-camera@~17.0.10`, `expo-constants@~18.0.14`, `expo-document-picker@~14.0.8`, `expo-file-system@~19.0.24`, `expo-font@~14.0.12`, `expo-secure-store@~15.0.8`, `expo-sharing@~14.0.8`, `expo-status-bar@~3.0.9`, `react@19.1.0`, `react-native@0.81.5`, `react-native-safe-area-context@~5.6.0`, `react-native-screens@~4.16.0`

**Dependencias de desarrollo:** `@types/react@~19.1.10`, `babel-preset-expo@^54.0.11`, `typescript@~5.9.2`

## `shared/package.json` — @perfil/shared

| Script | Comando |
|---|---|
| `build` | `tsc -p tsconfig.json` |
| `dev` | `tsc -p tsconfig.json --watch` |

**Dependencias de desarrollo:** `typescript@^5.5.4`

## Archivos de `scripts/`

| Archivo | Propósito |
|---|---|
| `scripts/db-wait.mjs` | Espera a que PostgreSQL acepte conexiones (V2 §10.2). |
| `scripts/demo-60.ps1` |  |
| `scripts/demo-objetivo-6.mjs` |  |
| `scripts/docs/generar-referencia-tecnica.cjs` | Genera la referencia técnica exhaustiva de Afinia (carpeta MANUAL_TECNICO/) leyendo el código con el compilador de TypeScript: rutas, DTO, tablas, migraciones, servicios (con sus errores, tablas, auditoría y dependencias), paquete compartido, web, móvil, variables de entorno, pruebas, scripts y trazas de punta a punta. |
| `scripts/e2e-ai-provider.mjs` | Especificación V2 §43, §44, §84 — el asistente de IA con un proveedor real del protocolo `openai_compatible`, sin depender de ningún modelo externo. |
| `scripts/e2e-batch-1.mjs` | BATCH 1 — Identidad y seguridad. |
| `scripts/e2e-batch-10.mjs` | BATCH 10 — Reportes y analítica. |
| `scripts/e2e-batch-11.mjs` | BATCH 11 — Hardening final. |
| `scripts/e2e-batch-2.mjs` | BATCH 2 — Perfil y onboarding. |
| `scripts/e2e-batch-3.mjs` | BATCH 3 — Storage y validación. |
| `scripts/e2e-batch-4.mjs` | BATCH 4 — Actividades. |
| `scripts/e2e-batch-5.mjs` | BATCH 5 — Proyectos. |
| `scripts/e2e-batch-6.mjs` | Motor de Afinidad V3 (Especificación Maestra V2, §45 a §52, §81). |
| `scripts/e2e-batch-7.mjs` | BATCH 7 — Recomendaciones. |
| `scripts/e2e-batch-8.mjs` | BATCH 8 — Colaboración. |
| `scripts/e2e-batch-9.mjs` | BATCH 9 — Gamificación y resumen de trayectoria. |
| `scripts/e2e-objective-5.mjs` |  |
| `scripts/e2e-objective-6.mjs` |  |
| `scripts/e2e-objective-7.mjs` |  |
| `scripts/e2e-objectives-40.mjs` |  |
| `scripts/e2e-qa.mjs` | Correcciones de QA («corregir.docx»). |
| `scripts/e2e-v2.mjs` | Especificación Maestra Final V2 — verificación contra la API en marcha. |
| `scripts/e2e-v3-2.mjs` | Cierre final V3.2 — verificación contra la API en marcha. |
| `scripts/e2e-v3.mjs` | Especificación Maestra Final V3.1 — verificación contra la API en marcha. |
| `scripts/e2e-v4-1.mjs` | Cierre V4.1 — verificación contra la API en marcha. |
| `scripts/e2e-v5.mjs` | Cierre V5 — verificación del contrato contra la API en marcha. |
| `scripts/e2e-v6-web.mjs` | Cierre V6 — lo que la persona ve en la web, con un navegador real. |
| `scripts/e2e-v6.mjs` | Cierre V6 — verificación del contrato contra la API en marcha. |
| `scripts/e2e-v7-web.mjs` | Cierre V7.1 — lo que la persona ve en la web, con un navegador real. |
| `scripts/e2e-v7.mjs` | Cierre V7.1 — verificación del contrato contra la API en marcha. |
| `scripts/e2e-web-gestion.mjs` | Web de gestión — pantallas que las demás suites no recorrían, con un navegador real. |
| `scripts/e2e-web.mjs` | Pruebas de navegador de la web (V2 §66, §77, BATCH 16) con Playwright. |
| `scripts/k6/carga-basica.js` | Carga de Afinia con k6 (V2 §79.7, RNF05; BATCH 16). |
| `scripts/k6/run-k6.mjs` | Lanza la carga básica de k6 en Docker contra la API local (V2 BATCH 16). |
| `scripts/lib/cobertura-navegador.mjs` | Cobertura de la web en las suites de navegador (scripts/e2e-web.mjs, scripts/e2e-v6-web.mjs y scripts/e2e-web-gestion.mjs), solo con PRUEBAS_COBERTURA=1. |
| `scripts/lib/fixtures.mjs` | Utilidades compartidas por las suites de integración. |
| `scripts/movil/construir-apk.mjs` | Genera el APK de la app móvil (Android) en esta PC, sin Expo Go ni cuenta de Expo. |
| `scripts/movil/instalar-herramientas-android.ps1` | Instala Java 17 y el Android SDK que necesita `npm run mobile:apk`. powershell -ExecutionPolicy Bypass -File scripts/movil/instalar-herramientas-android.ps1 powershell -ExecutionPolicy Bypass -File scripts/movil/instalar-herramientas-android.ps1 -ConEmulador Todo queda en %LOCALAPPDATA%\Android (jdk-17 y Sdk), unos 4 GB; con -ConEmulador, unos 2 GB más. No pide permisos de administrador |
| `scripts/pruebas/capturar-reportes.mjs` | Fotografía los reportes HTML de cada herramienta para el capítulo de control de calidad (Investigación §6). Navegador sin ventana: no interfiere con lo que el usuario esté haciendo. |
| `scripts/pruebas/cobertura-gancho.cjs` | Se carga con `node --require` en la API instrumentada (scripts/pruebas/cobertura.mjs). |
| `scripts/pruebas/cobertura.mjs` | Cobertura real de las pruebas que ejercitan Afinia desde fuera (Investigación §3.7). |
| `scripts/pruebas/entorno.mjs` | Entorno aislado de pruebas de Afinia (Investigación de herramientas, §4). |
| `scripts/pruebas/jest.mjs` | Jest + SuperTest con cobertura (Investigación §3.1). |
| `scripts/pruebas/k6.mjs` | Grafana k6 contra el entorno aislado (Investigación §3.5). |
| `scripts/pruebas/newman.mjs` | Postman + Newman contra el entorno aislado (Investigación §3.2). |
| `scripts/pruebas/postman-coleccion.mjs` | Genera la colección de Postman de Afinia y su entorno de pruebas (Investigación §3.2: apoyo exploratorio y documental de la API). |
| `scripts/pruebas/r2-simulado.mjs` | Simulador mínimo de Cloudflare R2 (API S3) para probar sin cuenta ni internet. |
| `scripts/pruebas/resumen-regresion.mjs` |  |
| `scripts/pruebas/seguridad.mjs` | Pruebas de seguridad de Afinia (capítulo III, sección 3.4). |
| `scripts/pruebas/sonar.mjs` | SonarQube Community Build: análisis estático + cobertura de Jest (Investigación §3.7). |
| `scripts/pruebas/zap.mjs` | OWASP ZAP contra el entorno aislado (Investigación §3.6). |
| `scripts/v7/impacto-d04.cjs` | V7.1 §6.2 · Informe de impacto de D04 antes de un recálculo autorizado. |
| `scripts/zap/run-zap.mjs` | Escaneo de seguridad de la API con OWASP ZAP (V2 §79.6, BATCH 16). |

## Infraestructura como archivos

### `Dockerfile`

```dockerfile
# Imagen de la API de Afinia. Sirve igual en Railway o en un servidor propio.
FROM node:22-bookworm-slim AS compilar
WORKDIR /app
COPY package.json package-lock.json ./
COPY shared/package.json shared/
COPY api/package.json api/
RUN npm ci --workspace shared --workspace api --include-workspace-root=false
COPY shared shared
COPY api api
RUN npm run build --workspace shared && npm run build --workspace api

FROM node:22-bookworm-slim
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
COPY shared/package.json shared/
COPY api/package.json api/
RUN npm ci --omit=dev --workspace shared --workspace api --include-workspace-root=false && npm cache clean --force
COPY --from=compilar /app/shared/dist shared/dist
COPY --from=compilar /app/api/dist api/dist
RUN mkdir -p api/uploads && chown -R node:node api
USER node
WORKDIR /app/api
EXPOSE 3010
CMD ["node", "dist/main"]
```

### `railway.json`

```json
{
  "$schema": "https://railway.com/railway.schema.json",
  "build": { "builder": "DOCKERFILE", "dockerfilePath": "Dockerfile" },
  "deploy": {
    "preDeployCommand": "npm run migration:run:prod",
    "healthcheckPath": "/api/health",
    "healthcheckTimeout": 120,
    "restartPolicyType": "ON_FAILURE",
    "restartPolicyMaxRetries": 5
  }
}
```

### `docker/docker-compose.yml`

```yaml
services:
  postgres:
    image: postgres:16-alpine
    container_name: perfil_postgres
    restart: unless-stopped
    environment:
      POSTGRES_USER: ${POSTGRES_USER:-perfil_user}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:-perfil_pass}
      POSTGRES_DB: ${POSTGRES_DB:-perfil_estudiantil}
    ports:
      - "${POSTGRES_PORT:-5432}:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER:-perfil_user} -d ${POSTGRES_DB:-perfil_estudiantil}"]
      interval: 10s
      timeout: 5s
      retries: 5

  # Opcional: buzón de pruebas para ver los correos con su diseño real sin
  # enviarlos a nadie. No arranca con db:up; se levanta con npm run mail:preview
  # y se abre en http://localhost:8025 (ver docs/CORREO_REAL.md).
  mailpit:
    image: axllent/mailpit:latest
    container_name: perfil_mailpit
    profiles: ["correo"]
    restart: unless-stopped
    ports:
      - "1025:1025"
      - "8025:8025"

volumes:
  pgdata:
    name: perfil_pgdata
```

### `.github/workflows/ci.yml`

```yaml
name: Comprobaciones
on:
  push:
    branches: [main, 'feature/**']
  pull_request:

jobs:
  compilar-y-probar:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci
      - run: npm run shared:build
      - run: npm run api:build
      - run: npm run test:unit --workspace api
      - run: npm ci --prefix web
      - run: npx tsc --noEmit -p web
      - run: npm run build --prefix web
      - run: npm ci --prefix mobile
      - run: npx tsc --noEmit -p mobile
```

### `playwright.config.ts`

```ts
/**
 * Playwright Test — E2E web en Chromium, Firefox y WebKit (Investigación §3.3).
 *
 * Corre contra el entorno aislado (scripts/pruebas/entorno.mjs): web en :5180 y
 * API en :3020 sobre la base afinia_test. Las capturas de cada paso quedan en
 * pruebas/03-playwright/capturas/<navegador>/ y el reporte HTML en
 * pruebas/03-playwright/reporte.
 */
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './pruebas-e2e',
  outputDir: './pruebas/03-playwright/resultados',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  reporter: [
    ['list'],
    ['html', { outputFolder: './pruebas/03-playwright/reporte', open: 'never' }],
    ['json', { outputFile: './pruebas/03-playwright/resultados.json' }],
  ],
  use: {
    baseURL: process.env.WEB_URL ?? 'http://localhost:5180',
    headless: true,
    viewport: { width: 1366, height: 860 },
    locale: 'es-BO',
    timezoneId: 'America/La_Paz',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 860 } } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport: { width: 1366, height: 860 } } },
    { name: 'webkit', use: { ...devices['Desktop Safari'], viewport: { width: 1366, height: 860 } } },
  ],
});
```

### `sonar-project.properties`

```properties
# Análisis de calidad interna con SonarQube (V2 §79.9).
#
# Uso, con un servidor SonarQube local en Docker:
#   docker run -d --name sonarqube -p 9000:9000 sonarqube:community
#   (crear un token en http://localhost:9000)
#   docker run --rm -e SONAR_HOST_URL=http://host.docker.internal:9000 \
#     -e SONAR_TOKEN=<token> -v "$PWD:/usr/src" sonarsource/sonar-scanner-cli
#
# No se persigue 100 % de cobertura (§79.9): interesan bugs, vulnerabilidades,
# código duplicado y olores en la lógica de negocio.
sonar.projectKey=afinia
sonar.projectName=Afinia
sonar.sourceEncoding=UTF-8
sonar.sources=api/src,web/src,mobile/src,shared/src
sonar.tests=api/test,scripts
sonar.test.inclusions=api/test/**/*.ts,scripts/e2e-*.mjs
sonar.exclusions=**/node_modules/**,**/dist/**,**/dist-e2e/**,api/src/database/migrations/**,api/src/database/seeds/**
sonar.javascript.lcov.reportPaths=api/coverage/lcov.info
```

### `api/jest.config.js`

```js
/**
 * Jest + SuperTest (Investigación de herramientas de pruebas, §3.1).
 *
 * - `test/jest/unit`: reglas de negocio puras (sin base de datos).
 * - `test/jest/api`: la aplicación NestJS real, levantada en memoria contra la
 *   base aislada `afinia_test` (ver scripts/pruebas/entorno.mjs), y probada
 *   con SuperTest: status, cuerpo y efectos en la base.
 *
 * Evidencia: reporte HTML en pruebas/02-jest-supertest/reporte y cobertura en
 * api/coverage (lcov para SonarQube) y pruebas/02-jest-supertest/cobertura.
 */
const path = require('path');
const EVIDENCIA = path.join(__dirname, '..', 'pruebas', '02-jest-supertest');

module.exports = {
  rootDir: __dirname,
  testMatch: ['<rootDir>/test/jest/**/*.spec.ts'],
  transform: {
    '^.+\\.ts$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.json', diagnostics: false, isolatedModules: true }],
  },
  moduleFileExtensions: ['ts', 'js', 'json'],
  setupFiles: ['<rootDir>/test/jest/entorno.ts'],
  testEnvironment: 'node',
  testTimeout: 60000,
  maxWorkers: 1,
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/main.ts',
    '!src/load-env.ts',
    '!src/database/migrations/**',
    '!src/database/seeds/**',
    '!src/**/*.module.ts',
  ],
  coverageDirectory: '<rootDir>/coverage',
  // `json` (coverage-final.json): estructura completa de Istanbul, que
  // scripts/pruebas/cobertura.mjs completa con la cobertura de las demás pruebas.
  coverageReporters: ['lcov', 'text-summary', 'json-summary', 'json'],
  reporters: [
    'default',
    ['jest-html-reporters', {
      publicPath: path.join(EVIDENCIA, 'reporte'),
      filename: 'reporte-jest.html',
      pageTitle: 'Afinia · Jest + SuperTest',
      expand: true,
      inlineSource: true,
    }],
  ],
};
```

### `api/jest.seguridad.config.js`

```js
/**
 * Pruebas de seguridad (capítulo III, sección 3.4).
 *
 * Configuración aparte de `jest.config.js` para que la batería funcional
 * (test/jest) no cambie: estas suites se ejecutan con
 * `npm run pruebas:seguridad`, que además levanta la API con el perfil de
 * producción para las pruebas HTTP y reúne npm audit y Gitleaks.
 *
 * - test/seguridad/reglas.spec.ts: reglas puras (contraseñas, arranque seguro, SSRF).
 * - test/seguridad/api.spec.ts: la API real en memoria contra `afinia_test`.
 * - test/seguridad/http.spec.ts: la API arrancada como en producción
 *   (SEGURIDAD_API_URL): cabeceras, CORS, cookies, errores y límites.
 *
 * Evidencia: pruebas/11-seguridad (reporte HTML y salida de consola).
 */
const path = require('path');
const EVIDENCIA = path.join(__dirname, '..', 'pruebas', '11-seguridad');

module.exports = {
  rootDir: __dirname,
  testMatch: ['<rootDir>/test/seguridad/**/*.spec.ts'],
  transform: {
    '^.+\\.ts$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.json', diagnostics: false, isolatedModules: true }],
  },
  moduleFileExtensions: ['ts', 'js', 'json'],
  setupFiles: ['<rootDir>/test/jest/entorno.ts', '<rootDir>/test/seguridad/entorno.ts'],
  testEnvironment: 'node',
  testTimeout: 90000,
  maxWorkers: 1,
  reporters: [
    'default',
    ['jest-html-reporters', {
      publicPath: path.join(EVIDENCIA, 'reporte'),
      filename: 'reporte-seguridad.html',
      pageTitle: 'Afinia · Pruebas de seguridad',
      expand: true,
      inlineSource: true,
    }],
  ],
};
```

### `api/nest-cli.json`

```json
{
  "$schema": "https://json.schemastore.org/nest-cli",
  "collection": "@nestjs/schematics",
  "sourceRoot": "src",
  "compilerOptions": {
    "deleteOutDir": true
  }
}
```

### `api/tsconfig.json`

```json
{
  "compilerOptions": {
    "module": "commonjs",
    "target": "ES2021",
    "declaration": true,
    "removeComments": true,
    "emitDecoratorMetadata": true,
    "experimentalDecorators": true,
    "allowSyntheticDefaultImports": true,
    "sourceMap": true,
    "rootDir": "./src",
    "outDir": "./dist",
    "incremental": true,
    "tsBuildInfoFile": "./dist/.tsbuildinfo",
    "skipLibCheck": true,
    "strictNullChecks": true,
    "noImplicitAny": false,
    "strictBindCallApply": false,
    "forceConsistentCasingInFileNames": true,
    "noFallthroughCasesInSwitch": false,
    "esModuleInterop": true
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist"]
}
```

### `web/vite.config.ts`

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Cloudflare Pages define CF_PAGES: sin la URL de la API, la web publicada
// apuntaría a localhost y nadie podría entrar. Mejor que falle la publicación.
if (process.env.CF_PAGES && !process.env.VITE_API_URL) {
  throw new Error('Defina VITE_API_URL en Cloudflare Pages (ej.: https://api.tudominio.com/api).');
}

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
});
```

### `mobile/app.json`

```json
{
  "expo": {
    "name": "Perfil Estudiantil",
    "slug": "perfil-estudiantil",
    "version": "0.1.0",
    "orientation": "portrait",
    "userInterfaceStyle": "light",
    "scheme": "perfil",
    "splash": {
      "backgroundColor": "#6b1220"
    },
    "assetBundlePatterns": [
      "**/*"
    ],
    "ios": {
      "supportsTablet": true
    },
    "android": {
      "package": "com.afinia.app",
      "adaptiveIcon": {
        "backgroundColor": "#6b1220"
      }
    },
    "extra": {
      "apiUrl": "http://localhost:3010/api"
    },
    "plugins": [
      "expo-font",
      [
        "expo-camera",
        {
          "cameraPermission": "Afinia usa la cámara solo para leer el código QR del perfil compartible de otra persona.",
          "recordAudioAndroid": false
        }
      ]
    ]
  }
}
```

### `mobile/eas.json`

```json
{
  "cli": { "appVersionSource": "local" },
  "build": {
    "preview": {
      "distribution": "internal",
      "android": { "buildType": "apk" },
      "env": { "EXPO_PUBLIC_API_URL": "https://api.TU-DOMINIO.com/api" }
    },
    "production": {
      "android": { "buildType": "apk" },
      "env": { "EXPO_PUBLIC_API_URL": "https://api.TU-DOMINIO.com/api" }
    }
  }
}
```

### `api/src/database/data-source.ts`

```ts
import 'reflect-metadata';
import { join } from 'node:path';
import * as dotenv from 'dotenv';
import { DataSource } from 'typeorm';
import { databaseConnection } from '../config/database-connection';

dotenv.config({ path: join(__dirname, '..', '..', '..', '.env') });

export const AppDataSource = new DataSource({
  type: 'postgres',
  ...databaseConnection((clave) => process.env[clave]),
  entities: [join(__dirname, '..', 'entities', '*.entity.{ts,js}')],
  migrations: [join(__dirname, 'migrations', '*.{ts,js}')],
  synchronize: false,
});
```

