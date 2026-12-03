# Parte 1 · Catálogo completo de rutas de la API

Generado del código de `api/src` con el compilador de TypeScript (decoradores `@Controller`, `@Get/@Post/@Patch/@Put/@Delete`, `@Roles`, `@Public`, `@Throttle`, `@Body/@Query/@Param`).

- Controladores registrados en algún módulo: **35** · rutas registradas: **313**.
- Prefijo global `/api`. Sin `@Public` toda ruta exige un JWT válido (guard global `JwtAuthGuard`); `@Roles` lo restringe a esos roles (`RolesGuard`). Además, cada servicio aplica su alcance (propiedad, semestres, responsable, visibilidad).
- «Entrada» lista el cuerpo (`Body`), la consulta (`Query`), los parámetros de ruta (`Param`) y archivos (`UploadedFile`); los DTO están detallados en la Parte 2.
- «Llama a» es el método de servicio que ejecuta la ruta (detallado en la Parte 5).

Controladores presentes en el código pero **no registrados** (no exponen rutas): `CredentialsController` (api/src/verifiable-credentials/credentials.controller.ts), `PublicCredentialsController` (api/src/verifiable-credentials/public-credentials.controller.ts).

## Índice

- [`/api/approval-policies` — ApprovalPoliciesController](#apiapproval-policies--approvalpoliciescontroller) (6)
- [`/api/activities` — ActivitiesController](#apiactivities--activitiescontroller) (28)
- [`/api/affinity` — AffinityController](#apiaffinity--affinitycontroller) (11)
- [`/api/ai` — AiController](#apiai--aicontroller) (4)
- [`/api/audit` — AuditController](#apiaudit--auditcontroller) (3)
- [`/api/auth` — AuthController](#apiauth--authcontroller) (6)
- [`/api/` — CatalogsController](#api--catalogscontroller) (21)
- [`/api/certificates/external` — CertificatesController](#apicertificatesexternal--certificatescontroller) (7)
- [`/api/` — CollaborationController](#api--collaborationcontroller) (36)
- [`/api/constancies/internal` — ConstanciesController](#apiconstanciesinternal--constanciescontroller) (8)
- [`/api/evidences` — EvidencesController](#apievidences--evidencescontroller) (3)
- [`/api/gamification` — GamificationExtrasController](#apigamification--gamificationextrascontroller) (16)
- [`/api/` — GamificationController](#api--gamificationcontroller) (7)
- [`/api/health` — HealthController](#apihealth--healthcontroller) (1)
- [`/api/help` — HelpController](#apihelp--helpcontroller) (1)
- [`/api/activation` — ActivationController](#apiactivation--activationcontroller) (5)
- [`/api/imports` — ImportsController](#apiimports--importscontroller) (10)
- [`/api/library` — LibraryController](#apilibrary--librarycontroller) (4)
- [`/api/mail` — MailController](#apimail--mailcontroller) (3)
- [`/api/notifications` — NotificationsController](#apinotifications--notificationscontroller) (5)
- [`/api/onboarding` — OnboardingController](#apionboarding--onboardingcontroller) (5)
- [`/api/profiles` — ProfilesController](#apiprofiles--profilescontroller) (27)
- [`/api/projects/:projectId/feedback` — ProjectFeedbackController](#apiprojectsprojectidfeedback--projectfeedbackcontroller) (4)
- [`/api/projects` — ProjectGalleryController](#apiprojects--projectgallerycontroller) (6)
- [`/api/` — ProjectsAdminController](#api--projectsadmincontroller) (3)
- [`/api/projects` — ProjectsController](#apiprojects--projectscontroller) (32)
- [`/api/recommendations` — RecommendationsController](#apirecommendations--recommendationscontroller) (5)
- [`/api/reports` — ReportsController](#apireports--reportscontroller) (19)
- [`/api/roles` — RolesController](#apiroles--rolescontroller) (1)
- [`/api/files` — FilesController](#apifiles--filescontroller) (1)
- [`/api/uploads` — UploadsController](#apiuploads--uploadscontroller) (2)
- [`/api/users` — UsersController](#apiusers--userscontroller) (9)
- [`/api/validation` — ValidationController](#apivalidation--validationcontroller) (7)
- [`/api/verified-emails` — VerifiedEmailsController](#apiverified-emails--verifiedemailscontroller) (5)
- [`/api/` — RetiredCredentialsController](#api--retiredcredentialscontroller) (2)

## /api/approval-policies — ApprovalPoliciesController

Archivo: `api/src/access/approval-policies.controller.ts`

> V5 §9.2: autonomía docente (excepciones de revisión por módulo).

| Método | Ruta | Acceso | Entrada | Llama a | Qué hace |
|---|---|---|---|---|---|
| GET | `/api/approval-policies/me` | TEACHER |  | `policies.mias` | Qué publico u otorgo sin revisión (REQUIRE_REVIEW por defecto). |
| GET | `/api/approval-policies` | CAREER_DIRECTOR, ADMIN | `Query(includeRevoked): string`<br>`Query(status): string` | `policies.list` | Excepciones concedidas por Dirección. |
| GET | `/api/approval-policies/teachers` | CAREER_DIRECTOR, ADMIN |  | `policies.docentes` | Docentes activos y sus semestres, para conceder una excepción. |
| GET | `/api/approval-policies/direct-actions` | CAREER_DIRECTOR, ADMIN | `Query(teacherUserId): string` | `policies.historialDirecto` | Historial de lo publicado u otorgado con una excepción. |
| POST | `/api/approval-policies` | CAREER_DIRECTOR | `Body: GrantPolicyDto` | `policies.grant` | Conceder a un docente publicar recursos u otorgar puntos sin revisión. |
| POST | `/api/approval-policies/:id/revoke` | CAREER_DIRECTOR | `Param(id, ParseUUIDPipe): string`<br>`Body: RevokePolicyDto` | `policies.revoke` | Revocar una excepción: afecta lo que venga, no lo ya hecho.<br>HTTP 200 |

## /api/activities — ActivitiesController

Archivo: `api/src/activities/activities.controller.ts`

| Método | Ruta | Acceso | Entrada | Llama a | Qué hace |
|---|---|---|---|---|---|
| POST | `/api/activities` | TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `Body: CreateActivityDto` | `activitiesService.create` | Crear actividad. El director de carrera publica las académicas; la sociedad científica, las extracurriculares. |
| GET | `/api/activities` | Cualquier rol con sesión | `Query: QueryActivitiesDto` | `activitiesService.findPage`<br>`activitiesService.findAll` | Listar actividades. Filtros opcionales por categoría, área, modalidad y fecha (RF8), más tipo y estado. |
| GET | `/api/activities/managed` | TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `Query: QueryManagedActivitiesDto` | `activitiesService.findManagedBy` | Actividades que el usuario gestiona, incluidos sus borradores. |
| GET | `/api/activities/my-scope` | TEACHER |  | `activitiesService.myScope` | Semestres a los que el docente puede dirigir actividades (V2 §28). |
| GET | `/api/activities/responsibles` | Cualquier rol con sesión | `Query(q)` | `activitiesService.responsablesPublicados` | Responsables de actividades publicadas, para filtrar (V5-02). |
| PUT | `/api/activities/:id/favorite` | Cualquier rol con sesión | `Param(id, ParseUUIDPipe): string` | `activitiesService.setFavorite` | Marcar una actividad como favorita (V5-01). No recomienda ni reserva lugar. |
| DELETE | `/api/activities/:id/favorite` | Cualquier rol con sesión | `Param(id, ParseUUIDPipe): string` | `activitiesService.setFavorite` | Quitar una actividad de favoritas (V5-01). |
| GET | `/api/activities/people` | TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `Query(kind)`<br>`Query(type)`<br>`Query(q)` | `activitiesService.candidatos` | Candidatos para responsables o contactos (V3.2 §16–§17). |
| GET | `/api/activities/reviews/pending` | CAREER_DIRECTOR |  | `activitiesService.pendingReviews` | Actividades de Docentes y Sociedad que esperan la decisión de Dirección (V2 §27). |
| GET | `/api/activities/my-registrations` | STUDENT |  | `activitiesService.findMyRegistrations` | Actividades del estudiante con su estado de participación. |
| GET | `/api/activities/:id` | Cualquier rol con sesión | `Param(id, ParseUUIDPipe): string` | `activitiesService.findOneForStudent`<br>`activitiesService.findOneForStaff` | Detalle de una actividad; el estudiante recibe además su propio estado. |
| PATCH | `/api/activities/:id` | TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `Param(id, ParseUUIDPipe): string`<br>`Body: UpdateActivityDto` | `activitiesService.update` | Editar la actividad o cambiar su estado (publicar, abrir, cerrar…). |
| DELETE | `/api/activities/:id` | TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `Param(id, ParseUUIDPipe): string` | `activitiesService.deleteDraft` | Borrar un borrador propio sin historia (V5-06). Lo publicado no se borra: se cancela.<br>HTTP 204 |
| POST | `/api/activities/:id/duplicate` | TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `Param(id, ParseUUIDPipe): string` | `activitiesService.duplicate` | Duplicar una actividad como borrador nuevo, sin fechas ni participantes (V4.1 §4.6). |
| POST | `/api/activities/:id/submit` | TEACHER, SCIENTIFIC_SOCIETY, ADMIN | `Param(id, ParseUUIDPipe): string`<br>`Body: SubmitActivityDto` | `activitiesService.submitForReview` | Enviar a revisión de Dirección (V2 §27.3).<br>HTTP 200 |
| POST | `/api/activities/:id/cancel-submission` | TEACHER, SCIENTIFIC_SOCIETY, ADMIN | `Param(id, ParseUUIDPipe): string` | `activitiesService.cancelSubmission` | Retirar el envío a revisión antes de la decisión de Dirección (V3.2 §23.1).<br>HTTP 200 |
| POST | `/api/activities/:id/review` | CAREER_DIRECTOR | `Param(id, ParseUUIDPipe): string`<br>`Body: ReviewActivityDto` | `activitiesService.review` | Aprobar, observar o rechazar una actividad enviada (V2 §27.3).<br>HTTP 200 |
| GET | `/api/activities/:id/reviews` | TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `Param(id, ParseUUIDPipe): string` | `activitiesService.reviewHistory` | Historia de la revisión de una actividad. |
| POST | `/api/activities/:id/register-interest` | STUDENT | `Param(id, ParseUUIDPipe): string` | `activitiesService.registerInterest` | El estudiante manifiesta interés en la actividad. |
| POST | `/api/activities/:id/cancel-registration` | STUDENT | `Param(id, ParseUUIDPipe): string` | `activitiesService.cancelRegistration` | Darse de baja de una actividad (§23). |
| POST | `/api/activities/:id/register` | STUDENT | `Param(id, ParseUUIDPipe): string` | `activitiesService.register` | El estudiante se inscribe (crea una solicitud pendiente de aprobación). |
| PATCH | `/api/activities/:id/confirm-participation` | TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `Param(id, ParseUUIDPipe): string`<br>`Body: ConfirmParticipationDto` | `activitiesService.confirmParticipation` | Admitir o rechazar una solicitud, o registrar la asistencia. Solo el responsable de la actividad (RF10, V5 §6).<br>HTTP 200 |
| POST | `/api/activities/:id/attendance/close` | TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `Param(id, ParseUUIDPipe): string` | `activitiesService.closeAttendance` | Cerrar el acta de asistencia de una actividad terminada (V4.1 §5).<br>HTTP 200 |
| POST | `/api/activities/:id/participation-correction` | CAREER_DIRECTOR, ADMIN | `Param(id, ParseUUIDPipe): string`<br>`Body: CorrectParticipationDto` | `activitiesService.correctParticipation` | Corrección excepcional de una participación, con motivo y reconciliación (V4.1 §5).<br>HTTP 200 |
| GET | `/api/activities/:id/participants` | TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `Param(id, ParseUUIDPipe): string` | `activitiesService.getParticipants` | Participantes de la actividad, para el responsable. |
| GET | `/api/activities/:id/validation-reference` | TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `Param(id, ParseUUIDPipe): string` | `activitiesService.getValidationReference` | Referencia de validación de una oportunidad externa (V3 §17). |
| PUT | `/api/activities/:id/validation-reference` | TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `Param(id, ParseUUIDPipe): string`<br>`Body: SaveValidationReferenceDto` | `activitiesService.saveValidationReference` | Registra la referencia de validación (V3 §17): curso esperado, patrón del código, ejemplo. |
| PUT | `/api/activities/:id/validation-reference/model` | TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `Param(id, ParseUUIDPipe): string`<br>`Body: UpdateReferenceModelDto` | `activitiesService.actualizarModeloDeReferencia` | V7.1 D03 · Adjuntar/actualizar certificado modelo (solo Dirección). |

## /api/affinity — AffinityController

Archivo: `api/src/affinity-recalc/affinity.controller.ts`

> Consulta de afinidades academicas (RF17).
> 
> El estudiante consulta las suyas. Los roles institucionales consultan las de
> un estudiante solo dentro de su alcance academico: el control lo aplica
> TeacherScopeService, que es la unica fuente de verdad de esa regla en todo el
> sistema (RN-23). Ocultar un boton no es autorizacion.

| Método | Ruta | Acceso | Entrada | Llama a | Qué hace |
|---|---|---|---|---|---|
| POST | `/api/affinity/recalculate/me` | STUDENT |  | `engine.resolveProfileIdByUser`<br>`engine.recalculate` | Recalcula la afinidad del estudiante autenticado.<br>HTTP 200 |
| POST | `/api/affinity/recalculate/:studentId` | TEACHER, CAREER_DIRECTOR, ADMIN | `Param(studentId, ParseUUIDPipe): string` | `teacherScope.assertCanAccessProfile`<br>`engine.recalculate` | Recalcula la afinidad de un estudiante de su alcance.<br>HTTP 200 |
| POST | `/api/affinity/recalculate-all` | ADMIN | `Query(all): string` | `backfill.run` | Recalcula la afinidad de todos los perfiles.<br>HTTP 200 |
| GET | `/api/affinity/me` | STUDENT |  | `engine.resolveProfileIdByUser`<br>`engine.getForProfile` | Areas de afinidad del estudiante autenticado. |
| GET | `/api/affinity/me/summary` | STUDENT |  | `engine.resolveProfileIdByUser`<br>`engine.getSummary` | Afinidades con estado, ranking y nivel relativo (RF17). |
| GET | `/api/affinity/me/areas/:areaId/breakdown` | STUDENT | `Param(areaId, ParseUUIDPipe): string` | `engine.resolveProfileIdByUser`<br>`engine.getBreakdown` | Por que el estudiante tiene esa afinidad con un area. |
| GET | `/api/affinity/me/history` | STUDENT | `Query(limit, new DefaultValuePipe(10), ParseIntPipe): number` | `engine.resolveProfileIdByUser`<br>`engine.getHistory` | Evolucion de las afinidades del estudiante (RF17). |
| GET | `/api/affinity/student/:studentId` | TEACHER, CAREER_DIRECTOR, ADMIN | `Param(studentId, ParseUUIDPipe): string` | `teacherScope.assertCanAccessProfile`<br>`engine.getForProfile` | Areas de afinidad de un estudiante de su alcance. |
| GET | `/api/affinity/student/:studentId/summary` | TEACHER, CAREER_DIRECTOR, ADMIN | `Param(studentId, ParseUUIDPipe): string` | `teacherScope.assertCanAccessProfile`<br>`engine.getSummary` | Afinidades con estado y ranking de un estudiante de su alcance. |
| GET | `/api/affinity/student/:studentId/areas/:areaId/breakdown` | TEACHER, CAREER_DIRECTOR, ADMIN | `Param(studentId, ParseUUIDPipe): string`<br>`Param(areaId, ParseUUIDPipe): string` | `teacherScope.assertCanAccessProfile`<br>`engine.getBreakdown` | Desglose de un area de un estudiante de su alcance. |
| GET | `/api/affinity/weights` | Cualquier rol con sesión |  | `engine.getWeights` | Ponderaciones vigentes del motor (RN-14). |

<details><summary>Notas completas de las rutas de AffinityController</summary>

**POST /api/affinity/recalculate-all** (`recalculateAll`)

> Recalcula el padron completo (§57, §131).
> 
> Hace falta cuando cambia una regla del motor y no un dato del estudiante:
> sin esto, quien no vuelva a entrar al sistema conservaria indefinidamente
> un puntaje calculado con la ponderacion anterior. Solo ADMIN: es una
> operacion sobre todos los perfiles de la carrera.

</details>

## /api/ai — AiController

Archivo: `api/src/ai/ai.controller.ts`

| Método | Ruta | Acceso | Entrada | Llama a | Qué hace |
|---|---|---|---|---|---|
| GET | `/api/ai/status` | Cualquier rol con sesión |  | `ai.status` | Si hay asistente de IA y qué tareas puede pedir el usuario (V2 §43) |
| POST | `/api/ai/suggestions` | Cualquier rol con sesión | `Body: AiSuggestionDto` | `ai.suggest` | Pide una sugerencia. No cambia nada hasta que la persona la guarde.<br>límite { default: AI_RATE_LIMIT } |
| POST | `/api/ai/runs/:id/accept` | Cualquier rol con sesión | `Param(id, ParseUUIDPipe): string` | `ai.accept` | Registra que la persona adoptó la sugerencia (§43.3) |
| GET | `/api/ai/runs` | ADMIN | `Query(limit): string` | `ai.recent` | Últimas ejecuciones, sin su contenido (soporte) |

## /api/audit — AuditController

Archivo: `api/src/audit/audit.controller.ts`

> Consulta de la bitacora. Solo el administrador: la auditoria contiene el
> rastro de acciones de terceros y no es informacion de trabajo ordinaria.

| Método | Ruta | Acceso | Entrada | Llama a | Qué hace |
|---|---|---|---|---|---|
| GET | `/api/audit/log` | ADMIN | `Query: FiltrosDeAuditoria` | `audit.listHuman` | Auditoría legible: actor, módulo, acción, fecha y resultado, con filtros y páginas (V3.2 §59). |
| GET | `/api/audit/log/catalog` | ADMIN |  | `audit.catalogoHumano` | Módulos, acciones y resultados para filtrar la auditoría. |
| GET | `/api/audit/events` | ADMIN | `Query(entityType): string`<br>`Query(entityId): string`<br>`Query(actorUserId): string`<br>`Query(eventType): string`<br>`Query(limit): string` | `audit.list` | Eventos de auditoría, filtrables por entidad, actor o tipo. |

## /api/auth — AuthController

Archivo: `api/src/auth/auth.controller.ts`

| Método | Ruta | Acceso | Entrada | Llama a | Qué hace |
|---|---|---|---|---|---|
| POST | `/api/auth/login` | Público | `Body: LoginDto` | `authService.login` | Iniciar sesión. Devuelve access token y refresh token.<br>límite { default: AUTH_RATE_LIMIT } · HTTP 200 |
| POST | `/api/auth/refresh` | Público | `Body: RefreshDto` | `authService.refresh` | Canjear el refresh token por un par nuevo.<br>límite { default: REFRESH_RATE_LIMIT } · HTTP 200 |
| POST | `/api/auth/logout` | Público | `Body: RefreshDto` | `authService.logout` | Cerrar la sesión actual revocando su refresh token.<br>HTTP 200 |
| DELETE | `/api/auth/sessions` | Cualquier rol con sesión |  | `authService.logoutAll` | Cerrar todas las sesiones del usuario. |
| GET | `/api/auth/sessions` | Cualquier rol con sesión |  | `authService.listSessions` | Sesiones abiertas del usuario. |
| GET | `/api/auth/me` | Cualquier rol con sesión |  | `authService.me` | Usuario de la sesión actual. |

## /api/(sin prefijo) — CatalogsController

Archivo: `api/src/catalogs/catalogs.controller.ts`

| Método | Ruta | Acceso | Entrada | Llama a | Qué hace |
|---|---|---|---|---|---|
| GET | `/api/activity-categories` | Cualquier rol con sesión | `Query(status): string` | `catalogsService.findActivityCategories` | Categorías de actividad vigentes. El administrador ve también las dadas de baja. |
| POST | `/api/activity-categories` | ADMIN | `Body: CreateActivityCategoryDto` | `catalogsService.createActivityCategory` | Registrar una categoría de actividad. |
| PATCH | `/api/activity-categories/:id` | ADMIN | `Param(id, ParseUUIDPipe): string`<br>`Body: UpdateActivityCategoryDto` | `catalogsService.updateActivityCategory` | Editar una categoría de actividad o cambiar su estado. |
| GET | `/api/activity-categories/:id/usage` | ADMIN | `Param(id, ParseUUIDPipe): string` | `catalogsService.countActivitiesByCategory` | Cuántas actividades usan la categoría. |
| GET | `/api/academic-areas` | Cualquier rol con sesión | `Query(status): string` | `catalogsService.findAreas` | Áreas académicas vigentes. El administrador ve también las inactivas. |
| POST | `/api/academic-areas` | ADMIN | `Body: CreateAcademicAreaDto` | `catalogsService.createArea` | Crea un área académica (nombre único normalizado). |
| POST | `/api/academic-areas/tag-analysis` | ADMIN | `Body: { tags?: string[]; exceptId?: string }` | `catalogsService.analyzeTags` | Riesgos de unas etiquetas antes de guardar un área (V3 §9.4).<br>HTTP 200 |
| PATCH | `/api/academic-areas/:id` | ADMIN | `Param(id, ParseUUIDPipe): string`<br>`Body: UpdateAcademicAreaDto` | `catalogsService.updateArea` | Editar un área académica o cambiar su estado. |
| GET | `/api/skills` | Cualquier rol con sesión | `Query(status): string` | `catalogsService.findSkills` | Habilidades vigentes. El administrador ve también las inactivas. |
| GET | `/api/skills/classify` | ADMIN | `Query(name)`<br>`Query(aliases)` | `catalogsService.classify` | Área sugerida para una tecnología (V3.2 §10.5). |
| POST | `/api/skills` | ADMIN | `Body: CreateSkillDto` | `catalogsService.createSkill` | Crea una habilidad con alias y áreas secundarias; valida el área con el sugeridor (V3.2 §10.5). |
| PATCH | `/api/skills/:id` | ADMIN | `Param(id, ParseUUIDPipe): string`<br>`Body: UpdateSkillDto` | `catalogsService.updateSkill` | Editar una habilidad o cambiar su estado. |
| GET | `/api/learning-resources` | Cualquier rol con sesión | `Query(includeInactive): string`<br>`Query(academicAreaId): string`<br>`Query(status): string` | `catalogsService.findLearningResources` | Recursos y cursos externos del catálogo controlado (§61). |
| GET | `/api/learning-resources/reviews/pending` | CAREER_DIRECTOR, ADMIN |  | `catalogsService.pendingLearningResources` | Recursos propuestos por docentes que esperan la revisión de Dirección (V4.1 §7, §9.4). |
| POST | `/api/learning-resources/:id/review` | CAREER_DIRECTOR, ADMIN | `Param(id, ParseUUIDPipe): string`<br>`Body: ReviewLearningResourceDto` | `catalogsService.reviewLearningResource` | Aprobar, observar o rechazar un recurso propuesto (V4.1 §7).<br>HTTP 200 |
| POST | `/api/learning-resources` | CAREER_DIRECTOR, ADMIN, TEACHER | `Body: CreateLearningResourceDto` | `catalogsService.createLearningResource` | Incorporar un recurso al catálogo (§61). Un docente lo propone para sus semestres y lo revisa Dirección (V4.1 §7). |
| PATCH | `/api/learning-resources/:id` | CAREER_DIRECTOR, ADMIN, TEACHER | `Param(id, ParseUUIDPipe): string`<br>`Body: UpdateLearningResourceDto` | `catalogsService.updateLearningResource` | Editar un recurso o retirarlo del catálogo. |
| GET | `/api/gamification-criteria/available` | ADMIN, CAREER_DIRECTOR, TEACHER, SCIENTIFIC_SOCIETY | `Query(trigger): string` | `catalogsService.availableParticipationCriteria` | Criterios vigentes de participación que una actividad puede elegir (V4.1 §9.2: sin puntos libres). |
| GET | `/api/gamification-criteria` | ADMIN, CAREER_DIRECTOR | `Query(includeInactive): string` | `catalogsService.findCriteria` | Criterios de gamificación administrados. Ningún módulo los consume todavía: el motor pertenece a una fase posterior. |
| POST | `/api/gamification-criteria` | ADMIN, CAREER_DIRECTOR | `Body: CreateGamificationCriterionDto` | `catalogsService.createCriterion` | Crea un criterio global de puntos. |
| PATCH | `/api/gamification-criteria/:id` | ADMIN, CAREER_DIRECTOR | `Param(id, ParseUUIDPipe): string`<br>`Body: UpdateGamificationCriterionDto` | `catalogsService.updateCriterion` | Actualiza un criterio global de puntos. |

## /api/certificates/external — CertificatesController

Archivo: `api/src/certificates/certificates.controller.ts` · Roles a nivel de clase: `STUDENT`

| Método | Ruta | Acceso | Entrada | Llama a | Qué hace |
|---|---|---|---|---|---|
| POST | `/api/certificates/external` | STUDENT | `Body: CreateExternalCertificateDto` | `certificatesService.create` | Registra un certificado externo con sus tecnologías (V2 §41). |
| GET | `/api/certificates/external/eligible-opportunities` | STUDENT |  | `certificatesService.eligibleOpportunities` | Oportunidades terminadas en las que ya puede adjuntar su credencial (V3 §15). |
| GET | `/api/certificates/external/my` | STUDENT |  | `certificatesService.findMine` | Certificados externos propios, con sus tecnologías. |
| PATCH | `/api/certificates/external/:id` | STUDENT | `Param(id, ParseUUIDPipe): string`<br>`Body: UpdateExternalCertificateDto` | `certificatesService.update` | Actualiza un certificado propio; se vuelve a validar. |
| POST | `/api/certificates/external/:id/manual-review` | STUDENT | `Param(id, ParseUUIDPipe): string`<br>`Body: RequestManualReviewDto` | `certificatesService.requestManualReview` | Pide a Dirección la revisión excepcional de una credencial histórica sin verificador (V3 §16).<br>HTTP 200 |
| POST | `/api/certificates/external/:id/check` | STUDENT | `Param(id, ParseUUIDPipe): string` | `certificatesService.check` | V7.1 §5.3 · «Comprobar información» de una credencial de una oportunidad con certificado modelo.<br>HTTP 200 |
| DELETE | `/api/certificates/external/:id` | STUDENT | `Param(id, ParseUUIDPipe): string` | `certificatesService.remove` | Elimina un certificado propio y su archivo.<br>HTTP 204 |

## /api/(sin prefijo) — CollaborationController

Archivo: `api/src/collaboration/collaboration.controller.ts`

| Método | Ruta | Acceso | Entrada | Llama a | Qué hace |
|---|---|---|---|---|---|
| GET | `/api/public/profiles/:slug` | Público | `Param(slug): string` | `publicProfiles.findBySlug` | Perfil compartible por su identificador público (§43). |
| GET | `/api/profiles/me/public-link` | STUDENT |  | `publicProfiles.myLink` | Enlace y código QR del perfil compartible propio (§43). |
| POST | `/api/profiles/me/public-link/rotate` | STUDENT |  | `publicProfiles.rotateSlug` | Cambia el identificador público (§43).<br>HTTP 200 |
| PUT | `/api/profiles/me/photo` | STUDENT | `Body: SetPhotoDto` | `publicProfiles.setPhoto` | Poner o cambiar mi foto (un archivo que subí: PNG, JPG o WEBP, hasta 5 MB). |
| DELETE | `/api/profiles/me/photo` | STUDENT |  | `publicProfiles.removePhoto` | Quitar mi foto: vuelve el avatar. |
| GET | `/api/profiles/me/photo` | STUDENT |  | `publicProfiles.ownPhoto` | Mi foto (solo para mí). |
| GET | `/api/public/profiles/:slug/photo` | Público | `Param(slug): string` | `publicProfiles.publicPhoto` | Foto del perfil compartido, si su dueño la publicó (V6 §8.3). |
| POST | `/api/contacts/requests` | STUDENT | `Body: CreateContactRequestDto` | `contacts.request` | Solicita contacto a quien publicó su perfil (§45). |
| GET | `/api/contacts/requests/received` | STUDENT |  | `contacts.received` | Solicitudes de contacto pendientes de responder. |
| GET | `/api/contacts/requests/sent` | STUDENT |  | `contacts.sent` | Solicitudes enviadas que siguen sin respuesta. |
| PATCH | `/api/contacts/requests/:id` | STUDENT | `Param(id, ParseUUIDPipe): string`<br>`Body: DecideContactRequestDto` | `contacts.decide` | Acepta o rechaza una solicitud (§45). |
| DELETE | `/api/contacts/requests/:id` | STUDENT | `Param(id, ParseUUIDPipe): string` | `contacts.cancel` | Retira una solicitud propia que nadie respondió. |
| GET | `/api/contacts/search` | STUDENT | `Query(q): string` | `contacts.search` | V6 §8.4, V7.1 §12.1: buscar por nombre y apellidos (sin tildes, coma ni orden) entre quienes aceptaron ser encontrados. |
| GET | `/api/contacts` | STUDENT |  | `contacts.list` | Contactos establecidos. |
| DELETE | `/api/contacts/:profileId` | STUDENT | `Param(profileId, ParseUUIDPipe): string` | `contacts.remove` | Deshace un contacto. Cualquiera de los dos puede. |
| POST | `/api/team-needs` | STUDENT | `Body: CreateTeamNeedDto` | `teams.createNeed` | Declara qué le falta a un equipo (§46). |
| GET | `/api/team-needs` | STUDENT |  | `teams.openNeeds` | Necesidades abiertas de la carrera. |
| GET | `/api/team-needs/for-me` | STUDENT |  | `teams.forMe` | V6 §8.5: «Equipos → Para ti», necesidades que encajan con lo que declaraste, con el porqué. |
| GET | `/api/team-needs/mine` | STUDENT |  | `teams.myNeeds` | Necesidades propias. |
| PATCH | `/api/team-needs/:id` | STUDENT | `Param(id, ParseUUIDPipe): string`<br>`Body: UpdateTeamNeedDto` | `teams.updateNeed` | Edita o cierra una necesidad propia. |
| GET | `/api/team-needs/:id/suggestions` | STUDENT | `Param(id, ParseUUIDPipe): string` | `teams.suggestions` | Candidatos para cubrir la necesidad, con su motivo (§47). |
| POST | `/api/team-needs/:id/applications` | STUDENT | `Param(id, ParseUUIDPipe): string`<br>`Body: ApplyToTeamNeedDto` | `applications.apply` | Postula a una necesidad abierta para tu semestre (V3 §55). |
| GET | `/api/team-needs/:id/applications` | STUDENT | `Param(id, ParseUUIDPipe): string` | `applications.forNeed` | Postulaciones a una necesidad propia, con lo que cada una cubre. |
| GET | `/api/team-applications/mine` | STUDENT |  | `applications.mine` | Mis postulaciones y su respuesta. |
| PATCH | `/api/team-applications/:id` | STUDENT | `Param(id, ParseUUIDPipe): string`<br>`Body: DecideTeamApplicationDto` | `applications.decide` | El responsable acepta o rechaza una postulación (V3 §55). |
| DELETE | `/api/team-applications/:id` | STUDENT | `Param(id, ParseUUIDPipe): string` | `applications.withdraw` | Retira una postulación propia pendiente. |
| POST | `/api/team-needs/:id/team` | STUDENT | `Param(id, ParseUUIDPipe): string`<br>`Body: CreateTeamDto` | `teams.createTeam` | Crea el equipo de una necesidad propia (§46). |
| PATCH | `/api/teams/:id` | STUDENT | `Param(id, ParseUUIDPipe): string`<br>`Body: CreateTeamDto` | `teams.renameTeam` | Corrige el nombre del equipo; vuelve a moderarse (V2 §44). |
| GET | `/api/teams/mine` | STUDENT |  | `teams.myTeams` | Equipos del estudiante, con lo cubierto y lo que falta (§93). |
| POST | `/api/teams/:id/invitations` | STUDENT | `Param(id, ParseUUIDPipe): string`<br>`Body: InviteToTeamDto` | `teams.invite` | Invita a alguien al equipo (§47). |
| GET | `/api/teams/invitations/mine` | STUDENT |  | `teams.myInvitations` | Invitaciones a equipos pendientes de responder. |
| PATCH | `/api/teams/invitations/:id` | STUDENT | `Param(id, ParseUUIDPipe): string`<br>`Body: DecideTeamInvitationDto` | `teams.decideInvitation` | Acepta o declina una invitación a un equipo. |
| GET | `/api/profiles/me/contact-channels` | STUDENT |  | `contacts.myChannels` | Canales de contacto que comparto (V2 §59). |
| PUT | `/api/profiles/me/contact-channels` | STUDENT | `Body: SaveContactChannelsDto` | `contacts.saveChannels` | Reemplaza mis canales de contacto; cada uno se valida por formato. |
| PATCH | `/api/contacts/:profileId/note` | STUDENT | `Param(profileId, ParseUUIDPipe): string`<br>`Body: ContactNoteDto` | `contacts.saveNote` | Alias, contexto y canal preferido de un contacto (V2 §56). Solo los ve quien los escribe. |
| ALL | `/api/conversations y /api/conversations/*` | Cualquier rol con sesión |  |  | Retirado (V2 §57): Afinia no tiene chat interno. |

<details><summary>Notas completas de las rutas de CollaborationController</summary>

**GET /api/public/profiles/:slug** (`publicProfile`)

> El perfil compartible de alguien (§43, §44).
> 
> Abierta a propósito: un QR que exigiera iniciar sesión no serviría para lo
> que existe. Lo que se ve es solo lo que su dueño activó campo por campo, y
> un perfil no publicado responde 404 como si no existiera.

</details>

## /api/constancies/internal — ConstanciesController

Archivo: `api/src/constancies/constancies.controller.ts`

> Constancias internas (RF12).
> 
> Segun el documento vigente, solo el director de carrera las emite. El
> administrador conserva funciones de soporte. No sustituyen a los certificados
> oficiales de la universidad.

| Método | Ruta | Acceso | Entrada | Llama a | Qué hace |
|---|---|---|---|---|---|
| POST | `/api/constancies/internal` | CAREER_DIRECTOR, TEACHER, SCIENTIFIC_SOCIETY | `Body: CreateInternalConstancyDto` | `constanciesService.create` | Constancia interna: devuelve la ya emitida. V5 §1.2: Afinia no emite constancias nuevas (403 CONSTANCY_ISSUANCE_DISABLED). |
| GET | `/api/constancies/internal/eligible/:activityId` | CAREER_DIRECTOR, TEACHER, SCIENTIFIC_SOCIETY, ADMIN | `Param(activityId, ParseUUIDPipe): string` | `constanciesService.findEligible` | Participantes confirmados de una actividad, indicando si ya tienen constancia emitida. |
| POST | `/api/constancies/internal/institution-certificates/:activityId` | CAREER_DIRECTOR, TEACHER, SCIENTIFIC_SOCIETY | `Param(activityId, ParseUUIDPipe): string`<br>`Body: DeliverInstitutionCertificateDto` | `constanciesService.deliverInstitutionCertificates` | Entregar el certificado emitido por la institución a participantes confirmados (V3.2 §28.3). |
| PUT | `/api/constancies/internal/institution-certificates/:activityId/general-file` | CAREER_DIRECTOR, TEACHER, SCIENTIFIC_SOCIETY | `Param(activityId, ParseUUIDPipe): string`<br>`Body: GeneralCertificateFileDto` | `constanciesService.setGeneralCertificateFile` | V7.1 D05: archivo real común del certificado GENERAL. |
| GET | `/api/constancies/internal/institution-certificates/:activityId/status` | CAREER_DIRECTOR, ADMIN, TEACHER, SCIENTIFIC_SOCIETY | `Param(activityId, ParseUUIDPipe): string` | `constanciesService.estadoInstitucional` | V7.1 D05: modo, entregados y qué falta para entregar el certificado institucional. |
| GET | `/api/constancies/internal/activity/:activityId` | CAREER_DIRECTOR, ADMIN | `Param(activityId, ParseUUIDPipe): string` | `constanciesService.findByActivity` | Constancias emitidas para una actividad. |
| GET | `/api/constancies/internal/my` | STUDENT |  | `constanciesService.findMine` | Constancias internas del estudiante. |
| GET | `/api/constancies/internal/student/:studentId` | TEACHER, CAREER_DIRECTOR, ADMIN | `Param(studentId, ParseUUIDPipe): string` | `constanciesService.findByStudent` | Constancias de un estudiante, dentro del alcance del consultante. |

## /api/evidences — EvidencesController

Archivo: `api/src/evidences/evidences.controller.ts` · Roles a nivel de clase: `STUDENT, ADMIN`

| Método | Ruta | Acceso | Entrada | Llama a | Qué hace |
|---|---|---|---|---|---|
| POST | `/api/evidences` | STUDENT, ADMIN | `Body: CreateEvidenceDto` | `evidencesService.create` | Registrar una evidencia (enlace o archivo) asociada a un proyecto, una actividad o un área. |
| GET | `/api/evidences/my` | STUDENT, ADMIN |  | `evidencesService.findMine` | Evidencias registradas por el estudiante. |
| DELETE | `/api/evidences/:id` | STUDENT, ADMIN | `Param(id, ParseUUIDPipe): string` | `evidencesService.remove` | Eliminar una evidencia propia; también borra el archivo asociado.<br>HTTP 204 |

## /api/gamification — GamificationExtrasController

Archivo: `api/src/gamification/gamification-extras.controller.ts`

> Retos docentes, recompensas y puntos por periodo (correcciones de QA, §66).
> V4.1 A41-016: crear retos o recompensas y canjear responde 410; los
> históricos se conservan. Las propuestas docentes reemplazan los retos.

| Método | Ruta | Acceso | Entrada | Llama a | Qué hace |
|---|---|---|---|---|---|
| GET | `/api/gamification/me/wallet` | STUDENT |  | `extras.balance`<br>`extras.periods`<br>`extras.myRedemptions` | Mi saldo, mis puntos por periodo y mis canjes. |
| POST | `/api/gamification/rewards/:id/redeem` | STUDENT | `Param(id, ParseUUIDPipe): string` |  | Canjear puntos por una recompensa. |
| GET | `/api/gamification/challenges` | TEACHER, CAREER_DIRECTOR, ADMIN |  | `extras.listChallenges` | Mis retos (todos, si soy administrador). |
| POST | `/api/gamification/challenges` | TEACHER, CAREER_DIRECTOR, ADMIN | `Body: ChallengeDto` |  | Crear un reto para mis estudiantes. |
| PATCH | `/api/gamification/challenges/:id` | TEACHER, CAREER_DIRECTOR, ADMIN | `Param(id, ParseUUIDPipe): string`<br>`Body: UpdateChallengeDto` | `extras.updateChallenge` | Actualiza un reto. |
| POST | `/api/gamification/challenges/:id/award` | TEACHER, CAREER_DIRECTOR, ADMIN | `Param(id, ParseUUIDPipe): string`<br>`Body: AwardDto` |  | Reconocer un reto a estudiantes de mi alcance.<br>HTTP 200 |
| GET | `/api/gamification/scope-points` | TEACHER, CAREER_DIRECTOR, ADMIN | `Query(period): string`<br>`Query(q): string` | `extras.scopePoints`<br>`audit.record` | Puntos del periodo de los estudiantes que acompaño. No es público. |
| GET | `/api/gamification/rewards` | STUDENT, TEACHER, CAREER_DIRECTOR, ADMIN |  | `extras.listRewards` | Recompensas: las vigentes (estudiante) o las que ofrezco (personal). |
| POST | `/api/gamification/rewards` | TEACHER, CAREER_DIRECTOR, ADMIN | `Body: RewardDto` |  | Crea una recompensa canjeable. |
| PATCH | `/api/gamification/rewards/:id` | TEACHER, CAREER_DIRECTOR, ADMIN | `Param(id, ParseUUIDPipe): string`<br>`Body: UpdateRewardDto` | `extras.updateReward` | Actualiza una recompensa canjeable. |
| GET | `/api/gamification/redemptions` | TEACHER, CAREER_DIRECTOR, ADMIN |  | `extras.pendingRedemptions` | Canjes de las recompensas que ofrezco. |
| PATCH | `/api/gamification/redemptions/:id` | TEACHER, CAREER_DIRECTOR, ADMIN | `Param(id, ParseUUIDPipe): string`<br>`Body: ResolveDto` | `extras.resolveRedemption` | Marcar un canje como entregado o rechazarlo (los puntos vuelven). |
| POST | `/api/gamification/proposals` | TEACHER | `Body: ProposeGamificationDto` | `proposals.propose` | Proponer puntos por un proyecto de un estudiante de mi alcance; lo decide Dirección (V4.1 §9.3). |
| GET | `/api/gamification/proposals` | TEACHER, CAREER_DIRECTOR, ADMIN | `Query(status): string` | `proposals.list` | Propuestas de puntos: las mías (docente) o todas (Dirección y Administración). |
| GET | `/api/gamification/students/:profileId/history` | TEACHER, CAREER_DIRECTOR, ADMIN | `Param(profileId, ParseUUIDPipe): string` | `proposals.historial` | V5 §10.3: historial de puntos de un estudiante (criterio, origen, quién otorgó y aprobó, estado). Docente: solo su alcance. |
| POST | `/api/gamification/proposals/:id/review` | CAREER_DIRECTOR, ADMIN | `Param(id, ParseUUIDPipe): string`<br>`Body: ReviewGamificationProposalDto` | `proposals.review` | Aprobar o rechazar una propuesta de puntos (V4.1 §9.4).<br>HTTP 200 |

## /api/(sin prefijo) — GamificationController

Archivo: `api/src/gamification/gamification.controller.ts`

> Progreso y resumen de trayectoria (§66, §67).
> 
> Las dos cosas son del Estudiante y de nadie más. No hay ruta para consultar
> los puntos de otra persona: §66 dice que el ranking público no es
> obligatorio, y publicarlo convertiría un reconocimiento en una comparación
> entre compañeros, que es lo contrario de lo que RN-15 permite hacer con
> estos datos.

| Método | Ruta | Acceso | Entrada | Llama a | Qué hace |
|---|---|---|---|---|---|
| GET | `/api/gamification/me` | STUDENT |  | `gamification.summary` | Puntos, insignias y progreso del estudiante (§66). |
| GET | `/api/trajectory-summary/sections` | STUDENT |  | `summary.sections` | Secciones que se pueden incluir en el resumen (§67). |
| GET | `/api/trajectory-summary/items` | STUDENT |  | `summary.eligibleItems` | Ítems elegibles por sección para el currículo (V3 §43.2, §43.3). |
| GET | `/api/trajectory/me` | STUDENT |  | `summary.history` | Mi trayectoria: histórico completo con el nivel de cada cosa (V3 §42). |
| POST | `/api/trajectory-summary/preview` | STUDENT | `Body: BuildTrajectorySummaryDto` | `summary.build` | Arma el resumen con las secciones elegidas, para revisarlo antes de exportar. |
| POST | `/api/trajectory-summary/pdf` | STUDENT | `Body: BuildTrajectorySummaryDto` | `summary.buildPdf` | CV en PDF con plantilla y presentación aprobada (V2 §61). |
| GET | `/api/trajectory-summary/pdf` | STUDENT | `Query(sections): string`<br>`Query(template): string` | `summary.buildPdf` | Resumen de Trayectoria Académica Complementaria en PDF (§67). |

<details><summary>Notas completas de las rutas de GamificationController</summary>

**GET /api/trajectory-summary/pdf** (`pdf`)

> Descarga el resumen en PDF (§67).
> 
> `GET` y no `POST` porque un navegador descarga siguiendo un enlace, y las
> secciones viajan en la consulta. La advertencia obligatoria va dentro del
> documento, no en esta respuesta: el archivo circula solo.

</details>

## /api/health — HealthController

Archivo: `api/src/health/health.controller.ts`

| Método | Ruta | Acceso | Entrada | Llama a | Qué hace |
|---|---|---|---|---|---|
| GET | `/api/health` | Público |  | `dataSource.query` | Estado de la API y de la base de datos. |

## /api/help — HelpController

Archivo: `api/src/help/help.controller.ts`

> Centro de ayuda (V2 §65). Pública a propósito: la ayuda tiene que poder
> abrirse también antes de iniciar sesión (activar la cuenta, recuperar la
> contraseña). No expone nada más que el video configurado.

| Método | Ruta | Acceso | Entrada | Llama a | Qué hace |
|---|---|---|---|---|---|
| GET | `/api/help` | Público |  | `config.get` | Configuración pública del centro de ayuda (video explicativo). |

## /api/activation — ActivationController

Archivo: `api/src/identity/activation.controller.ts`

> Activación de cuenta y recuperación de contraseña (especificación §12).
> 
> Son los únicos endpoints públicos junto al login: sustituyen al registro
> público, que §9.1 elimina. Todos llevan límite de peticiones propio porque
> son los candidatos naturales a fuerza bruta y a envío masivo de correo (§15).

| Método | Ruta | Acceso | Entrada | Llama a | Qué hace |
|---|---|---|---|---|---|
| POST | `/api/activation/request` | Público | `Body: RequestByEmailDto` | `activation.requestActivation` | Solicitar o reenviar el correo de activación.<br>límite { default: ACTIVATION_RATE_LIMIT } · HTTP 200 |
| POST | `/api/activation/check` | Público | `Body: CheckTokenDto` | `activation.checkToken` | Comprobar un enlace antes de pedir la contraseña.<br>límite { default: ACTIVATION_RATE_LIMIT } · HTTP 200 |
| POST | `/api/activation/activate` | Público | `Body: ConsumeTokenDto` | `activation.activate` | Activar la cuenta y fijar la contraseña.<br>límite { default: ACTIVATION_RATE_LIMIT } · HTTP 200 |
| POST | `/api/activation/forgot-password` | Público | `Body: RequestByEmailDto` | `activation.requestPasswordReset` | Solicitar el restablecimiento de la contraseña.<br>límite { default: ACTIVATION_RATE_LIMIT } · HTTP 200 |
| POST | `/api/activation/reset-password` | Público | `Body: ConsumeTokenDto` | `activation.resetPassword` | Fijar una contraseña nueva.<br>límite { default: ACTIVATION_RATE_LIMIT } · HTTP 200 |

## /api/imports — ImportsController

Archivo: `api/src/imports/imports.controller.ts`

> Importacion de padron institucional (especificacion §10).
> 
> Son dos pasos deliberadamente separados: primero se previsualiza y se ve
> exactamente que va a pasar, despues se aplica. Nunca un unico POST que
> escribe sin que nadie haya visto el resultado.

| Método | Ruta | Acceso | Entrada | Llama a | Qué hace |
|---|---|---|---|---|---|
| POST | `/api/imports/students/preview` | ADMIN | `UploadedFile: Express.Multer.File` | `imports.preview` | Analizar un CSV de padrón sin aplicar nada.<br>interceptor FileInterceptor('file', { limits: { fileSize: MAX_IMPORT_BYTES, files: 1 } }) |
| POST | `/api/imports/students/:batchId/apply` | ADMIN | `Param(batchId, ParseUUIDPipe): string` | `imports.apply` | Aplicar una previsualización. |
| POST | `/api/imports/students/:batchId/discard` | ADMIN | `Param(batchId, ParseUUIDPipe): string` | `imports.discard` | Descartar una previsualización sin aplicarla. |
| GET | `/api/imports/students` | ADMIN | `Query(limit): string` | `imports.listBatches` | Historial de importaciones. |
| POST | `/api/imports/teachers/preview` | ADMIN | `UploadedFile: Express.Multer.File` | `teachers.preview` | Analizar un CSV de padrón de docentes sin aplicar nada.<br>interceptor FileInterceptor('file', { limits: { fileSize: MAX_IMPORT_BYTES, files: 1 } }) |
| POST | `/api/imports/teachers/:batchId/apply` | ADMIN | `Param(batchId, ParseUUIDPipe): string` | `teachers.apply` | Aplicar una previsualización de docentes (crea cuentas y fija sus semestres habilitados). |
| POST | `/api/imports/teachers/:batchId/discard` | ADMIN | `Param(batchId, ParseUUIDPipe): string` | `imports.discard` | Descartar una previsualización de docentes. |
| GET | `/api/imports/teachers` | ADMIN | `Query(limit): string` | `imports.listBatches` | Historial de importaciones de docentes. |
| GET | `/api/imports/teachers/:batchId` | ADMIN | `Param(batchId, ParseUUIDPipe): string` | `imports.getBatch` | Detalle de un lote de docentes, fila por fila. |
| GET | `/api/imports/students/:batchId` | ADMIN | `Param(batchId, ParseUUIDPipe): string` | `imports.getBatch` | Detalle de un lote, fila por fila. |

## /api/library — LibraryController

Archivo: `api/src/library/library.controller.ts`

> Biblioteca de recursos (V3.2 §35).

| Método | Ruta | Acceso | Entrada | Llama a | Qué hace |
|---|---|---|---|---|---|
| GET | `/api/library/publishers` | Cualquier rol con sesión | `Query(q)` | `library.publicadores` | Quiénes publicaron recursos visibles, para el filtro «Publicado por» (V7.1 §11). |
| GET | `/api/library` | Cualquier rol con sesión | `Query: FiltrosDeBiblioteca` | `library.listar` | Recursos vigentes con búsqueda, filtros por área, habilidad, tipo y publicador, y favoritos (V3.2 §35.1, V7.1 §11). |
| PUT | `/api/library/:id/favorite` | STUDENT | `Param(id, ParseUUIDPipe): string` | `library.favorito` | Guardar un recurso como favorito (no aporta afinidad, §35.3).<br>HTTP 200 |
| DELETE | `/api/library/:id/favorite` | STUDENT | `Param(id, ParseUUIDPipe): string` | `library.favorito` | Quitar un recurso de favoritos. |

## /api/mail — MailController

Archivo: `api/src/mail/mail.controller.ts` · Roles a nivel de clase: `ADMIN` · Guards: `MailDiagnosticsGuard`

> Diagnóstico del correo, solo para administración.
> 
> Existe para cerrar el ciclo de configurarlo: se ponen las credenciales en
> `.env`, se reinicia, y desde el panel se ve si conectó y se manda una prueba
> sin tener que crear una cuenta de estudiante para comprobarlo.

| Método | Ruta | Acceso | Entrada | Llama a | Qué hace |
|---|---|---|---|---|---|
| GET | `/api/mail/status` | ADMIN |  | `mail.status` | Estado del envío de correo. |
| POST | `/api/mail/verify` | ADMIN |  | `mail.verify`<br>`mail.status` | Vuelve a comprobar la conexión con el servidor de correo.<br>límite { default: { limit: 6, ttl: 60_000 } } · HTTP 200 |
| POST | `/api/mail/test` | ADMIN | `Body: MailTestDto` | `mail.sendTest` | Envía un correo de prueba.<br>límite { default: { limit: 3, ttl: 60_000 } } · HTTP 200 |

## /api/notifications — NotificationsController

Archivo: `api/src/notifications/notifications.controller.ts`

| Método | Ruta | Acceso | Entrada | Llama a | Qué hace |
|---|---|---|---|---|---|
| GET | `/api/notifications/me` | STUDENT, TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `Query(unread): string`<br>`Query(limit): string` | `service.list` | Mis notificaciones, de la más reciente a la más antigua (V3 §33). |
| GET | `/api/notifications/me/unread-count` | STUDENT, TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN |  | `service.unreadCount` | Cuántas me faltan por leer. |
| PATCH | `/api/notifications/:id/read` | STUDENT, TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `Param(id, ParseUUIDPipe): string` | `service.markRead` | Marca una notificación propia como leída. |
| POST | `/api/notifications/me/read-all` | STUDENT, TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN |  | `service.markAllRead` | Marca todas como leídas.<br>HTTP 200 |
| POST | `/api/notifications/admin/run-reminders` | ADMIN |  | `reminders.run` | Fuerza una vuelta de recordatorios de actividades (V3 §33.1).<br>HTTP 200 |

## /api/onboarding — OnboardingController

Archivo: `api/src/onboarding/onboarding.controller.ts` · Roles a nivel de clase: `STUDENT`

> Cuestionario Inicial de Orientación Académica (especificacion §16).
> 
> Es del estudiante y de nadie más: ni docentes ni dirección acceden a las
> respuestas. Lo que sale del cuestionario y sí se comparte son los intereses
> que el estudiante decide incorporar, que ya forman parte de su perfil.

| Método | Ruta | Acceso | Entrada | Llama a | Qué hace |
|---|---|---|---|---|---|
| GET | `/api/onboarding/questionnaire` | STUDENT |  | `onboarding.questionnaire` | Obtener el cuestionario vigente. |
| GET | `/api/onboarding/me` | STUDENT |  | `onboarding.current` | Mi cuestionario vigente. |
| GET | `/api/onboarding/me/history` | STUDENT |  | `onboarding.history` | Todas mis pasadas del cuestionario. Puede repetirse. |
| POST | `/api/onboarding/runs` | STUDENT | `Body: SubmitOnboardingDto` | `onboarding.submit` | Responder el cuestionario. |
| POST | `/api/onboarding/runs/:runId/confirm` | STUDENT | `Param(runId, ParseUUIDPipe): string`<br>`Body: ConfirmOnboardingDto` | `onboarding.confirm` | Incorporar como intereses las áreas elegidas. |

## /api/profiles — ProfilesController

Archivo: `api/src/profiles/profiles.controller.ts`

| Método | Ruta | Acceso | Entrada | Llama a | Qué hace |
|---|---|---|---|---|---|
| GET | `/api/profiles/students` | TEACHER, CAREER_DIRECTOR, ADMIN | `Query(search): string` | `profilesService.listStudents` | Estudiantes que el usuario puede consultar (alcance docente). |
| GET | `/api/profiles/peers` | STUDENT | `Query: SearchPeersDto` | `profilesService.searchPeers` | Buscar compañeros por nombre para invitarlos a un proyecto (RF14). |
| POST | `/api/profiles/me` | STUDENT | `Body: CreateProfileDto` | `profilesService.createMyProfile` | Crea el perfil del estudiante autenticado. |
| GET | `/api/profiles/me` | STUDENT |  | `profilesService.getOwnProfile` | Perfil del estudiante autenticado. |
| PATCH | `/api/profiles/me` | STUDENT | `Body: UpdateProfileDto` | `profilesService.updateMyProfile` | Editar mi perfil. |
| GET | `/api/profiles/me/onboarding` | STUDENT |  | `profilesService.onboardingState` | Estado de mi bienvenida. |
| PATCH | `/api/profiles/me/onboarding` | STUDENT | `Body: OnboardingStepDto` | `profilesService.saveOnboardingStep` | Guardar por qué paso de la bienvenida voy. |
| POST | `/api/profiles/me/onboarding/institutional-confirmation` | STUDENT | `Body: ConfirmInstitutionalDto` | `profilesService.confirmInstitutionalData` | Paso 1: confirmo mis datos institucionales.<br>HTTP 200 |
| POST | `/api/profiles/me/onboarding/privacy` | STUDENT | `Body: OnboardingPrivacyDto` | `profilesService.saveOnboardingPrivacy` | Paso 4: mi privacidad básica (V2 §20.2).<br>HTTP 200 |
| POST | `/api/profiles/me/onboarding/complete` | STUDENT |  | `profilesService.completeOnboarding` | Terminar la bienvenida.<br>HTTP 200 |
| GET | `/api/profiles/me/visibility` | STUDENT |  | `profilesService.getVisibility` | Qué comparto hoy en mi perfil compartible. |
| PUT | `/api/profiles/me/visibility` | STUDENT | `Body: UpdateVisibilityDto` | `profilesService.updateVisibility` | Cambiar qué comparto. |
| PATCH | `/api/profiles/:studentId/institutional-data` | ADMIN | `Param(studentId, ParseUUIDPipe): string`<br>`Body: SetInstitutionalDataDto` | `profilesService.setInstitutionalData` | Fijar el semestre y el código universitario de un estudiante. |
| GET | `/api/profiles/me/free-interests` | STUDENT |  | `profilesService.listFreeInterests` | Intereses declarados en texto libre. Distintos de las áreas de preferencia, que salen del catálogo. |
| POST | `/api/profiles/me/free-interests` | STUDENT | `Body: CreateFreeInterestDto` | `profilesService.addFreeInterest` | Agregar un interés en texto libre. |
| PATCH | `/api/profiles/me/free-interests/:id` | STUDENT | `Param(id, ParseUUIDPipe): string`<br>`Body: UpdateFreeInterestDto` | `profilesService.updateFreeInterest` | Editar un interés propio. |
| DELETE | `/api/profiles/me/free-interests/:id` | STUDENT | `Param(id, ParseUUIDPipe): string` | `profilesService.removeFreeInterest` | Eliminar un interés propio.<br>HTTP 204 |
| POST | `/api/profiles/me/preferred-areas` | STUDENT | `Body: SetInterestsDto` | `profilesService.addInterests` | Agregar o actualizar áreas de preferencia con su prioridad. |
| PUT | `/api/profiles/me/preferred-areas` | STUDENT | `Body: ReplaceInterestsDto` | `profilesService.replaceInterests` | Reemplazar el conjunto completo de áreas de preferencia. |
| POST | `/api/profiles/me/interests` | STUDENT | `Body: SetInterestsDto` | `profilesService.addInterests` | Alias histórico de POST /profiles/me/preferred-areas. |
| PUT | `/api/profiles/me/interests` | STUDENT | `Body: ReplaceInterestsDto` | `profilesService.replaceInterests` | Alias histórico de PUT /profiles/me/preferred-areas. |
| GET | `/api/profiles/me/skill-interests` | STUDENT |  | `profilesService.getSkillInterests` | Tecnologías que me interesan o quiero mejorar. |
| PUT | `/api/profiles/me/skill-interests` | STUDENT | `Body: ReplaceSkillInterestsDto` | `profilesService.replaceSkillInterests` | Reemplazar mis tecnologías de interés. |
| POST | `/api/profiles/me/skills` | STUDENT |  | `profilesService.retiredSelfSkillLevel` | Retirado: nivel autodeclarado (V2 §22). Responde 410. |
| PUT | `/api/profiles/me/skills` | STUDENT |  | `profilesService.retiredSelfSkillLevel` | Retirado: nivel autodeclarado (V2 §22). Responde 410. |
| GET | `/api/profiles/me/summary` | STUDENT |  | `profilesService.getSummary` | Perfil dinámico: tecnologías respaldadas, intereses y trayectoria. |
| GET | `/api/profiles/:studentId/allowed` | TEACHER, CAREER_DIRECTOR, ADMIN | `Param(studentId, ParseUUIDPipe): string` | `profilesService.getAllowedView` | Perfil permitido de un estudiante del alcance del docente. |

## /api/projects/:projectId/feedback — ProjectFeedbackController

Archivo: `api/src/project-feedback/project-feedback.controller.ts`

> Retroalimentacion academica sobre proyectos (RF16).
> 
> La escribe unicamente el docente, sobre proyectos habilitados para consulta
> docente y dentro de su alcance academico. La leen ademas los estudiantes
> vinculados al proyecto.

| Método | Ruta | Acceso | Entrada | Llama a | Qué hace |
|---|---|---|---|---|---|
| GET | `/api/projects/:projectId/feedback` | STUDENT, TEACHER, ADMIN | `Param(projectId, ParseUUIDPipe): string` | `service.listForProject` | Retroalimentación del proyecto. La ven el docente autorizado y los estudiantes vinculados. |
| POST | `/api/projects/:projectId/feedback` | TEACHER | `Param(projectId, ParseUUIDPipe): string`<br>`Body: CreateProjectFeedbackDto` | `service.assertIsTeacher`<br>`service.create` | Registrar retroalimentación. Solo el docente, sobre un proyecto visible dentro de su alcance. |
| POST | `/api/projects/:projectId/feedback/skills/:skillId` | TEACHER | `Param(projectId, ParseUUIDPipe): string`<br>`Param(skillId, ParseUUIDPipe): string`<br>`Body: CreateProjectFeedbackDto` | `service.confirmSkill` | El docente confirma una tecnología declarada con retroalimentación específica (V3 §29). |
| PATCH | `/api/projects/:projectId/feedback/:feedbackId` | TEACHER | `Param(projectId, ParseUUIDPipe): string`<br>`Param(feedbackId, ParseUUIDPipe): string`<br>`Body: UpdateProjectFeedbackDto` | `service.assertIsTeacher`<br>`service.update` | Editar la retroalimentación propia. |

## /api/projects — ProjectGalleryController

Archivo: `api/src/projects/project-gallery.controller.ts`

> V5 BATCH 13 (§13.4): imágenes de muestra y «Proyectos de la carrera».
> Se registra antes que `ProjectsController` para que `community` no se lea
> como el `:id` de un proyecto.

| Método | Ruta | Acceso | Entrada | Llama a | Qué hace |
|---|---|---|---|---|---|
| GET | `/api/projects/community/owners` | STUDENT, TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `Query(q)` | `gallery.responsables` | Responsables de proyectos visibles en la galería, para filtrar (V7.1 §11). |
| GET | `/api/projects/community` | STUDENT, TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `Query(q): string`<br>`Query(areaId): string`<br>`Query(skillId): string`<br>`Query(ownerId): string`<br>`Query(page): string` | `gallery.community` | «Proyectos de la carrera»: solo ACTIVE y visibles para quien consulta; filtros de texto, área, tecnología y responsable; 6 por página. |
| GET | `/api/projects/:id/images` | STUDENT, TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `Param(id, ParseUUIDPipe): string` | `gallery.list` | Imágenes de muestra del proyecto (0 a 5), para quien puede verlo. |
| POST | `/api/projects/:id/images` | STUDENT | `Param(id, ParseUUIDPipe): string`<br>`Body: AddProjectImageDto` | `gallery.add` | Agregar una imagen de muestra (PNG, JPG o WEBP; hasta 5). La primera es la portada. |
| PATCH | `/api/projects/:id/images/:imageId` | STUDENT | `Param(id, ParseUUIDPipe): string`<br>`Param(imageId, ParseUUIDPipe): string`<br>`Body: UpdateProjectImageDto` | `gallery.update` | Elegir portada o cambiar el orden. |
| DELETE | `/api/projects/:id/images/:imageId` | STUDENT | `Param(id, ParseUUIDPipe): string`<br>`Param(imageId, ParseUUIDPipe): string` | `gallery.remove` | Quitar una imagen de muestra. Si era la portada, pasa a serlo la primera. |

## /api/(sin prefijo) — ProjectsAdminController

Archivo: `api/src/projects/projects-admin.controller.ts`

> V4.1 A41-020 / A41-021: lo que decide Administración sobre el catálogo
> (pedidos de tecnologías no catalogadas) y el recálculo auditado del
> respaldo de proyectos, con informe antes / después.

| Método | Ruta | Acceso | Entrada | Llama a | Qué hace |
|---|---|---|---|---|---|
| GET | `/api/skill-requests` | ADMIN | `Query(status): string` | `projects.listSkillRequests` | Pedidos de tecnologías no catalogadas (V4.1 §11.4). |
| POST | `/api/skill-requests/:id/decision` | ADMIN | `Param(id, ParseUUIDPipe): string`<br>`Body: DecideSkillRequestDto` | `projects.decideSkillRequest` | Resolver un pedido: alias de una tecnología existente, tecnología nueva con su área, o rechazo con motivo (V5-25).<br>HTTP 200 |
| POST | `/api/project-backing/recalculate` | ADMIN | `Body: RecalculateBackingDto` | `backing.recalculateAll`<br>`audit.record` | Recalcula el respaldo de todos los proyectos. Sin `apply`, solo informa antes / después.<br>HTTP 200 |

## /api/projects — ProjectsController

Archivo: `api/src/projects/projects.controller.ts`

> Portafolio de proyectos estudiantiles (Objetivo 5, RF13 a RF15).
> 
> El estudiante gestiona sus proyectos y sus integrantes; el docente consulta
> los proyectos habilitados de los estudiantes de su alcance academico.

| Método | Ruta | Acceso | Entrada | Llama a | Qué hace |
|---|---|---|---|---|---|
| POST | `/api/projects` | STUDENT | `Body: CreateProjectDto` | `projectsService.create`<br>`membersService.inviteTeam` | Registrar un proyecto en el portafolio. |
| POST | `/api/projects/:id/invite-team` | STUDENT | `Param(id, ParseUUIDPipe): string` | `membersService.inviteTeam` | Invita a los integrantes del equipo vinculado (V3 §31). |
| POST | `/api/projects/:id/my-contribution/correction` | STUDENT | `Param(id, ParseUUIDPipe): string`<br>`Body: RequestCorrectionDto` | `projectsService.requestCorrection` | El integrante pide corregir lo que le propusieron (V3 §30). |
| PATCH | `/api/projects/:id` | STUDENT, ADMIN | `Param(id, ParseUUIDPipe): string`<br>`Body: UpdateProjectDto` | `projectsService.update` | Editar un proyecto propio, incluida su visibilidad. |
| GET | `/api/projects/my` | STUDENT |  | `projectsService.findMine` | Portafolio del estudiante: proyectos propios y aquellos donde es integrante aceptado. |
| GET | `/api/projects/institutional` | TEACHER, ADMIN | `Query: QueryProjectsDto` | `projectsService.findForTeacher` | Proyectos habilitados para consulta docente, de estudiantes dentro del alcance del docente. |
| GET | `/api/projects/invitations/mine` | STUDENT | `Query(pending): string` | `membersService.listMyInvitations` | Invitaciones que ha recibido el estudiante. |
| PATCH | `/api/projects/invitations/:invitationId` | STUDENT | `Param(invitationId, ParseUUIDPipe): string`<br>`Body: RespondInvitationDto` | `membersService.respond` | Aceptar o rechazar una invitación recibida. |
| GET | `/api/projects/public/:token` | Público | `Param(token): string` | `projectsService.findPublic` | Resumen público de un proyecto con visibilidad PUBLIC_LINK. |
| POST | `/api/projects/admin/recompute-backing` | ADMIN | `Query(limit): string`<br>`Query(after): string` | `projectsService.recomputeBacking` | Recalcula el respaldo de los proyectos con las reglas vigentes (V3 §28), en tandas. |
| GET | `/api/projects/:id/readiness` | STUDENT, ADMIN | `Param(id, ParseUUIDPipe): string` | `projectsService.readinessForUser` | Qué le falta para pasar a ACTIVE (V3 §22). |
| GET | `/api/projects/:id` | STUDENT, TEACHER, ADMIN | `Param(id, ParseUUIDPipe): string` | `projectsService.findOneForUser` | Detalle de un proyecto, según visibilidad y alcance. |
| GET | `/api/projects/:id/members/detailed` | STUDENT, TEACHER, CAREER_DIRECTOR, ADMIN | `Param(id, ParseUUIDPipe): string` | `projectsService.listMembersDetailed` | Integrantes con su contribución y sus tecnologías (§33, §34). |
| PUT | `/api/projects/:id/my-contribution` | STUDENT | `Param(id, ParseUUIDPipe): string`<br>`Body: ConfirmContributionDto` | `projectsService.confirmMyContribution` | Confirmar mi contribución y las tecnologías que usé (§33). |
| PUT | `/api/projects/:id/my-gallery-consent` | STUDENT | `Param(id, ParseUUIDPipe): string`<br>`Body: GalleryConsentDto` | `projectsService.setMyGalleryConsent` | V6 §7.5: mostrar o no mi nombre y mis roles en «Proyectos de la carrera». |
| PATCH | `/api/projects/:id/members/:memberId/contribution` | STUDENT, ADMIN | `Param(id, ParseUUIDPipe): string`<br>`Param(memberId, ParseUUIDPipe): string`<br>`Body: ProposeContributionDto` | `projectsService.proposeContribution` | Proponer la contribución de un integrante (§33). |
| GET | `/api/projects/:id/checks` | STUDENT, TEACHER, CAREER_DIRECTOR, ADMIN | `Param(id, ParseUUIDPipe): string` | `projectsService.externalChecks` | Nivel de respaldo y estado de repositorio y demo (§36, §37, §39). |
| POST | `/api/projects/repository/analyze` | STUDENT | `Body: AnalyzeRepositoryDto` | `projectsService.analyzeRepository` | V5 §11.1: analizar un repositorio antes de guardar (opcional). No guarda nada; si GitHub no responde, INCONCLUSIVE.<br>HTTP 200 |
| GET | `/api/projects/:id/suggestions` | STUDENT | `Param(id, ParseUUIDPipe): string` | `projectsService.suggestions` | Señales detectadas en el repositorio, cotejadas con el catálogo (sin añadirlas solas). |
| POST | `/api/projects/:id/suggestions/accept` | STUDENT | `Param(id, ParseUUIDPipe): string`<br>`Body: AcceptSuggestionDto` | `projectsService.acceptSuggestion` | Aceptar una sugerencia eligiendo el área en la que se usó. Queda con su procedencia.<br>HTTP 200 |
| POST | `/api/projects/:id/suggestions/dismiss` | STUDENT | `Param(id, ParseUUIDPipe): string`<br>`Body: SignalDto` | `projectsService.dismissSuggestion` | Descartar una sugerencia: no se vuelve a proponer.<br>HTTP 200 |
| POST | `/api/projects/:id/suggestions/request-skill` | STUDENT | `Param(id, ParseUUIDPipe): string`<br>`Body: RequestSkillDto` | `projectsService.requestSkill` | «Tecnología no catalogada»: pedir a Administración que la evalúe. |
| POST | `/api/projects/:id/checks/recheck` | STUDENT, ADMIN | `Param(id, ParseUUIDPipe): string` | `projectsService.recheckExternalSources` | Volver a comprobar repositorio y demo. Solo el responsable. |
| GET | `/api/projects/:id/points` | STUDENT, TEACHER, ADMIN | `Param(id, ParseUUIDPipe): string` | `projectsService.pointsForProject` | V5: puntos que dio el proyecto (criterio, quién otorgó y aprobó). No cambian el respaldo ni la afinidad. |
| GET | `/api/projects/:id/timeline` | STUDENT, TEACHER, CAREER_DIRECTOR, ADMIN | `Param(id, ParseUUIDPipe): string`<br>`Query(limit): string` | `projectsService.timeline` | Bitácora del proyecto (§41). |
| GET | `/api/projects/:id/members` | STUDENT, TEACHER, ADMIN | `Param(id, ParseUUIDPipe): string` | `projectsService.findOneForUser`<br>`membersService.listMembers` | Integrantes aceptados del proyecto, con su rol. |
| GET | `/api/projects/:id/invitations` | STUDENT, ADMIN | `Param(id, ParseUUIDPipe): string` | `membersService.listProjectInvitations` | Invitaciones del proyecto. Solo el estudiante responsable. |
| POST | `/api/projects/:id/invitations` | STUDENT, ADMIN | `Param(id, ParseUUIDPipe): string`<br>`Body: InviteMemberDto` | `membersService.invite` | Invitar a un estudiante con un rol propuesto. Solo pasa a integrante cuando acepta. |
| PATCH | `/api/projects/:id/invitations/:invitationId/cancel` | STUDENT, ADMIN | `Param(id, ParseUUIDPipe): string`<br>`Param(invitationId, ParseUUIDPipe): string` | `membersService.cancelInvitation` | Cancelar una invitación pendiente. |
| DELETE | `/api/projects/:id/members/:memberId` | STUDENT, ADMIN | `Param(id, ParseUUIDPipe): string`<br>`Param(memberId, ParseUUIDPipe): string`<br>`Body: ExclusionReasonDto` | `membersService.removeMember` | Retirar a un integrante del proyecto.<br>HTTP 204 |
| POST | `/api/projects/:id/evidences` | STUDENT, ADMIN | `Param(id, ParseUUIDPipe): string`<br>`Body: AddEvidenceDto` | `projectsService.addEvidence` | Adjuntar evidencia al proyecto (archivo o enlace). |
| DELETE | `/api/projects/:id/evidences/:evidenceId` | STUDENT, ADMIN | `Param(id, ParseUUIDPipe): string`<br>`Param(evidenceId, ParseUUIDPipe): string` | `projectsService.removeEvidence` | Quita una evidencia del proyecto.<br>HTTP 204 |

## /api/recommendations — RecommendationsController

Archivo: `api/src/recommendations/recommendations.controller.ts`

> Recomendaciones academicas ligeras (RF18).
> 
> El actor de RF18 y de la Tabla 2.27 es el Estudiante, y solo el. No existe
> consulta institucional de recomendaciones: ningun requerimiento la concede.

| Método | Ruta | Acceso | Entrada | Llama a | Qué hace |
|---|---|---|---|---|---|
| GET | `/api/recommendations/me` | STUDENT |  | `service.getMine` | Recomendaciones del estudiante, agrupadas por tipo (RF18). |
| GET | `/api/recommendations/me/history` | STUDENT | `Query: QueryRecommendationHistoryDto` | `service.history` | Recomendaciones guardadas o descartadas por el estudiante (RN-16). |
| GET | `/api/recommendations/rules` | Cualquier rol con sesión |  | `service.getRules` | Reglas con que se generan las recomendaciones, de solo lectura. |
| GET | `/api/recommendations/me/:id` | STUDENT | `Param(id, ParseUUIDPipe): string` | `service.getOne` | Detalle de una recomendación propia (Tabla 2.27, paso 7). |
| PATCH | `/api/recommendations/me/:id` | STUDENT | `Param(id, ParseUUIDPipe): string`<br>`Body: UpdateRecommendationDto` | `service.decide` | Guardar, descartar o restaurar una recomendación (RN-16). |

## /api/reports — ReportsController

Archivo: `api/src/reports/reports.controller.ts`

| Método | Ruta | Acceso | Entrada | Llama a | Qué hace |
|---|---|---|---|---|---|
| GET | `/api/reports/admin/overview` | ADMIN |  | `home.admin` | Inicio de Administración: usuarios por rol y lo que requiere atención (V3 §54). |
| GET | `/api/reports/admin/home` | ADMIN |  | `inicioAdmin.resumen` | V7.1 §3: Inicio de Administración, totales reales por tarjeta (cada una con su propio error). |
| GET | `/api/reports/admin/home/:tarjeta/:segmento` | ADMIN | `Param(tarjeta): string`<br>`Param(segmento): string`<br>`Query(estado): string` | `inicioAdmin.detalle` | V7.1 §3.1: detalle de solo lectura de una tarjeta del Inicio (máximo 10 filas y el total real). |
| GET | `/api/reports/director/home` | CAREER_DIRECTOR |  | `inicioDireccion.resumen` | V7.1 §13: Inicio de Dirección, totales reales por tarjeta (cada una con su propio error). |
| GET | `/api/reports/director/home/:tarjeta/:segmento` | CAREER_DIRECTOR | `Param(tarjeta): string`<br>`Param(segmento): string` | `inicioDireccion.detalle` | V7.1 §13: detalle de solo lectura de una tarjeta del Inicio de Dirección (máximo 10 filas y el total real). |
| GET | `/api/reports/director/pending` | CAREER_DIRECTOR, ADMIN |  | `home.directorPending` | Inicio de Dirección: aprobaciones, revisiones y constancias pendientes (V3 §52). |
| GET | `/api/reports/teacher/overview` | TEACHER, ADMIN |  | `reportsService.teacherOverview` | Panel académico del docente, con resumen por semestre (V2 §62). |
| GET | `/api/reports/teacher/affinity-summary` | TEACHER, ADMIN |  | `reportsService.teacherAffinitySummary` | Afinidad agregada de los semestres del docente. |
| GET | `/api/reports/teacher/projects-summary` | TEACHER, ADMIN |  | `reportsService.teacherProjectsSummary` | Proyectos de los semestres del docente, agregados. |
| GET | `/api/reports/teacher/team-needs` | TEACHER |  | `reportsService.teacherTeamNeeds` | Necesidades de equipo abiertas en los semestres del docente (solo lectura). |
| GET | `/api/reports/director/overview` | CAREER_DIRECTOR, ADMIN |  | `reportsService.directorOverview` | Panel general de Dirección. |
| GET | `/api/reports/director/participation-by-semester` | CAREER_DIRECTOR, ADMIN |  | `reportsService.directorParticipationBySemester` | Participación por semestre (agregada). |
| GET | `/api/reports/director/affinity-map` | CAREER_DIRECTOR, ADMIN | `Query(semesters): string` | `analytics.directorAffinityMap` | Mapa de áreas con afinidad y respaldo, con umbral de privacidad (§65, §69). |
| GET | `/api/reports/director/projects-summary` | CAREER_DIRECTOR, ADMIN |  | `reportsService.directorProjectsSummary` | Proyectos de la carrera, agregados. |
| GET | `/api/reports/me/evolution` | STUDENT |  | `analytics.studentEvolution`<br>`analytics.ownProfileId` | Evolución descriptiva del propio estudiante (§63). |
| GET | `/api/reports/student/:studentId/evolution` | TEACHER, CAREER_DIRECTOR, ADMIN | `Param(studentId, ParseUUIDPipe): string` | `analytics.studentEvolutionForStaff` | Evolución de un estudiante del alcance autorizado (§63, §68). |
| GET | `/api/reports/teacher/support-summary` | TEACHER, ADMIN |  | `analytics.teacherSupportSummary` | Respaldo del grupo del docente, limitado a sus semestres (§68). |
| GET | `/api/reports/director/trends` | CAREER_DIRECTOR, ADMIN |  | `analytics.directorTrends` | Tendencias descriptivas de la carrera (§64). |
| GET | `/api/reports/society/activities` | SCIENTIFIC_SOCIETY, ADMIN |  | `analytics.societyMetrics` | Métricas de las actividades que organiza la sociedad científica (§65). |

<details><summary>Notas completas de las rutas de ReportsController</summary>

**GET /api/reports/director/affinity-map** (`directorAffinityMap`)

> Mapa de áreas de la carrera (§69), con el umbral de privacidad de §65.
> 
> Había dos rutas para este mismo reporte: esta, que devolvía la
> distribución de cualquier área por pequeña que fuera, y una
> `affinity-map-v2` que sí aplicaba el umbral y a la que no llamaba nadie.
> La protección estaba escrita y no llegaba a la pantalla, mientras la
> puerta de al lado seguía abierta. Queda una sola ruta, la protegida.

**GET /api/reports/me/evolution** (`myEvolution`)

> La evolucion del propio estudiante (§63).
> 
> Devuelve lo que §63 enumera y nada mas: periodo, area, afinidad, respaldo y
> su nivel. Sin proyecciones ni comparaciones con una media, que invitarian a
> leerlo como una nota.

**GET /api/reports/student/:studentId/evolution** (`studentEvolution`)

> La evolucion de un estudiante del alcance del docente (§63, §68).
> 
> El alcance se comprueba dentro, con TeacherScopeService: proteger el
> endpoint por rol dejaria a cualquier docente ver la evolucion de cualquiera.

</details>

## /api/roles — RolesController

Archivo: `api/src/roles/roles.controller.ts`

| Método | Ruta | Acceso | Entrada | Llama a | Qué hace |
|---|---|---|---|---|---|
| GET | `/api/roles` | ADMIN |  | `rolesService.findAll` | Roles fijos del sistema. |

## /api/files — FilesController

Archivo: `api/src/storage/files.controller.ts`

> Descarga autorizada de archivos (especificación §27.1 y §83).
> 
> Sustituye al servidor de estáticos anterior. La ruta es la misma
> (`/api/files/:key`) para que las referencias ya guardadas en base de datos
> sigan siendo válidas, pero ahora exige sesión y comprueba la autorización
> sobre la entidad que contiene el archivo.

| Método | Ruta | Acceso | Entrada | Llama a | Qué hace |
|---|---|---|---|---|---|
| GET | `/api/files/:key` | Cualquier rol con sesión | `Param(key): string` | `access.authorize`<br>`storage.stream` | Descargar un archivo de evidencia o certificado. |

## /api/uploads — UploadsController

Archivo: `api/src/storage/uploads.controller.ts`

> Subida de archivos (especificacion §27).
> 
> Devuelve un identificador, no una URL. Antes devolvía la ruta pública y el
> cliente la reenviaba al crear la evidencia; eso permitía adjuntar la ruta de
> otra persona, que es justo el patrón contra el que advierte §27 —«evitar
> confiar en una URL pública que el cliente devuelve luego al API»—.
> 
> Ahora el archivo tiene dueño y adjuntarlo exige ser ese dueño.

| Método | Ruta | Acceso | Entrada | Llama a | Qué hace |
|---|---|---|---|---|---|
| POST | `/api/uploads` | STUDENT, TEACHER, CAREER_DIRECTOR, SCIENTIFIC_SOCIETY, ADMIN | `UploadedFile: Express.Multer.File` | `uploads.store` | Subir un archivo. Máximo ${Math.round(MAX_FILE_BYTES / (1024 * 1024))} MB. Formatos: ${HUMAN_ACCEPTED}.<br>interceptor FileInterceptor('file', { limits: { fileSize: MAX_FILE_BYTES, files: 1 } }) |
| POST | `/api/uploads/cleanup-orphans` | ADMIN |  | `orphans.limpiarTanda` | Elimina los archivos subidos que nunca llegaron a adjuntarse (§136). |

<details><summary>Notas completas de las rutas de UploadsController</summary>

**POST /api/uploads/cleanup-orphans** (`cleanupOrphans`)

> Fuerza una vuelta de limpieza de huérfanos (§136).
> 
> La limpieza corre sola cada pocas horas; esto existe para poder provocarla
> —al liberar espacio, o al comprobar en una prueba que hace lo que dice— sin
> esperar a que caiga la siguiente vuelta. Solo administración: es una tarea
> de mantenimiento, no una función del producto.

</details>

## /api/users — UsersController

Archivo: `api/src/users/users.controller.ts` · Roles a nivel de clase: `ADMIN`

| Método | Ruta | Acceso | Entrada | Llama a | Qué hace |
|---|---|---|---|---|---|
| POST | `/api/users` | ADMIN | `Body: CreateUserDto` | `usersService.create` | Crear usuario institucional (docente, director o sociedad). |
| GET | `/api/users` | ADMIN | `Query: QueryUsersDto` | `usersService.findPage`<br>`usersService.findAll` | Listar usuarios: búsqueda, rol y estado exclusivo; con limit, una página filtrada en el servidor. |
| GET | `/api/users/:id` | ADMIN | `Param(id, ParseUUIDPipe): string` | `usersService.findOne` | Detalle de una cuenta. |
| PATCH | `/api/users/:id` | ADMIN | `Param(id, ParseUUIDPipe): string`<br>`Body: UpdateUserDto` | `usersService.update` | Actualiza datos de una cuenta (el código universitario no se borra). |
| PATCH | `/api/users/:id/status` | ADMIN | `Param(id, ParseUUIDPipe): string`<br>`Body: SetStatusDto` | `usersService.setStatus` | Cambiar el estado de una cuenta. |
| POST | `/api/users/:id/resend-activation` | ADMIN | `Param(id, ParseUUIDPipe): string` | `usersService.resendActivation` | Reenviar el enlace de activación de una cuenta provisionada.<br>HTTP 200 |
| GET | `/api/users/:id/semesters` | ADMIN | `Param(id, ParseUUIDPipe): string` | `usersService.getTeacherSemesters` | Semestres habilitados de un docente. |
| PUT | `/api/users/:id/semesters` | ADMIN | `Param(id, ParseUUIDPipe): string`<br>`Body: SetTeacherSemestersDto` | `usersService.setTeacherSemesters` | Reemplazar los semestres habilitados de un docente. |
| DELETE | `/api/users/:id` | ADMIN | `Param(id, ParseUUIDPipe): string`<br>`Query(hard): string` | `usersService.remove`<br>`usersService.deactivate` | Da de baja a un usuario (§85). |

<details><summary>Notas completas de las rutas de UsersController</summary>

**DELETE /api/users/:id** (`remove`)

> Da de baja a un usuario (§85).
> 
> No borra: §85 prefiere `status = INACTIVE` sobre el borrado, porque de un
> perfil estudiantil cuelga todo su historial en cascada. Se cierra el acceso
> y se revocan sus sesiones.

</details>

## /api/validation — ValidationController

Archivo: `api/src/validation/validation.controller.ts`

> Consulta del Motor de Validación (§26, §76).
> 
> El veredicto de un recurso lo ve su dueño y el administrador. No es
> información sensible en sí, pero decir públicamente que el certificado de
> alguien quedó `INCONCLUSIVE` sería exponer algo que no le corresponde a
> nadie más.

| Método | Ruta | Acceso | Entrada | Llama a | Qué hace |
|---|---|---|---|---|---|
| GET | `/api/validation/queue` | ADMIN |  | `validation.queueStats` | Estado de la cola de validación. |
| POST | `/api/validation/run` | ADMIN | `Query(limit): string` | `worker.runOnce` | Procesar la cola ahora. |
| POST | `/api/validation/reprocess-outdated` | ADMIN | `Query(limit): string` | `validation.reprocessOutdated` | Vuelve a encolar lo validado con una versión anterior del validador.<br>HTTP 200 |
| GET | `/api/validation/manual-reviews` | CAREER_DIRECTOR, ADMIN | `Query(estado): string`<br>`Query(limit): string` | `validation.pendingManualReviews` | V7.1 §5.3 fase 3: bandeja de todas las credenciales presentadas, pendientes primero. |
| POST | `/api/validation/manual-reviews/:certificateId` | CAREER_DIRECTOR | `Param(certificateId, ParseUUIDPipe): string`<br>`Body: DecideManualReviewDto` | `validation.decideManualReview`<br>`validation.validationStatusView` | Dirección decide la revisión excepcional: es la única vía para corroborar una histórica sin verificador.<br>HTTP 200 |
| POST | `/api/validation/manual-reviews/:certificateId/recheck` | CAREER_DIRECTOR | `Param(certificateId, ParseUUIDPipe): string` | `validation.recomprobarCredencial` | V7.1 §5.5: Dirección vuelve a comprobar una credencial pendiente con el modelo vigente.<br>HTTP 200 |
| GET | `/api/validation/:resourceType/:resourceId` | STUDENT, ADMIN | `Param(resourceType): string`<br>`Param(resourceId, ParseUUIDPipe): string` | `validation.findForOrFail`<br>`certificates.findOne`<br>`validation.puedeRecomprobar`<br>`validation.validationStatusView`<br>`validation.canRequestManualReview` | Veredicto de validación de un recurso propio. |

## /api/verified-emails — VerifiedEmailsController

Archivo: `api/src/validation/verified-emails.controller.ts`

> V9 · Correos personales comprobados del estudiante (para reconocer al
> destinatario de sus insignias de Credly, Coursera, Accredible…).

| Método | Ruta | Acceso | Entrada | Llama a | Qué hace |
|---|---|---|---|---|---|
| GET | `/api/verified-emails` | STUDENT |  | `emails.list` | Mis correos personales (comprobados y pendientes) |
| POST | `/api/verified-emails` | STUDENT | `Body: AddVerifiedEmailDto` | `emails.request` | Agregar un correo personal: envía un código de seis dígitos a ese buzón<br>límite { default: LIMITE_CORREOS } |
| POST | `/api/verified-emails/:id/resend` | STUDENT | `Param(id, ParseUUIDPipe): string` | `emails.list`<br>`emails.request` | Reenviar el código<br>límite { default: LIMITE_CORREOS } |
| POST | `/api/verified-emails/:id/confirm` | STUDENT | `Param(id, ParseUUIDPipe): string`<br>`Body: ConfirmVerifiedEmailDto` | `emails.confirm` | Confirmar con el código recibido<br>límite { default: { limit: 10, ttl: 60_000 } } · HTTP 200 |
| DELETE | `/api/verified-emails/:id` | STUDENT | `Param(id, ParseUUIDPipe): string` | `emails.remove` | Quitar un correo personal<br>HTTP 204 |

## /api/(sin prefijo) — RetiredCredentialsController

Archivo: `api/src/verifiable-credentials/retired-credentials.controller.ts`

> V7.1 §7 · Registros verificables propios: retirados.
> 
> Afinia ya no emite ni verifica documentos propios. Todas las rutas que
> tenía el módulo (emitir, política, registro, descargas, y las públicas de
> verificación, claves, estado y Open Badges) responden **410** con un texto
> neutro: no confirman ni niegan la vigencia de nada y no devuelven datos de
> ninguna persona. Las tablas, claves y migraciones se conservan como
> histórico interno; la lectura de QR externos y el QR del perfil no dependen
> de este módulo.

| Método | Ruta | Acceso | Entrada | Llama a | Qué hace |
|---|---|---|---|---|---|
| ALL | `/api/credentials y /api/credentials/*` | Público |  |  | `credentials` |
| ALL | `/api/public/credentials y /api/public/credentials/*` | Público |  |  | `publicCredentials` |

