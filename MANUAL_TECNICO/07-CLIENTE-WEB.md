# Parte 7 · Cliente web: rutas, pantallas, componentes y llamadas a la API

React 18 + Vite 5 + TypeScript, `react-router-dom` 6, `axios`, `recharts`, `framer-motion`, `react-icons`. Código en `web/src`.

## Mapa de rutas (`web/src/App.tsx`)

| Ruta | Elemento | Archivo |
|---|---|---|
| `/login` | `<LoginPage />` | `./pages/LoginPage` |
| `/` | `<LandingPage />` | `./pages/LandingPage` |
| `/p/:slug` | `<PublicProfilePage />` | `./pages/PublicProfile` |
| `/proyecto/:token` | `<PublicProjectPage />` | `./pages/PublicProject` |
| `/verificar` | `<ServicioRetirado />` | `./pages/ServicioRetirado` |
| `/verificar/:code` | `<ServicioRetirado />` | `./pages/ServicioRetirado` |
| `/activar` | `<SetPasswordPage key="activate" mode="activate" />` | `./pages/auth/SetPasswordPage` |
| `/activar/solicitar` | `<RequestTokenPage key="activation" mode="activation" />` | `./pages/auth/RequestTokenPage` |
| `/recuperar` | `<RequestTokenPage key="reset" mode="reset" />` | `./pages/auth/RequestTokenPage` |
| `/restablecer` | `<SetPasswordPage key="reset" mode="reset" />` | `./pages/auth/SetPasswordPage` |
| `/student/bienvenida` | `<ProtectedRoute roles={[S]}> <WelcomeWizard /> </ProtectedRoute>` | `./pages/student/Welcome` |
| `/student` | `<StudentDashboard />` | `./pages/student/Dashboard` |
| `/student/profile` | `<StudentProfilePage />` | `./pages/student/Profile` |
| `/student/onboarding` | `<Navigate to="/student/profile?tab=intereses" replace />` |  |
| `/student/interests` | `<Navigate to="/student/profile?tab=intereses" replace />` |  |
| `/student/privacy` | `<Navigate to="/student/profile?tab=visibilidad" replace />` |  |
| `/student/collaboration` | `<StudentCollaborationPage />` | `./pages/student/Collaboration` |
| `/student/progress` | `<StudentProgressPage />` | `./pages/student/Progress` |
| `/student/projects` | `<StudentProjectsPage />` | `./pages/student/Projects` |
| `/student/activities` | `<StudentActivitiesPage />` | `./pages/student/Activities` |
| `/student/library` | `<StudentLibraryPage />` | `./pages/student/Library` |
| `/student/evidences` | `<StudentEvidencesPage />` | `./pages/student/Evidences` |
| `/student/affinity` | `<StudentAffinityPage />` | `./pages/student/Affinity` |
| `/student/recommendations` | `<Navigate to="/student/activities" replace />` |  |
| `/teacher` | `<TeacherPanel />` | `./pages/teacher/Panel` |
| `/teacher/my-activities` | `<TeacherMyActivitiesPage />` | `./pages/teacher/MyActivities` |
| `/teacher/activities` | `<APestana to="/teacher" tab="actividades" />` |  |
| `/teacher/students` | `<APestana to="/teacher" tab="estudiantes" />` |  |
| `/teacher/projects` | `<APestana to="/teacher" tab="proyectos" />` |  |
| `/teacher/reports` | `<APestana to="/teacher" tab="semestre" />` |  |
| `/teacher/team-needs` | `<APestana to="/teacher" tab="equipos" />` |  |
| `/teacher/points` | `<StudentPointsPage />` | `./pages/staff/StudentPoints` |
| `/teacher/recognitions` | `<Navigate to="/teacher/points" replace />` |  |
| `/teacher/resources` | `<DirectorLearningResourcesPage />` | `./pages/director/LearningResources` |
| `/director` | `<DirectorDashboard />` | `./pages/director/Dashboard` |
| `/director/activities` | `<DirectorActivitiesPage />` | `./pages/director/Activities` |
| `/director/constancies` | `<DirectorConstanciesPage />` | `./pages/director/Constancies` |
| `/director/approvals` | `<DirectorApprovalsPage />` | `./pages/director/Approvals` |
| `/director/analytics` | `<DirectorAnalyticsPage />` | `./pages/director/Analytics` |
| `/director/affinity` | `<APestana to="/director/analytics" tab="afinidad" />` |  |
| `/director/resources` | `<DirectorLearningResourcesPage />` | `./pages/director/LearningResources` |
| `/director/trends` | `<APestana to="/director/analytics" tab="evolucion" />` |  |
| `/director/credential-reviews` | `<CredentialReviewsPage />` | `./pages/director/CredentialReviews` |
| `/director/points` | `<StudentPointsPage />` | `./pages/staff/StudentPoints` |
| `/director/recognitions` | `<Navigate to="/director/points" replace />` |  |
| `/director/gamification` | `<AdminGamificationPage />` | `./pages/admin/Gamification` |
| `/director/autonomy` | `<TeacherAutonomyPage />` | `./pages/director/TeacherAutonomy` |
| `/society` | `<SocietyDashboard />` | `./pages/society/Dashboard` |
| `/society/activities` | `<SocietyActivitiesPage />` | `./pages/society/Activities` |
| `/society/metrics` | `<SocietyMetricsPage />` | `./pages/society/Metrics` |
| `/society/participants` | `<SocietyParticipantsPage />` | `./pages/society/Participants` |
| `/admin` | `<AdminHomePage />` | `./pages/admin/Home` |
| `/admin/users` | `<AdminUsersPage />` | `./pages/admin/Users` |
| `/admin/imports` | `<AdminImportsPage />` | `./pages/admin/Imports` |
| `/admin/activities` | `<AdminActivitiesPage />` | `./pages/admin/Activities` |
| `/admin/mail` | `<AdminMailPage />` | `./pages/admin/Mail` |
| `/admin/areas` | `<AdminAreasSkillsPage />` | `./pages/admin/AreasSkills` |
| `/admin/skill-requests` | `<AdminSkillRequestsPage />` | `./pages/admin/SkillRequests` |
| `/admin/skills` | `<Navigate to="/admin/areas?tab=skills" replace />` |  |
| `/admin/activity-categories` | `<AdminActivityCategoriesPage />` | `./pages/admin/ActivityCategories` |
| `/admin/gamification` | `<AdminGamificationPage />` | `./pages/admin/Gamification` |
| `/admin/points` | `<StudentPointsPage />` | `./pages/staff/StudentPoints` |
| `/admin/recognitions` | `<Navigate to="/admin/points" replace />` |  |
| `/admin/resources` | `<DirectorLearningResourcesPage />` | `./pages/director/LearningResources` |
| `/admin/credential-reviews` | `<CredentialReviewsPage />` | `./pages/director/CredentialReviews` |
| `/admin/audit` | `<AdminAuditPage />` | `./pages/admin/Audit` |
| `/ayuda` | `<HelpPage />` | `./pages/help/Help` |
| `/proyectos` | `<CareerProjectsPage />` | `./pages/CareerProjects` |
| `/notificaciones` | `<NotificationsPage />` | `./pages/Notifications` |
| `*` | `<RootRedirect />` |  |

Las rutas `/student/*`, `/teacher/*`, `/director/*`, `/society/*` y `/admin/*` están dentro de `ProtectedRoute` + `RoleGate`: sin sesión llevan a `/login`, y con otro rol al inicio de ese rol.

## Menú por rol (`web/src/navigation.ts`)

- `/student` — **Inicio**: Cómo vas y qué puedes hacer ahora
- `/student/profile` — **Mi perfil**: Tus datos, intereses y tecnologías
- `/student/projects` — **Proyectos**: Lo que construiste y tu aporte
- `/student/evidences` — **Evidencias y credenciales**: Certificados y constancias que te respaldan
- `/student/affinity` — **Áreas de afinidad**: Las áreas en las que destacas
- `/student/activities` — **Actividades**: Talleres y eventos para inscribirte
- `/student/library` — **Biblioteca**: Recursos para aprender
- `/proyectos` — **Proyectos de la carrera**: Lo que hacen tus compañeros
- `/student/collaboration?tab=contactos` — **Contactos**: Compañeros que guardaste
- `/student/collaboration?tab=equipos` — **Equipos**: Equipos que buscan gente
- `/student/progress` — **Mi progreso**: Puntos, insignias y recompensas
- `/student/progress?tab=resumen` — **Resumen de trayectoria**: Tu historia lista para compartir
- `/ayuda` — **Ayuda**: Preguntas frecuentes y tutorial
- `/teacher` — **Inicio / Panel académico**: Un vistazo a tus estudiantes
- `/teacher/my-activities` — **Mis actividades**: Las actividades que organizas
- `/teacher?tab=actividades` — **Actividades de la carrera**: Todo lo que se ofrece en la carrera
- `/teacher?tab=estudiantes` — **Estudiantes**: Quiénes son y qué están haciendo
- `/teacher?tab=proyectos` — **Proyectos de estudiantes**: Revisa sus proyectos y respaldos
- `/teacher?tab=equipos` — **Necesidades de equipo**: Equipos que buscan integrantes
- `/teacher?tab=semestre` — **Reporte por semestre**: Cómo va cada semestre
- `/teacher/points` — **Puntos de estudiantes**: Reconoce su participación
- `/teacher/resources` — **Proponer recursos**: Sugiere material para aprender
- `/proyectos` — **Proyectos de la carrera**: La galería pública de la carrera
- `/ayuda` — **Ayuda**: Preguntas frecuentes y tutorial
- `/director` — **Inicio**: Lo que espera tu decisión
- `/director/approvals` — **Aprobaciones**: Actividades propuestas por revisar
- `/director/credential-reviews` — **Revisión de credenciales**: Credenciales externas que esperan tu decisión
- `/director/autonomy` — **Autonomía docente**: Qué puede aprobar cada docente
- `/director/activities` — **Actividades**: Todas las actividades de la carrera
- `/director/constancies` — **Participaciones**: Quién participó y en qué
- `/director/resources` — **Recursos**: Material de aprendizaje publicado
- `/proyectos` — **Proyectos de la carrera**: La galería pública de la carrera
- `/director/analytics` — **Analítica**: Participación, afinidad y tendencias
- `/director/points` — **Puntos de estudiantes**: Reconocimientos otorgados
- `/director/gamification` — **Criterios de puntos**: Cómo se ganan los puntos
- `/ayuda` — **Ayuda**: Preguntas frecuentes y tutorial
- `/society` — **Inicio**: Tus actividades de un vistazo
- `/society/activities` — **Mis actividades**: Crea y organiza tus actividades
- `/society/participants` — **Participantes**: Inscritos y asistencia
- `/society/metrics` — **Métricas**: El alcance de lo que organizas
- `/proyectos` — **Proyectos de la carrera**: La galería pública de la carrera
- `/ayuda` — **Ayuda**: Preguntas frecuentes y tutorial
- `/admin` — **Inicio**: Lo que requiere tu atención
- `/admin/users` — **Usuarios**: Cuentas, roles y activación
- `/admin/imports` — **Importar padrón**: Altas desde la lista oficial
- `/admin/areas` — **Áreas y habilidades**: Áreas académicas y tecnologías
- `/admin/skill-requests` — **Pedidos de tecnologías**: Tecnologías que piden agregar
- `/admin/activity-categories` — **Categorías**: Tipos de actividad
- `/admin/activities` — **Actividades / oportunidades**: Internas y externas
- `/admin/resources` — **Recursos**: Material de aprendizaje
- `/proyectos` — **Proyectos de la carrera**: La galería de la carrera
- `/admin/gamification` — **Gamificación**: Cómo se ganan los puntos
- `/admin/points` — **Puntos de estudiantes**: Concesiones y propuestas
- `/admin/credential-reviews` — **Revisión de credenciales**: Consulta en solo lectura
- `/admin/audit` — **Auditoría**: Qué pasó y quién lo hizo
- `/ayuda` — **Ayuda**: Preguntas frecuentes y tutorial
- `/student` — **Inicio**
- `/student/activities` — **Actividades**
- `/student/projects` — **Proyectos**
- `/student/profile` — **Perfil**
- `/teacher` — **Inicio**
- `/teacher?tab=estudiantes` — **Estudiantes**
- `/teacher/my-activities` — **Actividades**
- `/teacher?tab=proyectos` — **Proyectos**
- `/director` — **Inicio**
- `/director/approvals` — **Aprobar**
- `/director/activities` — **Actividades**
- `/director/analytics` — **Analítica**
- `/society` — **Inicio**
- `/society/activities` — **Actividades**
- `/society/participants` — **Inscritos**
- `/society/metrics` — **Métricas**

## Capa de servicios: cada función y el endpoint que llama

### `authService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `login` | `POST /auth/login` |  |
| `me` | `GET /auth/me` |  |
| `logout` | `POST /auth/logout` | Cierra la sesión en el servidor, no solo en el navegador (§14). |
| `sessions` | `GET /auth/sessions` |  |
| `logoutAll` | `DELETE /auth/sessions` |  |

### `activationService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `request` | `POST /activation/request` |  |
| `check` | `POST /activation/check` |  |
| `activate` | `POST /activation/activate` |  |
| `forgotPassword` | `POST /activation/forgot-password` |  |
| `resetPassword` | `POST /activation/reset-password` |  |

### `mailService`

Diagnóstico del correo, solo administración.

| Función | Endpoint(s) | Nota |
|---|---|---|
| `status` | `GET /mail/status` |  |
| `verify` | `POST /mail/verify` |  |
| `test` | `POST /mail/test` |  |

### `importsService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `preview` | `POST /imports/:x/preview` |  |
| `apply` | `POST /imports/:x/:x/apply` |  |
| `discard` | `POST /imports/:x/:x/discard` |  |
| `list` | `GET /imports/:x` |  |
| `detail` | `GET /imports/:x/:x` |  |

### `profileService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `getMine` | `GET /profiles/me` |  |
| `create` | `POST /profiles/me` |  |
| `update` | `PATCH /profiles/me` |  |
| `summary` | `GET /profiles/me/summary` |  |
| `allowedView` | `GET /profiles/:x/allowed` |  |
| `listStudents` | `GET /profiles/students` |  |
| `setPreferredAreas` | `PUT /profiles/me/preferred-areas` | Áreas de preferencia: selección del catálogo con prioridad 1-5 (RF5). |
| `freeInterests` | `GET /profiles/me/free-interests` | Intereses en texto libre, distintos de las áreas de preferencia (RF5). |
| `addFreeInterest` | `POST /profiles/me/free-interests` |  |
| `updateFreeInterest` | `PATCH /profiles/me/free-interests/:x` |  |
| `removeFreeInterest` | `DELETE /profiles/me/free-interests/:x` |  |
| `skillInterests` | `GET /profiles/me/skill-interests` | Tecnologías de interés (V2 §21). Reemplazo completo. |
| `replaceSkillInterests` | `PUT /profiles/me/skill-interests` |  |
| `replaceInterests` | `PUT /profiles/me/interests` | Reemplaza el conjunto de intereses: lo que no viene, se quita. |
| `onboarding` | `GET /profiles/me/onboarding` | Bienvenida: estado, paso actual y cierre. |
| `saveOnboardingStep` | `PATCH /profiles/me/onboarding` |  |
| `completeOnboarding` | `POST /profiles/me/onboarding/complete` |  |
| `confirmInstitutional` | `POST /profiles/me/onboarding/institutional-confirmation` | Paso 1: confirmo mis datos institucionales (bio opcional). |
| `onboardingPrivacy` | `POST /profiles/me/onboarding/privacy` | Paso 4: privacidad básica. |
| `visibility` | `GET /profiles/me/visibility` | Qué comparto en mi perfil compartible (§44). |
| `setVisibility` | `PUT /profiles/me/visibility` |  |

### `onboardingService`

Cuestionario Inicial de Orientación Académica (§16).

Responder no crea intereses: los crea la confirmación posterior.

| Función | Endpoint(s) | Nota |
|---|---|---|
| `questionnaire` | `GET /onboarding/questionnaire` |  |
| `current` | `GET /onboarding/me` |  |
| `history` | `GET /onboarding/me/history` |  |
| `submit` | `POST /onboarding/runs` |  |
| `confirm` | `POST /onboarding/runs/:x/confirm` |  |

### `catalogService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `areas` | `GET /academic-areas` |  |
| `skills` | `GET /skills` |  |
| `activityCategories` | `GET /activity-categories` | Catálogo administrable de categorías de actividad (RF4). |

### `approvalPolicyService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `mine` | `GET /approval-policies/me` |  |
| `list` | `GET /approval-policies` | V7.1 §4.1: vigentes (por omisión), revocadas o todas. |
| `grant` | `POST /approval-policies` |  |
| `revoke` | `POST /approval-policies/:x/revoke` |  |
| `teachers` | `GET /approval-policies/teachers` |  |
| `directActions` | `GET /approval-policies/direct-actions` |  |

### `learningResourceService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `pending` | `GET /learning-resources/reviews/pending` | V4.1 A41-014 (§9.4): bandeja de Dirección. |
| `review` | `POST /learning-resources/:x/review` |  |
| `list` | `GET /learning-resources` | V7.1 §4.1: `status` vigentes / retirados / todos (Dirección y Administración). |
| `create` | `POST /learning-resources` |  |
| `update` | `PATCH /learning-resources/:x` |  |

### `collaborationService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `publicProfile` | `GET /public/profiles/:x` |  |
| `myPublicLink` | `GET /profiles/me/public-link` |  |
| `setPhoto` | `PUT /profiles/me/photo` | V6 §8.3: foto propia opcional. |
| `removePhoto` | `DELETE /profiles/me/photo` |  |
| `rotatePublicLink` | `POST /profiles/me/public-link/rotate` |  |
| `requestContact` | `POST /contacts/requests` |  |
| `receivedRequests` | `GET /contacts/requests/received` |  |
| `sentRequests` | `GET /contacts/requests/sent` |  |
| `decideContactRequest` | `PATCH /contacts/requests/:x` |  |
| `cancelContactRequest` | `DELETE /contacts/requests/:x` |  |
| `contacts` | `GET /contacts` |  |
| `removeContact` | `DELETE /contacts/:x` |  |
| `createTeamNeed` | `POST /team-needs` |  |
| `openNeeds` | `GET /team-needs` |  |
| `needsForMe` | `GET /team-needs/for-me` | V6 §8.5: «Equipos → Para ti», con el porqué de cada una. |
| `searchPeople` | `GET /contacts/search` | V6 §8.4: buscar entre quienes aceptaron ser encontrados (mínimo 3 letras, hasta 10). |
| `myNeeds` | `GET /team-needs/mine` |  |
| `updateTeamNeed` | `PATCH /team-needs/:x` |  |
| `teamSuggestions` | `GET /team-needs/:x/suggestions` |  |
| `createTeam` | `POST /team-needs/:x/team` |  |
| `myTeams` | `GET /teams/mine` |  |
| `renameTeam` | `PATCH /teams/:x` |  |
| `inviteToTeam` | `POST /teams/:x/invitations` |  |
| `myTeamInvitations` | `GET /teams/invitations/mine` |  |
| `decideTeamInvitation` | `PATCH /teams/invitations/:x` |  |
| `applyToNeed` | `POST /team-needs/:x/applications` |  |
| `applicationsForNeed` | `GET /team-needs/:x/applications` |  |
| `myApplications` | `GET /team-applications/mine` |  |
| `decideApplication` | `PATCH /team-applications/:x` |  |
| `withdrawApplication` | `DELETE /team-applications/:x` |  |
| `myChannels` | `GET /profiles/me/contact-channels` |  |
| `saveChannels` | `PUT /profiles/me/contact-channels` |  |
| `saveContactNote` | `PATCH /contacts/:x/note` |  |

### `gamificationService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `myProgress` | `GET /gamification/me` |  |
| `wallet` | `GET /gamification/me/wallet` | Saldo canjeable, puntos por periodo y mis canjes. |
| `scopePoints` | `GET /gamification/scope-points` |  |
| `availableCriteria` | `GET /gamification-criteria/available` | Criterios vigentes que se pueden elegir (participación en actividades o proyecto). |
| `proposals` | `GET /gamification/proposals` |  |
| `propose` | `POST /gamification/proposals` |  |
| `studentHistory` | `GET /gamification/students/:x/history` | V5 §10.3: historial de un estudiante (docente: solo su alcance). |
| `reviewProposal` | `POST /gamification/proposals/:x/review` |  |

### `trajectoryService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `sections` | `GET /trajectory-summary/sections` |  |
| `items` | `GET /trajectory-summary/items` | V3 §43.2: ítems elegibles por sección. |
| `history` | `GET /trajectory/me` | V3 §42: histórico completo con niveles. |
| `preview` | `POST /trajectory-summary/preview` |  |
| `pdf` | `POST /trajectory-summary/pdf` | Descarga el PDF. |

### `analyticsService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `myEvolution` | `GET /reports/me/evolution` |  |
| `studentEvolution` | `GET /reports/student/:x/evolution` |  |
| `teacherSupportSummary` | `GET /reports/teacher/support-summary` |  |
| `directorTrends` | `GET /reports/director/trends` |  |
| `directorAffinityMap` | `GET /reports/director/affinity-map` |  |
| `societyMetrics` | `GET /reports/society/activities` |  |

### `activityService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `page` | `GET /activities` | V3 B23: una página del listado, con lo más próximo primero. |
| `list` | `GET /activities` |  |
| `get` | `GET /activities/:x` |  |
| `duplicate` | `POST /activities/:x/duplicate` | V4.1 A41-010: copia como borrador nuevo, sin fechas ni participantes. |
| `favorite` | `PUT /activities/:x/favorite` | V5-01: favorito personal; no recomienda ni reserva lugar. |
| `unfavorite` | `DELETE /activities/:x/favorite` |  |
| `responsibles` | `GET /activities/responsibles` | V5-02: responsables de actividades publicadas (solo nombre y rol). |
| `deleteDraft` | `DELETE /activities/:x` | V5-06: borrar un borrador propio sin historia. |
| `create` | `POST /activities` |  |
| `update` | `PATCH /activities/:x` |  |
| `registerInterest` | `POST /activities/:x/register-interest` |  |
| `register` | `POST /activities/:x/register` |  |
| `cancelRegistration` | `POST /activities/:x/cancel-registration` | Baja voluntaria, solo antes de que confirmen la participación (§23). |
| `confirm` | `PATCH /activities/:x/confirm-participation` | V5 §6: admitir (`accepted`), no admitir (`rejected`, con motivo) o registrar asistencia. |
| `participants` | `GET /activities/:x/participants` |  |
| `closeAttendance` | `POST /activities/:x/attendance/close` | V4.1 A41-011: cerrar el acta de asistencia de una actividad terminada. |
| `correctParticipation` | `POST /activities/:x/participation-correction` | V4.1 A41-011: corrección excepcional (Dirección o Administración), con motivo. |
| `managed` | `GET /activities/managed` | V7.1 §4.1: lo que gestiona quien consulta. Tipo, origen, estado y revisión son opcionales y los filtra el servidor. |
| `submit` | `POST /activities/:x/submit` | V2 §27: enviar a Dirección, decidir, pendientes e historia. |
| `cancelSubmission` | `POST /activities/:x/cancel-submission` | V3.2 §23.1: retirar el envío antes de la decisión de Dirección. |
| `review` | `POST /activities/:x/review` |  |
| `pendingReviews` | `GET /activities/reviews/pending` |  |
| `reviewHistory` | `GET /activities/:x/reviews` |  |
| `people` | `GET /activities/people` | V3.2 §16–§17: candidatos para responsables o contactos, con búsqueda. |
| `myScope` | `GET /activities/my-scope` | Semestres habilitados del docente (V2 §28). |
| `myRegistrations` | `GET /activities/my-registrations` |  |

### `projectService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `mine` | `GET /projects/my` |  |
| `get` | `GET /projects/:x` |  |
| `create` | `POST /projects` |  |
| `images` | `GET /projects/:x/images` | V5 §13.4: imágenes de muestra (0 a 5) y «Proyectos de la carrera». |
| `addImage` | `POST /projects/:x/images` |  |
| `updateImage` | `PATCH /projects/:x/images/:x` |  |
| `removeImage` | `DELETE /projects/:x/images/:x` |  |
| `community` | `GET /projects/community` |  |
| `communityOwners` | `GET /projects/community/owners` | V7.1 §11: responsables de proyectos visibles en la galería (nombre, sin correo). |
| `points` | `GET /projects/:x/points` | V5 BATCH 14: puntos que dio el proyecto, con criterio y quién los otorgó. |
| `analyzeRepository` | `POST /projects/repository/analyze` | V5 §11.1: analizar un repositorio antes de guardar (no guarda nada). |
| `invite` | `POST /projects/:x/invitations` | V5-28: invitar a un contacto; solo es integrante cuando acepta. |
| `update` | `PATCH /projects/:x` |  |
| `readiness` | `GET /projects/:x/readiness` | V3 §22: requisitos pendientes para activar. |
| `publicView` | `GET /projects/public/:x` | V3 §40: resumen público por enlace (sin sesión). |
| `institutional` | `GET /projects/institutional` | Portafolio institucional que consulta el docente (RF15). |
| `members` | `GET /projects/:x/members` |  |

### `projectFeedbackService`

Retroalimentación académica del docente sobre un proyecto (RF16).

| Función | Endpoint(s) | Nota |
|---|---|---|
| `list` | `GET /projects/:x/feedback` |  |
| `create` | `POST /projects/:x/feedback` |  |
| `update` | `PATCH /projects/:x/feedback/:x` |  |

### `uploadService`

Subida de archivos (§27).

Devuelve un identificador que después se adjunta a la evidencia o al
certificado. El servidor comprueba que quien lo adjunta es quien lo subió.

| Función | Endpoint(s) | Nota |
|---|---|---|
| `upload` | `POST /uploads` |  |
| `fileUrl` |  | URL absoluta para abrir o descargar un archivo ya subido. |

### `validationService`

Consulta del Motor de Validación (§26).

| Función | Endpoint(s) | Nota |
|---|---|---|
| `forResource` | `GET /validation/:x/:x` |  |
| `queue` | `GET /validation/queue` |  |

### `verifiedEmailService`

V9: correos personales comprobados (Credly, Coursera… emiten a esos correos).

| Función | Endpoint(s) | Nota |
|---|---|---|
| `list` | `GET /verified-emails` |  |
| `add` | `POST /verified-emails` |  |
| `resend` | `POST /verified-emails/:x/resend` |  |
| `confirm` | `POST /verified-emails/:x/confirm` |  |
| `remove` | `DELETE /verified-emails/:x` |  |

### `skillRequestService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `list` | `GET /skill-requests` |  |
| `decide` | `POST /skill-requests/:x/decision` |  |

### `projectDetailService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `removeMember` | `DELETE /projects/:x/members/:x` | V4.1 A41-023: excluir del proyecto (no del equipo), con motivo si viene de un equipo. |
| `suggestions` | `GET /projects/:x/suggestions` |  |
| `acceptSuggestion` | `POST /projects/:x/suggestions/accept` |  |
| `dismissSuggestion` | `POST /projects/:x/suggestions/dismiss` |  |
| `requestSkill` | `POST /projects/:x/suggestions/request-skill` |  |
| `galleryConsent` | `PUT /projects/:x/my-gallery-consent` | V6 §7.5: mostrar o no mi nombre y roles en la galería de la carrera. |
| `membersDetailed` | `GET /projects/:x/members/detailed` |  |
| `confirmMyContribution` | `PUT /projects/:x/my-contribution` | §33: solo el propio integrante confirma lo que hizo. |
| `proposeContribution` | `PATCH /projects/:x/members/:x/contribution` | El responsable propone; retira la confirmación anterior. |
| `checks` | `GET /projects/:x/checks` |  |
| `confirmSkill` | `POST /projects/:x/feedback/skills/:x` | V3 §29: el docente confirma una tecnología declarada con retroalimentación específica. |
| `requestCorrection` | `POST /projects/:x/my-contribution/correction` | V3 §30: el integrante pide corregir lo que le propusieron. |
| `recheck` | `POST /projects/:x/checks/recheck` |  |
| `timeline` | `GET /projects/:x/timeline` |  |

### `evidenceService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `create` | `POST /evidences` | Evidencia autonoma: se asocia a proyecto, actividad o area segun corresponda. |
| `mine` | `GET /evidences/my` |  |
| `remove` | `DELETE /evidences/:x` |  |
| `add` | `POST /projects/:x/evidences` | Alta desde el detalle de un proyecto (ruta historica, sigue vigente). |
| `removeFromProject` | `DELETE /projects/:x/evidences/:x` |  |

### `certificateService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `mine` | `GET /certificates/external/my` |  |
| `create` | `POST /certificates/external` |  |
| `update` | `PATCH /certificates/external/:x` |  |
| `remove` | `DELETE /certificates/external/:x` |  |
| `check` | `POST /certificates/external/:x/check` | V7.1 §5.3: «Comprobar información» (vinculada con certificado modelo). |
| `requestManualReview` | `POST /certificates/external/:x/manual-review` | V3 §16: pide a Dirección la revisión excepcional de una histórica sin verificador. |
| `eligibleOpportunities` | `GET /certificates/external/eligible-opportunities` | V3 §15: oportunidades terminadas en las que ya puede adjuntar la credencial. |

### `manualReviewService`

V3 §16/§19: revisión manual excepcional (Dirección).

| Función | Endpoint(s) | Nota |
|---|---|---|
| `pending` | `GET /validation/manual-reviews` | V7.1 §5.3 fase 3: todas las presentadas (pendientes primero) o filtradas por estado. |
| `decide` | `POST /validation/manual-reviews/:x` |  |
| `recheck` | `POST /validation/manual-reviews/:x/recheck` | V7.1 §5.5: vuelve a comprobar una pendiente con el modelo vigente. |

### `validationReferenceService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `get` | `GET /activities/:x/validation-reference` |  |
| `save` | `PUT /activities/:x/validation-reference` |  |
| `updateModel` | `PUT /activities/:x/validation-reference/model` | V7.1 D03: «Adjuntar/actualizar certificado modelo» (solo Dirección), con motivo. |

### `constancyService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `eligible` | `GET /constancies/internal/eligible/:x` | Participantes confirmados de una actividad, marcando quien ya tiene constancia. |
| `byActivity` | `GET /constancies/internal/activity/:x` |  |
| `create` | `POST /constancies/internal` |  |
| `deliverInstitutionCertificates` | `POST /constancies/internal/institution-certificates/:x` | V3.2 §28.3: entregar el certificado institucional a confirmados. |
| `institutionStatus` | `GET /constancies/internal/institution-certificates/:x/status` | V7.1 D05: modo, entregados y qué falta. |
| `setGeneralFile` | `PUT /constancies/internal/institution-certificates/:x/general-file` | V7.1 D05: archivo real común del certificado general (se entrega solo al cumplirse fin y cierre). |
| `mine` | `GET /constancies/internal/my` |  |

### `affinityService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `mine` | `GET /affinity/me` |  |
| `recalculateMine` | `POST /affinity/recalculate/me` |  |
| `student` | `GET /affinity/student/:x` |  |
| `summary` | `GET /affinity/me/summary` |  |
| `breakdown` | `GET /affinity/me/areas/:x/breakdown` |  |
| `history` | `GET /affinity/me/history?limit=:x` |  |
| `weights` | `GET /affinity/weights` |  |
| `studentSummary` | `GET /affinity/student/:x/summary` | Consulta institucional: el backend aplica el alcance academico (RN-23). |
| `studentBreakdown` | `GET /affinity/student/:x/areas/:x/breakdown` |  |

### `recommendationService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `mine` | `GET /recommendations/me` |  |
| `detail` | `GET /recommendations/me/:x` | Abrir el detalle marca la recomendacion como vista (markAsViewed). |
| `decide` | `PATCH /recommendations/me/:x` |  |
| `history` | `GET /recommendations/me/history?status=:x` |  |
| `rules` | `GET /recommendations/rules` |  |

### `reportService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `teacherOverview` | `GET /reports/teacher/overview` |  |
| `teacherTeamNeeds` | `GET /reports/teacher/team-needs` |  |
| `teacherAffinity` | `GET /reports/teacher/affinity-summary` |  |
| `teacherProjects` | `GET /reports/teacher/projects-summary` |  |
| `directorOverview` | `GET /reports/director/overview` |  |
| `participationBySemester` | `GET /reports/director/participation-by-semester` |  |
| `directorProjects` | `GET /reports/director/projects-summary` |  |
| `directorPending` | `GET /reports/director/pending` | V3 §52: lo pendiente para el Inicio de Dirección. |
| `adminOverview` | `GET /reports/admin/overview` | V3 §54: Inicio de Administración. |
| `adminHome` | `GET /reports/admin/home` | V7.1 §3: totales reales de cada tarjeta del Inicio de Administración. |
| `adminHomeDetail` | `GET /reports/admin/home/:x/:x` | V7.1 §3.1: «Detalles» de solo lectura (total real y los últimos 10). |
| `directorHome` | `GET /reports/director/home` | V7.1 §13: el Inicio de Dirección, con sus propias rutas y su alcance. |
| `directorHomeDetail` | `GET /reports/director/home/:x/:x` |  |

### `adminService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `listUsers` | `GET /users` |  |
| `usersPage` | `GET /users` | V7.1 §4.1: una página de cuentas con el total del filtro. |
| `listUsersByRole` | `GET /users` | Cuentas de un rol (para elegir responsable, V3 §12.2). |
| `createUser` | `POST /users` |  |
| `updateUser` | `PATCH /users/:x` |  |
| `setStatus` | `PATCH /users/:x/status` | Cambia el estado de la cuenta (§12). Reactivar una pendiente no es posible. |
| `setInstitutionalData` | `PATCH /profiles/:x/institutional-data` | Semestre y código universitario de un estudiante (§17.1). |
| `resendActivation` | `POST /users/:x/resend-activation` |  |
| `deleteUser` | `DELETE /users/:x` |  |
| `roles` | `GET /roles` |  |
| `getSemesters` | `GET /users/:x/semesters` |  |
| `setSemesters` | `PUT /users/:x/semesters` |  |
| `createArea` | `POST /academic-areas` |  |
| `analyzeAreaTags` | `POST /academic-areas/tag-analysis` | Riesgos de unas etiquetas antes de guardar (V3 §9.4). No guarda nada. |
| `updateArea` | `PATCH /academic-areas/:x` |  |
| `createSkill` | `POST /skills` |  |
| `classifySkill` | `GET /skills/classify` | Área sugerida para una tecnología (V2 §23.3). No guarda nada. |
| `createActivityCategory` | `POST /activity-categories` |  |
| `updateActivityCategory` | `PATCH /activity-categories/:x` |  |
| `activityCategoryUsage` | `GET /activity-categories/:x/usage` |  |
| `updateSkill` | `PATCH /skills/:x` |  |
| `listCriteria` | `GET /gamification-criteria` |  |
| `createCriterion` | `POST /gamification-criteria` |  |
| `updateCriterion` | `PATCH /gamification-criteria/:x` |  |

### `aiService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `status` | `GET /ai/status` |  |
| `suggest` | `POST /ai/suggestions` |  |
| `accept` | `POST /ai/runs/:x/accept` |  |

### `helpService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `get` | `GET /help` |  |

### `auditService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `list` | `GET /audit/events` |  |
| `log` | `GET /audit/log` |  |
| `catalog` | `GET /audit/log/catalog` |  |

### `notificationService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `mine` | `GET /notifications/me` |  |
| `unreadCount` | `GET /notifications/me/unread-count` |  |
| `markRead` | `PATCH /notifications/:x/read` |  |
| `markAllRead` | `POST /notifications/me/read-all` |  |

### `libraryService`

V3.2 §35: Biblioteca de recursos con favoritos.

| Función | Endpoint(s) | Nota |
|---|---|---|
| `list` | `GET /library` |  |
| `favorite` | `PUT /library/:x/favorite` |  |
| `unfavorite` | `DELETE /library/:x/favorite` |  |
| `publishers` | `GET /library/publishers` | V7.1 §11: quiénes publicaron recursos visibles (nombre, sin correo; mínimo 2 letras). |

## Infraestructura del cliente

### `web/src/App.tsx`

#### función `RootRedirect` (interna)

Firma: `()`

#### función `APestana` (interna)

V3 §51/§52: una ruta que ahora es pestaña de otra pantalla. Conserva lo que
traía en la consulta (por ejemplo, un filtro) y le agrega la pestaña.

Firma: `({ to, tab }: Readonly<{ to: string; tab: string }>)`

#### función `RoleGate` (interna)

Firma: `({ roles, children }: Readonly<{ roles: string[]; children: ReactNode }>)`

#### función `App`

Firma: `()`

### `web/src/api/client.ts`

#### constante `SESSION_HINT` (interna)

Almacén de sesión (V2 §18).

El access token vive **solo en memoria**: dura 15 minutos y una recarga lo
pierde, que es lo que se busca. El refresh token ni siquiera llega a
JavaScript: la API lo guarda en una cookie HttpOnly que el navegador envía
solo a `/api/auth`. En `localStorage` queda únicamente una marca sin valor
secreto («hay una sesión que intentar renovar»), para no pedir una
renovación inútil a quien nunca inició sesión.

Valor: `'afinia_session'`

#### constante `tokenStore`

#### constante `api`

Valor: `axios.create({ baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3010/api', })`

#### constante `SESSION_REQUEST`

Opciones de las llamadas de sesión: cookie HttpOnly en vez de token en el cuerpo.

Valor: `{ withCredentials: true, headers: { 'X-Session-Transport': 'cookie' }, } as const`

#### tipo `ActivityListener` (interna)

Peticiones en curso. La barra de progreso superior se suscribe aqui, de modo
que refleja actividad real de red y no una animacion decorativa.

#### constante `requestActivity`

#### constante `setUnauthorizedHandler`

#### tipo `Intento` (interna)

Resultado de intentar renovar. Distinguir los dos fallos es lo que evita
expulsar a nadie por un corte de red: solo `invalida` cierra la sesion.

#### constante `enCurso` (interna)

Renovacion en curso, una sola para toda la pagina.

La comparten el arranque (AuthContext) y el interceptor. Antes cada uno
pedia la suya: al recargar podian salir dos a la vez con la misma cookie, y
como el refresh token rota, la segunda recibia 401 y cerraba la sesion que
la primera acababa de renovar.

Valor: `null`

#### función `canjear` (interna)

Firma: `() → Promise<Intento>`

#### función `conCerrojo` (interna)

Entre pestañas tambien hay una sola renovacion a la vez (Web Locks).

La cookie es comun a todas: si dos pestañas renuevan juntas, una rota el
token que la otra esta presentando. Con el cerrojo, la segunda espera y
canjea la cookie ya actualizada por la primera.

Firma: `(fn: () => Promise<Intento>) → Promise<Intento>`

#### función `intentarRenovar` (interna)

Firma: `() → Promise<Intento>`

#### función `renovarSesion`

Canjea la cookie de sesión por un access token nuevo.

Firma: `() → Promise<Renovada | null>`

#### función `apiError`

Firma: `(error: unknown, fallback = 'Ocurrió un error.') → string`

#### función `formErrors`

Errores de un formulario, separados por campo.

La API devuelve `fields: { campo: [mensajes] }`; cada formulario pone el
mensaje debajo de su casilla. Lo que no corresponde a ningún campo del
formulario queda en `general`, para un aviso arriba.

Firma: `(error: unknown, knownFields: string[] = []) → { general: string | null; fields: Record<string, string> }`

#### función `campoDelMensaje` (interna)

El campo del formulario de acceso del que habla un mensaje del servidor ('' si de ninguno).

Firma: `(low: string) → string`

#### función `authFieldErrors`

Firma: `(error: unknown) → { message: string | null; fields: Record<string, string> }`

### `web/src/auth/AuthContext.tsx`

#### función `AuthProvider`

Firma: `({ children }: Readonly<{ children: ReactNode }>)`

#### función `useAuth`

Firma: `()`

### `web/src/components/ActivityCard.tsx`

#### constante `RESULTADO_LABEL`

#### función `resumen`

«Bases de Datos, Redes +2»: lo justo para que la tarjeta no crezca (V3.2 §37).

Firma: `(nombres: string[], max = 2) → string`

#### función `admisionDe`

V6 §4.1: la admisión en palabras; cupo y admisión son cosas distintas.

Firma: `(a: Activity) → string`

#### función `plazasDe`

V6 §4.1: «X de Y plazas libres» o «Sin límite».

Firma: `(a: Activity) → string`

#### función `Rango` (interna)

Firma: `({ a }: Readonly<{ a: Activity }>)`

#### función `ActivityCard`

Tarjeta de actividad de alto fijo (V3.2 §37): imagen, título, tipo, estado,
inicio y fin, áreas y habilidades resumidas, modalidad, enlace de reunión,
primer enlace útil, cupo y acciones. La descripción se trunca: lo completo
está en «Ver detalle».

Firma: `({ a, onDetalle, aviso, acciones, }: Readonly<{ a: Activity; onDetalle: () => void; aviso?: string | null; acciones?: ReactNode; }>)`

#### función `ActivityDetail`

Detalle completo (V3.2 §37): todo lo que la tarjeta resume.

Firma: `({ a, onClose, acciones }: Readonly<{ a: Activity; onClose: () => void; acciones?: ReactNode }>)`

#### función `Carrusel` (interna)

V4.1 A41-006 (A.5): las imágenes de la actividad en el detalle. Con una sola
se ve como antes; con varias, anterior / siguiente con botones, flechas del
teclado y el número de imagen anunciado a los lectores de pantalla.

Firma: `({ a }: Readonly<{ a: Activity }>)`

### `web/src/components/ActivityManager.tsx`

#### constante `MAX_IMAGENES` (interna)

V4.1 A41-006 (A.5): tope de imágenes por actividad.

Valor: `5`

#### constante `esDocenteResponsable` (interna)

V6 §3.2: Dirección, la Sociedad o Administración cubren todo el público; un docente, solo lo suyo.

#### función `audienciaDe` (interna)

V6 §3.4: semestres a los que va la actividad; vacío = toda la carrera.

Firma: `(f: typeof emptyForm, soloDocentes: boolean) → number[]`

#### función `semestresPerdidos` (interna)

Semestres que estaban en el público y ya no (vacío = toda la carrera, 1.º–8.º).

Firma: `(antes: number[], despues: number[]) → number[]`

#### función `asignacionesDe` (interna)

La asignación guardada de cada docente responsable, para editar sin reconstruirla.

Firma: `(responsables: ActivityPerson[]) → Record<string, number[]>`

#### función `claveRevision` (interna)

Estado de revisión de una actividad, el mismo que filtra la API (V7.1 §4.1):
sin revisión requerida es «No requiere revisión» aunque la fila guarde otro.

Firma: `(a: Activity) → ActivityReviewStatus | 'unsubmitted'`

#### función `revision` (interna)

Estado de revisión (V2 §27) en palabras y color.

Firma: `(a: Activity) → { label: string; tone: string }`

#### constante `OPCIONES_ESTADO_ACTIVIDAD` (interna)

V7.1 §4.1: dos filtros independientes; nunca se mezclan los dos estados.

#### constante `RESULTADOS` (interna)

V3.2 §28: lo que ofrece una actividad interna al terminar.

#### constante `CAMPOS` (interna)

Campos que la API puede señalar, para mostrar cada error debajo del suyo (§6.4).

#### función `ActivityManager`

Firma: `({ activityType, filtroOrigen, puedeCrear = true, }: Readonly<{ activityType: 'academica' | 'extracurricular'; /** V3.2 §26: la vista «Externas» de Dirección …)`

#### función `ParticipantGroup` (interna)

Firma: `({ title, rows, empty, render, externa, }: Readonly<{ title: string; rows: Participant[]; empty: string; render: (r: Participant) => React.ReactNode; /** En u…)`

#### función `audienciaParaEnviar` (interna)

V6 §3.4: la audiencia que se envía. Al editar va siempre (vacía = toda la carrera).

Firma: `(esDocente: boolean, editando: boolean, propia: number[], final: number[]) → number[] | undefined`

#### función `textoReglaDeAdmision` (interna)

V5 §6.1 y V6 §4.1: qué pasa con una solicitud según la admisión y el cupo.

Firma: `(externa: boolean, modo: string, cupo: unknown) → string`

#### función `textoAudiencia` (interna)

Explicación del público según quién responde por la actividad.

Firma: `(esDocente: boolean, soloDocentes: boolean, audiencia: string) → string`

#### función `tituloAdmitir` (interna)

Ayuda del botón para dar un lugar a una solicitud.

Firma: `(lleno: boolean, externa: boolean) → string`

#### función `DetalleActividad` (interna)

V6 §3.6: lo que necesita saber quien opera una actividad que no creó.
Ver detalles no es editar: no hay acciones aquí.

Firma: `({ a, yo }: Readonly<{ a: Activity; yo?: string }>)`

#### constante `AVISO_AL_GUARDAR` (interna)

El aviso tras guardar, según lo que se hizo (si no está, «Cambios guardados.»).

Valor: `{ review: 'Enviada a revisión de Dirección.', publish: 'Actividad publicada: ya acepta inscripciones.', draft: 'Borrador guardado. Nadie más lo ve todavía.', }`

#### función `areasDeLaActividad` (interna)

Las áreas de una actividad: las de la relación o, si no hay, la principal.

Firma: `(a: Activity) → string[]`

#### función `imagenesDeLaActividad` (interna)

Las imágenes de una actividad: la galería o, si no hay, la portada.

Firma: `(a: Activity)`

#### interfaz `ContextoDelFormulario` (interna)

Lo que decide qué se valida y qué se envía: origen, modalidad, rol y audiencia.

#### función `erroresDeFormato` (interna)

V3.2 §6.4, §18: lo que está mal escrito, también en un borrador: título,
categoría, fechas en orden, enlaces https y formato del aula.

Firma: `(form: typeof emptyForm, ctx: ContextoDelFormulario) → Record<string, string>`

#### función `erroresParaPublicar` (interna)

V3.2 §21.1: lo mínimo para publicar o enviar a revisión.

Firma: `(form: typeof emptyForm, ctx: ContextoDelFormulario, previos: Record<string, string>) → Record<string, string>`

#### función `erroresDeLugarYOrigen` (interna)

Aula o reunión según la modalidad; proveedor y enlace si es externa; emisor del certificado.

Firma: `(form: typeof emptyForm, ctx: ContextoDelFormulario) → Record<string, string>`

#### función `erroresDeAudiencia` (interna)

V6 §3.2: a qué semestres se dirige y qué docente atiende cada uno.

Firma: `(form: typeof emptyForm, ctx: ContextoDelFormulario) → Record<string, string>`

#### función `datosDeResultado` (interna)

V3.2 §29: resultado, emisor del certificado y datos del proveedor.

Firma: `(form: typeof emptyForm, externa: boolean) → Record<string, unknown>`

#### función `datosDeResponsables` (interna)

Responsables y, por docente, los semestres que atiende (V6 §3.2; el servidor vuelve a validarlo).

Firma: `(form: typeof emptyForm, ctx: ContextoDelFormulario) → Record<string, unknown>`

#### función `cargaDeActividad` (interna)

Lo que se envía al servidor al guardar la actividad.

Firma: `(form: typeof emptyForm, ctx: ContextoDelFormulario & { activityType: string; editando: boolean }) → Record<string, unknown>`

### `web/src/components/ActivityTabs.tsx`

#### función `ActivityTabs`

V5 §5.1 (V5-10): tres pestañas estables —Académicas, Extracurriculares y
Externas—, cada una con su lista y su formulario tipado. El origen lo da la
pestaña: no hay un selector dentro del formulario que mezcle campos de una
externa en una interna. Las tres siguen siendo la misma tabla.

Al cambiar de pestaña con un formulario abierto se confirma antes de
descartarlo: nunca se vacía en silencio.

Firma: `({ vistas, soloSeguimiento = [], tipoDeExternas = 'academica', }: Readonly<{ /** Pestañas que ve el rol, en orden (§5.3). */ vistas: VistaActividades[]; /** P…)`

### `web/src/components/AiAssist.tsx`

#### constante `estado` (interna)

Un solo pedido de estado por sesión de pestaña: no cambia sin reiniciar la API.

Valor: `null`

#### función `useAiStatus`

Firma: `() → AiStatus | null`

#### función `AiAssist`

Botón de ayuda de IA (V2 §43). Si no hay proveedor o el rol no tiene la
tarea, no se muestra: la pantalla funciona igual sin él (§84).

La sugerencia aparece con su advertencia y dos salidas: usarla (se registra
quién la adoptó y se pasa al formulario, que la guarda por su camino normal)
o descartarla. Nunca se aplica sola.

Firma: `({ task, label, request, render, onUse, useLabel = 'Usar sugerencia', choices, }: Readonly<{ task: AiTask; label: string; /** Cuerpo del pedido, armado en el …)`

### `web/src/components/ArchivoProtegido.tsx`

#### constante `yaLocal` (interna)

Archivos protegidos (§27.1, §83): `/api/files/:key` exige sesión con el
token en la cabecera, y vive en el origen de la API, no en el de la web.
Un `<img src>` o un `<a href>` directos no llevan el token: el navegador
recibía 401 y la imagen o el documento no aparecían. Aquí se piden con el
cliente autenticado y se muestran desde una URL local (`blob:`).

#### función `pedir` (interna)

Firma: `(src: string) → Promise<Blob>`

#### función `ImagenProtegida`

Imagen de una actividad o un recurso, pedida con la sesión.

Firma: `({ src, alt = '', className, loading, fallback = null, }: Readonly<{ src: string; alt?: string; className?: string; loading?: 'lazy' | 'eager'; fallback?: Rea…)`

#### función `BotonArchivo`

Botón para ver un documento subido. PDF e imágenes se abren en otra
pestaña; cualquier otro tipo se descarga (nunca se interpreta en la web).

Firma: `({ src, nombre = 'documento', className = 'btn btn-secondary btn-sm', children, }: Readonly<{ src: string; nombre?: string; className?: string; children: Reac…)`

### `web/src/components/AreaSkillPicker.tsx`

#### constante `norm` (interna)

Normaliza para buscar sin tildes ni mayúsculas.

#### función `mensajeQuitarArea` (interna)

«También se quitan React y Vue, que solo pertenecen a esta área.»

Firma: `(nombres: string[]) → string`

#### función `AreaSkillPicker`

Selección relacional área → habilidades (V3 §4, §21.2).

Primero se eligen las áreas; después solo se ofrecen las habilidades de esas
áreas, agrupadas por área. Quitar un área quita también sus habilidades, así
nunca queda guardada una habilidad de un área no elegida (el servidor lo
exige igual). Se guardan IDs reales, nunca texto libre.

V3.2 §11.3: bajo cada área van sus habilidades y, aparte, las que la tienen
como secundaria («Relacionadas con esta área»).

V3.2 §11.4: si una habilidad aparece en dos áreas elegidas, queda marcada
en una sola —la de su contexto— y pulsarla en la otra la cambia de área.

Firma: `({ areas, skills, value, onChange, areaLabel = 'Áreas', skillLabel = 'Habilidades', maxAreas = 8, maxSkills = 15, areaError, skillError, confirmarQuitar = fal…)`

### `web/src/components/Avatar.tsx`

#### constante `AVATARES`

Avatares de catálogo (V3 §11.2). La lista coincide con `AVATAR_KEYS` de
`shared`; la API rechaza cualquier otra clave. Son ilustraciones, no fotos:
no hay imágenes que moderar.

#### función `Avatar`

Avatar de catálogo; sin clave, las iniciales.

Firma: `({ avatarKey, nombre, size = 44, }: Readonly<{ avatarKey?: string | null; nombre?: string; size?: number; }>)`

#### función `AvatarChooser`

Selector de avatar de catálogo.

Firma: `({ value, onChange }: Readonly<{ value: string | null; onChange: (k: string | null) => void }>)`

### `web/src/components/CambiosSinGuardar.tsx`

> V6 §4.4: no perder lo que la persona escribió al navegar.
> 
> Un solo mecanismo para todos los formularios: cada uno avisa si tiene
> cambios reales (`useCambiosSinGuardar(sucio)`) y este proveedor protege la
> salida —enlaces internos del menú, cambiar de pestaña, cerrar el formulario
> y recargar o cerrar la ventana— con el diálogo propio del sistema
> («Continuar editando» / «Descartar cambios y salir»), nunca `window.confirm`.
> 
> Límite conocido: el botón «Atrás» del navegador no se puede detener con
> `BrowserRouter`; recargar o cerrar la pestaña muestra el aviso nativo del
> navegador, que es el único que permiten.

#### función `CambiosSinGuardarProvider`

Firma: `({ children }: Readonly<{ children: ReactNode }>)`

#### función `useCambiosSinGuardar`

Registra un formulario. `sucio` = tiene cambios reales respecto de lo que
se cargó; `descartar` limpia su estado cuando la persona elige salir.

Firma: `(sucio: boolean, descartar: () => void)`

#### función `useConfirmarSalida`

Para quien no edita nada pero puede sacar a la persona de un formulario (pestañas).

Firma: `()`

### `web/src/components/CertificadoInstitucional.tsx`

#### función `CertificadoInstitucional`

V7.1 §6.3 (D05) · Certificado institucional de una actividad.

 - GENERAL: el responsable sube una vez el documento real; se entrega solo a
   los confirmados cuando la actividad terminó y la lista está cerrada. Si
   falta algo, se dice qué. Nunca se fabrica un documento.
 - INDIVIDUAL (o sin tipo, como antes): se entrega a cada estudiante su
   archivo. Lo ya entregado muestra «Entregado» con su fecha; reemplazarlo es
   excepcional y pide motivo.

Firma: `({ activity }: Readonly<{ activity: Activity }>)`

### `web/src/components/ComoSeCalculaAfinidad.tsx`

#### función `ComoSeCalculaAfinidad`

V7.1 §9 (PERF-05) · Cómo se calcula la afinidad, en palabras.

Usa los números reales del motor vigente (v7: los de V4 con la elegibilidad
de D04 y D01). Las tablas técnicas quedan aparte, para quien las necesite.
No muestra códigos ni prioridades numéricas. Los ejemplos del recuadro se
comprueban con el motor real en `e2e-v7.mjs batch8`.

Firma: `({ areas }: Readonly<{ areas: Area[] }>)`

### `web/src/components/CorreosComprobados.tsx`

#### función `CorreosComprobados`

V9 · Correos personales comprobados.

Credly, Coursera o Accredible emiten la insignia al correo con el que el
estudiante se inscribió (casi nunca el institucional) y lo guardan cifrado.
Para reconocerlo como destinatario, Afinia necesita saber que ese correo es
suyo: se comprueba con un código de seis dígitos enviado a ese buzón.

Firma: `()`

### `web/src/components/Declarations.tsx`

> Lo que el estudiante declara de sí mismo: áreas y tecnologías que le
> interesan o quiere mejorar. Es declarativo: orienta recomendaciones, nunca
> la afinidad (V2 §21). Ya no se declara un nivel de habilidad (V2 §22).
> 
> Los mismos selectores en la bienvenida y en «Mi perfil», para que declarar
> algo se vea y se sienta igual la primera vez y todas las siguientes.

#### constante `NIVEL_INTERES`

Tres niveles de interés en palabras; por dentro son las prioridades de §18.

Valor: `[ { prioridad: 1, label: 'Mucho' }, { prioridad: 3, label: 'Bastante' }, { prioridad: 5, label: 'Un poco' }, ]`

#### función `nivelDeInteres`

Una prioridad cualquiera (1-5) llevada al nivel en palabras más cercano.

Firma: `(prioridad: number) → number`

#### función `AreaChooser`

Firma: `({ areas, value, onChange, }: Readonly<{ areas: AcademicArea[]; value: string[]; onChange: (v: string[]) => void; }>)`

#### función `InterestChooser`

Firma: `({ areas, value, onChange, }: Readonly<{ areas: AcademicArea[]; value: Record<string, number>; onChange: (v: Record<string, number>) => void; }>)`

#### función `SkillInterestChooser`

Tecnologías de interés (V2 §21): un toque marca la tecnología con el tipo
del paso actual («me interesa» o «quiero mejorar»); otro toque la quita. Si
ya estaba con el otro tipo, se ve indicado y el toque la cambia.

Firma: `({ areas, skills, value, onChange, kind, destacadas, alto = true, }: Readonly<{ areas: AcademicArea[]; skills: Skill[]; value: Record<string, SkillInterestKin…)`

### `web/src/components/DetallesInicio.tsx`

#### interfaz `SegmentoDetalle`

V7.1 §3.1 · «Detalles» de una tarjeta del Inicio: modal de solo lectura.

Muestra el total real del conjunto y sus últimos 10, con fechas de Bolivia y
estados en palabras. No tiene ninguna acción que cambie datos: «Ir a
gestionar» lleva al módulo con el filtro del conjunto ya aplicado. El foco,
Escape y el regreso al botón que lo abrió los maneja `Modal`.

Lo reutiliza el Inicio de Dirección (V7-12) con sus propias consultas: el
componente no decide permisos, solo muestra lo que la API de cada rol
entrega.

#### función `DetallesInicio`

Firma: `({ titulo, resumen, segmentos, inicial, cargar, onClose }: Readonly<{ titulo: string; resumen: string; segmentos: SegmentoDetalle[]; inicial?: string; cargar:…)`

#### interfaz `ConfigTarjeta`

Lo que una tarjeta del Inicio muestra; las rutas y conjuntos los fija cada rol.

#### función `TarjetaInicio`

Una tarjeta del Inicio: su total real y «Detalles». Si su resumen falló, lo
dice y ofrece reintentar, sin mostrar un cero (§3.1, H13).

Firma: `({ id, config: c, r, atencion = false, onDetalles, onReintentar }: Readonly<{ id: string; config: ConfigTarjeta; r: ResumenTarjeta | undefined; atencion?: boo…)`

### `web/src/components/EstadosDeRespaldo.tsx`

#### constante `ESTADOS` (interna)

V6 §10.2 (HIST-02): qué significa cada estado de respaldo, en un solo lugar
que usan la trayectoria, los proyectos y las credenciales. Es el mismo texto
que `BACKING_STATES_EXPLAINED` en `shared`. Ninguno es un certificado.

#### función `EstadosDeRespaldo`

Firma: `()`

### `web/src/components/FiltroPersona.tsx`

#### función `FiltroPersona`

V7.1 §11: filtro por una persona (publicador en Biblioteca, responsable en
Proyectos de la carrera). Se escribe el nombre o los apellidos —con o sin
tildes, coma u orden— y se elige de las sugerencias que da el servidor. El
servidor solo sugiere personas con contenido visible, sin correos y desde
2 letras; el filtro se aplica por identificador, nunca por el nombre.

Firma: `({ label, valor, onChange, buscar, testId }: Readonly<{ label: string; valor: PersonaFiltro | null; onChange: (p: PersonaFiltro | null) => void; buscar: (q: s…)`

### `web/src/components/InicioRol.tsx`

> V7: el inicio de Docente, Dirección y Sociedad saluda y ofrece accesos con
> palabras simples, como el del estudiante. Solo enlaces a pantallas que ya
> existen; no cambia qué puede hacer cada rol.

#### función `SaludoRol`

Saludo con el nombre y la acción más común del rol.

Firma: `()`

#### función `AtajosRol`

«¿Qué quieres hacer?»: accesos con una línea que explica cada uno.

Firma: `()`

### `web/src/components/Layout.tsx`

#### función `activo` (interna)

Un ítem con `?tab=` (V2 §77: Equipos, CV, Preferencias) está activo solo con
esa pestaña; el ítem de la página está activo cuando ninguna de sus
pestañas con acceso propio lo está.

Firma: `(to: string, pathname: string, search: string, hermanos: string[]) → boolean`

#### función `Layout`

Firma: `()`

#### función `currentTitle` (interna)

Firma: `(role: string, path: string) → string`

### `web/src/components/ModeloDeReferencia.tsx`

#### función `ModeloDeReferencia`

V7.1 D03 · «Adjuntar/actualizar certificado modelo» (solo Dirección).

Sirve también con la oportunidad aprobada o finalizada. El modelo es
privado: solo se usa para comparar y nunca se entrega al estudiante. No
cambia ningún dato de la oportunidad ni reprocesa lo ya enviado; cada
cambio queda como una versión con su motivo.

Firma: `({ activityId, titulo, onClose }: Readonly<{ activityId: string; titulo: string; onClose: () => void; }>)`

### `web/src/components/NotificationBell.tsx`

#### función `NotificationBell`

Campana de la barra superior (V3 §33): solo el número de no leídas.

Se consulta al entrar, al cambiar de página y cada minuto, y deja de
preguntar con la pestaña oculta: nadie mira una campana que no ve.

Firma: `()`

### `web/src/components/OnboardingGate.tsx`

#### constante `CLAVE` (interna)

Una vez completada, la bienvenida no vuelve a preguntarse en la sesión.

Valor: `'onboarding:completada'`

#### función `OnboardingGate`

Hasta terminar la bienvenida, el estudiante solo ve la bienvenida.

Casi todo el sistema depende de tener el perfil: entrar a «Recomendaciones»
o a «Mis afinidades» sin haber dicho nada devolvía pantallas vacías, y un
estudiante nuevo no sabía por dónde empezar. Esto no es una medida de
seguridad —la API protege cada dato por su cuenta—, es el orden del camino.

Si la consulta falla, se deja pasar: un error de red no debe dejar a nadie
encerrado fuera del sistema.

Firma: `({ children }: Readonly<{ children: ReactNode }>)`

### `web/src/components/ParaTi.tsx`

#### constante `DE_OPORTUNIDAD` (interna)

Tipos que son oportunidades (actividades y cursos).

Valor: `new Set(['activity', 'opportunity', 'external_course'])`

#### función `ParaTi`

«Para ti» dentro de Actividades (V3 §34.2).

Recomienda lo que el estudiante quiere explorar o mejorar, no lo que ya
sabe: la afinidad no es un factor. Cada tarjeta dice por qué aparece.
V6 §9.1: sin «No me interesa» ni «Descartadas»; «Guardar» es un favorito
de acceso rápido que no cambia el orden.

Firma: `({ onChanged }: Readonly<{ onChanged?: () => void }>)`

### `web/src/components/PersonPicker.tsx`

#### constante `nombrePersona`

#### función `PersonPicker`

Combobox de personas con búsqueda (V3.2 §6.3, §16–§17).

No despliega cien nombres: busca mientras se escribe (debounce) y muestra
hasta 20 candidatos que quien edita podría asignar —lo decide el servidor—.
Lo elegido queda como burbujas que se pueden quitar.

Firma: `({ kind, activityType, value, onChange, label, hint, error, max = 5, disabled = false, }: Readonly<{ kind: 'responsible' | 'contact'; activityType: 'academica…)`

### `web/src/components/ProjectContribution.tsx`

#### constante `AREAS_DEL_ROL` (interna)

V5-29 (§4.4): qué áreas suele tocar cada rol. Solo ordena las tecnologías
para encontrarlas antes; no prohíbe ninguna (G05: un rol Backend puede usar
cualquier tecnología del proyecto) ni prueba nada.

#### función `ProjectContribution`

Contribución de un integrante, confirmada por él mismo (§33, §34).

Esta pantalla existe porque §33 prohíbe que el responsable atribuya
unilateralmente experiencia a otro estudiante. Sin ella, un integrante
aceptado no obtendría nada del proyecto: la contribución que otro escribió
no alimenta su perfil hasta que él la revisa y la hace suya.

Las tecnologías que elige son **las suyas**, no las del proyecto (§34), y
salen de las tecnologías del proyecto (V5-20, §13.2): no del catálogo entero.

Firma: `({ projectId, currentUserId, isOwner, onChanged, }: Readonly<{ projectId: string; currentUserId: string; isOwner: boolean; onChanged?: () => void; }>)`

### `web/src/components/ProjectImages.tsx`

#### función `ProjectImages`

Imágenes de muestra de un proyecto (V5 §13.4): de 0 a 5, una de portada.

No son evidencias: las evidencias respaldan y son privadas por defecto; esto
es lo que el estudiante elige enseñar, y solo se ve donde el proyecto ya se
ve (comunidad, docentes, enlace público con sesión).

Firma: `({ projectId, editable }: Readonly<{ projectId: string; editable: boolean }>)`

### `web/src/components/ProjectReadiness.tsx`

#### constante `REQUISITOS` (interna)

Requisitos de V3 §22 en el orden en que se cumplen. V7.1 §8.1 (PROY-01): es
espejo de `PROJECT_READINESS_ROWS` (shared). Cada código que devuelve la
API pertenece a una fila: ninguna falta puede quedar oculta tras un verde.

#### función `ProjectReadiness`

Qué le falta a un borrador para pasar a ACTIVE (V3 §22), y el botón para
activarlo cuando ya cumple. El servidor vuelve a comprobarlo todo: esto
solo lo hace visible.

Firma: `({ projectId, canActivate, onActivated, refreshKey, }: Readonly<{ projectId: string; canActivate: boolean; onActivated: () => void; /** V7.1 §8.1 (PROY-02): c…)`

### `web/src/components/ProjectTechnicalCheck.tsx`

#### función `ProjectTechnicalCheck`

Validación técnica del proyecto (V3 §24, §25 paso 9, §26).

Explica de dónde sale cada señal: el lenguaje que reporta GitHub, la
dependencia de un manifiesto o la imagen de docker-compose. Lo que no se
encontró queda «Declarada»: no es falso ni resta (§29).

Firma: `({ projectId, canRecheck, onChanged }: Readonly<{ projectId: string; canRecheck: boolean; onChanged?: () => void }>)`

### `web/src/components/ProtectedRoute.tsx`

#### función `ProtectedRoute`

Firma: `({ roles, children }: Readonly<{ roles: string[]; children: ReactNode }>)`

### `web/src/components/QuestionnaireRunner.tsx`

#### función `QuestionnaireRunner`

El cuestionario de orientación, una pregunta por pantalla.

Es opcional y se puede dejar a medias: a partir del mínimo que fija la API
aparece «Terminar aquí», y las sugerencias se calculan con lo respondido.
Al final el estudiante elige cuáles de las áreas sugeridas quiere sumar a
sus intereses; responder no añade nada por sí solo (§16).

Firma: `({ onFinished, onCancel, cancelLabel = 'Salir del cuestionario', }: Readonly<{ onFinished: (resultado: { confirmed: number; run: OnboardingRun }) => void; onC…)`

#### función `ResultadoDelCuestionario` (interna)

Las áreas que sugieren las respuestas, para marcar las que se suman a los intereses.

Firma: `({ run, elegidas, onAlternar, confirmando, onConfirmar }: Readonly<{ run: OnboardingRun; elegidas: string[]; onAlternar: (academicAreaId: string) => void; con…)`

### `web/src/components/RepositoryAnalyzer.tsx`

#### función `RepositoryAnalyzer`

«Analizar repositorio» en el alta de un proyecto (V5 §11.1).

Es opcional: el borrador se guarda con o sin análisis, y si GitHub no
responde nada de lo elegido se borra (F01, F06). Lo detectado se ofrece; el
estudiante decide qué incluir y en qué área se usó cuando la tecnología
tiene varias (F11). Volver a analizar no duplica nada: se identifica por la
tecnología del catálogo (F05). Lo descartado no se vuelve a ofrecer en esta
sesión salvo un análisis nuevo de otro repositorio.

Firma: `({ repositoryUrl, elegidas, areasElegidas, maxAreas, onIncluir, }: Readonly<{ repositoryUrl: string; /** Tecnologías ya elegidas en el formulario (no se vuelv…)`

### `web/src/components/Tutorial.tsx`

#### constante `OPEN_TUTORIAL_EVENT`

Evento con el que el centro de ayuda o el menú vuelven a abrir el tutorial.

Valor: `'afinia:tutorial'`

#### constante `openTutorial`

#### función `yaVisto` (interna)

Firma: `(userId: string) → boolean`

#### función `marcarVisto` (interna)

Firma: `(userId: string)`

#### función `Tutorial`

Tutorial de primer uso (V2 §65). Se muestra una vez por persona y
navegador, se puede omitir en cualquier paso y se reabre desde «Ayuda» o
desde el menú de usuario. Nunca bloquea el sistema.

Firma: `()`

### `web/src/components/UserMenu.tsx`

#### función `UserMenu`

Identidad y sesion, en la esquina superior derecha.

Antes el boton de cerrar sesion vivia al final del menu lateral. Ese bloque
crecia con el contenido y arrastraba la barra al desplazarse, y ademas es el
ultimo lugar donde alguien busca su sesion. Aqui se comporta como en
cualquier aplicacion: se toca el nombre y aparecen el perfil y la salida.

Firma: `()`

### `web/src/components/affinity.tsx`

> Presentacion compartida de las afinidades (RF17).
> 
> La usan la pantalla del estudiante y la consulta del docente. Se comparte a
> proposito: si cada una construyera su propia lectura del puntaje, con el
> tiempo acabarian mostrando cosas distintas sobre los mismos datos, que es
> justo lo que un motor de orientacion no puede permitirse.
> 
> Quien consulta el desglose se decide fuera, con `loadBreakdown`: el
> estudiante pide el suyo y el docente el de un estudiante de su alcance. El
> permiso lo aplica el backend en ambos casos.

#### constante `FAMILY_LABEL`

Familias de prueba de §53 y §54, en las palabras del estudiante.

#### constante `SUPPORT_LEVEL_HELP`

Cómo se lee el nivel de respaldo (§49).

#### constante `MATCH_LABEL`

Valor: `{ declared: 'área declarada', tag: 'deducida por tecnologías', text: 'deducida por coincidencia de texto', inherited: 'heredada de la actividad o proyecto', }`

#### constante `formatDateTime`

#### función `AffinityDisclaimer`

Aviso de RN-15. Aparece en toda vista de afinidad, tanto del estudiante como
del docente: la regla dice que estos resultados no sirven para evaluar
rendimiento ni tomar decisiones academicas formales, y quien los lee tiene
que saberlo sin buscarlo.

Firma: `({ forTeacher = false }: Readonly<{ forTeacher?: boolean }>)`

#### función `AffinityInsufficient`

Estado de RF17 cuando todavia no hay con que orientar.

Firma: `({ message, forTeacher = false, }: Readonly<{ message: string; forTeacher?: boolean; }>)`

#### función `AffinityRanking`

Ranking de areas con los dos puntajes de §49 y el desglose de §91.

La barra representa el AFFINITY_SCORE sobre 100, no el peso relativo dentro
del perfil. El cambio importa: con el criterio anterior, el area mas fuerte
de cualquier estudiante llenaba la barra entera, incluso si su puntaje era
minimo. Eso hacia que un perfil vacio pareciera un perfil consolidado.

Firma: `({ summary, loadBreakdown, }: Readonly<{ summary: AffinitySummary; loadBreakdown: (areaId: string) => Promise<AffinityBreakdown>; }>)`

#### constante `TIPO_FUENTE` (interna)

El desglose tal como lo pide §91: primero por que suma, y despues que se
tuvo en cuenta y **no** sumo.

La segunda lista es la que de verdad orienta. La pregunta de un estudiante
casi nunca es «por que tengo 60»; es «por que no tengo mas», y sin esa lista
la unica respuesta posible era el silencio.

Valor: `{ activity: 'Actividad', project: 'Proyecto', credential: 'Credencial' }`

#### función `Fuente` (interna)

V5 BATCH 14 (H08, §16): de qué actividad, proyecto o credencial sale cada
contribución, con un enlace solo si quien mira puede abrirla. Nunca lleva
a un archivo privado por ruta pública.

Firma: `({ c }: Readonly<{ c: AffinityBreakdown['contributions'][number] }>)`

#### función `AffinityDetail` (interna)

Firma: `({ detail }: Readonly<{ detail: AffinityBreakdown }>)`

### `web/src/components/charts.tsx`

#### constante `NIVEL_ES` (interna)

El nivel se muestra en español (V3 §68: sin términos internos).

Valor: `{ high: 'alto', medium: 'medio', low: 'bajo' }`

#### función `AffinityBars`

Firma: `({ data }: Readonly<{ data: { area: string; score: number; level: string }[] }>)`

#### función `CompletionDonut`

Firma: `({ value }: Readonly<{ value: number }>)`

#### función `CountBars`

Firma: `({ data, color = BORDO }: Readonly<{ data: { label: string; value: number }[]; color?: string }>)`

#### función `LevelStackBars`

Firma: `({ data }: Readonly<{ data: { area: string; low: number; medium: number; high: number }[] }>)`

#### constante `chartColors`

Valor: `{ BORDO, ROSE, LEVEL_COLOR }`

### `web/src/components/feedback.tsx`

#### tipo `ToastTone` (interna)

Piezas transversales de experiencia de usuario.

No cambian ninguna funcionalidad: sustituyen la forma de avisar. Antes cada
pantalla guardaba su propio mensaje en un estado y lo pintaba como un aviso
fijo que empujaba el contenido; las confirmaciones usaban el cuadro del
navegador, que no se puede dar estilo ni traducir.

Aqui viven tres cosas:
 - las notificaciones flotantes (avisos que no mueven la pagina);
 - el dialogo de confirmacion, que devuelve una promesa y reemplaza uno a uno
   a window.confirm;
 - la barra de progreso superior, que se alimenta de las peticiones en curso.

#### constante `DURATION` (interna)

Cuanto permanece visible cada aviso. Los errores duran mas: hay que leerlos.

Valor: `{ success: 3600, info: 4200, error: 6500, }`

#### función `ToastProvider`

Firma: `({ children }: Readonly<{ children: ReactNode }>)`

#### función `useToast`

Notificaciones flotantes. Si no hay proveedor montado devuelve una version
inerte, para que una pantalla nunca se rompa por un aviso.

Firma: `() → ToastApi`

#### función `ConfirmProvider`

Firma: `({ children }: Readonly<{ children: ReactNode }>)`

#### función `useConfirm`

Confirmacion con estilo propio. Reemplaza a window.confirm sin cambiar la
logica: sigue devolviendo true o false, solo que como promesa.

Firma: `() → ConfirmFn`

#### función `TopProgress`

Indica que hay peticiones en curso. Se alimenta del contador del cliente
HTTP, asi que refleja actividad real y no una animacion decorativa.

Espera un instante antes de aparecer: si la respuesta llega rapido, un
parpadeo molesta mas de lo que informa.

Firma: `()`

### `web/src/components/form.tsx`

#### función `FormField`

Casilla de formulario con su etiqueta, su ayuda y su error.

El error va debajo de la casilla que lo causa, no en un aviso general
arriba: quien rellena un formulario de seis campos necesita saber cuál está
mal, no solo que algo lo está.

Firma: `({ label, error, hint, required, htmlFor, children, className, }: Readonly<{ label: string; error?: string | null; hint?: ReactNode; required?: boolean; htmlF…)`

#### función `FieldError`

Mensaje de error de una casilla, con una entrada suave.

Firma: `({ message }: Readonly<{ message?: string | null }>)`

#### función `FormAlert`

Aviso general del formulario, para lo que no corresponde a una casilla.

Firma: `({ message }: Readonly<{ message?: string | null }>)`

#### función `useFormErrors`

Estado de errores de un formulario.

`fromApi` reparte la respuesta de la API entre las casillas conocidas y el
aviso general; `clear` quita el error de una casilla en cuanto se corrige.

Firma: `(campos: readonly K[])`

#### función `nombreDe` (interna)

Nombre del campo tal como lo ve la persona: su etiqueta asociada.

Firma: `(c: Control) → string`

#### función `mensajeDe` (interna)

Un mensaje claro y específico, en lugar del globo del navegador.

Firma: `(c: Control) → string | null`

#### función `limpiar` (interna)

Firma: `(c: Control)`

#### función `validarFormulario`

Valida un formulario con `noValidate` y deja el error debajo de cada campo
(V3 §67). Devuelve `true` si se puede enviar. El primer campo con error
recibe el foco, y cada error se borra en cuanto la persona lo corrige.

Firma: `(form: HTMLFormElement) → boolean`

### `web/src/components/primeraVisita.ts`

#### constante `vistasVisitadas`

Rutas ya abiertas en esta sesión (solo memoria).

Valor: `new Set<string>()`

#### constante `PrimeraVisita`

`true` mientras se muestra una vista por primera vez en la sesión. Las
animaciones de entrada lo consultan: al volver a una vista, su contenido
aparece quieto en lugar de volver a desvanecerse.

Valor: `createContext(true)`

### `web/src/components/ui.tsx`

#### función `Card`

Componentes compartidos de la interfaz.

Los que ya existian conservan su firma: las pantallas que los usan siguen
funcionando igual. Lo nuevo se agrega al lado -esqueletos de carga, botones
con estado, buscador, encabezado de pagina, pestañas y barra de progreso-
para que cada pantalla lo adopte sin reescribirse.

Firma: `({ title, actions, children }: Readonly<{ title?: string; actions?: ReactNode; children: ReactNode }>)`

#### función `Stat`

Firma: `({ value, label }: Readonly<{ value: ReactNode; label: string }>)`

#### función `Loading`

Firma: `({ label = 'Cargando…' }: Readonly<{ label?: string }>)`

#### función `ErrorState`

Firma: `({ message }: Readonly<{ message: string }>)`

#### función `EmptyState`

Estado vacio. Acepta un icono y una accion para que no sea un callejon sin
salida: decir "sin datos" y no ofrecer que hacer es media respuesta.

Firma: `({ message = 'Sin datos para mostrar.', icon, action, }: Readonly<{ message?: string; icon?: ReactNode; action?: ReactNode; }>)`

#### función `Badge`

Firma: `({ children, tone = 'gray' }: Readonly<{ children: ReactNode; tone?: string }>)`

#### función `Skeleton`

Bloque gris con brillo que ocupa el sitio del contenido mientras llega.
Evita el salto de la pagina que produce un indicador centrado.

Firma: `({ width, height = 14, radius = 8 }: Readonly<{ width?: number | string; height?: number | string; radius?: number }>)`

#### función `SkeletonText`

Firma: `({ lines = 3 }: Readonly<{ lines?: number }>)`

#### función `SkeletonTable`

Firma: `({ rows = 5, columns = 4 }: Readonly<{ rows?: number; columns?: number }>)`

#### función `SkeletonCards`

Firma: `({ count = 3 }: Readonly<{ count?: number }>)`

#### función `useDelayedFlag`

Se vuelve verdadero solo si `activo` dura más de `ms`.

Una carga de 60 ms que enseña un esqueleto durante 60 ms no informa de
nada: solo destella. Si la respuesta llega antes del umbral, el esqueleto
no llega a pintarse.

Firma: `(activo: boolean, ms: number) → boolean`

#### función `Diferido`

Esqueleto que solo aparece si la espera dura: una respuesta rápida no debe
pasar por «vacío → esqueleto → contenido» en un parpadeo.

Firma: `({ children, ms = 180 }: { children: ReactNode; ms?: number })`

#### función `AsyncView`

Firma: `({ loading, error, data, isEmpty, emptyMessage, skeleton, emptyAction, empty, children, }: Readonly<AsyncViewProps<T>>)`

#### función `Modal`

Diálogo modal (V2 §66.2: sin parpadeos ni superposiciones incorrectas).

- Se monta en `document.body` con un portal. Dentro de la página quedaba
  bajo contenedores animados con `transform` (las listas con `Stagger`), y
  un `position: fixed` dentro de un ancestro transformado se recoloca
  mientras ese ancestro anima: de ahí el parpadeo.
- Transición corta (180 ms) en vez de un resorte; con movimiento reducido,
  `MotionConfig` la anula.
- Atrapa el foco, lo devuelve al cerrar y bloquea el scroll del fondo.
- `onClose` se lee por referencia: un padre que pasa una función nueva en
  cada render no vuelve a registrar los manejadores.

Firma: `({ title, subtitle, onClose, children, width, }: { title: string; subtitle?: ReactNode; onClose: () => void; children: ReactNode; width?: number; })`

#### función `Field`

Firma: `({ label, children }: Readonly<{ label: string; children: ReactNode }>)`

#### función `Button`

Boton con estado de carga. Evita el patron de cambiar el texto a mano
("Guardando…") y, sobre todo, evita el doble envio: mientras carga no
responde.

Firma: `({ variant = 'primary', size = 'md', loading = false, icon, children, className = '', disabled, ...rest }: Readonly<ButtonProps>)`

#### función `SearchInput`

Campo de busqueda con icono y boton para limpiar.

`onDebouncedChange` entrega el texto cuando el usuario deja de escribir, para
las pantallas que consultan al servidor en cada cambio.

Firma: `({ value, onChange, onDebouncedChange, placeholder = 'Buscar…', delay = 350, autoFocus, id, }: Readonly<{ value: string; onChange: (value: string) => void; on…)`

#### función `ResultCount`

Cantidad de resultados tras filtrar. Da certeza de que el filtro se aplicó.

Firma: `({ shown, total, noun = 'resultados' }: Readonly<{ shown: number; total: number; noun?: string }>)`

#### constante `PanelEmbebido`

V3 §51/§52: una página usada como pestaña de otra (el panel del docente, la
analítica de Dirección) no repite su encabezado grande: deja la explicación
y las acciones, y el título lo pone la pestaña.

Valor: `createContext(false)`

#### función `PageHeader`

Firma: `({ title, description, actions, }: Readonly<{ title: string; description?: ReactNode; actions?: ReactNode; }>)`

#### función `Tabs`

Pestañas con indicador animado, en lugar de botones sueltos.

Firma: `({ items, value, onChange, }: Readonly<{ items: TabItem[]; value: string; onChange: (key: string) => void; }>)`

#### función `ProgressBar`

Barra de progreso con porcentaje animado.

Firma: `({ value, label, tone = 'bordo', }: Readonly<{ value: number; label?: string; tone?: 'bordo' | 'green' | 'amber'; }>)`

#### función `Stagger`

Entrada escalonada para listas. Cada elemento aparece un poco después.

Firma: `({ children, index = 0 }: Readonly<{ children: ReactNode; index?: number }>)`

#### función `CopyButton`

Copia un texto al portapapeles y avisa en el propio botón.

Firma: `({ text, label = 'Copiar' }: Readonly<{ text: string; label?: string }>)`

#### constante `FILAS_POR_PAGINA`

Filas por página que recomienda V3.2 §6.1.

Valor: `10`

#### función `usePaginacion`

Pagina una lista ya filtrada. Vuelve a la primera página cuando cambian los
datos o el filtro (`reinicio`), para no quedar en una página que ya no existe.

Firma: `(items: T[], porPagina = FILAS_POR_PAGINA, reinicio: unknown[] = [])`

#### función `useOrden`

Orden por columna. `valores` dice cómo leer cada columna ordenable; un
segundo clic invierte el sentido. El orden es local y estable.

Firma: `(items: T[], valores: Record<string, (t: T) => string | number | null | undefined>, inicial?: { clave: string; dir: Direccion })`

#### función `ThOrden`

Encabezado que ordena. Anuncia el sentido a lectores de pantalla.

Firma: `({ clave, orden, alternar, children, }: Readonly<{ clave: string; orden: { clave: string; dir: Direccion } | null; alternar: (clave: string) => void; children…)`

#### función `Paginacion`

Pie de grilla: contador, anterior/siguiente y páginas (V3.2 §6.1).

Firma: `({ pagina, paginas, total, desde, hasta, ir, noun = 'registros', }: Readonly<{ pagina: number; paginas: number; total: number; desde: number; hasta: number; i…)`

#### función `FiltroEstado`

V7.1 §4.1: un estado a la vez. Sustituye a las casillas «Mostrar
también…», que sumaban estados distintos en la misma lista. La primera
opción es la de omisión (lo vigente). Filtrar no borra nada.

Firma: `({ etiqueta, valor, opciones, onChange, }: Readonly<{ etiqueta: string; valor: T; opciones: readonly { value: T; label: string }[]; onChange: (valor: T) => vo…)`

#### función `GrillaEnCarga`

V7.1 §4.1: mientras llega el resultado de otro filtro, la grilla anterior
se atenúa y se marca ocupada. Así no se lee como si ya fuera del filtro
nuevo.

Firma: `({ cargando, children }: Readonly<{ cargando: boolean; children: ReactNode }>)`

#### función `invertir` (interna)

El sentido contrario de un orden.

Firma: `(dir: 'asc' | 'desc') → 'asc' | 'desc'`

### `web/src/constants.ts`

#### constante `UNIVERSITY_CODE_PREFIX`

Prefijo del código universitario según el rol (copia de
`shared/src/enums/university-code.ts`; si cambia allí, cambia aquí).

Valor: `{ [RolNombre.STUDENT]: 'EST', [RolNombre.SCIENTIFIC_SOCIETY]: 'EST', [RolNombre.TEACHER]: 'DOC', [RolNombre.CAREER_DIRECTOR]: 'DIR', [RolNombre.ADMIN]: 'ADM', }`

#### constante `SEMESTER_ROLES`

Roles que indican el semestre que cursan al crear la cuenta.

Valor: `[RolNombre.STUDENT, RolNombre.SCIENTIFIC_SOCIETY]`

#### constante `universityCodeExample`

Ejemplo del código para un rol, para pistas y marcadores de posición.

#### constante `INSTITUTIONAL_ROLES`

Roles institucionales, los que no son estudiante.
Se conserva porque al editar un usuario la interfaz distingue ambos grupos.

Valor: `[ RolNombre.TEACHER, RolNombre.CAREER_DIRECTOR, RolNombre.SCIENTIFIC_SOCIETY, ]`

#### constante `PROVISIONABLE_ROLES`

Roles que el administrador puede provisionar (§9.2).

Incluye estudiante: desde que no hay registro público, también esas cuentas
nacen aquí o por importación de padrón. La de administrador sigue creándose
por seed, no desde esta pantalla.

Valor: `[ RolNombre.STUDENT, RolNombre.TEACHER, RolNombre.CAREER_DIRECTOR, RolNombre.SCIENTIFIC_SOCIETY, ]`

#### constante `SEMESTERS`

Semestres de la carrera.

Valor: `[1, 2, 3, 4, 5, 6, 7, 8]`

#### constante `ESTADOS_DE_CATALOGO`

V7.1 §4.1: estado excluyente de un catálogo (áreas, habilidades,
categorías). La primera opción es la de omisión.

Valor: `[ { value: 'active', label: 'Vigentes' }, { value: 'inactive', label: 'Dadas de baja' }, { value: 'all', label: 'Todas' }, ] as const`

#### constante `ESTADOS_DE_CATALOGO_VALIDOS`

Valor: `['active', 'inactive', 'all'] as const`

#### constante `GAMIFICATION_TRIGGERS`

Hechos que dan puntos (§66). Solo los vigentes se pueden premiar; los
retirados se muestran en gris en los criterios antiguos que los usan.

#### constante `RETIRED_GAMIFICATION_TRIGGERS`

#### constante `ROLE_LABEL`

Valor: `{ STUDENT: 'Estudiante', TEACHER: 'Docente', CAREER_DIRECTOR: 'Director de carrera', SCIENTIFIC_SOCIETY: 'Sociedad científica', ADMIN: 'Administrador', }`

#### constante `ACTIVITY_MODALITIES`

Valor: `[ { value: 'presencial', label: 'Presencial' }, { value: 'virtual', label: 'Virtual' }, { value: 'hibrida', label: 'Híbrida' }, ]`

#### constante `ACTIVITY_STATUSES`

Valor: `['draft', 'published', 'open', 'closed', 'finished', 'cancelled']`

#### constante `PROJECT_STATUSES`

Valor: `['draft', 'active', 'archived']`

#### constante `AFFINITY_BADGE`

Valor: `{ low: 'badge-gray', medium: 'badge-amber', high: 'badge-green', }`

#### constante `REGISTRATION_BADGE`

Valor: `{ interested: 'badge-gray', registered: 'badge-amber', confirmed: 'badge-green', accepted: 'badge-bordo', rejected: 'badge-gray', absent: 'badge-red', cancelled: 'badge-gray', }`

#### constante `ACTIVITY_TYPE_LABEL`

Valor: `{ academica: 'Académica', extracurricular: 'Extracurricular', }`

#### constante `ACTIVITY_STATUS_LABEL`

Valor: `{ draft: 'Borrador', published: 'Publicada', open: 'Abierta', closed: 'Cerrada', finished: 'Finalizada', cancelled: 'Cancelada', }`

#### constante `REGISTRATION_STATUS_LABEL`

Valor: `{ interested: 'Interesado', registered: 'Solicitud pendiente', accepted: 'Admitido', rejected: 'No admitido', confirmed: 'Asistió', absent: 'Ausente', cancelled: 'Baja', }`

#### función `registrationLabel`

Etiqueta de un estado según el origen: en una externa, admitir es «aceptado por el proveedor».

Firma: `(status: string, externa?: boolean) → string`

#### constante `AFFINITY_LEVEL_LABEL`

Valor: `{ low: 'Baja', medium: 'Media', high: 'Alta', }`

#### constante `PROJECT_STATUS_LABEL`

Valor: `{ draft: 'Borrador', active: 'Activo', archived: 'Archivado', }`

#### constante `PROFILE_STATUS_LABEL`

Valor: `{ incomplete: 'Incompleto', active: 'Activo', updated: 'Actualizado', }`

#### constante `lbl`

### `web/src/help/content.ts`

#### interfaz `TutorialStep`

Contenido del tutorial de primer uso y del centro de ayuda (V2 §65).

Texto corto y por actor: cada uno ve lo que puede hacer, con un enlace a la
pantalla donde se hace. Vive aparte de los componentes para que corregir
una frase no obligue a tocar lógica.

#### tipo `HelpTema`

V3.2 §61: temas de la ayuda, para agrupar las preguntas.

#### constante `TEMA_LABEL`

#### constante `CUENTA` (interna)

Preguntas comunes a todos los roles (cuenta y privacidad).

#### constante `TUTORIAL`

#### constante `HELP`

### `web/src/hooks/useAsync.ts`

#### función `useAsync`

Carga de datos de una vista, con memoria de la sesión.

Si la vista ya se visitó, devuelve al instante lo último que mostró
(`loading` sigue en `true` mientras llega lo fresco, y `AsyncView` lo
trata como «recargando»: no cambia la tabla por un esqueleto). Un pedido
viejo que llega después de uno nuevo se descarta.

Firma: `(fn: () => Promise<T>, deps: unknown[] = [], opciones: Opciones = {})`

### `web/src/hooks/useFiltroUrl.ts`

#### función `useParametrosUrl`

V7.1 §3.1 y §4.1: los filtros de una grilla viven en la URL.

Así se conservan al recargar y al volver atrás, y otra pantalla puede
llevar a la grilla ya filtrada (`/admin/users?status=pending_activation`).
Se escribe con `replace`: cambiar un filtro no llena el historial.

El valor por omisión no se escribe en la URL. Un valor desconocido se lee
como el de omisión, así que un enlace viejo o mal escrito nunca rompe la
pantalla.

Firma: `()`

#### función `useFiltroUrl`

Un único filtro excluyente en la URL: `[valor, cambiar]`.

Firma: `(nombre: string, porOmision: T, validos: readonly T[])`

### `web/src/hooks/viewCache.ts`

#### constante `memoria` (interna)

Memoria de lo último que mostró cada vista, durante la sesión.

Al volver a una pantalla ya vista se pinta al instante con estos datos y se
pide la versión fresca en segundo plano (stale-while-revalidate). Así el
cambio de vista no pasa por «vacío → esqueleto → contenido», que era el
parpadeo que se veía en cada navegación.

Vive solo en memoria (no en localStorage): se pierde al recargar y se borra
al iniciar o cerrar sesión, para que nunca se vean datos de otra persona.

Valor: `new Map<string, unknown>()`

#### constante `MAXIMO` (interna)

Tope de entradas: suficiente para una sesión, sin crecer sin límite.

Valor: `300`

#### constante `viewCache`

#### función `claveDeps`

Clave estable de unas dependencias (las que no se serializan, se ignoran).

Firma: `(deps: unknown[]) → string`

#### función `useCachedState`

`useState` con memoria de la sesión, para vistas que cargan sus datos a mano.

La primera vez arranca en `inicial`; al volver a la vista arranca con lo
último guardado, así la pantalla se pinta completa mientras se refresca.
La clave lleva la ruta: dos pantallas no comparten estado por accidente.

Firma: `(nombre: string, inicial: T) → [T, Dispatch<SetStateAction<T>>]`

#### función `enMemoria`

`true` si la vista ya tiene en memoria ese estado (para no mostrar esqueleto).

Firma: `(nombre: string) → boolean`

### `web/src/lib/areaIcons.ts`

#### constante `REGLAS` (interna)

Icono y color de un área académica.

Se busca por palabras del nombre y no por el nombre exacto: el catálogo lo
administra la carrera, y un área nueva («Computación en la Nube») debe
recibir un icono sensato sin tocar el código.

#### función `areaVisual`

Firma: `(nombre: string) → { icono: IconType; color: string }`

### `web/src/lib/fechas.ts`

#### constante `ZONA_HORARIA`

Fechas y horas en la zona de la carrera (V3.2 §38).

La API guarda instantes (UTC). Un `<input type="datetime-local">` trabaja con
la hora «de pared», sin zona. Antes el formulario cargaba `iso.slice(0, 16)`
—la hora UTC— como si fuera local, y cada guardado corría la hora 4 horas
(C11: 16:45 → 20:45). Aquí la conversión es explícita y en una zona
definida, la misma para todos sin importar la del navegador.

Valor: `import.meta.env.VITE_APP_TIMEZONE || 'America/La_Paz'`

#### función `partes` (interna)

Componentes de un instante en la zona de la carrera.

Firma: `(instante: Date) → Record<'year' | 'month' | 'day' | 'hour' | 'minute' | 'second', number>`

#### función `desfase` (interna)

Diferencia (ms) entre la hora de pared de la zona y UTC en ese instante.

Firma: `(instante: Date) → number`

#### función `isoAEntrada`

ISO de la API → valor de un `datetime-local` («2026-10-12T16:45») en la zona de la carrera.

Firma: `(iso?: string | null) → string`

#### función `entradaAIso`

Valor de un `datetime-local` (hora de pared en la zona de la carrera) → ISO UTC.

Firma: `(valor: string) → string | undefined`

#### función `formatearFechaHora`

Fecha y hora legibles en la zona de la carrera.

Firma: `(iso?: string | null, opciones: Intl.DateTimeFormatOptions = {}) → string`

### `web/src/lib/texto.ts`

> Utilidades de texto de costo lineal (SonarQube S8786), iguales a las de la
> API (api/src/common/texto.ts), donde una prueba compara cada una con la
> expresión regular que reemplaza.

#### función `recortarExtremos`

Quita al inicio y al final los caracteres del conjunto.

Firma: `(texto: string, conjunto: string) → string`

#### función `tieneFormatoDeCorreo`

Equivale a `/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(texto)`.

Firma: `(texto: string) → boolean`

### `web/src/lib/validators.ts`

#### constante `LETRA` (interna)

Validaciones de formulario, copia de las del servidor.

Aquí sirven para avisar mientras se escribe y para poner cada error debajo
de su casilla; quien decide sigue siendo la API. Si alguna vez discrepan,
manda la API, y el mensaje que devuelve aparece en el mismo sitio.

Cada validador devuelve el mensaje de error, o `null` si el valor sirve.

Valor: `'A-Za-zÀ-ÖØ-öø-ÿ'`

#### constante `PERSON_NAME_RE`

Nombres y apellidos de personas: letras, espacio, apóstrofo y guion.

Valor: `new RegExp('^[${LETRA}]+(?:[ '-][${LETRA}]+)*$')`

#### constante `CATALOG_NAME_RE`

Nombre de área académica, categoría o criterio.

Empieza por letra, tiene al menos tres letras, y entre palabras admite
espacio y los signos de un título («Industria 4.0», «IoT y Sistemas
Embebidos», «Gestión de Proyectos (PMI)»). Rechaza «#!@#!@#» y «123213».

Valor: `new RegExp( String.raw'^[${LETRA}]+(?:[ .,/&'()-]+[${LETRA}0-9]+)*\)?$', )`

#### constante `SKILL_NAME_RE`

Nombre de habilidad o tecnología.

Más permisivo que un área, porque las tecnologías tienen nombres raros:
«C++», «C#», «.NET», «Node.js», «UI/UX», «3ds Max». Pero exige al menos una
letra y que los signos vayan entre palabras, no sueltos.

Valor: `new RegExp( String.raw'^\.?[${LETRA}0-9]+(?:[ ./&'()-]+[${LETRA}0-9]+)*\)?(?:\+\+|#)?$', )`

#### constante `TAG_RE`

Etiqueta de un área (metadata para sugerir, V3.2 §10): minúsculas, números y signos simples.

Valor: `/^[a-z0-9áéíóúüñ][a-z0-9áéíóúüñ .+#-]{0,39}$/`

#### constante `CODE_RE`

Código interno: minúsculas, números y guion bajo, empezando por letra.

Valor: `/^[a-z][a-z0-9_]{2,59}$/`

#### constante `INSTITUTIONAL_EMAIL_RE`

Valor: `/^[a-z0-9._%+-]+@(?:[a-z0-9-]+\.)*univalle\.edu$/i`

#### constante `UNIVERSITY_CODE_RE`

Código universitario: tres letras, guion y siete letras o números.

Valor: `/^[A-Z]{3}-[A-Z0-9]{7}$/`

#### constante `required`

#### función `personName`

Firma: `(campo: 'nombre' | 'apellido') → Validator`

#### constante `institutionalEmail`

#### función `catalogName`

Firma: `(que: string, max = 120) → Validator`

#### constante `skillName`

#### función `tagList`

Lista de etiquetas separadas por coma.

Firma: `({ min = 1, max = 20 } = {}) → Validator`

#### función `parseTags`

Firma: `(v: string) → string[]`

#### constante `code`

#### constante `PLACE_MSG`

V4.1 A41-004 · Aula o lugar: la misma regla que la API. «Aula 201» o
«Laboratorio B-12» sí; solo números, solo signos o solo espacios no.

Valor: `'Escribe un aula o lugar reconocible, por ejemplo «Aula 201» o «Laboratorio B-12».'`

#### constante `placeName`

#### función `integerRange`

Firma: `(min: number, max: number, que = 'El valor') → Validator`

#### constante `optionalText`

#### constante `normalizeUniversityCode`

Mayúsculas y sin espacios, igual que lo guarda la API.

#### constante `universityCodeFor`

Código universitario obligatorio, con el prefijo del rol (V2 §12): la misma
regla que `universityCodeProblem` en `shared`.

#### función `suggestCode`

Sugiere un código a partir de un nombre: «Bases de Datos» → «bases_de_datos».

Firma: `(nombre: string) → string`

#### función `validate`

Aplica un conjunto de validadores y devuelve los errores encontrados.

Firma: `(values: T, rules: Partial<Record<keyof T, Validator>>) → Partial<Record<keyof T, string>>`

### `web/src/main.tsx`

### `web/src/navigation.ts`

#### interfaz `TabItem`

V7: accesos de la barra inferior en el teléfono (máximo cuatro + «Más»).

#### constante `MODO_TECNICO`

V3.2 §60: el diagnóstico del correo es configuración de despliegue, no parte
del producto ordinario. Solo aparece en desarrollo o con el modo técnico
explícito (`VITE_TECHNICAL_MODE=true`); la API aplica la misma regla.

Valor: `import.meta.env.DEV || import.meta.env.VITE_TECHNICAL_MODE === 'true'`

#### constante `NAV`

#### constante `TABBAR`

V7: la barra inferior del teléfono para los cuatro roles de uso diario,
como una app. «Más» abre el menú completo. Administración no la tiene: su
trabajo es de escritorio.

#### constante `HOME_BY_ROLE`

Valor: `{ [RolNombre.STUDENT]: '/student', [RolNombre.TEACHER]: '/teacher', [RolNombre.CAREER_DIRECTOR]: '/director', [RolNombre.SCIENTIFIC_SOCIETY]: '/society', [RolNombre.ADMIN]: '/admin', }`

### `web/src/vite-env.d.ts`

## Pantallas

### `web/src/pages/CareerProjects.tsx` (214 líneas)

#### función `estadoDelListado` (interna)

Qué mostrar: el esqueleto la primera vez, el error si no hay datos, el vacío o la lista.

Firma: `(cargando: boolean, error: string | null, hayDatos: boolean, cantidad: number) → EstadoDelListado`

#### función `autoria` (interna)

«De Ana» o «De Ana y 2 integrantes».

Firma: `(dueno: string, integrantes: number) → string`

#### función `TarjetaProyecto` (interna)

Tarjeta de un proyecto de la comunidad.

Firma: `({ p, onVer }: Readonly<{ p: CommunityProject; onVer: () => void }>)`

#### función `DetalleProyecto` (interna)

Detalle de un proyecto: imágenes, descripción, integrantes y respaldo.

Firma: `({ viendo, foto, setFoto, onClose }: Readonly<{ viendo: CommunityProject; foto: number; setFoto: (n: number) => void; onClose: () => void; }>)`

#### función `CareerProjectsPage`

«Proyectos de la carrera» (V5 §13.4, G07).

Para la comunidad con sesión: solo proyectos activos que su dueño puso en la
comunidad o con enlace público y, para un docente, también los visibles a
docentes de su alcance. Nunca un borrador, correos ni evidencias. La API
decide qué se ve; esta página solo lo muestra, 6 por página.

Firma: `()`

**Llamadas a la API:** `catalogService.areas`, `catalogService.skills`, `projectService.community`, `projectService.communityOwners`

**Componentes propios:** `ImagenProtegida`, `Badge, Button, Diferido, EmptyState, Modal, PageHeader, Paginacion, SearchInput, SkeletonCards,`, `resumen`, `FiltroPersona, type PersonaFiltro`

**Títulos visibles:** «Proyectos de la carrera»

### `web/src/pages/LandingPage.tsx` (523 líneas)

> Página de inicio pública. Solo presentación: los botones llevan a las mismas
> rutas de siempre (/login, /activar y el panel del rol).
> 
> Movimiento: entradas al hacer scroll, «marcos» (navegador y teléfono) con
> parallax del cursor, palabras que rotan, cinta continua, contadores y una
> línea de pasos que se dibuja con el scroll. Con «reducir movimiento» del
> sistema todo queda quieto y legible.

#### constante `roles` (interna)

Para quién es: en palabras de cada persona, sin jerga de sistema.

#### función `Contador` (interna)

Número que cuenta hasta su valor cuando aparece en pantalla.

Firma: `({ to, quieto }: Readonly<{ to: number; quieto: boolean }>)`

#### función `LandingPage`

Firma: `()`

**Títulos visibles:** «¿Qué problema resuelve?», «Todo lo que necesitas para mostrar tu valor», «Cada persona ve lo que necesita», «Tu camino en 5 pasos», «Resolvemos tus dudas», «Potencia tu perfil. Conecta con oportunidades.»

### `web/src/pages/LoginPage.tsx` (162 líneas)

#### función `validateEmail` (interna)

Firma: `(v: string) → string | null`

#### función `LoginPage`

Inicio de sesión (§9).

No hay registro público: las cuentas las provisiona la administración por
alta individual o por importación de padrón, y su titular las activa con el
enlace que recibe. Por eso esta pantalla ofrece activar y recuperar, pero
nunca crear.

Firma: `()`

#### función `ErrorDeCampo` (interna)

El error de un campo, si lo hay.

Firma: `({ mensaje }: Readonly<{ mensaje?: string }>)`

**Títulos visibles:** «Bienvenido de vuelta»

### `web/src/pages/Notifications.tsx` (98 líneas)

#### constante `avisarCampana` (interna)

Avisa a la campana de que el contador cambió.

#### función `cuando` (interna)

Firma: `(fecha: string) → string`

#### función `NotificationsPage`

Centro de notificaciones (V3 §33): cada aviso dice qué pasó y adónde ir.

Firma: `()`

**Llamadas a la API:** `notificationService.mine`, `notificationService.markRead`, `notificationService.markAllRead`

**Componentes propios:** `Button, EmptyState, Loading, PageHeader, Tabs`

**Títulos visibles:** «Notificaciones»

### `web/src/pages/PublicProfile.tsx` (242 líneas)

#### función `SolicitarContacto` (interna)

V7.1 §12.1: desde el perfil que abrió un enlace o un QR, un estudiante con
sesión puede solicitar contacto. No agrega a nadie: la otra persona acepta o
rechaza. Sin sesión, o en el propio perfil, no se ofrece ninguna acción.

Firma: `({ slug }: Readonly<{ slug: string }>)`

#### función `PublicProfilePage`

Perfil compartible de un estudiante (§43, §44).

Es la única pantalla del sistema que se abre sin iniciar sesión, y lo es
porque un QR que exigiera una cuenta no serviría para lo que existe: que
alguien lo escanee en un pasillo y vea con quién está hablando.

Lo que aparece aquí lo decidió su dueño campo por campo. Si algo falta, no es
un error de esta pantalla: es que no lo publicó.

Firma: `()`

#### función `PerfilPublicoVista`

V6 §8.2: lo que ve un visitante. La usa también la vista previa de «Mi
perfil → Visibilidad» con la misma respuesta pública: no hay una vista
previa aparte que pueda mostrar de más.

Firma: `({ perfil }: Readonly<{ perfil: PublicProfileView }>)`

**Llamadas a la API:** `collaborationService.myPublicLink`, `collaborationService.requestContact`, `uploadService.fileUrl`

**Componentes propios:** `Badge, Button, Card, Loading`

**Títulos visibles:** «¿Se conocen?», «Áreas en las que trabaja», «Tecnologías con respaldo», «Proyectos», «Trayectoria», «Contacto»

### `web/src/pages/PublicProject.tsx` (74 líneas)

#### función `PublicProjectPage`

Resumen público de un proyecto compartido por enlace (V3 §40).

Solo lo que describe el proyecto. Integrantes, archivos, bitácora,
auditoría y retroalimentación docente no se publican aunque el proyecto
se comparta.

Firma: `()`

**Llamadas a la API:** `projectService.publicView`

**Componentes propios:** `Badge, Card, Loading`

**Títulos visibles:** «Abre un sitio de terceros: Afinia no controla su contenido»

### `web/src/pages/ServicioRetirado.tsx` (23 líneas)

#### función `ServicioRetirado`

V7.1 §7 · Afinia ya no emite ni verifica registros propios.

Quien abre un enlace `/verificar` compartido antes ve este aviso neutro: no
confirma ni niega la vigencia de nada y no muestra datos de ninguna
persona. La trayectoria y las participaciones no cambian; los certificados
los emite y los verifica la institución o el proveedor que corresponda.

Firma: `()`

**Títulos visibles:** «Este servicio ya no está disponible»

### `web/src/pages/admin/Activities.tsx` (22 líneas)

#### función `AdminActivitiesPage`

Oportunidades operativas de Administración (V3 §6.5, §54, V5 §5.1).

Administración puede crear y publicar de forma excepcional, sin revisión,
pero siempre nombra a un responsable académico real: no se convierte en
emisor académico por estar por encima técnicamente.

Firma: `()`

**Componentes propios:** `ActivityTabs`, `PageHeader`

**Títulos visibles:** «Oportunidades»

### `web/src/pages/admin/ActivityCategories.tsx` (378 líneas)

#### constante `VACIO_CATEGORIAS` (interna)

Qué decir cuando el estado elegido no tiene filas (V7.1 §4.1).

Valor: `{ active: 'No hay categorías vigentes.', inactive: 'No hay categorías dadas de baja.', all: 'Todavía no hay categorías registradas.', }`

#### constante `vacia` (interna)

«Aplica a» siempre tiene valor: por omisión, ambos tipos. Nunca «ninguno».

Valor: `{ name: '', code: '', appliesTo: 'ambos', description: '' }`

#### constante `codigoCategoria` (interna)

Mismo formato que valida el servidor para el código de una categoría.

#### función `reglas` (interna)

Firma: `(f: Record<Campo, string>)`

#### función `aPayload` (interna)

Firma: `(f: Record<Campo, string>)`

#### función `CategoriaForm` (interna)

Firma: `({ value, onChange, errors, onFieldTouched, sugerirCodigo, }: Readonly<{ value: Record<Campo, string>; onChange: (v: Record<Campo, string>) => void; errors: P…)`

#### función `AdminActivityCategoriesPage`

Catálogo administrable de categorías de actividad (RF4).

Son de otra naturaleza que áreas y habilidades: las elige quien organiza la
actividad, y la participación confirmada en ellas puede respaldarse con una
constancia. Por eso tienen pantalla propia.

Firma: `()`

#### función `EditCategoriaDialog` (interna)

Firma: `({ categoria, onClose, onSaved, }: Readonly<{ categoria: ActivityCategoryItem; onClose: () => void; onSaved: () => void; }>)`

#### función `cuantasLaUsan` (interna)

«1 actividad usa» o «3 actividades usan».

Firma: `(n: number) → string`

**Llamadas a la API:** `catalogService.activityCategories`, `adminService.createActivityCategory`, `adminService.activityCategoryUsage`, `adminService.updateActivityCategory`

**Componentes propios:** `AsyncView, Badge, Button, Card, EmptyState, FILAS_POR_PAGINA, FiltroEstado, GrillaEnCarga, Modal, PageHeader, Paginacion, ResultCount, SearchInput, SkeletonTable, ThOrden, useOrden, usePaginacion,`, `FormAlert, FormField, useFormErrors`, `useConfirm, useToast`

**Títulos visibles:** «Categorías de actividad», «Nueva categoría», «Categorías registradas», «Editar categoría»

### `web/src/pages/admin/AreasSkills.tsx` (921 líneas)

#### función `AdminAreasSkillsPage`

Áreas académicas y habilidades, en una sola pantalla.

Van juntas porque se usan juntas: cada habilidad pertenece a un área, y las
dos son lo que el estudiante declara —lo que alimenta sus recomendaciones—.
Las categorías de actividad, en cambio, son de otra naturaleza (las elige
quien organiza, y lo que respaldan se demuestra), y siguen aparte.

Firma: `()`

#### constante `VACIO_AREAS` (interna)

Qué decir cuando el estado elegido no tiene filas.

Valor: `{ active: 'No hay áreas académicas vigentes.', inactive: 'No hay áreas dadas de baja.', all: 'Todavía no hay áreas académicas.', }`

#### función `conCampo` (interna)

El formulario con un campo cambiado; el código sigue al nombre mientras nadie lo toque a mano.

Firma: `(value: Record<C, string> & { code: string }, campo: C, v: string, codeTouched: boolean) → Record<C, string>`

#### función `reglasArea` (interna)

Firma: `(f: Record<CampoArea, string>)`

#### función `AreaForm` (interna)

Firma: `({ value, onChange, errors, onFieldTouched, codeTouched, setCodeTouched, }: Readonly<{ value: Record<CampoArea, string>; onChange: (v: Record<CampoArea, strin…)`

#### función `confirmarEtiquetas` (interna)

Antes de guardar, hace visible el riesgo de las etiquetas (V3 §9.4): las
genéricas no distinguen el área y las compartidas la confunden con otra. No
se prohíben —una etiqueta puede repetirse—, pero se confirman.
`previas` evita volver a preguntar por las que el área ya tenía.

Firma: `(confirm: ReturnType<typeof useConfirm>, tags: string[], exceptId?: string, previas: string[] = []) → Promise<boolean>`

#### función `AreasPanel` (interna)

Firma: `({ onChanged }: Readonly<{ onChanged: () => void }>)`

#### función `EditAreaDialog` (interna)

Firma: `({ area, onClose, onSaved }: Readonly<{ area: AcademicArea; onClose: () => void; onSaved: () => void }>)`

#### constante `idsDe` (interna)

Las secundarias viajan en el formulario como ids separados por coma.

#### constante `NIVEL` (interna)

V3.2 §10.5: cómo se llama, para el administrador, cada nivel del sugeridor.

Valor: `{ exact_skill: 'Ya está en el catálogo', area_tag: 'Etiqueta de un área', related_skill: 'Habilidades relacionadas', weak: 'Sugerencia débil', none: '', }`

#### función `reglasSkill` (interna)

Firma: `(f: Record<CampoSkill, string>)`

#### función `cuerpoSkill` (interna)

Cuerpo de alta/edición: alias como lista y el motivo solo si se escribió.

Firma: `(f: Record<CampoSkill, string>)`

#### función `useClasificacion` (interna)

Clasificación sugerida en vivo (V3.2 §10.5): habilidad o alias exacto,
etiqueta de área, habilidades relacionadas o coincidencia débil. Se pide al
servidor, que es quien decide al guardar.

Firma: `(nombre: string, aliases: string)`

#### función `SkillForm` (interna)

Firma: `({ value, onChange, errors, onFieldTouched, areas, codeTouched, setCodeTouched, }: Readonly<{ value: Record<CampoSkill, string>; onChange: (v: Record<CampoSki…)`

#### función `SkillsPanel` (interna)

Firma: `({ areas, onChanged, }: Readonly<{ areas: AcademicArea[]; onChanged: () => void; }>)`

#### función `EditSkillDialog` (interna)

Firma: `({ skill, areas, onClose, onSaved, }: Readonly<{ skill: Skill; areas: AcademicArea[]; onClose: () => void; onSaved: () => void; }>)`

**Llamadas a la API:** `catalogService.areas`, `catalogService.skills`, `adminService.analyzeAreaTags`, `adminService.createArea`, `adminService.updateArea`, `adminService.classifySkill`, `adminService.createSkill`, `adminService.updateSkill`

**Componentes propios:** `AsyncView, Badge, Button, Card, EmptyState, FiltroEstado, GrillaEnCarga, Modal, PageHeader, ResultCount, SearchInput, SkeletonTable, Tabs, FILAS_POR_PAGINA, Paginacion, ThOrden, useOrden, usePaginacion,`, `FormAlert, FormField, useFormErrors`, `AiAssist`, `useConfirm, useToast`

**Títulos visibles:** «Áreas y habilidades», «Nueva área académica», «Áreas registradas», «Sin etiquetas, el sugeridor no puede proponer esta área», «Editar área académica», «Nueva habilidad», «Habilidades registradas», «Editar habilidad»

### `web/src/pages/admin/Audit.tsx` (161 líneas)

#### función `AdminAuditPage`

Auditoría (V3.2 §59, C13): quién hizo qué, en qué módulo, cuándo y con qué
resultado, en palabras. Filtros que funcionan (módulo, acción, actor, fechas
y resultado), 10 por página y el detalle de cada evento al desplegarlo. El
servidor ya quitó del detalle cualquier dato sensible antes de guardarlo.

Firma: `()`

**Llamadas a la API:** `auditService.catalog`, `auditService.log`

**Componentes propios:** `AsyncView, Badge, Button, Card, PageHeader, Paginacion, SearchInput, SkeletonTable,`

**Títulos visibles:** «Auditoría», «Eventos»

### `web/src/pages/admin/Gamification.tsx` (426 líneas)

#### constante `esGeneral` (interna)

Un criterio general es el que da los puntos de un hecho en todas las áreas.

#### función `AdminGamificationPage`

Criterios de gamificación (correcciones de QA; V4.1 A41-016, §9).

Deja claro qué alimentan: cada vez que el sistema reconoce un hecho, da los
puntos de su criterio general, o los del extra de su área si existe. Un
extra de temporada suma encima mientras está vigente. Los docentes eligen
estos criterios en sus actividades o los proponen sobre un proyecto; no hay
puntos libres ni canjes, y nunca cambian la afinidad (§66).

Firma: `()`

#### función `CriterioDialog` (interna)

Firma: `({ modo, criterio, areas, onClose, onSaved, }: Readonly<{ modo: Modo; criterio: GamificationCriterion | null; areas: { id: string; name: string }[]; onClose: …)`

#### función `problemaDeVigencia` (interna)

El fin de la vigencia de un extra: obligatorio y no antes del inicio.

Firma: `(hasta: string, desde: string | null | undefined) → string | null`

#### función `tituloDelCriterio` (interna)

El título del editor: puntos generales, un criterio existente o un extra nuevo.

Firma: `(disparador: string | null, criterio: string | null, bono: boolean) → string`

**Llamadas a la API:** `adminService.listCriteria`, `catalogService.areas`, `adminService.updateCriterion`, `adminService.createCriterion`

**Componentes propios:** `AsyncView, Badge, Button, Card, EmptyState, Modal, PageHeader, SkeletonTable,`, `FormAlert, FormField, useFormErrors`, `useConfirm, useToast`

**Títulos visibles:** «Puntos y reconocimientos», «Puntos por cada hecho», «Extras por área», «Extras de temporada»

### `web/src/pages/admin/Home.tsx` (290 líneas)

#### constante `n` (interna)

V7.1 §3 · Inicio de Administración: un tablero de trabajo diario.

Cada tarjeta muestra su total real y un botón «Detalles» que abre un modal
de solo lectura con los últimos 10 del conjunto y «Ir a gestionar», que
lleva al módulo con el filtro ya aplicado. Nada se aprueba, reenvía ni da de
baja desde aquí. La tarjeta Correo ya no está: la configuración técnica
sigue en /admin/mail, sin entrada en el menú.

#### función `AdminHomePage`

Firma: `()`

#### función `CuentasPorRol` (interna)

Firma: `({ r, onAbrir, onReintentar }: Readonly<{ r: ResumenTarjeta | undefined; onAbrir: (rol: { role: string; label: string; estado: string }) => void; onReintentar…)`

**Llamadas a la API:** `reportService.adminHome`, `reportService.adminHomeDetail`

**Componentes propios:** `AsyncView, Button, Card, SkeletonCards`, `SaludoRol`, `DetallesInicio, TarjetaInicio, type ConfigTarjeta, type SegmentoDetalle`

**Títulos visibles:** «Requiere tu atención», «Identidad», «Cuentas por rol»

### `web/src/pages/admin/Imports.tsx` (521 líneas)

#### constante `PADRON` (interna)

Esquema de cada padrón (V3 §7.1): columnas, ejemplo y explicación.

#### función `AdminImportsPage`

Importación de padrón institucional (§10).

Son dos pasos separados a propósito: primero se ve exactamente qué va a
pasar con cada fila y después se confirma. Nunca una subida que escribe sin
que nadie haya revisado el resultado.

Firma: `()`

#### función `resumenAplicacion` (interna)

V3.2 §7.3: qué entró y qué quedó fuera, en una sola línea.

Firma: `(res: ImportApplyResult) → string`

#### función `TablaLotes` (interna)

Historial: solo lotes aplicados o fallidos, 10 por página y ordenables.

Firma: `({ lotes, onVer }: Readonly<{ lotes: ImportBatchSummary[]; onVer: (id: string) => void }>)`

#### función `TablaFilas` (interna)

Firma: `({ rows }: Readonly<{ rows: ImportRow[] }>)`

**Llamadas a la API:** `importsService.list`, `importsService.preview`, `importsService.apply`, `importsService.discard`, `importsService.detail`

**Componentes propios:** `AsyncView, Badge, Button, Card, EmptyState, FILAS_POR_PAGINA, Modal, PageHeader, Paginacion, ResultCount, SkeletonTable, ThOrden, useOrden, usePaginacion,`, `useConfirm, useToast`

**Títulos visibles:** «Importar padrón», «Historial de importaciones»

### `web/src/pages/admin/Mail.tsx` (218 líneas)

#### función `AdminMailPage`

Estado del correo y prueba de envío.

Cierra el ciclo de configurarlo: se ponen las credenciales en `.env`, se
reinicia la API, y aquí se ve si conectó y se manda una prueba, sin tener
que crear una cuenta de estudiante para comprobarlo.

Firma: `()`

#### función `EstadoCard` (interna)

Firma: `({ s, onVerify, verifying, }: Readonly<{ s: MailStatus; onVerify: () => void; verifying: boolean; }>)`

#### función `estadoDeConexion` (interna)

Cómo se muestra el estado de la conexión con el proveedor de correo.

Firma: `(connection: MailStatus['connection'])`

**Llamadas a la API:** `mailService.status`, `mailService.test`, `mailService.verify`

**Componentes propios:** `AsyncView, Badge, Button, Card, PageHeader, SkeletonCards`, `FormField`, `useToast`

**Títulos visibles:** «Correo», «Enviar un correo de prueba», «Cómo activar el correo real», «Estado del envío»

### `web/src/pages/admin/SkillRequests.tsx` (224 líneas)

#### función `textoDeDecision` (interna)

Texto del botón según la decisión elegida.

Firma: `(modo: string) → string`

#### función `AdminSkillRequestsPage`

V4.1 A41-020 y V5-25 (§4.3, §12.4) · Pedidos de tecnologías no catalogadas.

Una dependencia detectada en GitHub no crea una tecnología sola. Al
resolver el pedido, Administración elige entre dos cosas distintas:
 - «Es una tecnología nueva» (FastAPI, Pytest): se crea en el catálogo con
   su área principal y, si corresponde, secundarias.
 - «Es otro nombre de…» (postgres → PostgreSQL): se agrega como alias. Hay
   que confirmar que es la MISMA tecnología: que FastAPI use Python no hace
   que FastAPI sea Python.
O la rechaza con motivo. Cada estudiante recibe un aviso con lo que pasó.

Firma: `()`

**Llamadas a la API:** `skillRequestService.list`, `catalogService.skills`, `catalogService.areas`, `skillRequestService.decide`

**Componentes propios:** `AsyncView, Badge, Button, Card, EmptyState, PageHeader, SkeletonTable`, `useToast`

**Títulos visibles:** «Pedidos de tecnologías», «Pedidos»

### `web/src/pages/admin/Users.tsx` (1061 líneas)

#### constante `STATUS_TONE` (interna)

Color del estado en la tabla (§12).

Valor: `{ pending_activation: 'amber', active: 'green', suspended: 'red', inactive: 'gray', }`

#### constante `CAMPOS_ALTA` (interna)

V6 §5.3: además, los semestres que dicta un docente (solo al crear).

Valor: `[...CAMPOS, 'teacherSemesters'] as const`

#### constante `DOMINIO_POR_ROL` (interna)

V6 §5.3: dominio institucional que se agrega a la parte local según el rol.
Para la Sociedad científica no se asume ninguno: se escribe el correo
completo. Nunca se arma un correo a partir del nombre (hay homónimos).

Valor: `{ [RolNombre.STUDENT]: 'est.univalle.edu', [RolNombre.TEACHER]: 'univalle.edu', [RolNombre.CAREER_DIRECTOR]: 'univalle.edu', }`

#### función `ayudaDelCorreo` (interna)

Ayuda del campo de correo según el rol tenga o no un dominio propio.

Firma: `(conDominio: boolean, dominio?: string | null) → string`

#### función `correoFinal` (interna)

El correo que se enviará: parte local + dominio del rol, o el completo escrito a mano.

Firma: `(valor: string, rol: RolNombre, completo: boolean) → string`

#### función `codigoParaRol` (interna)

Al cambiar de rol, el código toma el prefijo del rol nuevo si todavía no se
escribió nada más que un prefijo. Lo ya escrito no se toca.

Firma: `(actual: string, rol: RolNombre) → string`

#### función `reglas` (interna)

Firma: `(form: Record<Campo, string>, completo: boolean)`

#### función `describirInvitacion` (interna)

Qué decirle al administrador sobre la invitación que acaba de salir.

Firma: `(inv?: InvitationView) → { tono: 'ok' | 'warn' | 'error'; texto: string }`

#### constante `ESTADOS_DE_CUENTA` (interna)

V7.1 §4.1: un estado a la vez; por omisión, las activas.

#### constante `VACIO_POR_ESTADO` (interna)

Qué decir cuando el filtro no trae ninguna cuenta.

#### función `AdminUsersPage`

Firma: `()`

#### constante `TablaUsuarios` (interna)

La página de cuentas, aparte del formulario.

V7.1 §4.1: filtrar, ordenar y paginar lo hace el servidor; aquí solo se
dibujan las diez filas que llegan. Memorizada, no se vuelve a dibujar en
cada tecla que se escribe en «Crear una cuenta».

#### función `SemestreCelda` (interna)

Firma: `({ user, onTeacher, onStudent, }: Readonly<{ user: PublicUser; onTeacher: () => void; onStudent: () => void; }>)`

#### función `estadoCuenta` (interna)

V3.2 §8.6: el estado que el administrador necesita leer de un vistazo.
Una cuenta pendiente cuyo último enlace venció es «Caducada»: hay que
reenviar la invitación.

Firma: `(u: PublicUser) → { label: string; tone: string }`

#### función `InvitacionLinea` (interna)

Firma: `({ inv }: Readonly<{ inv?: InvitationView }>)`

#### función `EditUserDialog` (interna)

Firma: `({ user, onClose, onSaved, }: Readonly<{ user: PublicUser; onClose: () => void; onSaved: () => void; }>)`

#### función `SemesterDialog` (interna)

Firma: `({ teacher, onClose, onSaved, onError, }: Readonly<{ teacher: PublicUser; onClose: () => void; onSaved: (count: number) => void; onError: (msg: string) => voi…)`

**Llamadas a la API:** `adminService.usersPage`, `mailService.status`, `adminService.createUser`, `adminService.setStatus`, `adminService.resendActivation`, `adminService.updateUser`, `adminService.setSemesters`

**Componentes propios:** `AsyncView, Badge, Button, Card, EmptyState, FiltroEstado, GrillaEnCarga, Modal, PageHeader, SearchInput, SkeletonTable, FILAS_POR_PAGINA, Paginacion, ThOrden,`, `FormAlert, FormField, useFormErrors`, `useConfirm, useToast`

**Títulos visibles:** «Gestión de usuarios», «Crear una cuenta», «Usuarios registrados», «Editar datos», «Falta el semestre que cursa», «Editar usuario», «Semestres habilitados»

### `web/src/pages/auth/RequestTokenPage.tsx` (215 líneas)

#### función `reloj` (interna)

125 → «2:05».

Firma: `(segundos: number) → string`

#### función `RequestTokenPage`

Pide el correo de activación o de recuperación (§12, §13).

La respuesta es la misma exista o no la cuenta: si cambiara, esta pantalla
serviría para averiguar qué correos están registrados. Por eso el aviso de
éxito está en condicional.

Tras cada envío hay una espera antes de poder pedir otro, con su cuenta
atrás a la vista. Sin ella, pulsar «reenviar» diez veces seguidas mandaba
diez correos al mismo buzón, y eso es justo lo que lleva a Outlook a marcar
a Afinia como spam y a dejar de entregar sus correos a todo el mundo.

Firma: `({ mode }: Readonly<{ mode: Mode }>)`

**Llamadas a la API:** `activationService.request`, `activationService.forgotPassword`

### `web/src/pages/auth/SetPasswordPage.tsx` (459 líneas)

#### constante `PEGAR_ENLACE` (interna)

V3.2 §8.2: con el sistema hosteado, la pantalla muestra solo «Tengo el
código»; quien llega desde el botón del correo trae el token en la URL y
solo elige su contraseña. Pegar el enlace a mano queda para desarrollo (o si
se habilita explícitamente con `VITE_ACTIVATION_PASTE_LINK=true`).

Valor: `import.meta.env.DEV || import.meta.env.VITE_ACTIVATION_PASTE_LINK === 'true'`

#### función `extraerToken` (interna)

Acepta el enlace completo o solo el token, por si el correo partió el enlace.

Firma: `(valor: string) → string`

#### función `SetPasswordPage`

Activación (§12) y recuperación (§13): canjear un enlace o un código por una
contraseña.

Hay dos caminos y los dos llegan en el mismo correo. El **enlace** abre esta
pantalla ya preparada: quien lo pulsa no tiene que copiar nada. El **código**
de seis dígitos sirve a quien lee el correo en el teléfono y activa desde
otro equipo. Antes solo existía un token de 43 caracteres que había que
copiar a mano.

Firma: `({ mode }: Readonly<{ mode: Mode }>)`

#### función `nivelDeFuerza` (interna)

El nivel de la barra de fuerza de la contraseña.

Firma: `(strength: number) → 'alta' | 'media' | 'baja'`

#### función `ErrorDeCampo` (interna)

El error de un campo, si lo hay.

Firma: `({ mensaje }: Readonly<{ mensaje?: string }>)`

#### función `erroresDelFormulario` (interna)

Qué falta o está mal en el formulario, campo por campo.

Firma: `(f: { via: Via; token: string; email: string; code: string; password: string; confirm: string; cumple: boolean; }) → Record<string, string>`

#### función `ContrasenaLista` (interna)

La contraseña quedó guardada: aviso y botón para iniciar sesión.

Firma: `({ titulo, texto, onIr }: Readonly<{ titulo: string; texto: string; onIr: () => void }>)`

#### función `EnlaceQueNoSirve` (interna)

El enlace del correo ya se usó o venció: se dice antes de pedir la contraseña.

Firma: `({ check, mode, pedirOtro, onIr }: Readonly<{ check: TokenCheck; mode: Mode; pedirOtro: string; onIr: () => void; }>)`

#### función `IndicadoresDeContrasena` (interna)

Fuerza, veredicto y requisitos de la contraseña mientras se escribe.

Firma: `({ escrita, strength, verdict, reqs }: Readonly<{ escrita: boolean; strength: number; verdict: string | null; reqs: { t: string; ok: boolean }[]; }>)`

#### función `CamposDeCodigo` (interna)

Correo y código de seis dígitos, para quien no trae el enlace.

Firma: `({ email, code, errors, onEmail, onCode }: Readonly<{ email: string; code: string; errors: Record<string, string>; onEmail: (v: string) => void; onCode: (v: s…)`

**Llamadas a la API:** `activationService.activate`, `activationService.resetPassword`

### `web/src/pages/auth/passwordPolicy.ts` (67 líneas)

#### constante `PASSWORD_MIN`

Política de contraseñas (§13), replicada en el cliente.

Es una copia deliberada de lo que valida el servidor: aquí sirve para que el
usuario vea qué le falta mientras escribe, no para decidir si la contraseña
se acepta. Esa decisión la sigue tomando la API, y si ambas discrepan manda
la API.

Valor: `12`

#### constante `PASSWORD_MAX`

Valor: `128`

#### función `contieneCorreo` (interna)

La misma regla que el servidor para el correo (V2 §17): no puede ser el
correo ni contener su parte local cuando esta tiene 4 o más caracteres.

Firma: `(password: string, email: string) → boolean`

#### función `passwordRequirements`

Requisitos visibles. Con `email` se añade el de no contener el correo, que
el servidor también exige. El código universitario no viaja al navegador
(es dato institucional): si la contraseña lo contiene, lo dice el servidor.

Firma: `(password: string, context: { email?: string } = {}) → PasswordRequirement[]`

#### función `passwordStrength`

Avance de la barra: qué parte de los requisitos se cumple.

Con todos cumplidos la barra se llena. Antes contaba además un «bonus» por
pasar de 16 caracteres, así que una contraseña válida de 12 se quedaba al
86 %: el usuario veía la barra sin completar y creía que le faltaba algo.

Firma: `(password: string, context: { email?: string } = {}) → number`

#### función `passwordVerdict`

Cómo de robusta es, en palabras, una vez cumplidos los requisitos.

Firma: `(password: string, context: { email?: string } = {}) → string | null`

### `web/src/pages/director/Activities.tsx` (23 líneas)

#### función `DirectorActivitiesPage`

Actividades de la carrera para Dirección (V3.2 §26, V5 §5.1).

Tres pestañas: las académicas (que crea y publica sin aprobarse a sí misma),
las extracurriculares que aprobó a la Sociedad (seguimiento y ajustes, no las
crea) y las externas de cualquier tipo. Lo que Dirección aprueba deja la
bandeja de Pendientes y aparece aquí, con su creador y sus responsables.

Firma: `()`

**Componentes propios:** `ActivityTabs`, `PageHeader`

**Títulos visibles:** «Actividades de la carrera»

### `web/src/pages/director/AffinityMap.tsx` (117 líneas)

#### función `DirectorAffinityMap`

Mapa de áreas de la carrera (§69).

Esta pantalla leía la versión sin umbral de privacidad: mostraba el desglose
de cualquier área, aunque la formaran dos estudiantes. Ahora lee la única
ruta que queda, que aplica §65 y marca las filas que no puede desglosar.

Las columnas son de **respaldo**, no de afinidad: junto al promedio de
afinidad dicen cuánto de eso está demostrado, que es la pregunta que sirve
para decidir dónde hace falta apoyo.

Firma: `()`

**Llamadas a la API:** `analyticsService.directorAffinityMap`, `reportService.directorProjects`

**Componentes propios:** `AsyncView, Badge, Card, PageHeader, SkeletonCards, SkeletonTable`, `LevelStackBars`

**Títulos visibles:** «Mapa de afinidad y respaldo», «Áreas de afinidad (agregado)», «Proyectos registrados»

### `web/src/pages/director/Analytics.tsx` (256 líneas)

#### función `DirectorAnalyticsPage`

Analítica de Dirección (V3 §52).

Antes eran tres pantallas que se repetían: Panel, Mapa y Tendencias. Ahora
es una, con cinco pestañas que no se pisan:
  Panorama      → cuánto hay de cada cosa.
  Afinidad      → foto agregada actual de la distribución por áreas.
  Participación → inscritos, confirmados y ausentes por contexto.
  Demanda       → qué actividades y recursos atraen interés.
  Evolución     → cómo cambió en el tiempo.
Todo es descriptivo: no se predice rendimiento.

Firma: `()`

#### función `Panorama` (interna)

Firma: `()`

#### función `Participacion` (interna)

Firma: `({ t }: Readonly<{ t: DirectorTrends }>)`

#### función `Demanda` (interna)

Firma: `({ t }: Readonly<{ t: DirectorTrends }>)`

#### función `Evolucion` (interna)

Firma: `({ t }: Readonly<{ t: DirectorTrends }>)`

**Llamadas a la API:** `analyticsService.directorTrends`, `reportService.directorOverview`, `reportService.participationBySemester`

**Componentes propios:** `AiAssist`, `CountBars`, `AsyncView, Badge, Card, EmptyState, PageHeader, PanelEmbebido, SkeletonCards, SkeletonTable, Stat, Tabs,`

**Títulos visibles:** «Analítica», «Áreas con mayor interés», «Habilidades más presentes», «Perfiles», «Por semestre: interés, inscritos, confirmados y ausentes», «Por mes», «Actividades que más atraen», «Recursos más consultados», «Interés declarado por área», «Tecnologías en los proyectos», «Afinidad y respaldo promedio por área, mes a mes», «Áreas predominantes por semestre»

### `web/src/pages/director/Approvals.tsx` (265 líneas)

#### tipo `TipoPropuesta` (interna)

V7.1 §13: el Inicio de Dirección lleva aquí con el tipo elegido
(?tipo=academica|extracurricular|externa). Solo filtra la lista: la bandeja
sigue siendo la de las propuestas pendientes.

#### función `DirectorApprovalsPage`

Aprobaciones de Dirección (V2 §27). Docentes y Sociedad proponen; aquí se
aprueba, se observa (vuelve a quien la propuso con el comentario) o se
rechaza. La API es la que decide: esta página solo la usa.

Firma: `()`

#### función `ActividadesPendientes` (interna)

Firma: `()`

#### función `cuantosRecursos` (interna)

«1 recurso» o «3 recursos».

Firma: `(n: number) → string`

**Llamadas a la API:** `activityService.reviewHistory`, `activityService.pendingReviews`, `learningResourceService.pending`, `gamificationService.proposals`, `activityService.review`

**Componentes propios:** `Badge, Button, Card, Diferido, EmptyState, FiltroEstado, PageHeader, ResultCount, SkeletonCards, Stagger, Tabs,`, `useToast`

**Títulos visibles:** «Aprobaciones», «Recursos propuestos por docentes»

### `web/src/pages/director/Constancies.tsx` (236 líneas)

#### función `EstadoConstancia` (interna)

Estado de una constancia ya emitida: vigente, pendiente o revocada.

Firma: `({ status }: Readonly<{ status: string }>)`

#### función `DirectorConstanciesPage`

Participaciones confirmadas (V5 §7.2).

La primera función es consultar quién asistió a cada actividad interna: un
registro que hizo su responsable en Afinia, no un certificado. Afinia ya no
emite constancias (V5 §1.2, ND-01). Los documentos emitidos antes, y los
que la institución entrega con su emisor real, se muestran aparte y se
conservan con su historia.

Firma: `()`

**Llamadas a la API:** `constancyService.eligible`, `constancyService.byActivity`

**Componentes propios:** `Badge, Button, Card, Diferido, EmptyState, PageHeader, ResultCount, SearchInput, SkeletonCards, SkeletonTable,`, `useToast`

**Títulos visibles:** «Participaciones confirmadas», «Elegir actividad»

### `web/src/pages/director/CredentialReviews.tsx` (238 líneas)

#### función `CredentialReviewsPage`

V7.1 §5.3 fase 3 (D01) · Revisión de credenciales externas.

Toda credencial presentada llega aquí, las pendientes primero. Decide
**solo Dirección**: aprobar con una prueba externa independiente (respaldo
corroborado), aprobar revisando el documento (respaldo parcial), observar
para que el estudiante la corrija, o rechazar con motivo. Las comprobaciones
automáticas son ayuda: ninguna aprueba sola. Administración consulta en
solo lectura. Aprobar no es certificar la autenticidad del documento.

Firma: `()`

**Llamadas a la API:** `manualReviewService.pending`, `manualReviewService.decide`

**Componentes propios:** `BotonArchivo`, `Badge, Button, Card, Diferido, EmptyState, PageHeader, SkeletonTable, Stagger, Tabs,`, `useToast`

**Títulos visibles:** «Revisión de credenciales»

### `web/src/pages/director/Dashboard.tsx` (202 líneas)

#### constante `n` (interna)

V7.1 §13 · Inicio de Dirección: el mismo patrón que Administración (§3.1).

Cada tarjeta muestra su total real y «Detalles», un modal de solo lectura
con los últimos 10 del conjunto y «Ir a…», que lleva al módulo de Dirección
con el filtro ya aplicado. Aprobar, decidir una credencial o conceder
autonomía se hace en su módulo, nunca desde aquí. Los datos salen de las
rutas de Dirección (`/reports/director/home…`): reutilizar el componente no
da a nadie permisos de otro rol.

#### función `DirectorDashboard`

Firma: `()`

**Llamadas a la API:** `reportService.directorHome`, `reportService.directorHomeDetail`

**Componentes propios:** `AsyncView, Card, SkeletonCards`, `SaludoRol`, `DetallesInicio, TarjetaInicio, type ConfigTarjeta, type SegmentoDetalle`

**Títulos visibles:** «Lo que espera tu decisión», «Analítica», «Ir a una pestaña»

### `web/src/pages/director/LearningResources.tsx` (738 líneas)

#### constante `ESTADOS_DE_RECURSO` (interna)

V7.1 §4.1: un estado a la vez; por omisión, lo vigente.

Valor: `[ { value: 'active', label: 'Vigentes' }, { value: 'inactive', label: 'Retirados' }, { value: 'all', label: 'Todos' }, ] as const`

#### constante `SEMESTRES_CARRERA` (interna)

V5-6 (§8.2): semestres de la carrera que Dirección puede elegir.

Valor: `[1, 2, 3, 4, 5, 6, 7, 8]`

#### constante `ACEPTA_MATERIAL` (interna)

V5-6 (§8.1): material que se puede subir. Un video va por enlace.

Valor: `'application/pdf,image/png,image/jpeg,image/webp'`

#### constante `REVISION_LABEL` (interna)

V4.1 A41-014: estado de la revisión de una propuesta docente.

Valor: `{ pending: 'En revisión', observed: 'Observado', approved: 'Aprobado', rejected: 'Rechazado', }`

#### función `paraSemestres` (interna)

«Para 1.º, 3.º» o «Toda la carrera».

Firma: `(scope?: number[] | null) → string`

#### función `textosDeRecursos` (interna)

Títulos, botones y avisos según quién usa la pantalla: Dirección, o un docente con o sin autonomía.

Firma: `(esDocente: boolean, directo: boolean)`

#### función `errorAntesDeGuardar` (interna)

Lo que falta antes de guardar, o null si está completo.

Firma: `(form: FormRecurso, esDocente: boolean, alcance: Alcance, semestres: number[]) → string | null`

#### función `payloadDeRecurso` (interna)

Lo que se envía a la API. Al editar, un campo vacío viaja como null (se
borra); al crear, no se envía.

Firma: `(form: FormRecurso, editando: boolean, esDocente: boolean, alcance: Alcance, semestres: number[])`

#### función `PendientesDeRevision` (interna)

V4.1 A41-014 (§9.4): propuestas docentes que esperan la decisión de Dirección.

Firma: `({ pendientes, comentarios, setComentarios, revisar }: Readonly<{ pendientes: LearningResource[]; comentarios: Record<string, string>; setComentarios: (c: Rec…)`

#### función `puedeEditar` (interna)

V4.1 A41-014: el docente edita solo su propuesta pendiente u observada, o la que publicó con autonomía.

Firma: `(r: LearningResource, esDocente: boolean, yo?: string) → boolean`

#### función `FilaRecurso` (interna)

Una fila del catálogo: recurso, área, tipo, estado y acciones. Retirar es de Dirección.

Firma: `({ r, esDocente, yo, editar, cambiarEstado }: Readonly<{ r: LearningResource; esDocente: boolean; yo?: string; editar: (r: LearningResource) => void; cambiarE…)`

#### función `DirectorLearningResourcesPage`

Catálogo controlado de recursos y cursos externos (§61).

§61 prohíbe recomendar URLs recogidas automáticamente de Internet: un
recurso entra porque alguien de la carrera lo revisó y decidió incluirlo.
Esta pantalla es ese «alguien». Sin ella, la regla existiría solo en la API y
el catálogo se quedaría con lo que trajo la migración.

Firma: `()`

**Llamadas a la API:** `learningResourceService.pending`, `activityService.myScope`, `approvalPolicyService.mine`, `learningResourceService.list`, `gamificationService.availableCriteria`, `catalogService.areas`, `catalogService.skills`, `learningResourceService.update`, `learningResourceService.create`, `learningResourceService.review`, `uploadService.upload`

**Componentes propios:** `validarFormulario`, `BotonArchivo, ImagenProtegida`, `AreaSkillPicker`, `AsyncView, Badge, Button, Card, EmptyState, FILAS_POR_PAGINA, FiltroEstado, GrillaEnCarga, PageHeader, Paginacion, ResultCount, SearchInput, SkeletonTable, ThOrden, useOrden, usePaginacion,`, `useConfirm, useToast`

**Títulos visibles:** «El título tiene que tener palabras, no solo números o signos.», «Quién publica tiene que tener palabras, no solo números o signos.»

### `web/src/pages/director/TeacherAutonomy.tsx` (286 líneas)

#### tipo `EstadoDeAutonomia` (interna)

V7.1 §4.1: un estado a la vez; por omisión, las vigentes.

#### función `semestresDeDocente` (interna)

« · 1º, 3º» o « · sin semestres».

Firma: `(semestres: number[]) → string`

#### función `TeacherAutonomyPage`

Autonomía docente (V5 §9.2).

Sin excepción, todo docente está en «revisión obligatoria»: lo que propone
pasa por la bandeja de Aprobaciones. Dirección puede conceder a un docente
publicar recursos u otorgar puntos sin revisión; lo que haga con ella queda
en el historial de abajo, no en la bandeja. Revocar afecta lo que venga y no
deshace lo ya publicado u otorgado. Las actividades siguen siempre con
revisión mientras no haya una decisión institucional.

Firma: `()`

**Llamadas a la API:** `approvalPolicyService.list`, `approvalPolicyService.teachers`, `approvalPolicyService.directActions`, `approvalPolicyService.grant`, `approvalPolicyService.revoke`

**Componentes propios:** `AsyncView, Badge, Button, Card, EmptyState, FiltroEstado, GrillaEnCarga, Modal, PageHeader, SkeletonTable,`, `FieldError, FormAlert, FormField, useFormErrors`, `useToast`

**Títulos visibles:** «Autonomía docente», «Conceder autonomía», «Excepciones», «Historial de acciones directas», «Revocar autonomía»

### `web/src/pages/director/Trends.tsx` (223 líneas)

#### constante `suprimida`

Una fila que el umbral de §65 dejó sin desglosar.

#### función `DirectorTrendsPage`

Tendencias de la carrera (§64).

Todas describen lo que ocurrió. §64 prohíbe predecir notas, abandono,
aprobación, éxito profesional o rendimiento, y esta pantalla no muestra
ninguna proyección: solo cuánto hay de cada cosa y cómo cambió.

Donde el grupo es demasiado pequeño aparece el motivo en vez del dato. Es el
umbral de §65 y se muestra a propósito: un hueco sin explicar parece un error
del sistema, y esto es una decisión.

Firma: `()`

#### función `Tabla`

Tabla que sabe mostrar una fila suprimida.

Se comparte entre los cinco bloques porque el tratamiento del umbral tiene
que ser idéntico en todos: si cada tabla lo resolviera a su manera, en alguna
acabaría viéndose un cero donde en realidad hay un dato que no se publica.

Firma: `({ filas, columnas, vacio, }: Readonly<{ filas: Record<string, unknown>[]; columnas: Columna[]; vacio: string; }>)`

#### función `estiloDeCelda` (interna)

Los números a la derecha; el periodo, sin cortarse.

Firma: `(numerica: boolean | undefined, clave: string) → CSSProperties | undefined`

**Llamadas a la API:** `analyticsService.directorTrends`

**Componentes propios:** `AiAssist`, `AsyncView, Badge, Card, EmptyState, PageHeader, SkeletonCards,`

**Títulos visibles:** «Tendencias de la carrera», «Interés declarado por área», «Participación por mes», «Áreas predominantes por semestre», «Tecnologías en los proyectos», «Actividades con mayor participación», «Recursos más consultados»

### `web/src/pages/help/Help.tsx` (97 líneas)

#### función `HelpPage`

Centro de ayuda (V2 §65): preguntas frecuentes del actor, los pasos del
tutorial (que se puede volver a ver) y el video explicativo si la
institución configuró `HELP_VIDEO_URL`. V3.2 §61: las preguntas se agrupan
por tema (cuenta, perfil, actividades, proyectos, evidencias, afinidad,
currículo, privacidad) y pueden traer una ilustración.

Firma: `()`

**Llamadas a la API:** `helpService.get`

**Componentes propios:** `openTutorial`, `Button, Card, PageHeader`

**Títulos visibles:** «Ayuda», «Video explicativo», «Video explicativo de Afinia», «Preguntas frecuentes», «Lo que puedes hacer»

### `web/src/pages/society/Activities.tsx` (16 líneas)

#### función `SocietyActivitiesPage`

V5 §5.3: la Sociedad crea extracurriculares y oportunidades externas complementarias.

Firma: `()`

**Componentes propios:** `ActivityTabs`, `PageHeader`

**Títulos visibles:** «Actividades extracurriculares»

### `web/src/pages/society/Dashboard.tsx` (73 líneas)

#### función `SocietyDashboard`

Inicio de la Sociedad científica (V3 §53): un resumen breve y lo próximo.
Las métricas con filtros y comparación están en «Métricas»; aquí no se
repite un panel estático.

Firma: `()`

**Llamadas a la API:** `analyticsService.societyMetrics`

**Componentes propios:** `AsyncView, Badge, Card, EmptyState, SkeletonCards, Stat`, `AtajosRol, SaludoRol`

**Títulos visibles:** «Próximas», «Métricas»

### `web/src/pages/society/Metrics.tsx` (239 líneas)

#### función `SocietyMetricsPage`

Métricas de la sociedad científica (§65; V3 §53).

§65 le concede exactamente esto: *«Sociedad: métricas de sus actividades»*.
No hay perfiles, ni afinidades, ni proyectos — no porque se hayan ocultado en
la pantalla, sino porque el servidor no los devuelve por esta puerta.

V3 §53: métricas interactivas — periodo, categoría, área, comparación con
el periodo anterior y clic a cada actividad —, no un panel estático.

Firma: `()`

#### función `sumar` (interna)

Firma: `(filas: Fila[]) → Totales`

#### función `Contenido` (interna)

Firma: `({ m }: Readonly<{ m: SocietyMetrics }>)`

#### función `sentido` (interna)

La clase del cambio: sube, baja o nada si quedó igual.

Firma: `(d: number) → string`

**Llamadas a la API:** `analyticsService.societyMetrics`

**Componentes propios:** `AiAssist`, `AsyncView, Badge, Button, Card, EmptyState, PageHeader, SkeletonCards,`

**Títulos visibles:** «Métricas de mis actividades», «Filtros», «Por categoría», «Filtrar por esta categoría», «Actividad por actividad»

### `web/src/pages/society/Participants.tsx` (93 líneas)

#### función `SocietyParticipantsPage`

Participantes (V3 §53): por cada actividad propia, cuántos se inscribieron,
cuántos se confirmaron y cuántos faltaron, con un clic a la lista para
confirmar asistencia. La lista nominal se ve solo dentro de la actividad.

Firma: `()`

#### función `Lista` (interna)

Firma: `({ m, q, setQ, soloPendientes, setSoloPendientes }: Readonly<{ m: SocietyMetrics; q: string; setQ: (v: string) => void; soloPendientes: boolean; setSoloPendie…)`

**Llamadas a la API:** `analyticsService.societyMetrics`

**Componentes propios:** `AsyncView, Badge, Card, EmptyState, PageHeader, SearchInput, SkeletonTable`

**Títulos visibles:** «Participantes», «Por actividad»

### `web/src/pages/staff/StudentPoints.tsx` (528 líneas)

#### constante `RESPALDO_SUFICIENTE` (interna)

Respaldo mínimo para proponer (lo mismo que exige la API).

Valor: `new Set(['supported', 'corroborated', 'reviewed'])`

#### función `StudentPointsPage`

V4.1 A41-016 (§9, A.10) · Puntos de estudiantes.

Reemplaza «Retos y recompensas»: ya no hay puntos libres ni canjes. Los
puntos salen de criterios que configura Dirección o Administración; el
docente propone un criterio sobre un proyecto de un estudiante de su alcance
y Dirección decide. Nada de esto cambia la afinidad.

Firma: `()`

#### función `PuntosTab` (interna)

Firma: `()`

#### función `erroresDePropuesta` (interna)

Lo que falta en el formulario, campo por campo.

Firma: `(reconoce: Reconoce, form: Record<Campo, string>) → Errores`

#### función `etiquetaDelMotivo` (interna)

Etiqueta del motivo: completar un recurso, otorgar con autonomía o proponer.

Firma: `(reconoce: Reconoce, directo: boolean) → string`

#### función `CamposProyecto` (interna)

Campos para reconocer un proyecto.

Firma: `({ form, set, errores, elegibles, criterios }: Readonly<{ form: Record<Campo, string>; set: (c: Campo, v: string) => void; errores: Errores; elegibles: Instit…)`

#### función `CamposRecurso` (interna)

Campos para dar fe de un recurso completado por un estudiante del alcance.

Firma: `({ form, set, errores, conCriterio, criterioDelRecurso, estudiantes }: Readonly<{ form: Record<Campo, string>; set: (c: Campo, v: string) => void; errores: Er…)`

#### función `PropuestasDocente` (interna)

Firma: `()`

#### función `HistorialEstudiante` (interna)

V5 §10.3: de dónde salió cada punto, quién lo otorgó y quién lo aprobó.

Firma: `({ profileId, onClose }: Readonly<{ profileId: string; onClose: () => void }>)`

#### función `ListaPropuestas` (interna)

Firma: `({ estado, renderAcciones, }: Readonly<{ estado: ReturnType<typeof useAsync<GamificationProposal[]>>; renderAcciones?: (p: GamificationProposal) => React.Reac…)`

#### función `BandejaDireccion`

Firma: `()`

**Llamadas a la API:** `gamificationService.scopePoints`, `gamificationService.availableCriteria`, `projectService.institutional`, `gamificationService.proposals`, `approvalPolicyService.mine`, `learningResourceService.list`, `gamificationService.propose`, `gamificationService.studentHistory`, `gamificationService.reviewProposal`

**Componentes propios:** `AsyncView, Badge, Button, Card, EmptyState, Modal, PageHeader, SkeletonTable, Tabs,`, `FormAlert, FormField, useFormErrors`, `useToast`

**Títulos visibles:** «Puntos de estudiantes», «Puntos por estudiante», «Tus propuestas», «Historial de puntos», «Propuestas de los docentes»

### `web/src/pages/student/Activities.tsx` (449 líneas)

#### constante `yaPaso` (interna)

V3.2 §36: ya empezó, cerró o terminó: no se ofrece inscribirse.

#### función `textoDeSolicitud` (interna)

V5 §6.1 y V6 §4.1: qué pasa al pedir un lugar.

Firma: `(auto: boolean, capacidad?: number | null) → string`

#### función `notaDeParticipacion` (interna)

§23: qué significa el estado de la participación para el estudiante.

Firma: `(reg: { status: string; evidenceEligible?: boolean; decisionReason?: string | null }) → string`

#### función `StudentActivitiesPage`

Firma: `()`

#### función `filtroDeTipo` (interna)

El filtro de tipo: externas, todas, o un tipo de las internas.

Firma: `(type: string)`

#### función `HistorialDeActividades` (interna)

Las actividades en las que participó, con su fecha y estado.

Firma: `({ filas }: Readonly<{ filas: { registrationId: string; status: string; activity: Activity }[] | null | undefined; }>)`

**Llamadas a la API:** `activityService.responsibles`, `activityService.get`, `activityService.myRegistrations`, `activityService.page`, `activityService.unfavorite`, `activityService.favorite`, `activityService.register`, `activityService.cancelRegistration`

**Componentes propios:** `ParaTi`, `ActivityCard, ActivityDetail`, `Button, Card, EmptyState, PageHeader, ResultCount, SearchInput, SkeletonCards, Diferido, Stagger, Tabs`, `useConfirm, useToast`

**Títulos visibles:** «Actividades y oportunidades», «Tu historial»

### `web/src/pages/student/Affinity.tsx` (384 líneas)

#### función `StudentAffinityPage`

Areas de afinidad del estudiante en el panel web (RF17).

RF17 asigna el requerimiento a la pantalla movil, pero el estudiante tambien
tiene panel web y no tendria sentido que ahi viera menos. Muestra lo mismo:
ranking con nivel, el desglose que lo explica, la evolucion y las reglas.

Firma: `()`

**Llamadas a la API:** `affinityService.summary`, `affinityService.recalculateMine`, `affinityService.history`, `affinityService.weights`, `affinityService.breakdown`

**Componentes propios:** `ComoSeCalculaAfinidad`, `AsyncView, Badge, Button, Card, EmptyState, PageHeader, ResultCount, SearchInput, SkeletonCards, SkeletonTable, Tabs,`, `useConfirm, useToast`, `AffinityBars`, `AffinityDisclaimer, AffinityInsufficient, AffinityRanking, formatDateTime,`

**Títulos visibles:** «Mis afinidades», «Ranking y desglose», «Habilidades respaldadas», «Evolución de tus afinidades», «Ponderaciones del motor»

### `web/src/pages/student/Collaboration.tsx` (1303 líneas)

#### constante `MOTIVOS_RECHAZO` (interna)

V3 §55: los mismos motivos predefinidos que valida la API.

#### función `StudentCollaborationPage`

Colaboración del estudiante (§43 a §47).

Una sola pantalla con tres pestañas porque las tres cosas son la misma
historia contada en orden: comparto mi perfil y cómo contactarme, alguien me
contacta, formamos un equipo. Separarlas en tres entradas de menú obligaría
a recorrerlas para entender de qué va.

V2 §57 retiró el chat: la pestaña de mensajes ya no existe y cada contacto
muestra los canales externos que la otra persona eligió compartir (§59).

Firma: `()`

#### función `MiEnlace`

Firma: `({ toast, confirm }: Readonly<{ toast: any; confirm: any }>)`

#### función `MisCanales`

Firma: `({ toast }: Readonly<{ toast: any }>)`

#### función `CanalesDe` (interna)

Firma: `({ canales, preferido }: Readonly<{ canales: ContactChannelView[]; preferido: ContactChannelType | null }>)`

#### función `Contactos` (interna)

Firma: `({ toast, confirm }: Readonly<{ toast: any; confirm: any }>)`

#### función `Equipos` (interna)

Firma: `({ toast }: Readonly<{ toast: any }>)`

#### función `deLaPagina` (interna)

Las de una página (10), sin renderizar la lista completa.

Firma: `(lista: T[], pagina: number) → T[]`

#### función `PaginasEquipos` (interna)

Firma: `({ total, pagina, ir }: Readonly<{ total: number; pagina: number; ir: (n: number) => void }>)`

**Llamadas a la API:** `collaborationService.myPublicLink`, `collaborationService.rotatePublicLink`, `collaborationService.myChannels`, `collaborationService.saveChannels`, `collaborationService.searchPeople`, `collaborationService.requestContact`, `collaborationService.contacts`, `collaborationService.receivedRequests`, `collaborationService.sentRequests`, `collaborationService.decideContactRequest`, `collaborationService.saveContactNote`, `collaborationService.removeContact`, `collaborationService.cancelContactRequest`, `collaborationService.myNeeds`, `collaborationService.myTeams`, `collaborationService.myTeamInvitations`, `collaborationService.openNeeds`, `collaborationService.myApplications`, `collaborationService.needsForMe`, `catalogService.skills`, `catalogService.areas`, `collaborationService.createTeamNeed`, `collaborationService.teamSuggestions`, `collaborationService.createTeam`, `collaborationService.renameTeam`, `collaborationService.inviteToTeam`, `collaborationService.applyToNeed`, `collaborationService.withdrawApplication`, `collaborationService.applicationsForNeed`, `collaborationService.decideApplication`, `collaborationService.decideTeamInvitation`

**Componentes propios:** `validarFormulario`, `AreaSkillPicker`, `useConfirm, useToast`, `Badge, Button, Card, Diferido, EmptyState, Loading, PageHeader, Paginacion, Tabs,`

**Títulos visibles:** «Colaboración», «Tu perfil compartible», «Cómo contactarte», «Buscar a alguien», «Mis contactos», «Para ti», «Todas las necesidades abiertas de tu semestre», «Mis postulaciones», «¿Qué le falta a tu equipo?», «Mis necesidades», «Mis equipos»

### `web/src/pages/student/Dashboard.tsx` (197 líneas)

#### función `siguientePaso` (interna)

El paso más útil que le falta dar, dicho como lo diría una persona.

Firma: `(d: ProfileSummary) → { titulo: string; texto: string; to: string; cta: string }`

#### función `StudentDashboard`

Firma: `()`

#### función `ResumenDeInicio` (interna)

El inicio con datos: siguiente paso, cifras, áreas fuertes, actividades, proyectos y atajos.

Firma: `({ d, primera }: Readonly<{ d: ProfileSummary; primera: boolean; }>)`

**Llamadas a la API:** `profileService.summary`

**Componentes propios:** `PrimeraVisita`, `Card, SkeletonCards`, `AffinityBars`

**Títulos visibles:** «¿Qué quieres hacer?», «Tus actividades», «Tus proyectos»

### `web/src/pages/student/Evidences.tsx` (1022 líneas)

#### constante `MAX_MB` (interna)

§27.3: máximo por archivo.

Valor: `10`

#### constante `VALIDACION_TONO` (interna)

V4.1 A41-018: color del estado de validación (aparte del respaldo).

Valor: `{ PENDING: 'gray', AUTO_VERIFIED: 'green', MANUALLY_VERIFIED: 'green', MANUAL_REVIEW_REQUIRED: 'amber', INCONCLUSIVE: 'gray', REJECTED: 'red', OBSERVED: 'amber', APPROVED: 'green', }`

#### función `StudentEvidencesPage`

Firma: `()`

#### función `FilePicker` (interna)

Firma: `({ file, onPicked, onError, label = 'Archivo', }: Readonly<{ file: StoredFile | null; onPicked: (f: StoredFile | null) => void; onError: (msg: string) => void…)`

#### función `CertificateForm` (interna)

Firma: `({ areas, onSaved, onError, }: Readonly<{ areas: AcademicArea[]; onSaved: () => void; onError: (m: string) => void; }>)`

#### función `DatosDeLaOportunidad` (interna)

V7.1 §5.2: lo que la credencial vinculada hereda de su oportunidad. Se lee,
no se edita: el servidor lo toma de la oportunidad.

Firma: `({ o }: Readonly<{ o: CredentialOpportunity }>)`

#### función `rutaDeRevision` (interna)

V7.1 §5.3: qué pasa después de enviar, en palabras.

Firma: `(o: CredentialOpportunity | null) → string`

#### función `RespaldoDelCertificado` (interna)

Nivel de respaldo de un certificado (§30).

Se consulta por separado porque la validación es asíncrona: el certificado
existe desde que se registra y su veredicto llega cuando llega. Mientras
tanto se dice «comprobando», que es la verdad.

El texto evita cualquier palabra que suene a autenticidad legal: esto mide
qué pudo corroborarse técnicamente, nada más.

Firma: `({ certificateId }: Readonly<{ certificateId: string }>)`

#### constante `ESTADO_DE_FASE` (interna)

V7.1 §5.4: cada fase con su estado real. Una fase terminada no es «verde»:
es un resultado que ayuda a Dirección, no una aprobación.

**Llamadas a la API:** `evidenceService.mine`, `certificateService.mine`, `constancyService.mine`, `catalogService.areas`, `evidenceService.remove`, `certificateService.remove`, `uploadService.upload`, `certificateService.eligibleOpportunities`, `catalogService.skills`, `certificateService.create`, `validationService.forResource`, `certificateService.check`, `certificateService.requestManualReview`

**Componentes propios:** `CorreosComprobados`, `EstadosDeRespaldo`, `FieldError`, `BotonArchivo`, `AreaSkillPicker`, `AsyncView, Badge, Button, Card, EmptyState, Loading, Modal, PageHeader, ResultCount, SearchInput, SkeletonTable, Tabs,`, `useConfirm, useToast`

**Títulos visibles:** «Evidencias y credenciales», «Evidencias registradas antes», «Eliminar evidencia», «Mis credenciales y su validación», «Eliminar certificado», «Certificados institucionales recibidos», «Registrar credencial histórica o acreditar una oportunidad externa finalizada», «Pedir revisión a Dirección», «La revisa Dirección»

### `web/src/pages/student/Library.tsx` (208 líneas)

#### función `StudentLibraryPage`

Biblioteca (V3.2 §35).

Material permanente que la carrera recomienda: libros, documentación, guías,
videos, herramientas. No tiene fechas, inscripción ni certificado, y
consultarlo no suma afinidad: leer un libro no demuestra experiencia. Se
busca, se filtra por área o habilidad, se abre y se guarda como favorito.

Firma: `()`

#### función `mensajeSinRecursos` (interna)

Por qué no hay recursos: filtros, sin favoritos, nada para ti o biblioteca vacía.

Firma: `(tab: string, hayFiltros: boolean) → string`

#### función `TarjetaDeRecurso` (interna)

Un recurso de la biblioteca: qué es, por qué se sugiere, cómo abrirlo y guardarlo.

Firma: `({ r, paraTi, ocupado, onFavorito }: Readonly<{ r: LibraryResource; paraTi: boolean; ocupado: boolean; onFavorito: () => void; }>)`

**Llamadas a la API:** `libraryService.list`, `libraryService.unfavorite`, `libraryService.favorite`, `libraryService.publishers`

**Componentes propios:** `BotonArchivo, ImagenProtegida`, `Badge, Button, Diferido, EmptyState, PageHeader, Paginacion, SearchInput, SkeletonCards, Tabs,`, `useToast`, `FiltroPersona, type PersonaFiltro`, `resumen`

**Títulos visibles:** «Biblioteca»

### `web/src/pages/student/Privacy.tsx` (171 líneas)

#### función `StudentPrivacyPage`

Privacidad del perfil compartible (§44).

El estudiante decide qué se muestra, dentro de los límites del sistema. La
lista de campos es cerrada: lo que nunca es publicable —correo
institucional, archivos privados, identificadores internos— no aparece aquí
porque no hay forma de activarlo.

Firma: `({ embedded = false }: { embedded?: boolean } = {})`

**Llamadas a la API:** `profileService.setVisibility`

**Componentes propios:** `useToast`, `Badge, Card, Diferido, PageHeader, SkeletonCards`

**Títulos visibles:** «Privacidad», «Perfil compartible», «Qué se muestra», «Lo que nunca se comparte»

### `web/src/pages/student/Profile.tsx` (741 líneas)

#### constante `ALIAS_PESTANA` (interna)

Enlaces antiguos que siguen funcionando: van a la pestaña que los absorbió.

Valor: `{ cuestionario: 'intereses', privacidad: 'visibilidad' }`

#### función `StudentProfilePage`

Mi perfil: todo lo que el estudiante declara de sí mismo, en un solo sitio.

Antes eran tres pantallas sueltas —perfil, intereses y habilidades, y
orientación académica—. Son la misma cosa vista por partes: lo que el
estudiante dice de sí, que orienta sus recomendaciones. Lo que el sistema
da por demostrado sale de proyectos, actividades y certificados.

Firma: `()`

#### función `VistaPreviaPublica` (interna)

V6 §8.2: «Así verán mi perfil». Pide el perfil compartido a la misma
dirección pública que usa un visitante (sin sesión de por medio), así que
muestra exactamente lo que se publica, ni más ni menos.

Firma: `()`

#### función `FotoPropia` (interna)

V6 §8.3: foto propia opcional; sin ella, el avatar. No es pública por defecto.

Firma: `({ profile, onChanged }: Readonly<{ profile: StudentProfile; onChanged: () => void }>)`

#### función `useGuardarPerfil` (interna)

Guarda un cambio parcial del perfil y avisa.

Firma: `(onSaved: (p: StudentProfile) => void)`

#### función `SobreMiTab` (interna)

Firma: `({ profile, onSaved }: Readonly<{ profile: StudentProfile | null; onSaved: (p: StudentProfile) => void }>)`

#### función `MejoraCard` (interna)

Firma: `({ profile, areas, onSaved, }: Readonly<{ profile: StudentProfile | null; areas: AcademicArea[]; onSaved: (p: StudentProfile) => void; }>)`

#### función `DisponibilidadTab` (interna)

Firma: `({ profile, onSaved, }: Readonly<{ profile: StudentProfile | null; onSaved: (p: StudentProfile) => void; }>)`

#### función `SinPerfil` (interna)

Sin perfil todavía: la bienvenida lo crea (OnboardingGate lleva allí).

Firma: `()`

#### función `InteresesTab` (interna)

Firma: `({ areas, skills, mejora, onSaved, }: Readonly<{ areas: AcademicArea[]; skills: Skill[]; mejora: string[]; onSaved: () => void; }>)`

#### constante `ORIGEN_RESPALDO` (interna)

V7.1 §9 (PERF-07): de dónde sale una tecnología respaldada.

Valor: `{ project: 'tu proyecto', activity: 'tu participación en una actividad', certificate: 'una credencial aprobada', }`

#### función `CuestionarioTab` (interna)

Firma: `()`

#### función `SaldoPuntos` (interna)

V4.1 A41-027: el saldo de puntos a la vista, con enlace al historial que
explica de dónde sale cada punto. Solo lo ve el propio estudiante.

Firma: `()`

#### función `tonoDeAvance` (interna)

El color del avance del perfil: verde casi completo, ámbar a medias, bordó al empezar.

Firma: `(p: number) → 'green' | 'amber' | 'bordo'`

**Llamadas a la API:** `profileService.getMine`, `catalogService.areas`, `catalogService.skills`, `collaborationService.myPublicLink`, `collaborationService.publicProfile`, `uploadService.upload`, `collaborationService.setPhoto`, `collaborationService.removePhoto`, `profileService.update`, `profileService.replaceInterests`, `profileService.replaceSkillInterests`, `gamificationService.wallet`

**Componentes propios:** `validarFormulario`, `Badge, Button, Card, Diferido, PageHeader, ProgressBar, SkeletonCards, Tabs`, `useConfirm, useToast`, `AreaChooser, InterestChooser, SkillInterestChooser`, `QuestionnaireRunner`, `ImagenProtegida`

**Títulos visibles:** «Mi perfil», «Tu perfil va así», «Así verán mi perfil», «Tu avatar», «Sobre ti», «¿En qué áreas quieres mejorar?», «Cómo te gusta trabajar», «¿Qué áreas te interesan?», «Tecnologías que te interesan o quieres mejorar», «Tecnologías respaldadas por tu trayectoria», «Cuestionario de orientación (opcional)»

### `web/src/pages/student/Progress.tsx` (619 líneas)

#### función `StudentProgressPage`

Progreso y resumen de trayectoria (§66, §67).

Las dos cosas comparten pantalla porque responden a la misma pregunta desde
dos lados: qué he hecho, y cómo se lo cuento a alguien de fuera.

Firma: `()`

#### función `Trayectoria` (interna)

Todo lo que el estudiante hizo, con el nivel de cada cosa en palabras
(V3 §42). Incluye lo que no entra al currículo, para que sepa qué le falta.

Firma: `()`

#### función `Periodos` (interna)

Firma: `()`

#### función `Progreso` (interna)

Firma: `()`

#### constante `actividadCv` (interna)

V3 §44: el documento va en la misma línea de la actividad. V5 §1: la
asistencia la registró el responsable; no es un certificado de Afinia.

#### función `CvPreview` (interna)

La vista previa se dibuja con la misma información que irá al PDF, y con el
aire de la plantilla elegida. Antes se mostraba el JSON crudo: correcto,
pero nadie revisa un CV leyendo llaves y comillas.

Firma: `({ d }: Readonly<{ d: Record<string, any> }>)`

#### función `Resumen` (interna)

Firma: `()`

**Llamadas a la API:** `trajectoryService.history`, `gamificationService.wallet`, `gamificationService.myProgress`, `trajectoryService.preview`, `trajectoryService.pdf`

**Componentes propios:** `EstadosDeRespaldo`, `AiAssist`, `useToast`, `AsyncView, Badge, Button, Card, EmptyState, PageHeader, SkeletonCards, Tabs,`

**Títulos visibles:** «Mi progreso», «Cómo leer tu trayectoria», «Histórico», «Evolución por área», «Insignias», «Qué se reconoce», «Historial», «Plantilla», «Paso 1 · Qué secciones incluir», «Paso 2 · Qué ítems de cada sección», «Presentación», «Vista previa»

### `web/src/pages/student/Projects.tsx` (995 líneas)

#### función `contextosElegidos` (interna)

Áreas de trabajo de cada tecnología elegida, solo si el área sigue elegida.

Firma: `(form: FormProyecto)`

#### función `datosDeEquipo` (interna)

Un proyecto que nace de un equipo: a quién invitar y a quién dejar fuera.

Firma: `(form: FormProyecto)`

#### función `avisoDeBorrador` (interna)

Aviso al guardar el borrador: cuántas invitaciones salieron o qué falta.

Firma: `(form: FormProyecto, invitados: number) → string`

#### función `StudentProjectsPage`

Firma: `()`

**Llamadas a la API:** `projectDetailService.timeline`, `projectService.mine`, `catalogService.areas`, `catalogService.skills`, `collaborationService.myTeams`, `collaborationService.contacts`, `profileService.getMine`, `projectFeedbackService.list`, `projectService.update`, `projectService.create`, `projectService.invite`, `uploadService.upload`, `evidenceService.add`

**Componentes propios:** `EstadosDeRespaldo`, `validarFormulario`, `AreaSkillPicker`, `RepositoryAnalyzer`, `ProjectReadiness`, `ProjectTechnicalCheck`, `ProjectContribution`, `ProjectImages`, `AiAssist`, `Badge, Button, Card, EmptyState, Loading, PageHeader, ResultCount, SearchInput, SkeletonCards, Diferido, Stagger,`, `useToast`

**Títulos visibles:** «Mis proyectos», «Proyectos»

### `web/src/pages/student/Welcome.tsx` (584 líneas)

#### constante `ETAPAS` (interna)

Los cinco pasos de la bienvenida V2 (§20.1).

#### función `WelcomeWizard`

Bienvenida del estudiante (V2 §20).

Cinco pasos antes de ver el resto del sistema; el último es opcional. Lo
obligatorio (§20.2) lo exige también el servidor: confirmar los datos
institucionales, al menos un interés o área de mejora, decidir la
disponibilidad y revisar la privacidad.

Todo lo declarado aquí orienta recomendaciones y colaboración. La afinidad
no sale de esta pantalla: sale de actividades confirmadas, proyectos y
certificados con respaldo (§21, §45.1).

Firma: `()`

#### función `estadoDeEtapa` (interna)

Una etapa ya hecha, la actual o una pendiente.

Firma: `(i: number, actual: number) → 'hecho' | 'actual' | 'pendiente'`

#### función `BotonAtras` (interna)

Volver al paso anterior de la bienvenida.

Firma: `({ onClick }: Readonly<{ onClick: () => void }>)`

**Llamadas a la API:** `profileService.onboarding`, `catalogService.areas`, `catalogService.skills`, `profileService.getMine`, `profileService.summary`, `profileService.skillInterests`, `profileService.saveOnboardingStep`, `profileService.replaceSkillInterests`, `profileService.confirmInstitutional`, `profileService.replaceInterests`, `profileService.update`, `profileService.onboardingPrivacy`, `profileService.completeOnboarding`

**Componentes propios:** `useToast`, `QuestionnaireRunner`, `AreaChooser, InterestChooser, SkillInterestChooser`

**Títulos visibles:** «¿Son correctos tus datos?», «¿Qué te interesa?», «¿Qué quieres mejorar?», «Colaboración y privacidad», «Orientación académica, si quieres»

### `web/src/pages/teacher/Activities.tsx` (248 líneas)

#### constante `POR_PAGINA` (interna)

V5 §16: las vistas de exploración muestran 6 tarjetas por página.

Valor: `6`

#### función `filtroDeTipo` (interna)

Filtro de tipo para la API: externas, internas de un tipo o todas.

Firma: `(tipo: Tipo)`

#### función `estadoDelListado` (interna)

Qué mostrar: el esqueleto la primera vez, el error, el vacío o la lista.

Firma: `(cargando: boolean, error: string | null, cantidad: number) → 'cargando' | 'error' | 'vacio' | 'lista'`

#### función `TeacherActivitiesPage`

Actividades de la carrera, vista del docente (V5-01, V5-02).

Las mismas tarjetas y el mismo detalle que ve el estudiante, para orientar
a sus estudiantes y colaborar: con filtros por tipo, categoría y
responsable, y favoritos para volver rápido. Sin «Me interesa» ni
inscripción: el docente no es un participante. Lo que gestiona vive en
«Mis actividades». Las páginas las arma el servidor: con miles de
actividades, descargar la lista completa era lento.

Firma: `()`

**Llamadas a la API:** `activityService.get`, `catalogService.activityCategories`, `activityService.responsibles`, `activityService.page`, `activityService.unfavorite`, `activityService.favorite`

**Componentes propios:** `ActivityCard, ActivityDetail`, `Button, Card, EmptyState, PageHeader, Paginacion, ResultCount, SearchInput, SkeletonCards, Stagger,`, `useToast`

**Títulos visibles:** «Actividades de la carrera»

### `web/src/pages/teacher/MyActivities.tsx` (33 líneas)

#### función `TeacherMyActivitiesPage`

Gestión de actividades del docente (§22).

El docente vuelve a publicar actividades académicas, pero acotadas a los
semestres que la administración le habilitó. No es una vuelta atrás respecto
del Objetivo 3: entonces se le quitó porque no había forma de delimitar su
alcance, y ahora la hay.

Lo que publique queda dirigido a sus semestres, y solo alcanza a gestionar
actividades que caigan dentro de ellos. Las de toda la carrera siguen siendo
de la dirección, y las extracurriculares de la sociedad científica.

Firma: `()`

**Componentes propios:** `ActivityTabs`, `PageHeader`

**Títulos visibles:** «Mis actividades»

### `web/src/pages/teacher/Panel.tsx` (100 líneas)

#### función `TeacherPanel`

Inicio / Panel académico del docente (V3 §51).

Antes había un «Panel» y un «Panel académico» que resumían casi lo mismo, y
cinco entradas de menú más para mirar a los mismos estudiantes desde otro
ángulo. Ahora es una sola pantalla con pestañas: el resumen lleva con un clic
al detalle (drill-down), y la pestaña viaja en la URL.

Firma: `()`

#### función `Resumen` (interna)

Tarjetas que llevan al detalle: el resumen no es un callejón sin salida.

Firma: `({ ir }: Readonly<{ ir: (k: string, extra?: Record<string, string>) => void }>)`

#### función `Tarjeta` (interna)

Firma: `({ valor, etiqueta, accion, onClick }: Readonly<{ valor: number; etiqueta: string; accion: string; onClick: () => void }>)`

**Llamadas a la API:** `reportService.teacherOverview`

**Componentes propios:** `CountBars`, `AsyncView, Card, PageHeader, PanelEmbebido, SkeletonCards, Tabs`, `AtajosRol, SaludoRol`

**Títulos visibles:** «Panel académico», «Intereses predominantes», «Tecnologías más usadas»

### `web/src/pages/teacher/Reports.tsx` (104 líneas)

#### función `TeacherReportsPage`

Panel académico del docente (V2 §62). Antes se llamaba «Reportes del curso»,
pero Afinia no tiene datos de una asignatura oficial: describe a los
estudiantes de los semestres habilitados para el docente, agrupados por
semestre.

Firma: `({ onSemester }: { onSemester?: (semester: number) => void } = {})`

**Llamadas a la API:** `reportService.teacherOverview`, `reportService.teacherAffinity`, `reportService.teacherProjects`

**Componentes propios:** `AsyncView, Badge, Card, PageHeader, SkeletonTable`

**Títulos visibles:** «Panel académico», «Resumen por semestre», «Áreas de afinidad del grupo», «Proyectos registrados»

### `web/src/pages/teacher/StudentProjects.tsx` (621 líneas)

#### función `TeacherStudentProjectsPage`

Portafolio institucional de proyectos (RF15) y retroalimentación docente (RF16).

Solo muestra proyectos que el estudiante habilitó para consulta docente y que
pertenecen a los semestres asignados al docente. El backend aplica la misma
regla: ocultar la pantalla no sería autorización.

Firma: `()`

**Llamadas a la API:** `catalogService.areas`, `projectDetailService.confirmSkill`, `projectFeedbackService.list`, `projectService.get`, `projectService.points`, `projectService.members`, `projectFeedbackService.update`, `projectFeedbackService.create`

**Componentes propios:** `FieldError, validarFormulario`, `AsyncView, Badge, Button, Card, EmptyState, Modal, PageHeader, ResultCount, SearchInput, SkeletonCards, SkeletonTable, Stagger,`, `useConfirm, useToast`

**Títulos visibles:** «Proyectos estudiantiles», «Buscar proyectos», «Abre un sitio de terceros: Afinia no controla su contenido», «Confirmar tecnología»

### `web/src/pages/teacher/Students.tsx` (350 líneas)

#### función `TeacherStudentsPage`

Firma: `()`

**Llamadas a la API:** `profileService.listStudents`, `profileService.allowedView`, `affinityService.studentSummary`, `affinityService.studentBreakdown`

**Componentes propios:** `AsyncView, Badge, Button, Card, EmptyState, PageHeader, ResultCount, SearchInput, SkeletonCards, SkeletonTable, Stagger,`, `useToast`, `AffinityDisclaimer, AffinityInsufficient, AffinityRanking, formatDateTime,`, `NIVEL_INTERES, nivelDeInteres`

**Títulos visibles:** «Perfil de estudiante», «Estudiantes a su cargo»

### `web/src/pages/teacher/TeamNeeds.tsx` (54 líneas)

#### función `TeacherTeamNeedsPage`

Necesidades de equipo de los estudiantes de tus semestres (V2 §62, §77).
Solo lectura: sirven para orientar —sugerir una actividad, conectar a dos
grupos—, no para elegir integrantes, que es decisión de los estudiantes.

Firma: `()`

**Llamadas a la API:** `reportService.teacherTeamNeeds`

**Componentes propios:** `AsyncView, Badge, Card, PageHeader, SkeletonCards`

**Títulos visibles:** «Necesidades de equipo»

