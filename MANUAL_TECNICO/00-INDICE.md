# Afinia — Referencia técnica exhaustiva

Esta carpeta es la segunda mitad del manual técnico. Las dos partes se complementan:

| Documento | Qué responde |
|---|---|
| [`../AFINIA_MANUAL_TECNICO_COMPLETO.md`](../AFINIA_MANUAL_TECNICO_COMPLETO.md) | **Cómo y por qué funciona** el sistema. Arquitectura, flujos de punta a punta, los motores con sus fórmulas, seguridad, despliegue. Se lee de corrido |
| Esta carpeta | **Inventario completo de cada pieza**: cada ruta, cada validación, cada columna de cada tabla, cada migración, cada método de cada servicio, cada pantalla, cada variable de entorno, cada prueba y la traza de cada acción hasta la base de datos. Se consulta |

## Cómo se produjo

- La carpeta la genera [`scripts/docs/generar-referencia-tecnica.cjs`](../scripts/docs/generar-referencia-tecnica.cjs), que lee el código con el **compilador de TypeScript** (árbol de sintaxis, no búsquedas de texto). Por eso los números son exactos y nada queda afuera.
- Las descripciones son la **documentación escrita en el propio código**.
- Además, por cada método de servicio se analiza el cuerpo y se lista lo que hace de verdad:
  - los **errores** que lanza, con su código HTTP y mensaje;
  - las **entidades y tablas** que lee o escribe;
  - el **SQL** escrito a mano;
  - las **transacciones y bloqueos**;
  - los eventos de **auditoría**;
  - las **notificaciones**;
  - los **servicios** que usa.

  Así quedan cubiertos también los métodos sin comentario.

**Para mantenerla al día**, después de cambiar el código:

```bash
node scripts/docs/generar-referencia-tecnica.cjs
```

## Cifras del sistema (rama `feature/afinia-v7-cierre-final`)

| | Cantidad |
|---|---|
| Rutas HTTP registradas | 313 en 35 controladores (incluye las 3 retiradas que responden 410: chat y registros verificables propios) |
| Contratos de entrada (DTO) | 112 |
| Tablas (entidades) | 92 |
| Migraciones | 86 |
| Métodos de servicio documentados | 1.318 |
| Pantallas web | 54 archivos en `web/src/pages` |
| Pantallas móviles | 19 archivos en `mobile/src/screens` |
| Variables de entorno | 110 |
| Casos y comprobaciones de prueba con título | 3.303 |

## Partes

| Parte | Contenido |
|---|---|
| [01 · Rutas de la API](01-API-RUTAS.md) | Cada ruta: método, camino, quién puede llamarla, entrada (cuerpo, consulta, parámetros, archivo), límite de peticiones, qué método de servicio ejecuta y qué hace |
| [02 · DTO y validaciones](02-API-DTO-VALIDACIONES.md) | Cada campo que acepta la API: tipo, si es obligatorio, reglas de `class-validator`, conversiones y mensajes |
| [03 · Tablas](03-BASE-DE-DATOS-TABLAS.md) | Cada tabla: columnas con tipo SQL, nulo, valor por omisión, enum, longitud, índices, relaciones con `onDelete` y significado de cada columna |
| [04 · Migraciones](04-BASE-DE-DATOS-MIGRACIONES.md) | Las 86 migraciones en orden: propósito, tablas creadas, columnas añadidas, índices y tipos, cambios de datos y si son destructivas |
| [05a · Servicios: núcleo e identidad](05a-SERVICIOS-NUCLEO-E-IDENTIDAD.md) | Configuración, común, autenticación, identidad, usuarios, padrón, acceso y autonomía, auditoría, correo, almacenamiento, salud, ayuda, base de datos y semillas |
| [05b · Servicios: actividades y credenciales](05b-SERVICIOS-ACTIVIDADES-Y-CREDENCIALES.md) | Actividades, constancias y certificado institucional, certificados externos, evidencias, **motor de validación** (forense, firmas, antifraude, comprobador de enlaces) y registros verificables retirados |
| [05c · Servicios: perfil, proyectos y motores](05c-SERVICIOS-PROYECTOS-PERFIL-Y-MOTORES.md) | Perfiles, orientación, proyectos e inspector de GitHub, retroalimentación, **motor de afinidad**, tecnologías respaldadas, trayectoria y PDF, **motor de recomendaciones** |
| [05d · Servicios: colaboración, gamificación y reportes](05d-SERVICIOS-COLABORACION-GAMIFICACION-REPORTES.md) | Perfil público y QR, contactos, equipos y postulaciones, gamificación, biblioteca, catálogos y clasificador, analítica e Inicios, notificaciones, IA |
| [06 · Paquete compartido](06-PAQUETE-COMPARTIDO.md) | Cada enumeración con sus valores y significado, máquinas de estado, constantes de los motores y funciones de reglas comunes |
| [07 · Cliente web](07-CLIENTE-WEB.md) | Mapa de rutas, menú por rol, cada función de la capa de servicios con su endpoint, infraestructura (sesión, caché de vistas, filtros en URL), componentes y cada pantalla con lo que llama |
| [08 · Aplicación móvil](08-APLICACION-MOVIL.md) | Navegación, servicios con endpoints, infraestructura (SecureStore, QR) y cada pantalla |
| [09 · Variables de entorno](09-VARIABLES-DE-ENTORNO.md) | Cada variable: para qué sirve, ejemplo y la línea de código que la lee, con su valor por omisión |
| [10 · Pruebas](10-PRUEBAS.md) | Cada suite (unitarias, Jest, seguridad, Playwright, e2e propias) y el título de cada caso |
| [11 · Scripts e infraestructura](11-SCRIPTS-E-INFRAESTRUCTURA.md) | Scripts npm de cada paquete, dependencias con versión, archivos de `scripts/`, Dockerfile, Railway, Compose, CI, configuraciones |
| [12 · Trazas de punta a punta](12-TRAZAS-DE-PUNTA-A-PUNTA.md) | Para cada función del cliente web y móvil: qué pantallas la usan → endpoint → controlador y rol → método de servicio → **tablas que toca**, siguiendo llamadas internas y puertos hasta 5 niveles |

## Cómo seguir una funcionalidad completa

Ejemplo: «el responsable cierra la asistencia de una actividad».

1. **Parte 7:** la pantalla `ActivityManager` usa `activitiesService.closeAttendance`.
2. **Parte 12:** esa función llama a `POST /activities/:id/attendance/close`, que atiende `ActivitiesController.closeAttendance` para Docente, Dirección, Sociedad y Administración.
3. **Parte 5b:** `ActivitiesService.closeAttendance` hace lo siguiente:
   - devuelve **403** si quien llama es Administración, y **409 `ATTENDANCE_NOT_FINISHED`** si la actividad no terminó;
   - guarda la actividad con la lista cerrada;
   - audita `ATTENDANCE_CLOSED`;
   - entrega el certificado general.
4. **Parte 12:** las tablas alcanzadas incluyen `activities`, `activity_registrations`, `internal_constancies`, `affinity_results`, `affinity_contributions`, `affinity_snapshots`, `recommendations`, `student_points` y `audit_events`.
5. **Parte 3:** el significado de cada columna de esas tablas.
6. **Manual principal §10.4 y §11:** por qué ocurre cada paso.

## Limitaciones de la extracción automática

- Las tablas de la Parte 12 se deducen de los repositorios inyectados, `getRepository`, `manager.*` y el SQL escrito a mano. Una consulta armada dinámicamente puede no aparecer.
- Cinco llamadas del padrón arman su ruta en tiempo de ejecución (`/imports/students|teachers/…`) y no se emparejan solas; están en la Parte 1 bajo `/api/imports`.
- La columna «Acceso» refleja la guarda de roles. El **alcance** dentro de cada servicio (propietario, semestres del docente, responsable, visibilidad) está en la descripción y en los errores de cada método (Parte 5) y en el manual principal §6.
