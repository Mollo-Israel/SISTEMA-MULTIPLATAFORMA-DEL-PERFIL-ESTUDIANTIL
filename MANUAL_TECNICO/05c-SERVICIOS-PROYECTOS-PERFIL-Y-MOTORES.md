# Parte 5c · Servicios: perfil, orientación, proyectos, afinidad, trayectoria, recomendaciones y tecnologías respaldadas

Generado de los archivos de cada módulo de `api/src` (excepto controladores, DTO y entidades, que están en las Partes 1 a 3). Por cada archivo: su propósito, y por cada clase o función, **su documentación tal como está en el código**, la firma y la visibilidad. Las dependencias que recibe cada servicio salen de su constructor (inyección de NestJS).

## Módulo `profiles`

Módulo Nest `api/src/profiles/profiles.module.ts`:

| | |
|---|---|
| Importa | `TypeOrmModule.forFeature([ StudentProfile, StudentInterest, StudentFreeInterest, StudentSkill, StudentSkillInterest, AcademicArea, Skill, Project, ProjectMember, ProjectEvidence, ActivityRegistration, ExternalCertificate, InternalConstancy, AffinityResult, ]), TrajectoryModule, AccessModule,` |
| Controladores | `ProfilesController` |
| Proveedores | `ProfilesService` |
| Exporta | `ProfilesService` |

### `api/src/profiles/profiles.service.ts`

#### constante `PEER_SEARCH_LIMIT` (interna)

Resultados maximos de la busqueda de companeros entre estudiantes.

Valor: `20`

#### clase @Injectable `ProfilesService`

- **constructor** `inyecta: profiles ← @InjectRepository(StudentProfile), interests ← @InjectRepository(StudentInterest), freeInterests ← @InjectRepository(StudentFreeInterest), skillInterests ← @InjectRepository(StudentSkillInterest), areas ← @InjectRepository(AcademicArea), skillCatalog ← @InjectRepository(Skill), projects ← @InjectRepository(Project), projectMembers ← @InjectRepository(ProjectMember), evidences ← @InjectRepository(ProjectEvidence), registrations ← @InjectRepository(ActivityRegistration), certificates ← @InjectRepository(ExternalCertificate), constancies ← @InjectRepository(InternalConstancy), affinities ← @InjectRepository(AffinityResult), trajectory ← @Inject(TRAJECTORY_RECALCULATION), teacherScope: TeacherScopeService, audit: AuditService, backedSkills: BackedSkillsService`
- **createMyProfile** _(async)_ `(userId: string, dto: CreateProfileDto) → Promise<StudentProfile>`
  - **Errores:** 409 «El estudiante ya tiene un perfil creado.»
  - **Entidades:** StudentProfile (findOne, save) · User (findOne)
  - **Llama internamente a:** `assertAreasExist`, `refreshCompletion`, `requestAffinity`, `getOwnProfile`
- **onboardingState** _(async)_ `(userId: string)`
  > Dónde está el estudiante dentro de la bienvenida.
  >
  > La bienvenida son tres pasos —su perfil, sus intereses y habilidades, y el
  > cuestionario opcional— y hasta terminarla la web no le muestra el resto
  > del sistema: casi todo depende de tener el perfil, y entrar a pantallas
  > vacías era justo lo que dejaba a un estudiante nuevo sin saber por dónde
  > empezar.
  - **Entidades:** StudentProfile (findOne) · StudentInterest (count) · StudentSkillInterest (count)
  - **SQL sobre:** `onboarding_runs`
  - **Llama internamente a:** `faltantesBienvenida`
- **faltantesBienvenida** _(private)_ `(profile: StudentProfile | null, interests: number, improvementAreas: number, skillInterests: number) → string[]`
  > Lo obligatorio de la bienvenida V2 (§20.2), en lenguaje del estudiante:
  >
  >   - confirmar sus datos institucionales;
  >   - al menos un interés o un área de mejora (área o tecnología);
  >   - revisar su privacidad básica;
  >   - decidir su disponibilidad (aunque sea «prefiero no decirlo»).
  >
  > La biografía y el cuestionario son opcionales.
- **saveOnboardingStep** _(async)_ `(userId: string, step: string)`
  > Guarda por qué paso va, para retomarlo donde lo dejó.
  - **Errores:** 404 «Primero confirma tus datos: es el primer paso de la bienvenida.»
  - **Entidades:** StudentProfile (findOne, save)
  - **Llama internamente a:** `onboardingState`
- **confirmInstitutionalData** _(async)_ `(userId: string, bio?: string)`
  > Paso 1 (§20.2): el estudiante vio su semestre y su código universitario y
  > confirma que son correctos. No puede cambiarlos (§6.1); si no lo son, lo
  > corrige la administración. Reclama el perfil que creó el alta.
  - **Entidades:** StudentProfile (findOne, save)
  - **Llama internamente a:** `createMyProfile`, `getOwnProfile`, `refreshCompletion`, `onboardingState`
- **saveOnboardingPrivacy** _(async)_ `(userId: string, dto: { peerDiscoverable: boolean; publicProfileEnabled: boolean })`
  > Paso 4 (§20.2): privacidad básica. Si aparece como posible compañero en
  > las sugerencias de otros y si activa su perfil compartible. Ambas cosas
  > se pueden cambiar después en «Privacidad».
  - **Entidades:** StudentProfile (save)
  - **Auditoría:** `VISIBILITY_CHANGED`
  - **Usa:** `audit.record`
  - **Llama internamente a:** `getOwnProfile`, `onboardingState`
- **completeOnboarding** _(async)_ `(userId: string)`
  > Da la bienvenida por terminada si está lo obligatorio de §20.2.
  - **Errores:** 400 «Para terminar la bienvenida falta ${estado.missing.join(', ')}.»
  - **Entidades:** StudentProfile (update)
  - **Llama internamente a:** `onboardingState`
- **getOwnProfile** _(async)_ `(userId: string) → Promise<StudentProfile>`
  - **Errores:** 404 «Aún no has creado tu perfil estudiantil.»
  - **Entidades:** StudentProfile (findOne)
- **listStudents** _(async)_ `(user: AuthenticatedUser, search?: string)`
  > Directorio de estudiantes para docente, director y administrador.
  >
  > El docente solo ve los semestres que el administrador le habilito (RF3);
  > director y administrador ven la cohorte completa. La respuesta indica el
  > alcance aplicado para que la interfaz pueda explicarlo al usuario en vez de
  > mostrar una lista vacia sin motivo.
  - **Usa:** `teacherScope.scopeFor`
- **searchPeers** _(async)_ `(user: AuthenticatedUser, search: string)`
  > Busqueda de companeros entre estudiantes (RF14, y base de RF18).
  >
  > Corrige un defecto del Objetivo 5: la pantalla de invitar integrantes usaba
  > el directorio institucional, reservado a docente, director y administrador.
  > Un estudiante recibia 403 y la lista de candidatos salia siempre vacia.
  >
  > Devuelve una tarjeta minima: nombre y semestre. Sin correo, sin puntajes y
  > sin proyectos. Excluye al propio estudiante y a las cuentas inactivas, y
  > limita el resultado para que no sirva como listado masivo.
  >
  > La preferencia peerDiscoverable NO se aplica aqui. Gobierna las sugerencias
  > que el sistema hace por su cuenta; una invitacion es una accion dirigida y
  > sigue requiriendo que el invitado acepte (RF14).
- **updateMyProfile** _(async)_ `(userId: string, dto: UpdateProfileDto) → Promise<StudentProfile>`
  - **Entidades:** StudentProfile (save)
  - **Llama internamente a:** `getOwnProfile`, `assertAreasExist`, `refreshCompletion`, `requestAffinity`
- **addInterests** _(async)_ `(userId: string, items: InterestItemDto[]) → Promise<StudentInterest[]>`
  - **Entidades:** StudentInterest (findOne, save, find)
  - **Llama internamente a:** `getOwnProfile`, `assertAreasExist`, `afterProfileChange`
- **replaceInterests** _(async)_ `(userId: string, items: InterestItemDto[]) → Promise<StudentInterest[]>`
  - **Entidades:** StudentInterest (delete, save, find)
  - **Llama internamente a:** `getOwnProfile`, `assertAreasExist`, `afterProfileChange`
- **retiredSelfSkillLevel** `() → never`
  > Nivel autodeclarado de habilidad: retirado (V2 §22).
  >
  > El estudiante ya no declara «básico / intermedio / avanzado» como señal de
  > competencia. Las llamadas antiguas reciben 410 con la ruta nueva, en vez
  > de seguir escribiendo una tabla que ningún motor debe leer.
  - **Errores:** 410
- **getSkillInterests** _(async)_ `(userId: string)`
  - **Llama internamente a:** `getOwnProfile`, `listSkillInterests`
- **listSkillInterests** _(private)_ `(profileId: string)`
- **replaceSkillInterests** _(async)_ `(userId: string, items: { skillId: string; kind: SkillInterestKind }[])`
  > Reemplaza la lista de tecnologías de interés (V2 §21). Reemplazo completo,
  > como con las áreas: así quitar una es simplemente no enviarla.
  - **Entidades:** StudentSkillInterest (find) · StudentProfile (save)
  - **Concurrencia:** transacción
  - **Llama internamente a:** `getOwnProfile`, `assertSkillsExist`, `refreshCompletion`, `listSkillInterests`
- **listFreeInterests** _(async)_ `(userId: string) → Promise<StudentFreeInterest[]>`
  - **Entidades:** StudentFreeInterest (find)
  - **Llama internamente a:** `getOwnProfile`
- **addFreeInterest** _(async)_ `(userId: string, dto: CreateFreeInterestDto) → Promise<StudentFreeInterest>`
  - **Errores:** 400 «Puedes registrar como máximo 30 intereses.»
  - **Entidades:** StudentFreeInterest (count, save)
  - **Llama internamente a:** `getOwnProfile`, `assertFreeInterestNameFree`, `afterProfileChange`
- **updateFreeInterest** _(async)_ `(userId: string, id: string, dto: UpdateFreeInterestDto) → Promise<StudentFreeInterest>`
  - **Entidades:** StudentFreeInterest (save)
  - **Llama internamente a:** `getOwnProfile`, `requireOwnFreeInterest`, `assertFreeInterestNameFree`, `afterProfileChange`
- **removeFreeInterest** _(async)_ `(userId: string, id: string) → Promise<void>`
  - **Entidades:** StudentFreeInterest (delete)
  - **Llama internamente a:** `getOwnProfile`, `requireOwnFreeInterest`, `afterProfileChange`
- **requireOwnFreeInterest** _(private async)_ `(profileId: string, id: string) → Promise<StudentFreeInterest>`
  - **Errores:** 404 «Interés no encontrado.» · 403 «Solo puedes gestionar tus propios intereses.»
  - **Entidades:** StudentFreeInterest (findOne)
- **assertFreeInterestNameFree** _(private async)_ `(profileId: string, name: string, exceptId?: string) → Promise<void>`
  - **Errores:** 409 «Ya registraste ese interés.»
  - **Entidades:** StudentFreeInterest (findOne)
- **setInstitutionalData** _(async)_ `(profileId: string, dto: SetInstitutionalDataDto, actorUserId: string) → Promise<StudentProfile>`
  > Fija semestre y código universitario de un estudiante.
  >
  > Solo el administrador. Normalmente estos datos llegan por importación de
  > padrón; esto cubre el alta manual y la corrección puntual sin obligar a
  > reimportar el padrón entero.
  - **Errores:** 404 «Perfil no encontrado.» · 400 · 409 «Ese código universitario ya pertenece a otra cuenta.»
  - **Entidades:** StudentProfile (findOne, save) · User (findOne, update)
  - **Concurrencia:** transacción
  - **Auditoría:** `INSTITUTIONAL_DATA_CHANGED`
  - **Usa:** `audit.record`
  - **Llama internamente a:** `refreshCompletion`
- **getVisibility** _(async)_ `(userId: string)`
  > Lo que el estudiante comparte hoy, con la lista completa de campos posibles.
  - **Llama internamente a:** `getOwnProfile`, `visibilityView`
- **updateVisibility** _(async)_ `(userId: string, dto: UpdateVisibilityDto)`
  > Cambia qué se comparte (§44).
  >
  > Solo se aceptan las claves de `PublicProfileField`. Lo que nunca es
  > publicable —correo institucional, archivos privados, identificadores
  > internos— no tiene clave, de modo que ninguna petición puede activarlo.
  - **Entidades:** StudentProfile (save)
  - **Auditoría:** `VISIBILITY_CHANGED`
  - **Usa:** `audit.record`
  - **Llama internamente a:** `getOwnProfile`, `visibilityView`
- **visibilityView** _(private)_ `(profile: StudentProfile)`
- **getSummary** _(async)_ `(userId: string)`
  - **Llama internamente a:** `getOwnProfile`, `buildSummary`
- **getAllowedView** _(async)_ `(user: AuthenticatedUser, profileId: string)`
  > Vista permitida de un perfil para roles institucionales.
  >
  > Aplica el alcance por semestre del docente y recorta la informacion: no se
  > exponen identificadores internos de proyectos y actividades, ni el correo,
  > ni las constancias internas, que solo ve el propio estudiante.
  - **Usa:** `teacherScope.assertCanAccessProfile`
  - **Llama internamente a:** `buildSummary`
- **buildSummary** _(private async)_ `(profile: StudentProfile, options: { includeInternal: boolean })`
  - **Entidades:** StudentInterest (find) · StudentFreeInterest (find) · Project (find) · ProjectMember (find) · ExternalCertificate (find) · AffinityResult (find) · ProjectEvidence (find) · ActivityRegistration (find) · InternalConstancy (find)
  - **Usa:** `backedSkills.forProfile`
  - **Llama internamente a:** `resolveAreas`, `listSkillInterests`
- **afterProfileChange** _(private async)_ `(profileId: string) → Promise<void>`
  - **Llama internamente a:** `refreshCompletion`, `requestAffinity`
- **recomputeCompletion** `(profileId: string) → Promise<void>`
  - **Llama internamente a:** `refreshCompletion`
- **refreshCompletion** _(private async)_ `(profileId: string) → Promise<void>`
  - **Entidades:** StudentProfile (findOne, save) · StudentInterest (count) · StudentSkillInterest (count)
- **requestAffinity** _(private async)_ `(profileId: string) → Promise<void>`
  - **Usa:** `trajectory.requestRecalculation`
- **resolveAreas** _(private async)_ `(ids: string[] | null)`
  - **Entidades:** AcademicArea (find)
- **assertAreasExist** _(private async)_ `(ids?: string[]) → Promise<void>`
  - **Errores:** 400 «Una o más áreas académicas no existen.»
  - **Entidades:** AcademicArea (count)
- **assertSkillsExist** _(private async)_ `(ids: string[]) → Promise<void>`
  - **Errores:** 400 «Una o más habilidades no existen en el catálogo.»
  - **Entidades:** Skill (count)

## Módulo `onboarding`

Módulo Nest `api/src/onboarding/onboarding.module.ts`:

| | |
|---|---|
| Importa | `TypeOrmModule.forFeature([ OnboardingRun, OnboardingAnswer, StudentProfile, StudentInterest, AcademicArea, ]),` |
| Controladores | `OnboardingController` |
| Proveedores | `OnboardingService` |
| Exporta | `OnboardingService` |

### `api/src/onboarding/onboarding.service.ts`

#### constante `MAX_SUGGESTED` (interna)

Cuántas áreas se sugieren como máximo. Más que esto deja de orientar.

Valor: `5`

#### constante `CONFIRMED_BASE_PRIORITY` (interna)

Prioridad con la que entran los intereses confirmados (§18: 1 es la mayor).

Valor: `1`

#### clase @Injectable `OnboardingService`

- **constructor** `inyecta: runs ← @InjectRepository(OnboardingRun), answers ← @InjectRepository(OnboardingAnswer), profiles ← @InjectRepository(StudentProfile), interests ← @InjectRepository(StudentInterest), areas ← @InjectRepository(AcademicArea), audit: AuditService, dataSource: DataSource`
- **questionnaire** _(async)_ `(userId: string)`
  > El cuestionario tal cual se presenta (§16).
  >
  > Público para el estudiante autenticado: no hay nada sensible en las
  > preguntas, y devolverlas desde el servidor evita que web y móvil
  > mantengan cada uno su copia y acaben divergiendo.
  - **Llama internamente a:** `declaredTags`, `tagDe`
- **declaredTags** _(private async)_ `(userId: string) → Promise<{ tags: AreaTag[]; nombres: Map<AreaTag, string> }>`
  > Las áreas que el estudiante ya declaró, traducidas a etiquetas del
  > cuestionario: primero sus intereses por prioridad, luego sus áreas de
  > mejora. Sin perfil, ninguna: recibe el cuestionario general.
  - **Entidades:** StudentProfile (findOne) · StudentInterest (find) · AcademicArea (find)
  - **Llama internamente a:** `tagOfArea`
- **tagOfArea** _(private)_ `(area: AcademicArea) → AreaTag | null`
  > La etiqueta del cuestionario que corresponde a un área del catálogo.
  - **Llama internamente a:** `normalize`
- **tagDe** _(private)_ `(code: string) → string | null`
  > «dd_desarrollo_web» → «desarrollo-web». Solo para las de profundización.
- **current** _(async)_ `(userId: string)`
  > La ejecución vigente del estudiante, si respondió alguna vez.
  - **Entidades:** StudentProfile (findOne) · OnboardingRun (findOne) · OnboardingAnswer (find)
  - **Llama internamente a:** `toPublic`
- **history** _(async)_ `(userId: string)`
  > Historial completo, incluidas las repeticiones (§16).
  - **Entidades:** StudentProfile (findOne) · OnboardingRun (find)
- **submit** _(async)_ `(userId: string, dto: SubmitOnboardingDto)`
  > Registra una pasada del cuestionario y calcula las áreas sugeridas.
  >
  > No crea ningún interés: §16 es explícito en que solo la confirmación
  > produce intereses efectivos. Lo que sale de aquí es una propuesta.
  - **Entidades:** OnboardingAnswer (find)
  - **Concurrencia:** transacción
  - **Auditoría:** `ONBOARDING_COMPLETED`
  - **Usa:** `dataSource.transaction`, `audit.record`
  - **Llama internamente a:** `ownProfile`, `validateAnswers`, `computeSuggestions`, `toPublic`
- **confirm** _(async)_ `(userId: string, runId: string, dto: ConfirmOnboardingDto)`
  > Incorpora como intereses las áreas que el estudiante eligió (§16, §18).
  >
  > Solo se aceptan áreas que la ejecución haya sugerido: confirmar no es una
  > vía alternativa para añadir cualquier área, es aceptar una propuesta.
  > Quien quiera otra cosa tiene el catálogo.
  >
  > Confirmar con la lista vacía es una respuesta válida —«ninguna de estas»—
  > y cierra la ejecución igual.
  - **Errores:** 404 «Cuestionario no encontrado.» · 400 «Este cuestionario ya se confirmó.» · 400 «Este cuestionario quedó sustituido por uno más reciente. Confirma el último.» · 400
  - **Entidades:** OnboardingRun (findOne) · StudentInterest (find)
  - **Concurrencia:** transacción
  - **Auditoría:** `ONBOARDING_CONFIRMED`
  - **Usa:** `dataSource.transaction`, `audit.record`
  - **Llama internamente a:** `ownProfile`
- **validateAnswers** _(private)_ `(dto: SubmitOnboardingDto)`
  > Comprueba que las respuestas correspondan al cuestionario.
  >
  > Se rechaza una pregunta inventada o una opción que no existe: sin esto,
  > un cliente podría fabricar respuestas para forzar las áreas sugeridas.
  - **Errores:** 400 «La pregunta «…» no existe.» · 400 «La pregunta «…» viene repetida.»
  - **Llama internamente a:** `validarOpciones`, `exigirMinimo`
- **validarOpciones** _(private)_ `(answer: SubmitOnboardingDto['answers'][number], pregunta: NonNullable<ReturnType<typeof QUESTION_BY_CODE.get>>) → void`
  > Las opciones elegidas en una respuesta: cuántas, sin repetir y del cuestionario.
  - **Errores:** 400 «La pregunta «…» no tiene respuesta.» · 400 «La pregunta «…» admite una sola opción.» · 400 «La pregunta «…» admite como máximo … opciones.» · 400 «La pregunta «…» tiene opciones repetidas.» · 400 «La opción «…» no pertenece a la pregunta «…».»
- **exigirMinimo** _(private)_ `(respondidas: number) → void`
  - **Errores:** 400
- **computeSuggestions** _(private async)_ `(dto: SubmitOnboardingDto)`
  > Suma los pesos de cada opción elegida y los traduce a áreas del catálogo.
  >
  > El cuestionario razona con etiquetas, no con UUID, así que aquí se
  > resuelven contra el catálogo real. Una etiqueta sin área correspondiente
  > no sugiere nada: es preferible sugerir de menos que inventar un área que
  > la carrera no ofrece.
  - **Entidades:** AcademicArea (find)
  - **Llama internamente a:** `matchArea`
- **matchArea** _(private)_ `(tag: AreaTag, catalogo: AcademicArea[]) → AcademicArea | null`
  > Busca el área del catálogo que corresponde a una etiqueta.
  - **Llama internamente a:** `normalize`
- **normalize** _(private)_ `(value: string) → string`
- **toPublic** _(private)_ `(run: OnboardingRun, answers: OnboardingAnswer[])`
- **ownProfile** _(private async)_ `(userId: string) → Promise<StudentProfile>`
  - **Errores:** 404 «Todavía no tienes perfil. Créalo antes de responder el cuestionario.»
  - **Entidades:** StudentProfile (findOne)

### `api/src/onboarding/questionnaire.ts`

> Banco de preguntas del Cuestionario Inicial de Orientación Académica (§16).
> 
> §73.2 permite dejar preguntas y opciones versionadas en código siempre que
> se persistan las ejecuciones, las respuestas y la versión. Se elige esa vía:
> un cuestionario de orientación cambia en bloque —se revisa entero y se
> publica una versión nueva—, no opción por opción desde una pantalla de
> administración, así que una tabla editable ofrecería flexibilidad que nadie
> va a usar a cambio de un formulario que alguien tendría que mantener.
> 
> Lo que sí se persiste es todo lo que permite releer un resultado años
> después: la versión, las respuestas literales y las áreas que salieron.
> 
> **Al cambiar las preguntas hay que subir `QUESTIONNAIRE_VERSION`.** Las
> ejecuciones antiguas conservan la suya, de modo que un resultado viejo se
> sigue interpretando con el cuestionario con el que se respondió.

#### constante `QUESTIONNAIRE_VERSION`

Versión 2: el cuestionario se adapta a las áreas que el estudiante ya
declaró (preguntas de profundización) y acepta respuestas parciales a
partir de `MIN_ANSWERS`. Las ejecuciones de la versión 1 se conservan y se
siguen leyendo con su versión.

Valor: `2`

#### tipo `AreaTag`

Las opciones no nombran áreas por UUID sino por estas etiquetas, que se
resuelven contra el catálogo por nombre o por `tags`. Así el cuestionario no
depende de los identificadores de una base de datos concreta y sobrevive a
un entorno sembrado de otra forma.

#### constante `QUESTIONNAIRE`

Doce preguntas, dentro del rango de 10–15 que fija §16.

Ninguna pregunta por conocimiento técnico: todas preguntan por preferencia,
gusto o forma de trabajar. Un cuestionario que preguntara «¿sabes qué es una
clave foránea?» estaría evaluando, que es justo lo que §16 prohíbe.

#### constante `DEEP_DIVES`

Preguntas de profundización, una por área (versión 2).

El cuestionario se responde **después** de declarar áreas de mejora e
intereses. Preguntarle a quien ya dijo «me interesa la ciberseguridad» si le
interesa la ciberseguridad no aporta nada; preguntarle qué lado de la
ciberseguridad le atrae sí, y de paso descubre áreas vecinas. `{area}` se
sustituye por el nombre del área tal como la llama la carrera.

#### constante `MIN_ANSWERS`

Mínimo de respuestas para calcular sugerencias: con menos, orientarían mal.

Valor: `6`

#### constante `MAX_DEEP_DIVES` (interna)

Cuántas áreas declaradas reciben pregunta propia.

Valor: `4`

#### constante `NUCLEO` (interna)

Las ocho preguntas generales que siempre van.

Valor: `QUESTIONNAIRE.slice(0, 8)`

#### función `buildQuestionnaire`

El cuestionario de un estudiante concreto.

Sin áreas declaradas, el general completo (12). Con áreas, primero una
pregunta por cada una de sus áreas (hasta cuatro), luego las ocho generales,
y se rellena con las restantes hasta llegar a diez: siempre entre 10 y 12
preguntas, dentro del rango de §16.

Firma: `(declaradas: AreaTag[]) → OnboardingQuestion[]`

#### constante `QUESTION_BY_CODE`

Índice por código de todo el banco, para validar respuestas sin recorrerlo.
Incluye las de profundización: cualquiera de ellas pudo haberse servido.

#### constante `AREA_SYNONYMS`

Sinónimos con los que se busca cada etiqueta en el catálogo de áreas.

El catálogo lo administra la carrera y sus nombres no están bajo el control
de este archivo, así que se intenta por varios términos. Una etiqueta que no
encuentre ninguna área simplemente no sugiere nada: es preferible sugerir de
menos que inventar un área que la carrera no ofrece.

## Módulo `projects`

Módulo Nest `api/src/projects/projects.module.ts`:

| | |
|---|---|
| Importa | `TypeOrmModule.forFeature([ Project, ProjectMember, ProjectInvitation, ProjectEvidence, ProjectFeedback, StudentProfile, AcademicArea, User, ProjectMemberSkill, ProjectRepositoryCheck, ProjectLinkCheck, ProjectEvent, Skill, ProjectArea, ProjectSkill, Team, TeamMember, GithubApiCache, ProjectImage, ]), TrajectoryModule, AccessModule, CatalogsModule, StorageModule,` |
| Controladores | `ProjectGalleryController, ProjectsController, ProjectsAdminController` |
| Proveedores | `ProjectsService, ProjectGalleryService, ProjectMembersService, ProjectEventsService, ProjectBackingService, RepositoryInspectorService,` |
| Exporta | `ProjectsService, ProjectMembersService, ProjectEventsService, ProjectBackingService` |

### `api/src/projects/dependency-map.ts`

> Lectura determinista de manifiestos (V3 §24.3).
> 
> Solo ficheros controlados, solo su texto, y reglas fijas: dependencia →
> tecnología candidata. No se clona, no se instala ni se ejecuta nada del
> repositorio (§25). `dependencia presente ≠ dominio profesional`: esto
> corrobora que la tecnología está en el proyecto, nada más.

#### constante `MANIFEST_FILES`

Ficheros que se leen (§24.3). Los demás no se tocan.

#### constante `MAX_MANIFEST_BYTES`

Tope de tamaño por fichero: un manifiesto real cabe de sobra.

Valor: `1_000_000`

#### constante `NPM` (interna)

Paquete npm → tecnología.

#### constante `PYPI` (interna)

Paquete Python → tecnología.

#### constante `JVM` (interna)

Fragmento de artefacto Maven/Gradle → tecnología.

Valor: `[ [/spring-boot/i, 'Spring Boot'], [/hibernate/i, 'Hibernate'], [/junit/i, 'JUnit'], [/org\.postgresql|postgresql/i, 'PostgreSQL'], [/mysql-connector/i, 'MySQL'], [/kotlin/i, 'Kotlin'], ]`

#### constante `IMAGES` (interna)

Imagen de docker-compose → tecnología.

#### constante `BASE_IMAGES` (interna)

Imagen base de un Dockerfile → tecnología.

Valor: `[ [/^node(:|$)/i, 'Node.js'], [/^python(:|$)/i, 'Python'], [/^(eclipse-temurin|openjdk|amazoncorretto)(:|$)/i, 'Java'], [/^golang(:|$)/i, 'Go'], [/^php(:|$)/i, 'PHP'], [/^nginx(:|$)/i, 'Nginx'], ]`

#### función `agregar` (interna)

Firma: `(out: DependencySignal[], technology: string, file: string, evidence: string) → void`

#### función `deNpm` (interna)

Firma: `(nombres: Iterable<string>, file: string, out: DependencySignal[]) → void`

#### función `paquetePython` (interna)

Nombre normalizado de un requisito Python (`Django>=4 ; python_version>"3"` → `django`).

Firma: `(linea: string) → string | null`

#### función `leerPackageJson` (interna)

package.json: dependencias de npm.

Firma: `(file: string, text: string, out: DependencySignal[]) → void`

#### función `leerPackageLock` (interna)

package-lock.json: solo las dependencias directas del proyecto (raíz).

Firma: `(file: string, text: string, out: DependencySignal[]) → void`

#### función `leerPnpmLock` (interna)

pnpm-lock.yaml: el bloque `importers: .:`, dependencias directas de la raíz.

Firma: `(file: string, text: string, out: DependencySignal[]) → void`

#### función `leerYarnLock` (interna)

yarn.lock: sin información de cuáles son directas; solo se reconoce el gestor.

Firma: `(file: string, text: string, out: DependencySignal[]) → void`

#### función `leerRequirements` (interna)

requirements.txt: paquetes de Python.

Firma: `(file: string, text: string, out: DependencySignal[]) → void`

#### función `leerPyproject` (interna)

pyproject.toml: dependencias PEP 621 y de Poetry.

Firma: `(file: string, text: string, out: DependencySignal[]) → void`

#### función `leerJvm` (interna)

pom.xml o build.gradle: Java con Maven o Gradle.

Firma: `(file: string, text: string, out: DependencySignal[], nombre: string) → void`

#### función `leerDockerfile` (interna)

Dockerfile: las imágenes base.

Firma: `(file: string, text: string, out: DependencySignal[]) → void`

#### función `leerCompose` (interna)

compose.yml: las imágenes de los servicios.

Firma: `(file: string, text: string, out: DependencySignal[], nombre: string) → void`

#### función `signalsFromManifest`

Señales de un manifiesto. Nunca lanza: un fichero ilegible no aporta
nada, pero tampoco acusa a nadie (§29).

Firma: `(file: string, text: string) → DependencySignal[]`

### `api/src/projects/manifiestos.ts`

#### constante `esEspacio` (interna)

Lectores de manifiestos sin expresiones regulares de costo no lineal
(SonarQube S8786). El texto viene de un repositorio ajeno: una entrada
preparada a propósito no debe poder trabar el servidor. Cada función
equivale exactamente a la expresión que reemplaza;
test/jest/unit/manifiestos.spec.ts lo comprueba con miles de entradas.

#### función `finDeEspacios` (interna)

Firma: `(texto: string, desde: number) → number`

#### función `esCierre` (interna)

¿Hay en `t` un cierre de bloque? Un salto seguido de algo sin sangría, o de dos espacios y algo.

Firma: `(texto: string, t: number) → boolean`

#### función `bloqueImportadorRaiz`

Bloque del importador raíz («.:») de un pnpm-lock.yaml. Equivale a
`/importers:\s*\n\s+\.:\s*\n([\s\S]*?)(?:\n\S|\n {2}\S)/.exec(texto)?.[1] ?? ''`.

Firma: `(texto: string) → string`

#### función `bloqueDesde` (interna)

Firma: `(texto: string, inicio: number, buscarCierre: (desde: number) => number) → string | null`

#### función `nombresEntreComillas`

Nombres de paquete entre comillas de un pyproject.toml. Equivale a
`[...texto.matchAll(/["']([A-Za-z0-9_.-]+)\s*(?:[<>=!~^ ;\[].*?)?["']/g)].map((m) => m[1])`.

Firma: `(texto: string) → string[]`

#### función `finDeNombre` (interna)

Firma: `(texto: string, desde: number) → number`

#### función `restoValido` (interna)

Entre el nombre y la comilla: solo espacios, o espacios y una versión de una sola línea.

Firma: `(texto: string, desde: number, hasta: number) → boolean`

### `api/src/projects/project-backing.rules.ts`

#### interfaz `ProjectBackingInput`

Respaldo de un proyecto (V3 §28; V4.1 A41-021, §12). Reglas puras.

  DECLARED     — sin repositorio accesible: no hay respaldo técnico suficiente.
  SUPPORTED    — repositorio válido + al menos una señal técnica o contextual.
  CORROBORATED — repositorio accesible
                 + ≥1 señal técnica (lenguaje o manifiesto del repositorio;
                   del MISMO repositorio cuentan como UNA sola fuente)
                 + ≥1 señal independiente de otro tipo: demo accesible u
                   otra persona que confirmó su contribución
                 + atribución no disputada (el repositorio no figura en el
                   proyecto de otra persona).
                 Una captura sin procedencia no es independiente: activar
                 ya exige una, y readiness no es CORROBORATED (§12).
  REVIEWED     — SUPPORTED o CORROBORATED con retroalimentación docente.
                 No es aprobación académica oficial.
  FLAGGED      — contradicción importante. No suma mientras siga así.

#### función `decideProjectBacking`

Firma: `(i: ProjectBackingInput) → ProjectBackingTier`

#### función `skillEvidenceFromSignal`

Estado de cada tecnología declarada según la última comprobación (§24.4).

La revisión académica se conserva cuando el repositorio no la respalda:
GitHub no sabe nada de lo que el docente comprobó.

Firma: `(signal: { status: TechnologyStatus; source: string | null } | undefined, academicReviewed: boolean) → { status: ProjectSkillEvidenceStatus; source: string | null }`

#### constante `TECHNICAL_EVIDENCE`

Corroboración técnica (§28): solo lenguaje o manifiesto, no la revisión académica.

Valor: `[ ProjectSkillEvidenceStatus.CORROBORATED_BY_GITHUB_LANGUAGE, ProjectSkillEvidenceStatus.CORROBORATED_BY_MANIFEST, ]`

### `api/src/projects/project-backing.service.ts`

#### función `normalizarRepo`

Repositorio normalizado: host + dueño/nombre en minúsculas, sin `.git`, rama ni barra final.

Firma: `(url: string | null | undefined) → string | null`

#### clase @Injectable `ProjectBackingService`

Nivel de respaldo de un proyecto (especificacion §36).

Se **deriva**, nunca se fija a mano. Un proyecto no es más creíble porque
alguien marque una casilla: lo es porque existen señales que cualquiera
puede comprobar.

La escala no mide calidad académica. Un proyecto excelente de una sola
persona, sin repositorio público, se queda en `DECLARED`, y eso no dice nada
malo de él: dice que el sistema no pudo corroborar nada por su cuenta.

- **constructor** `inyecta: projects ← @InjectRepository(Project), members ← @InjectRepository(ProjectMember), evidences ← @InjectRepository(ProjectEvidence), feedback ← @InjectRepository(ProjectFeedback), repoChecks ← @InjectRepository(ProjectRepositoryCheck), linkChecks ← @InjectRepository(ProjectLinkCheck), profiles ← @InjectRepository(StudentProfile), projectSkills ← @InjectRepository(ProjectSkill), events: ProjectEventsService, trajectory ← @Inject(TRAJECTORY_RECALCULATION)`
- **recalculate** _(async)_ `(projectId: string, actorUserId: string | null = null) → Promise<Project | null>`
  > Recalcula el nivel y lo persiste si cambió.
  >
  > Las reglas de §36, en orden:
  >
  >   DECLARED     — solo información declarada.
  >   SUPPORTED    — al menos una fuente adicional: integrante aceptado,
  >                  evidencia, repositorio accesible o demo accesible.
  >   CORROBORATED — dos señales independientes **y** una corroboración
  >                  técnica relevante (repositorio o demo que responden).
  >   REVIEWED     — al menos SUPPORTED y con retroalimentación docente.
  >   FLAGGED      — hay una inconsistencia grave. Convive con lo anterior y
  >                  manda sobre todo, porque es una advertencia, no un
  >                  escalón.
  - **Entidades:** Project (findOne, save)
  - **Usa:** `events.record`
  - **Llama internamente a:** `computar`, `mismasRazones`, `recalcularAfinidades`
- **recalculateAll** _(async)_ `(apply: boolean, actorUserId: string | null)`
  > V4.1 A41-021 (§12): recálculo de todos los proyectos con informe antes /
  > después. Sin `apply` solo informa (no guarda nada).
  - **Entidades:** Project (find)
  - **Llama internamente a:** `computar`, `recalculate`
- **atribucionDisputada** _(private async)_ `(project: Project) → Promise<boolean>`
  > V4.1 §11.5: ¿el mismo repositorio figura en un proyecto de otra persona, ajeno a este?
  - **Entidades:** StudentProfile (findOne) · ProjectMember (exists)
- **computar** _(private async)_ `(project: Project)`
  > Nivel, razones y señales, sin guardar.
  - **Entidades:** ProjectMember (count) · ProjectEvidence (count) · ProjectFeedback (count) · ProjectRepositoryCheck (findOne) · ProjectLinkCheck (findOne) · ProjectSkill (find)
  - **Llama internamente a:** `detectarProblemas`, `atribucionDisputada`
- **recalcularAfinidades** _(private async)_ `(project: Project) → Promise<void>`
  > Recalcula la afinidad de quienes obtienen experiencia de este proyecto
  > (§57).
  >
  > §51.3 puntua el proyecto **segun su nivel de respaldo**, asi que cambiar
  > el nivel cambia la afinidad de todo el equipo, no solo la de quien provoco
  > el cambio. Antes esto no se hacia: un docente dejaba retroalimentacion, el
  > proyecto subia a REVIEWED y los puntajes seguian reflejando el nivel
  > anterior hasta que alguien tocara otra cosa por casualidad.
  >
  > §57 tambien exige recalcular «al propietario correcto de la señal»: los
  > integrantes cuentan solo si confirmaron su contribucion (§33), asi que un
  > recalculo para quien no la confirmo no cambiaria nada, pero tampoco hace
  > daño y evita depender de ese detalle desde aqui.
  - **Entidades:** ProjectMember (find) · StudentProfile (find)
  - **Usa:** `trajectory.requestRecalculation`
- **detectarProblemas** _(private)_ `(project: Project, repoCheck: ProjectRepositoryCheck | null, demoCheck: ProjectLinkCheck | null) → string[]`
  > Inconsistencias graves que justifican `FLAGGED` (§36).
  >
  > El proyecto **no se elimina**: se marca. Un enlace caído puede ser un
  > servidor apagado un fin de semana, no un intento de engañar a nadie, y
  > borrar el trabajo de alguien por eso sería desproporcionado.
- **mismasRazones** _(private)_ `(a: string[] | null, b: string[]) → boolean`

### `api/src/projects/project-events.service.ts`

#### constante `A_AUDITORIA` (interna)

V3 §65: los hechos de un proyecto que además van a la auditoría. Se hace
aquí, en el único punto por donde pasan, para que ninguno se olvide.

#### constante `PROHIBIDAS` (interna)

Claves que nunca deben acabar en la bitácora (§41).

Valor: `new Set(['password', 'token', 'secret', 'authorization', 'apikey', 'accesstoken'])`

#### clase @Injectable `ProjectEventsService`

Bitácora del proyecto (especificacion §41).

«La auditoría funcional se realiza mediante eventos estructurados, no
analizando chats». Esto es esa bitácora: quién hizo qué y cuándo, en un
formato que se puede consultar y filtrar.

Es distinta de `audit_events`, que registra decisiones administrativas sobre
personas y solo ve el administrador. Ésta cuenta la vida de un proyecto y la
ven sus integrantes: es su historia, no una vigilancia.

- **constructor** `inyecta: events ← @InjectRepository(ProjectEvent), audit: AuditService`
- **record** _(async)_ `(input: ProjectEventInput) → Promise<void>`
  > Registra un evento.
  >
  > Nunca lanza: una bitácora rota no puede tumbar la operación que intentaba
  > describir. Si falla, queda en el log de aplicación.
  - **Entidades:** ProjectEvent (save)
  - **Usa:** `audit.record`
  - **Llama internamente a:** `sanear`
- **list** _(async)_ `(projectId: string, limit = 100)`
  > Bitácora de un proyecto, del evento más reciente al más antiguo.
  - **Entidades:** ProjectEvent (find)
- **sanear** _(private)_ `(metadata: Record<string, unknown>) → Record<string, unknown>`
  > Retira claves sensibles y recorta valores largos (§41).
  >
  > Red de seguridad: quien llama no debería enviarlas, pero un descuido no
  > puede convertirse en un secreto persistido.
  - **Llama internamente a:** `sanear`

### `api/src/projects/project-gallery.service.ts`

#### constante `MAX_PROJECT_IMAGES`

V5 §13.4: hasta cinco imágenes de muestra por proyecto.

Valor: `5`

#### constante `COMMUNITY_PAGE_SIZE`

Valor: `6`

#### clase @Injectable `ProjectGalleryService`

V5 BATCH 13 (§13.4): imágenes de muestra y «Proyectos de la carrera».

- Las imágenes son de 0 a 5, PNG/JPG/WEBP subidas por el propio dueño, con
  una portada. No son evidencias y solo se ven donde el proyecto se ve (G08).
- La galería es para la comunidad con sesión: solo proyectos ACTIVE en la
  comunidad (`profile`) o con enlace público, y, para un docente, también
  los visibles a docentes de su alcance. Nunca un borrador, nunca correos ni
  evidencias (G07, G09).

- **constructor** `inyecta: dataSource: DataSource, projects ← @InjectRepository(Project), images ← @InjectRepository(ProjectImage), projectsService: ProjectsService, scope: TeacherScopeService`
- **list** _(async)_ `(user: AuthenticatedUser, projectId: string)`
  > Imágenes de un proyecto, para quien ya puede verlo.
  - **Usa:** `projectsService.findOneForUser`
  - **Llama internamente a:** `vista`
- **add** _(async)_ `(user: AuthenticatedUser, projectId: string, fileId: string)`
  - **Errores:** 400 · 409 «Esa imagen ya está en el proyecto.» · 400 «PROJECT_IMAGES_LIMIT»
  - **Entidades:** StoredFileRecord (findOne) · Project (createQueryBuilder) · ProjectImage (find, save)
  - **Concurrencia:** transacción
  - **Usa:** `dataSource.getRepository`, `dataSource.transaction`
  - **Llama internamente a:** `assertDueno`, `vista`
- **update** _(async)_ `(user: AuthenticatedUser, projectId: string, imageId: string, dto: { isCover?: boolean; position?: number })`
  > Portada u orden. Mover a una posición ocupada intercambia las dos.
  - **Errores:** 404 «Imagen no encontrada.» · 400
  - **Concurrencia:** transacción
  - **Usa:** `dataSource.transaction`
  - **Llama internamente a:** `assertDueno`, `vista`
- **remove** _(async)_ `(user: AuthenticatedUser, projectId: string, imageId: string)`
  - **Errores:** 404 «Imagen no encontrada.»
  - **Concurrencia:** transacción
  - **Usa:** `dataSource.transaction`
  - **Llama internamente a:** `assertDueno`, `vista`
- **visibles** _(private async)_ `(user: AuthenticatedUser)`
  > Los proyectos de la galería que esta persona puede ver: solo ACTIVE; la
  > comunidad y el enlace público para todos; lo visible a docentes, para el
  > docente de su alcance y para Administración. `u` es quien lo lleva.
  - **Entidades:** Project (createQueryBuilder)
  - **Usa:** `scope.scopeFor`
- **responsables** _(async)_ `(user: AuthenticatedUser, texto?: string) → Promise<{ id: string; name: string }[]>`
  > V7.1 §11 (B02): responsables de proyectos que quien consulta puede ver en
  > la galería, para el filtro «Responsable». Es quien lleva el proyecto, no
  > cualquier integrante. Solo nombre e identificador, hasta 10, con al menos
  > 2 letras: ni correos ni una lista de usuarios.
  - **Llama internamente a:** `visibles`
- **community** _(async)_ `(user: AuthenticatedUser, q: { q?: string; areaId?: string; skillId?: string; ownerId?: string; page?: number })`
  - **SQL sobre:** `project_areas`, `project_skills`, `academic_areas`, `skills`, `project_members`, `users`, `project_images`, `stored_files`, `projects`
  - **Usa:** `dataSource.query`
  - **Llama internamente a:** `visibles`
- **assertDueno** _(private async)_ `(user: AuthenticatedUser, projectId: string)`
  - **Errores:** 404 «Proyecto no encontrado.» · 403 «Solo quien lleva el proyecto administra sus imágenes.»
  - **Entidades:** Project (findOne)
- **vista** _(private async)_ `(projectId: string, repo: Repository<ProjectImage> = this.images)`

### `api/src/projects/project-members.service.ts`

#### clase @Injectable `ProjectMembersService`

Integrantes e invitaciones de un proyecto (RF14).

La regla central del documento: el estudiante invitado solo queda asociado al
proyecto DESPUES de aceptar. Una invitacion pendiente o rechazada no genera
pertenencia, no aparece en el portafolio del invitado y no alimenta su perfil.

- **constructor** `inyecta: projects ← @InjectRepository(Project), members ← @InjectRepository(ProjectMember), invitations ← @InjectRepository(ProjectInvitation), profiles ← @InjectRepository(StudentProfile), events: ProjectEventsService, backing: ProjectBackingService, trajectory ← @Inject(TRAJECTORY_RECALCULATION), teams ← @InjectRepository(Team), teamMembers ← @InjectRepository(TeamMember), notifications ← @Inject(NOTIFICATION_EMITTER)`
- **avisar** _(private async)_ `(evento: Parameters<NotificationEmitter['emit']>[0]) → Promise<void>`
  > Las notificaciones nunca deshacen una operación (B16 las persiste).
  - **Usa:** `notifications.emit`
- **inviteTeam** _(async)_ `(user: AuthenticatedUser, projectId: string, excluidos: { profileId: string; reason: string }[] = []) → Promise<{ invitados: number; omitidos: number; excluidos: number }>`
  > V3 §31: «usar uno de mis equipos». Invita a los integrantes del equipo
  > vinculado al proyecto; cada uno acepta y confirma su propia
  > contribución. Quien ya es integrante o tiene una invitación pendiente se
  > salta. El rol del equipo se conserva si está en el catálogo (§30.1).
  - **Errores:** 400 «El proyecto no tiene un equipo vinculado.» · 400 «El equipo vinculado ya no existe.» · 400
  - **Entidades:** Team (findOne) · TeamMember (find)
  - **Llama internamente a:** `requireOwnedProject`, `registrarExclusion`, `invite`
- **registrarExclusion** _(private async)_ `(user: AuthenticatedUser, project: Project, profileId: string, motivo: string, teamId: string | null, teamName: string | null) → Promise<void>`
  > V4.1 A41-023: historial (quién excluyó, a quién y por qué) y un aviso
  > respetuoso al excluido. El motivo queda en la bitácora; el aviso no lo
  > expone como acusación ni dice nada de su equipo, que no cambia.
  - **Entidades:** StudentProfile (findOne)
  - **Notificaciones:** `PROJECT_MEMBER_EXCLUDED`
  - **Usa:** `events.record`, `notifications.emit`
- **invite** _(async)_ `(user: AuthenticatedUser, projectId: string, dto: InviteMemberDto, origen: { teamId?: string } = {}) → Promise<ProjectInvitation>`
  - **Errores:** 400 «El estudiante invitado no existe.» · 400 «Solo se puede invitar a cuentas de estudiante.» · 400 «El estudiante invitado no tiene una cuenta activa.» · 400 «No puede invitarse a sí mismo: ya es el responsable del proyecto.» · 409 «El estudiante ya forma parte del proyecto.» · 409 «Ya existe una invitación pendiente para este estudiante.»
  - **Entidades:** StudentProfile (findOne) · ProjectMember (exists) · ProjectInvitation (findOne, save)
  - **Notificaciones:** `PROJECT_INVITATION`
  - **Usa:** `events.record`
  - **Llama internamente a:** `requireOwnedProject`, `avisar`, `findInvitationOrFail`
- **listProjectInvitations** _(async)_ `(user: AuthenticatedUser, projectId: string)`
  > Invitaciones de un proyecto, para el responsable.
  - **Entidades:** ProjectInvitation (find)
  - **Llama internamente a:** `requireOwnedProject`, `toInvitationView`
- **listMembers** _(async)_ `(projectId: string)`
  > Integrantes aceptados de un proyecto, con su rol.
  - **Entidades:** ProjectMember (find)
- **removeMember** _(async)_ `(user: AuthenticatedUser, projectId: string, memberId: string, reason?: string) → Promise<void>`
  > El responsable retira a un integrante ya aceptado.
  - **Errores:** 404 «El integrante no pertenece a este proyecto.» · 400 «El responsable del proyecto no se puede retirar.» · 400 «PROJECT_EXCLUSION_REASON_REQUIRED»
  - **Entidades:** ProjectMember (findOne, delete) · StudentProfile (findOne) · Team (findOne) · TeamMember (exists)
  - **Usa:** `events.record`, `trajectory.requestRecalculation`
  - **Llama internamente a:** `requireOwnedProject`, `registrarExclusion`
- **cancelInvitation** _(async)_ `(user: AuthenticatedUser, projectId: string, invitationId: string) → Promise<ProjectInvitation>`
  > El responsable cancela una invitación que todavía está pendiente.
  - **Errores:** 404 «Invitación no encontrada en este proyecto.» · 400 «Solo se puede cancelar una invitación pendiente.»
  - **Entidades:** ProjectInvitation (findOne, save)
  - **Llama internamente a:** `requireOwnedProject`, `findInvitationOrFail`
- **listMyInvitations** _(async)_ `(userId: string, onlyPending = false)`
  > Invitaciones dirigidas al estudiante que consulta.
  - **Entidades:** ProjectInvitation (find)
  - **Llama internamente a:** `requireProfile`
- **respond** _(async)_ `(userId: string, invitationId: string, decision: 'accept' | 'reject') → Promise<ProjectInvitation>`
  > Aceptar o rechazar. Solo el estudiante invitado, y solo una vez: una
  > invitacion ya respondida no vuelve a procesarse.
  - **Errores:** 404 «Invitación no encontrada.» · 403 «Esta invitación no está dirigida a usted.» · 400 «Esta invitación ya fue respondida y no puede modificarse.» · 400 «El proyecto de la invitación ya no existe.»
  - **Entidades:** ProjectInvitation (findOne, save) · ProjectMember (findOne, save)
  - **Notificaciones:** `PROJECT_CONFIRMATION_REQUIRED`
  - **Usa:** `events.record`, `backing.recalculate`, `trajectory.requestRecalculation`
  - **Llama internamente a:** `requireProfile`, `findInvitationOrFail`, `avisar`
- **toInvitationView** _(private)_ `(i: ProjectInvitation)`
- **findInvitationOrFail** _(private async)_ `(id: string) → Promise<ProjectInvitation>`
  - **Errores:** 404 «Invitación no encontrada.»
  - **Entidades:** ProjectInvitation (findOne)
- **requireOwnedProject** _(private async)_ `(user: AuthenticatedUser, projectId: string) → Promise<Project>`
  > Solo el estudiante responsable gestiona integrantes. El administrador
  > conserva su rol de soporte, como en el resto del sistema.
  - **Errores:** 404 «Proyecto no encontrado.» · 403 «Solo el estudiante responsable del proyecto puede gestionar sus integrantes.»
  - **Entidades:** Project (findOne)
- **requireProfile** _(private async)_ `(userId: string) → Promise<StudentProfile>`
  - **Errores:** 400 «Debe crear su perfil estudiantil antes de continuar.»
  - **Entidades:** StudentProfile (findOne)
- **profileIdsByProjects** _(async)_ `(projectIds: string[]) → Promise<Map<string, string[]>>`
  > Perfiles de los integrantes aceptados de un conjunto de proyectos.
  - **Entidades:** ProjectMember (find)

### `api/src/projects/project-readiness.rules.ts`

#### tipo `ReadinessCode`

Requisitos para que un proyecto pase a ACTIVE (V3 §22).

Un DRAFT puede guardarse incompleto; un ACTIVE es experiencia que aparece
en la trayectoria, así que exige lo mínimo para ser creíble:

  título · ≥1 área · ≥1 skill · repositorio público y válido ·
  integrantes confirmados si es grupal · contribución propia confirmada ·
  evidencia visual/contextual mínima (o demo accesible).

Reglas puras: el servicio reúne los datos y esto decide.

#### constante `READINESS_MESSAGE`

#### función `isRepositoryUrl`

Firma: `(url: string) → boolean`

#### función `projectReadiness`

Firma: `(i: ReadinessInput) → Readiness`

### `api/src/projects/projects.service.ts`

#### función `unirTecnologias` (interna)

Lo escrito primero, en su orden; luego lo del catálogo que falte (sin duplicar por mayúsculas).

Firma: `(escritas: string[], delCatalogo: string[]) → string[]`

#### tipo `DecisionDePedido` (interna)

Lo que Administración decide sobre un pedido de tecnología (V5-25).

#### función `mensajeTecnologiasAjenas` (interna)

«X y Y no están entre las tecnologías del proyecto…», en singular o plural.

Firma: `(nombres: string[]) → string`

#### interfaz `PlanDeAreas` (interna)

Áreas y tecnologías que quedarán tras la edición.

#### función `exigirRequisitosDeActivo` (interna)

V3 §22: un ACTIVE no puede quedarse sin lo que lo hizo activable.

Firma: `(dto: UpdateProjectDto, plan: PlanDeAreas) → void`

- **Errores:** 400 «PROJECT_ACTIVE_REQUIREMENT»

#### clase @Injectable `ProjectsService`

- **constructor** `inyecta: projects ← @InjectRepository(Project), members ← @InjectRepository(ProjectMember), evidences ← @InjectRepository(ProjectEvidence), feedback ← @InjectRepository(ProjectFeedback), profiles ← @InjectRepository(StudentProfile), areas ← @InjectRepository(AcademicArea), users ← @InjectRepository(User), teacherScope: TeacherScopeService, memberSkills ← @InjectRepository(ProjectMemberSkill), skills ← @InjectRepository(Skill), repoChecks ← @InjectRepository(ProjectRepositoryCheck), linkChecks ← @InjectRepository(ProjectLinkCheck), events: ProjectEventsService, backing: ProjectBackingService, repositoryInspector: RepositoryInspectorService, linkChecker: LinkCheckerService, uploads: UploadsService, validation: ValidationService, trajectory ← @Inject(TRAJECTORY_RECALCULATION), projectAreas ← @InjectRepository(ProjectArea), projectSkills ← @InjectRepository(ProjectSkill), invitations ← @InjectRepository(ProjectInvitation), teams ← @InjectRepository(Team), teamMembers ← @InjectRepository(TeamMember), audit: AuditService, notifications ← @Inject(NOTIFICATION_EMITTER), catalogs: CatalogsService`
- **senalesVigentes** _(private async)_ `(project: Project, check: ProjectRepositoryCheck | null) → Promise<TechnologySignal[]>`
  > V5-24: las señales de la última comprobación, cruzadas con lo que el
  > proyecto declara AHORA (sin llamar a GitHub). Lo usan la validación técnica
  > y las sugerencias: lo aceptado deja de figurar «no añadido» y de sugerirse.
  - **Entidades:** ProjectSkill (find)
  - **Usa:** `repositoryInspector.recruzar`
  - **Llama internamente a:** `aliasDe`
- **aliasDe** _(private)_ `(filas: ProjectSkill[]) → Record<string, string>`
  > Alias exactos del catálogo de cada tecnología declarada → su nombre (normalizados).
  - **Usa:** `repositoryInspector.normalizar`
- **normSenal** _(private)_ `(t: string) → string`
- **suggestions** _(async)_ `(user: AuthenticatedUser, projectId: string)`
  > Señales que GitHub vio y el estudiante no declaró, cotejadas con el
  > catálogo por nombre o alias exactos (sin subcadenas). Lo que no está en
  > el catálogo se muestra como «Tecnología no catalogada».
  - **Entidades:** ProjectRepositoryCheck (findOne)
  - **Llama internamente a:** `findOneOrFail`, `assertOwnerOrMember`, `normSenal`, `senalesVigentes`, `cotejarConCatalogo`
- **cotejarConCatalogo** _(private async)_ `(detectadas: { name: string; source: string | null }[], userId: string)`
  > Señales detectadas → tecnologías del catálogo (por nombre o alias) con sus
  > áreas posibles, o «no catalogadas». No agrega nada: el estudiante decide.
  - **Entidades:** Skill (find) · AcademicArea (find) · SkillAreaRelation (find) · SkillRequest (find)
  - **Llama internamente a:** `normSenal`
- **analyzeRepository** _(async)_ `(user: AuthenticatedUser, repositoryUrl: string)`
  > V5 §11.1 (F02, F06, F12): «Analizar repositorio» antes de guardar. Es
  > opcional y no guarda nada: devuelve lo detectado cotejado con el catálogo
  > para que el estudiante elija. Si GitHub no responde o se agotó la cuota, el
  > resultado es INCONCLUSIVE y el borrador se guarda igual. Lo detectado está
  > en el repositorio; no dice quién lo usó.
  - **Errores:** 400
  - **Usa:** `repositoryInspector.inspect`
  - **Llama internamente a:** `requireProfile`, `repoRaiz`, `cotejarConCatalogo`
- **acceptSuggestion** _(async)_ `(user: AuthenticatedUser, projectId: string, dto: { skillId: string; areaId: string; signal?: string; source?: string })`
  > El estudiante acepta una sugerencia eligiendo el área en la que la usó.
  > Queda como SU afirmación, con su procedencia; el respaldo lo decide la
  > regla de siempre, no el clic (§11.3).
  - **Errores:** 404 «Proyecto no encontrado.» · 409 «Esa tecnología ya figura en el proyecto.» · 400 «Un proyecto admite hasta 6 áreas.»
  - **Entidades:** Project (findOne, update) · ProjectSkill (find, save) · ProjectArea (find) · Skill (find)
  - **Usa:** `backing.recalculate`, `trajectory.requestRecalculation`
  - **Llama internamente a:** `assertIsOwner`, `replaceAreas`, `syncSkillEvidence`, `suggestions`
- **dismissSuggestion** _(async)_ `(user: AuthenticatedUser, projectId: string, signal: string)`
  - **Errores:** 404 «Proyecto no encontrado.»
  - **Entidades:** Project (findOne, update)
  - **Llama internamente a:** `assertIsOwner`, `suggestions`
- **requestSkill** _(async)_ `(user: AuthenticatedUser, projectId: string, dto: { name: string; source?: string })`
  > «Tecnología no catalogada»: se pide a Administración; nada se crea solo (§11.4).
  - **Errores:** 409 «Ya pediste evaluar esa tecnología.»
  - **Entidades:** User (createQueryBuilder)
  - **Auditoría:** `SKILL_REQUESTED`
  - **Notificaciones:** `SKILL_REQUESTED`
  - **Usa:** `audit.record`
  - **Llama internamente a:** `findOneOrFail`, `assertOwnerOrMember`, `avisar`
- **listSkillRequests** _(async)_ `(status?: string)`
  - **Entidades:** User (find)
- **decideSkillRequest** _(async)_ `(user: AuthenticatedUser, id: string, dto: DecisionDePedido)`
  > V5-25 (§4.3, §12.4; F07–F09): resolver un pedido son tres decisiones
  > distintas, no una «vinculación» que lo mezcla todo:
  >  - `alias`: el nombre detectado es OTRO NOMBRE de una tecnología que ya
  >    existe (postgres → PostgreSQL). Se agrega como alias y no se crea nada.
  >    Exige que Administración confirme que es la misma tecnología: «usa
  >    Python» no es «es Python» (FastAPI ≠ Python).
  >  - `new_skill`: es una tecnología distinta. Se crea en el catálogo con su
  >    área principal y secundarias, con las mismas reglas de siempre.
  >  - `rejected`: con motivo.
  > Los pedidos pendientes del mismo nombre se resuelven igual, y cada aviso
  > dice lo que de verdad pasó. Nada se agrega solo por una detección.
  - **Errores:** 404 «Pedido no encontrado.» · 409 «Ese pedido ya fue decidido.» · 400 «Explica por qué se rechaza.»
  - **Auditoría:** `SKILL_REQUEST_DECIDED`
  - **Notificaciones:** `SKILL_REQUEST_DECIDED`
  - **Usa:** `audit.record`
  - **Llama internamente a:** `registrarComoAlias`, `crearTecnologiaPedida`, `normSenal`, `avisar`, `avisoDePedido`
- **registrarComoAlias** _(private async)_ `(r: SkillRequest, dto: DecisionDePedido, user: AuthenticatedUser) → Promise<Skill>`
  > `alias`: el nombre pedido pasa a ser otro nombre de una tecnología del catálogo.
  - **Errores:** 400 · 400 «ALIAS_NOT_CONFIRMED»
  - **Entidades:** Skill (findOne)
  - **Usa:** `catalogs.updateSkill`
  - **Llama internamente a:** `normSenal`
- **crearTecnologiaPedida** _(private async)_ `(r: SkillRequest, dto: DecisionDePedido, user: AuthenticatedUser) → Promise<Skill>`
  > `new_skill`: una tecnología distinta, creada en el catálogo con sus áreas.
  - **Errores:** 400
  - **Usa:** `catalogs.createSkill`
  - **Llama internamente a:** `normSenal`
- **avisoDePedido** _(private)_ `(decision: 'alias' | 'new_skill' | 'rejected', p: SkillRequest, skill: Skill | null)`
  > Lo que se le dice a quien pidió la tecnología, según lo que de verdad pasó.
- **repoRaiz** _(private)_ `(url: string | null | undefined) → string | null`
  > V4.1 §11.2: una URL de GitHub con `/tree/rama`, `/blob/…`, `.git` o barra
  > final se guarda como la raíz del repositorio. Otras URLs no se tocan.
- **areasPedidas** _(private)_ `(dto: { areaIds?: string[]; areaId?: string | null }) → string[] | undefined`
  > Áreas pedidas: `areaIds`, o el `areaId` de antes. `undefined` si no se tocan.
- **replaceAreas** _(private async)_ `(projectId: string, areaIds: string[]) → Promise<void>`
  - **Entidades:** ProjectArea (delete, save)
- **replaceSkills** _(private async)_ `(projectId: string, skillIds: string[], contextos: { skillId: string; areaId: string | null }[] = [], fuentes: { skillId: string; source: string }[] = []) → Promise<void>`
  > Reemplaza las tecnologías sin perder el respaldo de las que se quedan
  > (V3 §24.4): solo salen las quitadas y entran las nuevas, y luego se
  > cruzan con la última comprobación del repositorio.
  - **Entidades:** ProjectSkill (find, delete, save, update)
  - **Llama internamente a:** `syncSkillEvidence`
- **syncSkillEvidence** _(async)_ `(projectId: string) → Promise<void>`
  > Estado de cada tecnología según la última comprobación del repositorio
  > declarado (V3 §24.4). Lo no detectado queda DECLARED, nunca falso (§29).
  - **Entidades:** Project (findOne) · ProjectRepositoryCheck (findOne) · ProjectSkill (find, update)
  - **Usa:** `repositoryInspector.normalizar`
- **assertTeamOfUser** _(private async)_ `(profileId: string, teamId: string) → Promise<void>`
  > §21.1: solo un equipo del que forma parte (dueño o integrante).
  - **Errores:** 400
  - **Entidades:** Team (findOne) · TeamMember (exists)
- **sincronizarEnlacePublico** _(private)_ `(project: Project) → void`
  > §40: el enlace público existe solo mientras la visibilidad es PUBLIC_LINK.
- **readinessOf** _(async)_ `(projectId: string) → Promise<Readiness>`
  > Requisitos para ACTIVE (V3 §22), calculados sobre lo guardado.
  - **Errores:** 404 «Proyecto no encontrado.»
  - **Entidades:** Project (findOne) · ProjectArea (find) · ProjectSkill (find) · ProjectRepositoryCheck (findOne) · ProjectLinkCheck (findOne) · ProjectMember (find) · ProjectInvitation (count) · ProjectEvidence (count)
- **readinessForUser** _(async)_ `(user: AuthenticatedUser, projectId: string) → Promise<Readiness>`
  - **Llama internamente a:** `findOneOrFail`, `assertOwnerOrMember`, `readinessOf`
- **notReady** _(private)_ `(r: Readiness) → BadRequestException`
- **registrarActivacion** _(private async)_ `(project: Project, actorUserId: string) → Promise<void>`
  - **Auditoría:** `PROJECT_ACTIVATED`
  - **Usa:** `events.record`, `audit.record`
- **create** _(async)_ `(userId: string, dto: CreateProjectDto) → Promise<Project>`
  - **Errores:** 400 «Alguna tecnología no está en el catálogo.»
  - **Entidades:** Skill (find) · Project (save, delete, update) · ProjectMember (save)
  - **Usa:** `events.record`, `backing.recalculate`, `trajectory.requestRecalculation`
  - **Llama internamente a:** `requireProfile`, `areasPedidas`, `assertAreaExists`, `assertTeamOfUser`, `repoRaiz`, `demoSegura`, `sincronizarEnlacePublico`, `replaceAreas`, `replaceSkills`, `checkExternalSources`, `readinessOf`, `notReady`, `registrarActivacion`, `findOneOrFail`
- **update** _(async)_ `(user: AuthenticatedUser, id: string, dto: UpdateProjectDto) → Promise<Project>`
  - **Errores:** 404 «Proyecto no encontrado.»
  - **Entidades:** Project (findOne, save, update) · ProjectSkill (find)
  - **Usa:** `backing.recalculate`, `trajectory.requestRecalculation`
  - **Llama internamente a:** `assertIsOwner`, `planDeAreasYTecnologias`, `assertTeamOfUser`, `aplicarCamposDelProyecto`, `replaceAreas`, `replaceSkills`, `cambiarTecnologias`, `registrarEventosDeEdicion`, `pedirReconfirmacion`, `checkExternalSources`, `readinessOf`, `notReady`, `registrarActivacion`, `recalcularIntegrantes`, `findOneOrFail`
- **planDeAreasYTecnologias** _(private async)_ `(id: string, dto: UpdateProjectDto, project: Project) → Promise<PlanDeAreas>`
  > Las áreas pedidas (comprobadas) y, si cambian áreas o tecnologías, las
  > tecnologías finales con el área en que se usó cada una.
  - **Entidades:** ProjectArea (find) · ProjectSkill (find)
  - **Llama internamente a:** `areasPedidas`, `assertAreaExists`
- **aplicarCamposDelProyecto** _(private)_ `(project: Project, dto: UpdateProjectDto, activar: boolean) → boolean`
  > Copia los campos simples del formulario. Devuelve si cambian los enlaces.
  - **Llama internamente a:** `repoRaiz`, `demoSegura`, `sincronizarEnlacePublico`
- **cambiarTecnologias** _(private async)_ `(projectId: string, skillIds: string[], contextos: SkillContext[] | undefined, fuentes: UpdateProjectDto['skillSources']) → Promise<void>`
  > Reemplaza las tecnologías y deja sus nombres como texto del proyecto.
  - **Entidades:** Skill (find) · Project (update)
  - **Llama internamente a:** `replaceSkills`
- **registrarEventosDeEdicion** _(private async)_ `(projectId: string, actorUserId: string, dto: UpdateProjectDto, visibilidadAnterior: Project['visibility'], estadoAnterior: ProjectStatus) → Promise<void>`
  > Bitácora de la edición: cambio de visibilidad y archivado.
  - **Usa:** `events.record`
- **recalcularIntegrantes** _(private async)_ `(project: Project) → Promise<void>`
  > V3 §21: la afinidad de cada integrante (la del responsable ya se pidió aparte).
  - **Entidades:** ProjectMember (find) · StudentProfile (find)
  - **Usa:** `trajectory.requestRecalculation`
- **pedirReconfirmacion** _(private async)_ `(project: Project, actorUserId: string, quitadas: string[]) → Promise<void>`
  > V4.1 §10.3: integrantes (no el responsable) que confirmaron alguna de las
  > tecnologías quitadas vuelven a confirmar. El proyecto sigue activo y la
  > historia queda en la bitácora.
  - **Entidades:** ProjectMemberSkill (find) · ProjectMember (find, save) · StudentProfile (findOne)
  - **Notificaciones:** `PROJECT_CONTRIBUTION_CHANGED`
  - **Usa:** `events.record`, `trajectory.requestRecalculation`
  - **Llama internamente a:** `avisar`
- **findMine** _(async)_ `(userId: string)`
  - **Entidades:** ProjectMember (find) · Project (find)
  - **Llama internamente a:** `requireProfile`, `feedbackCounts`
- **feedbackCounts** _(private async)_ `(projectIds: string[]) → Promise<Map<string, number>>`
  > Comentarios docentes por proyecto, en una sola consulta.
- **findOneForUser** _(async)_ `(user: AuthenticatedUser, id: string) → Promise<Project>`
  - **Llama internamente a:** `findOneOrFail`, `assertCanView`
- **assertCanView** _(private async)_ `(user: AuthenticatedUser, project: Project) → Promise<void>`
  > Quien puede ver un proyecto (RF15, Tabla 2.24).
  >
  >  - Estudiante: solo si es el responsable o un integrante aceptado.
  >  - Docente: solo si el proyecto esta habilitado para consulta docente Y el
  >    estudiante responsable pertenece a un semestre de su alcance (RF3).
  >  - Administrador: acceso de soporte, como en el resto del sistema.
  >
  > El director de carrera no accede al detalle individual: ningun RF se lo
  > concede. Sus reportes agregados siguen disponibles en /reports/director.
  - **Errores:** 403 «No tiene acceso a este proyecto.» · 403 «El estudiante no habilitó este proyecto para consulta docente.» · 403 «Su rol no puede consultar proyectos estudiantiles.»
  - **Entidades:** StudentProfile (findOne) · Team (findOne) · TeamMember (exists)
  - **Usa:** `teacherScope.assertCanAccessProfile`
- **pointsForProject** _(async)_ `(user: AuthenticatedUser, projectId: string)`
  > V5 BATCH 14: puntos que dio este proyecto, con el criterio, quién los
  > otorgó y quién los aprobó, para quien ya puede ver el proyecto. Son
  > incentivo: no cambian el respaldo ni la afinidad.
  - **SQL sobre:** `gamification_events`, `gamification_criteria`, `users`, `student_profiles`
  - **Llama internamente a:** `findOneOrFail`, `assertCanView`
- **canView** _(async)_ `(user: AuthenticatedUser, project: Project) → Promise<boolean>`
  > true si el usuario puede ver el proyecto, sin lanzar excepcion.
  - **Llama internamente a:** `assertCanView`
- **findForTeacher** _(async)_ `(user: AuthenticatedUser, filters: QueryProjectsDto)`
  > Portafolio institucional que consulta el docente (RF15).
  > Solo proyectos habilitados para docentes y de estudiantes dentro de su
  > alcance; nunca la totalidad de los proyectos del sistema.
  - **SQL sobre:** `project_areas`, `unnest`
  - **Usa:** `teacherScope.scopeFor`
- **demoSegura** _(private)_ `(url: string | null | undefined) → string | null | undefined`
  > V6 §7.4: una demo se publica solo con https:// y sin credenciales en la
  > URL. (La comprobación de red privada, redirecciones y tamaño la sigue
  > haciendo el verificador de enlaces.) Fuera de producción se admite el
  > verificador simulado local, configurado como origen de prueba.
  - **Usa:** `linkChecker.esOrigenDePrueba`
- **addEvidence** _(async)_ `(user: AuthenticatedUser, id: string, dto: AddEvidenceDto) → Promise<ProjectEvidence>`
  - **Errores:** 400 «EVIDENCE_LIMIT» · 400 · 400 «Debe indicar externalUrl para una evidencia de tipo link.» · 400 «Debe crear su perfil estudiantil antes de adjuntar evidencias.»
  - **Entidades:** ProjectEvidence (count, save) · StudentProfile (findOne)
  - **Usa:** `uploads.requireOwned`, `validation.enqueue`, `events.record`, `backing.recalculate`, `trajectory.requestRecalculation`
  - **Llama internamente a:** `findOneOrFail`, `assertOwnerOrMember`
- **removeEvidence** _(async)_ `(user: AuthenticatedUser, id: string, evidenceId: string) → Promise<void>`
  - **Errores:** 404 «Evidencia no encontrada en este proyecto.»
  - **Entidades:** ProjectEvidence (findOne, delete)
  - **Usa:** `uploads.remove`, `events.record`, `backing.recalculate`, `trajectory.requestRecalculation`
  - **Llama internamente a:** `findOneOrFail`, `assertIsOwner`
- **confirmMyContribution** _(async)_ `(userId: string, projectId: string, dto: { contribution?: string; role?: string; roles?: string[]; skillIds?: string[] })`
  > El integrante declara y confirma lo que hizo (§33).
  >
  > §33 es tajante: «No permitir que el creador atribuya unilateralmente
  > experiencia definitiva a otro estudiante». De modo que esto solo lo puede
  > llamar el propio integrante sobre su propia membresía. El creador puede
  > proponer un texto al invitar, pero mientras el integrante no confirme, esa
  > contribución no alimenta su perfil.
  >
  > Las tecnologías son las **suyas**, no las del proyecto (§34): entrar en un
  > proyecto de cuatro tecnologías no significa haber usado las cuatro.
  - **Errores:** 404 «No eres integrante aceptado de este proyecto.»
  - **Entidades:** ProjectMember (findOne, save) · StudentProfile (findOne)
  - **Usa:** `events.record`, `trajectory.requestRecalculation`
  - **Llama internamente a:** `assertSkillsDelProyecto`, `aplicarRoles`, `replaceMemberSkills`, `memberView`
- **proposeContribution** _(async)_ `(user: AuthenticatedUser, projectId: string, memberId: string, dto: { contribution?: string; role?: string; roles?: string[] })`
  > El creador propone contribución y rol de un integrante (§33).
  >
  > Propone, no atribuye: guardar esto **retira** la confirmación anterior, de
  > modo que el integrante tenga que volver a revisarlo. Si no fuera así,
  > bastaría con editar el texto después de que confirmara para atribuirle lo
  > que uno quisiera.
  - **Errores:** 404 «Integrante no encontrado en este proyecto.» · 400 «Su propia contribución se edita desde «confirmar mi contribución».»
  - **Entidades:** ProjectMember (findOne, save)
  - **Notificaciones:** `PROJECT_CONTRIBUTION_CHANGED`
  - **Usa:** `events.record`
  - **Llama internamente a:** `findOneOrFail`, `assertIsOwner`, `aplicarRoles`, `avisar`, `memberView`
- **requestCorrection** _(async)_ `(userId: string, projectId: string, note: string)`
  > V3 §30: el integrante no está de acuerdo con lo que le propusieron y
  > pide corregirlo. Su contribución queda sin confirmar —así el proyecto no
  > se activa con información que él no reconoce— y se avisa al responsable.
  - **Errores:** 404 «No eres integrante aceptado de este proyecto.» · 400 «Como responsable, tu contribución la editas tú directamente.»
  - **Entidades:** ProjectMember (findOne, save) · StudentProfile (findOne)
  - **Notificaciones:** `PROJECT_CONTRIBUTION_CORRECTION_REQUESTED`
  - **Usa:** `events.record`, `trajectory.requestRecalculation`
  - **Llama internamente a:** `findOneOrFail`, `avisar`, `memberView`
- **avisar** _(private async)_ `(evento: Parameters<NotificationEmitter['emit']>[0]) → Promise<void>`
  > Las notificaciones nunca deshacen una operación (B16 las persiste).
  - **Usa:** `notifications.emit`
- **listMembersDetailed** _(async)_ `(user: AuthenticatedUser, projectId: string)`
  > Integrantes con su contribución, sus tecnologías y si están confirmadas.
  - **Entidades:** ProjectMember (find)
  - **Llama internamente a:** `findOneOrFail`, `assertCanView`
- **aplicarRoles** _(private)_ `(member: ProjectMember, dto: { role?: string; roles?: string[] }) → void`
  > V5-29 (G04): varios roles por integrante; el primero queda como rol
  > principal (`role`) para quien solo lee uno. Un rol describe; no prueba nada.
- **replaceMemberSkills** _(private async)_ `(projectMemberId: string, skillIds: string[], projectId: string) → Promise<void>`
  > V5-20 (§13.2, G01): lo que un integrante dice que usó sale de las
  > tecnologías del proyecto, no del catálogo entero. Si el repositorio
  > muestra algo nuevo, primero lo agrega el responsable al proyecto.
  - **Entidades:** ProjectMemberSkill (delete, save)
  - **Llama internamente a:** `assertSkillsDelProyecto`
- **assertSkillsDelProyecto** _(private async)_ `(skillIds: string[], projectId: string) → Promise<string[]>`
  > Devuelve las tecnologías sin repetir, si todas son del proyecto.
  - **Errores:** 400 «Máximo 20 tecnologías por integrante.» · 400 «SKILL_NOT_IN_PROJECT»
  - **Entidades:** Skill (find)
  - **Llama internamente a:** `tecnologiasDelProyecto`
- **tecnologiasDelProyecto** _(private async)_ `(projectId: string, candidatas: string[]) → Promise<Set<string>>`
  > Tecnologías del proyecto. Un proyecto anterior al catálogo declara las suyas
  > como texto (`technologies`): una tecnología del catálogo con ese nombre o
  > alias también es del proyecto.
  - **Entidades:** ProjectSkill (find) · Project (findOne) · Skill (find)
  - **Llama internamente a:** `normSenal`
- **memberView** _(private async)_ `(memberId: string)`
  - **Errores:** 404 «Integrante no encontrado.»
  - **Entidades:** ProjectMember (findOne)
- **checkExternalSources** _(async)_ `(projectId: string, actorUserId: string | null, force = false) → Promise<void>`
  > Comprueba repositorio y demo, si los hay.
  >
  > Ninguno es obligatorio (§37): un proyecto sin repositorio es un proyecto
  > perfectamente válido que simplemente no puede corroborarse por esa vía.
  >
  > Nunca lanza: que GitHub esté caído no puede impedir crear un proyecto.
  - **Entidades:** Project (findOne) · ProjectSkill (find) · ProjectRepositoryCheck (save) · ProjectLinkCheck (save)
  - **Usa:** `repositoryInspector.inspect`, `events.record`, `linkChecker.fetchPage`
  - **Llama internamente a:** `syncSkillEvidence`
- **externalChecks** _(async)_ `(user: AuthenticatedUser, projectId: string)`
  > Lo que se sabe del repositorio y la demo de un proyecto (§37, §38, §39).
  - **Entidades:** ProjectRepositoryCheck (findOne) · ProjectLinkCheck (findOne)
  - **Llama internamente a:** `findOneOrFail`, `assertCanView`, `senalesVigentes`
- **recomputeBacking** _(async)_ `(limit: number, after?: string) → Promise<{ procesados: number; siguiente: string | null }>`
  > V3 §28: recalcula el respaldo de los proyectos con las reglas vigentes,
  > en tandas. Primero pone al día el estado de cada tecnología con la
  > última comprobación guardada; no vuelve a consultar GitHub.
  - **Entidades:** Project (createQueryBuilder)
  - **Usa:** `backing.recalculate`
  - **Llama internamente a:** `syncSkillEvidence`
- **recheckExternalSources** _(async)_ `(user: AuthenticatedUser, projectId: string)`
  > Vuelve a comprobar las fuentes externas a petición del responsable.
  - **Usa:** `backing.recalculate`
  - **Llama internamente a:** `findOneOrFail`, `assertIsOwner`, `checkExternalSources`, `externalChecks`
- **timeline** _(async)_ `(user: AuthenticatedUser, projectId: string, limit?: number)`
  > Bitácora del proyecto (§41).
  - **Usa:** `events.list`
  - **Llama internamente a:** `findOneOrFail`, `assertCanView`
- **findOneOrFail** _(private async)_ `(id: string) → Promise<Project>`
  - **Errores:** 404 «Proyecto no encontrado.»
  - **Entidades:** Project (findOne)
- **findPublic** _(async)_ `(token: string)`
  > Vista pública por enlace (V3 §40).
  >
  > Solo lo que describe el proyecto: nunca la bitácora, la auditoría, los
  > correos, los archivos ni la retroalimentación docente. El token es el
  > único secreto; si la visibilidad cambia, deja de funcionar.
  - **Errores:** 404 «Enlace no válido.»
  - **Entidades:** Project (findOne)
- **setMyGalleryConsent** _(async)_ `(userId: string, projectId: string, showInGallery: boolean) → Promise<{ showInGallery: boolean }>`
  > V6 §7.5: el integrante decide, por su sesión, si se le nombra en la galería.
  - **Errores:** 403 «Solo un integrante del proyecto decide sobre su propio nombre.»
  - **Entidades:** ProjectMember (findOne, save)
  - **Usa:** `events.record`
- **requireProfile** _(private async)_ `(userId: string) → Promise<StudentProfile>`
  - **Errores:** 400 «Debe crear su perfil estudiantil antes de registrar proyectos.»
  - **Entidades:** StudentProfile (findOne)
- **assertIsOwner** _(private async)_ `(user: AuthenticatedUser, project: Project) → Promise<void>`
  - **Errores:** 403 «Solo el creador del proyecto puede realizar esta acción.»
- **assertOwnerOrMember** _(private async)_ `(user: AuthenticatedUser, project: Project) → Promise<void>`
  - **Errores:** 403 «Solo el creador o un integrante puede realizar esta acción.»
- **assertAreaExists** _(private async)_ `(areaId: string) → Promise<void>`
  - **Errores:** 400 «El área académica no existe.»
  - **Entidades:** AcademicArea (exists)

### `api/src/projects/repository-inspector.service.ts`

> Inspección de un repositorio público (V3 §24, §25).
> 
> Lo que se consulta, y nada más:
>   1. el repositorio (existe, dueño/nombre, rama, fechas, público);
>   2. los lenguajes (bytes por lenguaje: presencia, no dominio);
>   3. el listado de la raíz (árbol limitado: un solo nivel);
>   4. el texto de los manifiestos controlados (§24.3), con tope de tamaño;
>   5. reglas deterministas dependencia → tecnología (`dependency-map.ts`).
> 
> No se clona, no se instala ni se ejecuta nada del repositorio.
> 
> Resiliencia (§24.6): cada respuesta se guarda con su ETag; dentro del
> plazo de frescura no se vuelve a preguntar, y después se pregunta con
> `If-None-Match` (un 304 no gasta cuota). Si GitHub avisa de cuota agotada
> no se insiste hasta la hora de reinicio, y un fallo de red se reintenta
> dos veces con espera creciente. Si aun así no responde, el resultado es
> «sin comprobar»: no poder preguntar no prueba que el repositorio no exista.

#### constante `PRESENCIA` (interna)

Ficheros cuya sola presencia ya es señal, aunque no se lean.

Valor: `{ 'composer.json': 'PHP', Gemfile: 'Ruby', 'go.mod': 'Go', 'Cargo.toml': 'Rust', }`

#### función `deCache` (interna)

Lo guardado en caché, como respuesta.

Firma: `(r: GithubApiCache) → Respuesta`

#### función `sinRespuesta` (interna)

Sin nada que responder.

Firma: `(status: number) → Respuesta`

#### función `cuotaAgotada` (interna)

GitHub dice que se acabó la cuota (403 con el contador en cero, o 429).

Firma: `(res: Response) → boolean`

#### clase @Injectable `RepositoryInspectorService`

- **constructor** `inyecta: config: ConfigService, cache ← @InjectRepository(GithubApiCache)`
- **inspect** _(async)_ `(repositoryUrl: string, declaradas: string[], opts: { force?: boolean } = {}) → Promise<RepositoryCheckResult>`
  > Consulta el repositorio y cruza tecnologías.
  >
  > `declaradas` son las del proyecto; el resultado dice de cada una si
  > además se encontró rastro. `force` salta el plazo de frescura (sigue
  > usando ETag): es el «volver a comprobar» del responsable.
  - **Llama internamente a:** `cruzar`, `parseGitHub`, `metadataVacia`, `get`, `fetchLanguages`, `fetchRoot`, `readManifests`
- **cruzar** _(private)_ `(declaradas: string[], lenguajes: string[], dependencias: DependencySignal[]) → TechnologySignal[]`
  > Cruza lo declarado con lo encontrado (§24.4).
  >
  >   BOTH     — declarada y con rastro (lenguaje o manifiesto). Corrobora.
  >   DECLARED — declarada sin rastro. No se marca falsa ni resta (§29):
  >              Redis puede no dejar huella en los manifiestos.
  >   DETECTED — hay rastro y no se declaró. Se informa sin añadirla al
  >              proyecto: lo que el estudiante declara es suyo.
  >
  > `source` dice de dónde salió: `languages` o `package.json (react)`.
  - **Llama internamente a:** `norm`, `marcar`
- **recruzar** `(guardadas: TechnologySignal[], declaradas: string[], alias: Record<string, string> = {}) → TechnologySignal[]`
  > V5-24: vuelve a cruzar las señales guardadas con las tecnologías que el
  > proyecto declara AHORA, sin llamar a GitHub. Así, aceptar una sugerencia
  > («La usé») la muestra enseguida como «declarada · detectada en el
  > repositorio», en lugar de seguir «no declarada» hasta la próxima comprobación.
  - **Llama internamente a:** `norm`, `marcar`
- **normalizar** `(valor: string) → string`
  > La misma normalización con la que se cruzan señales y tecnologías.
  - **Llama internamente a:** `norm`
- **marcar** _(private)_ `(declaradas: string[], encontradas: Map<string, { nombre: string; source: string }>) → TechnologySignal[]`
  > Lo declarado con su señal, si la hay, y lo detectado que nadie declaró.
  - **Llama internamente a:** `norm`
- **parseGitHub** _(private)_ `(url: string) → { owner: string; name: string } | null`
  > Extrae dueño y nombre de una URL de GitHub.
- **get** _(private async)_ `(url: string, force = false) → Promise<Respuesta>`
  > GET con caché, ETag, cuota y reintentos (§24.6).
  - **Entidades:** GithubApiCache (findOne)
  - **Llama internamente a:** `unIntento`
- **unIntento** _(private async)_ `(url: string, guardada: GithubApiCache | null) → Promise<Respuesta | Error>`
  > Una consulta a GitHub. Devuelve la respuesta o, si GitHub falló (5xx),
  > un Error para que se reintente.
  - **Entidades:** GithubApiCache (save)
  - **Llama internamente a:** `fetchOnce`
- **fetchOnce** _(private async)_ `(url: string, etag: string | null) → Promise<Response>`
- **fetchLanguages** _(private async)_ `(base: string, force?: boolean) → Promise<string[]>`
  - **Llama internamente a:** `get`
- **fetchRoot** _(private async)_ `(base: string, branch: string, force?: boolean)`
  > Un solo listado de la raíz («tree limitado», §24.1): qué manifiestos
  > controlados hay y si existe README.
  - **Llama internamente a:** `get`
- **readManifests** _(private async)_ `(base: string, branch: string, ficheros: string[], force?: boolean) → Promise<DependencySignal[]>`
  > Lee el texto de cada manifiesto controlado y aplica las reglas (§24.3).
  - **Llama internamente a:** `get`
- **metadataVacia** _(private)_ `(ref: { owner: string; name: string }, error: string) → RepositoryMetadata`
- **norm** _(private)_ `(valor: string) → string`

## Módulo `project-feedback`

Módulo Nest `api/src/project-feedback/project-feedback.module.ts`:

| | |
|---|---|
| Importa | `TypeOrmModule.forFeature([ProjectFeedback, Project, ProjectSkill]), ProjectsModule` |
| Controladores | `ProjectFeedbackController` |
| Proveedores | `ProjectFeedbackService` |
| Exporta | `ProjectFeedbackService` |

### `api/src/project-feedback/project-feedback.service.ts`

#### clase @Injectable `ProjectFeedbackService`

Retroalimentacion docente sobre proyectos estudiantiles (RF16).

Reglas del documento (RN-13, Tabla 2.25):
 - Solo el docente la registra.
 - Solo sobre proyectos habilitados para consulta docente y dentro de su
   contexto academico autorizado.
 - Queda disponible para los estudiantes vinculados al proyecto.

La verificacion de acceso se delega en ProjectsService para no duplicar la
regla de visibilidad ni el alcance por semestre.

- **constructor** `inyecta: feedback ← @InjectRepository(ProjectFeedback), projects ← @InjectRepository(Project), projectsService: ProjectsService, events: ProjectEventsService, backing: ProjectBackingService, projectSkills ← @InjectRepository(ProjectSkill), notifications ← @Inject(NOTIFICATION_EMITTER)`
- **avisarEquipo** _(private async)_ `(projectId: string, feedbackId: string) → Promise<void>`
  > V3 §33: TEACHER_FEEDBACK_RECEIVED, al responsable y a los integrantes.
  - **Entidades:** Project (findOne)
  - **Notificaciones:** `TEACHER_FEEDBACK_RECEIVED`
  - **Usa:** `notifications.emit`
- **confirmSkill** _(async)_ `(user: AuthenticatedUser, projectId: string, skillId: string, comment: string)`
  > V3 §29: un docente autorizado confirma una tecnología declarada con
  > retroalimentación específica. Queda CORROBORATED_BY_ACADEMIC_REVIEW si el
  > repositorio no la respaldaba, y el comentario es retroalimentación
  > docente visible para el equipo. No es una nota ni una aprobación oficial.
  - **Errores:** 404 «Esa tecnología no está declarada en el proyecto.»
  - **Entidades:** ProjectSkill (findOne, save) · ProjectFeedback (save)
  - **Usa:** `projectsService.findOneForUser`, `events.record`, `backing.recalculate`
  - **Llama internamente a:** `avisarEquipo`
- **create** _(async)_ `(user: AuthenticatedUser, projectId: string, dto: CreateProjectFeedbackDto) → Promise<ProjectFeedback>`
  - **Entidades:** ProjectFeedback (save)
  - **Usa:** `projectsService.findOneForUser`, `events.record`, `backing.recalculate`
  - **Llama internamente a:** `avisarEquipo`, `findOneOrFail`
- **listForProject** _(async)_ `(user: AuthenticatedUser, projectId: string)`
  > Retroalimentacion de un proyecto.
  > La ven el docente autorizado y los estudiantes vinculados al proyecto; el
  > mismo control de acceso que para ver el proyecto.
  - **Entidades:** ProjectFeedback (find)
  - **Usa:** `projectsService.findOneForUser`
- **update** _(async)_ `(user: AuthenticatedUser, id: string, dto: UpdateProjectFeedbackDto) → Promise<ProjectFeedback>`
  > El docente corrige su propio comentario; nunca el de otro.
  - **Errores:** 403 «Solo puede editar la retroalimentación que usted escribió.»
  - **Entidades:** ProjectFeedback (save)
  - **Usa:** `projectsService.findOneForUser`
  - **Llama internamente a:** `findOneOrFail`
- **findOneOrFail** _(private async)_ `(id: string) → Promise<ProjectFeedback>`
  - **Errores:** 404 «Retroalimentación no encontrada.»
  - **Entidades:** ProjectFeedback (findOne)
- **assertIsTeacher** `(user: AuthenticatedUser) → void`
  > Guarda de rol: RF16 corresponde únicamente al docente.
  - **Errores:** 403 «Solo el docente puede registrar retroalimentación sobre un proyecto.»

## Módulo `affinity-recalc`

Módulo Nest `api/src/affinity-recalc/affinity-recalc.module.ts`:

| | |
|---|---|
| Importa | `TypeOrmModule.forFeature([ StudentProfile, StudentInterest, StudentSkill, AcademicArea, ActivityRegistration, Project, ProjectMember, ProjectEvidence, ProjectFeedback, ExternalCertificate, InternalConstancy, ValidationRecord, AffinityResult, AffinityWeight, AffinityContribution, AffinitySnapshot, AffinitySnapshotItem, ProjectSkill, ActivitySkill, ExternalCertificateSkill, ]), AccessModule,` |
| Controladores | `AffinityController` |
| Proveedores | `AffinityEngineService, AffinityBackfillService` |
| Exporta | `AffinityEngineService, AffinityBackfillService` |

### `api/src/affinity-recalc/affinity-backfill.service.ts`

#### constante `LOTE` (interna)

Perfiles por tanda. Nada que justifique cargar la base de golpe.

Valor: `25`

#### clase @Injectable `AffinityBackfillService`

Migracion de los puntajes de afinidad al motor vigente (§131).

La migracion de base de datos añade columnas, pero no puede recalcular: el
calculo vive en el motor, no en SQL. Y dejar los puntajes del V1 en su sitio
seria peor que no migrar nada, porque V1 guardaba puntos crudos sin techo y
V2 un porcentaje sobre 100: el mismo numero pasaria a significar otra cosa
sin que nadie lo notara.

Por eso esto existe: al arrancar, recalcula los perfiles cuyo resultado
todavia lleva la version anterior. Es idempotente y se agota solo -una vez
recalculados, no encuentra nada que hacer-, y no toca las instantaneas
historicas, que conservan su version y su escala (§131: migrar sin destruir
historia).

- **constructor** `inyecta: config: ConfigService, engine: AffinityEngineService, results ← @InjectRepository(AffinityResult), profiles ← @InjectRepository(StudentProfile)`
- **onApplicationBootstrap** `() → void`
  - **Llama internamente a:** `run`
- **run** _(async)_ `(todos = false, menorQue = AFFINITY_ENGINE_VERSION) → Promise<{ recalculados: number; fallidos: number }>`
  > Recalcula los perfiles pendientes.
  >
  > `todos` fuerza el recalculo del padron completo, que es lo que hace falta
  > cuando cambian las ponderaciones: los puntajes de quien no volvio a entrar
  > al sistema quedarian calculados con la regla vieja.
  >
  > `menorQue` acota qué versión se considera pendiente. A pedido (endpoint de
  > Administración) es la versión vigente; al arrancar, solo la estructural.
  - **Usa:** `engine.recalculate`
  - **Llama internamente a:** `pendientes`
- **pendientes** _(private async)_ `(todos: boolean, menorQue: number) → Promise<string[]>`
  > Perfiles a recalcular.
  >
  > Un perfil sin ninguna fila de resultado no entra: no tiene nada que
  > migrar, y su afinidad se calculara la primera vez que declare algo.
  - **Entidades:** StudentProfile (find)

### `api/src/affinity-recalc/affinity.engine.ts`

#### tipo `AffinityBucket` (interna)

Cubetas de tope de afinidad (§51).

#### tipo `SupportBucket` (interna)

Cubetas de tope de respaldo (§53).

#### interfaz `Senal` (interna)

Una senal candidata, antes de aplicar rendimientos y topes.

El motor trabaja en dos tiempos: primero reúne todo lo que podría puntuar y
despues puntua. Ese orden no es cosmetico. Los rendimientos decrecientes de
§51 dependen de cuantas senales hay en el area y en que orden quedan, y los
topes dependen del total: ninguna de las dos cosas se puede decidir mirando
una senal aislada.

#### interfaz `Contribution` (interna)

Una senal ya puntuada: lo que se persiste y lo que ve el estudiante.

#### constante `DEFAULT_WEIGHTS` (interna)

Puntos base por codigo de ponderacion (§51).

El motor los lee de `affinity_weights`, que es donde §51 pide que se
almacenen y versionen. Estas constantes solo actuan si una fila falta: es
preferible calcular con el valor conocido que devolver una afinidad
silenciosamente incompleta.

#### constante `SIGNAL_OF` (interna)

Familia de senal a la que pertenece cada ponderacion.

#### constante `PROJECT_CODE` (interna)

Codigo de ponderacion de un proyecto segun su nivel de respaldo (§51.3).

#### constante `PROJECT_SUPPORT` (interna)

Puntos de respaldo de un proyecto segun su nivel (§53.2).

#### constante `CERTIFICATE_CODE` (interna)

Codigo de ponderacion de un certificado segun lo corroborado (§51.4).

#### constante `CERTIFICATE_SUPPORT` (interna)

Puntos de respaldo de un certificado segun su nivel (§53.3).

#### constante `AFFINITY_BUCKET_CAP` (interna)

Topes de afinidad por cubeta (§51).

Valor: `{ interest: AFFINITY_CAPS.INTEREST, skill: AFFINITY_CAPS.SKILL, activity: AFFINITY_CAPS.ACTIVITY, project: AFFINITY_CAPS.PROJECT, certificate: AFFINITY_CAPS.CERTIFICATE, }`

#### constante `FAMILY_OF_BUCKET` (interna)

Familia que acredita una senal segun la cubeta a la que aporta (§54).

La familia **se deriva**, no se declara. Si se declarara, una constancia
interna podria marcarse como ACADEMIC_REVIEW y a la vez reforzar la familia
de actividades: la misma participacion acreditaria dos familias
independientes y abriria la puerta a un respaldo HIGH construido con una
sola realidad. §53.1 manda la constancia a la cubeta de actividades, y por
tanto lo que acredita es ACTIVITY.

`other` no tiene entrada fija: ahi caen las senales de §53.4, que son por
definicion las que **no** estaban contadas en otra familia, asi que
acreditan la suya propia.

Valor: `{ activity: AffinitySignalFamily.ACTIVITY, project: AffinitySignalFamily.PROJECT, certificate: AffinitySignalFamily.EXTERNAL_CERTIFICATE, }`

#### constante `SUPPORT_BUCKET_CAP` (interna)

Topes de respaldo por cubeta (§53).

Valor: `{ activity: SUPPORT_CAPS.ACTIVITY, project: SUPPORT_CAPS.PROJECT, certificate: SUPPORT_CAPS.CERTIFICATE, other: SUPPORT_CAPS.OTHER, }`

#### constante `SNAPSHOT_RETENTION` (interna)

Cuantas instantaneas se conservan por estudiante.

Valor: `30`

#### constante `LABEL_MAX` (interna)

Limite de la columna `source_label`.

Valor: `300`

#### interfaz `AreaScore` (interna)

Puntaje por area, ya calculado.

#### tipo `SumarTecnologia` (interna)

Suma una tecnología respaldada al área, con la fuente que la respalda.

#### función `motivoSinAfinidad` (interna)

Por qué un proyecto no suma afinidad aunque su respaldo cuente (V4 §35.3).

Firma: `(puntua: boolean, hayConfirmadas: boolean, tier: ProjectBackingTier) → string`

#### clase @Injectable `AffinityEngineService`

- **constructor** `inyecta: dataSource: DataSource, profiles ← @InjectRepository(StudentProfile), audit: AuditService, interests ← @InjectRepository(StudentInterest), areas ← @InjectRepository(AcademicArea), registrations ← @InjectRepository(ActivityRegistration), projects ← @InjectRepository(Project), projectMembers ← @InjectRepository(ProjectMember), evidences ← @InjectRepository(ProjectEvidence), feedback ← @InjectRepository(ProjectFeedback), certificates ← @InjectRepository(ExternalCertificate), constancies ← @InjectRepository(InternalConstancy), validations ← @InjectRepository(ValidationRecord), results ← @InjectRepository(AffinityResult), weights ← @InjectRepository(AffinityWeight), contributions ← @InjectRepository(AffinityContribution), snapshots ← @InjectRepository(AffinitySnapshot), projectSkills ← @InjectRepository(ProjectSkill), activitySkills ← @InjectRepository(ActivitySkill), certificateSkills ← @InjectRepository(ExternalCertificateSkill)`
- **requestRecalculation** _(async)_ `(studentProfileId: string) → Promise<void>`
  - **Llama internamente a:** `recalculate`
- **recalculate** _(async)_ `(studentProfileId: string) → Promise<AffinityResult[]>`
  > Recalcula la afinidad y el respaldo de un estudiante (§48 a §56).
  >
  > Es determinista: los mismos datos producen siempre el mismo resultado. No
  > hay aprendizaje automatico ni nada que dependa del momento en que se
  > ejecute, porque §48 lo prohibe y porque un numero que nadie puede
  > reproducir no se puede defender.
  - **Auditoría:** `AFFINITY_RECALCULATED`
  - **Llama internamente a:** `reunirSenales`, `persist`
- **simulate** _(async)_ `(studentProfileId: string) → Promise<{ academicAreaId: string; score: number; level: string; supportScore: number }[]>`
  > V7.1 §6.2: el mismo cálculo, sin guardar nada.
  >
  > Sirve para medir el impacto de un cambio de reglas (D04) antes de un
  > recálculo autorizado: compara lo guardado con lo que daría la regla
  > vigente. No escribe resultados, instantáneas ni auditoría.
  - **Llama internamente a:** `reunirSenales`, `puntuar`
- **reunirSenales** _(private async)_ `(studentProfileId: string) → Promise<{ senales: Senal[]; rulesVersion: string }>`
  > Todas las señales de un estudiante, con la versión de reglas que las pesa.
  - **Errores:** 404 «Perfil no encontrado.»
  - **Entidades:** StudentProfile (findOne) · AcademicArea (find) · ProjectFeedback (find)
  - **Llama internamente a:** `loadWeights`, `senalesDePreferencias`, `senalesDeActividades`, `senalesDeProyectos`, `senalesDeEvidencias`, `senalesDeCertificados`, `senalesDeConstancias`
- **senalesDePreferencias** _(private async)_ `(r: Recalculo) → Promise<void>`
  > §51.1: intereses y áreas de mejora (se registran, no suman afinidad).
  - **Entidades:** StudentInterest (find)
  - **Llama internamente a:** `interestWeightCode`
- **senalesDeActividades** _(private async)_ `(r: Recalculo) → Promise<Set<string>>`
  > §51.2: participación en actividades; devuelve las áreas con participación confirmada.
  - **Entidades:** ActivityRegistration (find)
  - **Llama internamente a:** `activityWeightCode`
- **senalesDeProyectos** _(private async)_ `(r: Recalculo) → Promise<{ areasByProject: Map<string, string[]>; proyectosContados: Project[] }>`
  > §51.3: proyectos propios y como integrante.
  - **Entidades:** Project (find) · ProjectMember (find)
  - **Llama internamente a:** `tecnologiasDeProyectos`, `senalesDeUnProyecto`
- **tecnologiasDeProyectos** _(private async)_ `(ids: string[]) → Promise<{ corroboradasPorProyecto: Map<string, Set<string>>; contextoPorProyecto: Map<string, Map<string, string>>; }>`
  > V4 §35.3 y V3.2 §11.5, §50.1: por proyecto, las tecnologías corroboradas
  > (repositorio o docente) y en qué área se usó cada una.
  - **Entidades:** ProjectSkill (find)
- **senalesDeUnProyecto** _(private)_ `(r: Recalculo, project: Project, p: { isOwned: boolean; membership: ProjectMember | undefined; corroboradasPorProyecto: Map<string, Set<string>>; contextoPorP…) → string[] | null`
  > Las señales de un proyecto. Devuelve sus áreas para este estudiante, o
  > null si el proyecto no cuenta (borrador o contribución sin confirmar).
- **senalesDeEvidencias** _(private async)_ `(r: Recalculo, areasByProject: Map<string, string[]>) → Promise<void>`
  > §50, §55: evidencias, que mejoran el respaldo del proyecto que acompañan.
  - **Entidades:** ProjectEvidence (find)
  - **Llama internamente a:** `backingTiersOf`
- **senalesDeCertificados** _(private async)_ `(r: Recalculo) → Promise<void>`
  > §51.4: credenciales externas.
  - **Entidades:** ExternalCertificate (find)
  - **SQL sobre:** `external_certificate_areas`
  - **Llama internamente a:** `backingTiersOf`
- **senalesDeConstancias** _(private async)_ `(r: Recalculo, areasConParticipacion: Set<string>) → Promise<void>`
  > §53.1, §53.4: constancias internas.
  - **Entidades:** InternalConstancy (find)
- **puntuar** _(private)_ `(senales: Senal[]) → { contributions: Contribution[]; areas: AreaScore[] }`
  > Aplica rendimientos decrecientes y topes, area por area (§51 a §54).
  >
  > El recorrido es el mismo para afinidad y para respaldo, solo cambian la
  > escala y el tope. Por eso hay una sola funcion: si fueran dos, tarde o
  > temprano divergirian.
  - **Llama internamente a:** `ordenar`, `redondear`, `anotar`, `classify`, `classifySupport`
- **ordenar** _(private)_ `(indices: number[], contributions: Contribution[], pesoDe: (c: Contribution) => number | null) → number[]`
  > Ordena las senales de una cubeta de mayor a menor peso.
  >
  > El orden decide a quien le toca el 100 % de los rendimientos decrecientes,
  > asi que no puede depender de como salieron las filas de la base. El
  > desempate por `sourceId` hace el resultado reproducible: dos estudiantes
  > con exactamente los mismos datos obtienen exactamente el mismo puntaje.
- **redondear** _(private)_ `(n: number) → number`
  > Dos decimales. Evita que 0.1 + 0.2 se convierta en un puntaje raro.
- **anotar** _(private)_ `(reason: string, nota: string) → string`
- **getForProfile** _(async)_ `(studentProfileId: string) → Promise<AffinityResult[]>`
  - **Entidades:** AffinityResult (find)
- **resolveProfileIdByUser** _(async)_ `(userId: string) → Promise<string>`
  - **Errores:** 404 «Aún no has creado tu perfil estudiantil.»
  - **Entidades:** StudentProfile (findOne)
- **assertProfileExists** _(async)_ `(studentProfileId: string) → Promise<void>`
  - **Errores:** 404 «Perfil no encontrado.»
  - **Entidades:** StudentProfile (exists)
- **getSummary** _(async)_ `(studentProfileId: string)`
  > Vista completa de la afinidad de un estudiante (RF17, §49, §91).
  >
  > Devuelve los dos puntajes que §49 exige y los devuelve por separado,
  > porque responden preguntas distintas: cuanto se inclina el estudiante
  > hacia un area, y cuanta informacion trazable sostiene esa inclinacion.
  - **Entidades:** AffinitySnapshot (findOne)
  - **Llama internamente a:** `getForProfile`, `backedSkills`
- **backedSkills** _(async)_ `(studentProfileId: string) → Promise<Map<string, { skillId: string; name: string; sources: { type: string; title: string }[] }[]>>`
  > Habilidades respaldadas por área (V3 §36), sin porcentaje de dominio.
  >
  > Cada tecnología lista de dónde sale: proyectos CORROBORATED/REVIEWED en
  > los que el estudiante la confirmó y está corroborada, credenciales
  > CORROBORATED que la acreditan y actividades confirmadas que la trabajan.
  - **Entidades:** StudentProfile (findOne)
  - **Llama internamente a:** `respaldadasEnProyectos`, `respaldadasEnCredenciales`, `respaldadasEnActividades`
- **respaldadasEnProyectos** _(private async)_ `(userId: string, sumar: SumarTecnologia) → Promise<void>`
  > Tecnologías confirmadas y corroboradas en proyectos CORROBORATED o REVIEWED.
  - **Entidades:** ProjectMember (find) · ProjectSkill (find)
- **respaldadasEnCredenciales** _(private async)_ `(studentProfileId: string, sumar: SumarTecnologia) → Promise<void>`
  > Tecnologías de credenciales externas corroboradas (no duplicadas).
  - **Entidades:** ExternalCertificate (find) · ExternalCertificateSkill (find)
  - **Llama internamente a:** `backingTiersOf`
- **respaldadasEnActividades** _(private async)_ `(studentProfileId: string, sumar: SumarTecnologia) → Promise<void>`
  > Tecnologías de actividades con participación confirmada.
  - **Entidades:** ActivityRegistration (find) · ActivitySkill (find)
- **fuentes** _(private async)_ `(rows: AffinityContribution[], viewer: 'student' | 'teacher' | 'staff')`
  > V5 BATCH 14 (H08, §16): a qué entidad real apunta cada contribución y si
  > quien mira puede abrirla. Solo actividades, proyectos y credenciales;
  > las declaraciones (intereses, áreas a mejorar) no tienen enlace porque no
  > son respaldo. Los puntos, los recursos y los roles nunca aparecen aquí:
  > no son fuentes de afinidad.
  - **SQL sobre:** `activity_registrations`, `activities`, `internal_constancies`, `project_evidences`, `projects`, `project_feedback`, `external_certificates`
- **getBreakdown** _(async)_ `(studentProfileId: string, academicAreaId: string, viewer: 'student' | 'teacher' | 'staff' = 'student')`
  - **Errores:** 404 «Area academica no encontrada.»
  - **Entidades:** AcademicArea (findOne) · AffinityResult (findOne) · AffinityContribution (find)
  - **Llama internamente a:** `fuentes`
- **getHistory** _(async)_ `(studentProfileId: string, limit = 10)`
  > Historial de calculos, del mas reciente al mas antiguo (RF17).
  >
  > Cada fila lleva su `engineVersion` porque la escala cambio: comparar un
  > puntaje V1 con uno V2 sin mirarla haria ver una caida donde solo hubo un
  > cambio de unidad.
  - **Entidades:** AffinitySnapshot (find)
- **getWeights** _(async)_ `()`
  > Las reglas vigentes, para que la explicacion sea completa (§51).
  >
  > Devuelve las dos mitades: los puntos base que viven en la base de datos y
  > la estructura versionada en codigo. Exponer solo la primera daria una
  > imagen incompleta -los topes y los rendimientos cambian el resultado tanto
  > como los pesos- y un tribunal tiene derecho a ver la regla entera.
  - **Entidades:** AffinityWeight (find)
- **basicMap** _(async)_ `(semesters?: number[])`
  > Mapa agregado de afinidad por area.
  >
  > `semesters` lo usa el docente para no recibir datos de estudiantes fuera
  > de su alcance (§68). Sin argumento, agrega toda la carrera, que es lo que
  > corresponde a Direccion.
- **backingTiersOf** _(private async)_ `(resourceType: ValidationResourceType, ids: string[]) → Promise<Map<string, BackingTier>>`
  > Niveles de respaldo de un conjunto de recursos validados (§30).
  >
  > Un recurso sin registro de validacion vale `DECLARED`: no significa que
  > sea falso, significa que todavia no se pudo comprobar nada.
- **backingTiersOf** _(private async)_ `(resourceType: ValidationResourceType, ids: string[], conDuplicados: true) → Promise<Map<string, { tier: BackingTier; duplicado: boolean; revision: ManualReviewStatus | null }>>`
- **backingTiersOf** _(private async)_ `(resourceType: ValidationResourceType, ids: string[], conDuplicados = false) → Promise<Map<string, any>>`
  - **Entidades:** ValidationRecord (find)
- **loadWeights** _(private async)_ `() → Promise<{ points: Map<AffinityWeightCode, number>; version: string; }>`
  > Carga las ponderaciones vigentes y calcula su huella.
  >
  > La huella incluye la estructura del motor, no solo los pesos: si cambian
  > los topes o los rendimientos, el puntaje de un area se mueve sin que el
  > estudiante haya hecho nada, y el historial debe permitir distinguir los
  > dos casos.
  - **Entidades:** AffinityWeight (find)
- **persist** _(private async)_ `(studentProfileId: string, senales: Senal[], rulesVersion: string) → Promise<AffinityResult[]>`
  > Escribe resultados, desglose e instantanea en una sola transaccion.
  >
  > O se aplica todo, o no cambia nada: sin transaccion, un fallo entre el
  > borrado y la insercion dejaria al estudiante sin ninguna afinidad.
  - **Entidades:** AffinityResult (delete) · AffinityContribution (delete)
  - **Concurrencia:** transacción, pg_advisory_xact_lock
  - **Usa:** `dataSource.transaction`
  - **Llama internamente a:** `puntuar`, `pruneSnapshots`, `getForProfile`
- **pruneSnapshots** _(private async)_ `(manager: DataSource['manager'], studentProfileId: string) → Promise<void>`
  > Conserva solo las ultimas instantaneas de cada estudiante.
  >
  > El historial debe permitir ver evolucion, no crecer sin limite: cada
  > accion del estudiante dispara un recalculo.
- **interestWeightCode** _(private)_ `(priority: number) → AffinityWeightCode`
  > Codigo de ponderacion segun la prioridad declarada (§51.1).
- **activityWeightCode** _(private)_ `(status: RegistrationStatus) → AffinityWeightCode | null`
- **classify** _(private)_ `(score: number) → AffinityLevel`
  > Nivel de un puntaje de 0 a 100 (§54).
  >
  > El nivel de afinidad era relativo al area mas fuerte del propio
  > estudiante. Ya no puede serlo: §52 exige que el puntaje se compare en el
  > tiempo, y un nivel cuyo divisor cambia con el perfil no es comparable con
  > nada, ni siquiera consigo mismo el mes pasado.
- **classifySupport** _(private)_ `(supportScore: number, familias: Set<AffinitySignalFamily>) → AffinityLevel`
  > Nivel de respaldo, con la regla de diversidad de §54.
  >
  > Un respaldo de 80 construido con un solo tipo de prueba no es un respaldo
  > alto: es mucha cantidad de lo mismo. §54 lo dice sin ambiguedad y el tope
  > en MEDIUM es lo que impide que acumular certificados del mismo curso
  > parezca una trayectoria.
  - **Llama internamente a:** `classify`

## Módulo `backed-skills`

Módulo Nest `api/src/backed-skills/backed-skills.module.ts`:

| | |
|---|---|
| Importa |  |
| Controladores |  |
| Proveedores | `BackedSkillsService` |
| Exporta | `BackedSkillsService` |

### `api/src/backed-skills/backed-skills.service.ts`

#### interfaz `BackedSkill`

Una tecnología respaldada por trayectoria (V2 §34, §55, §61).

#### clase @Injectable `BackedSkillsService`

Tecnologías respaldadas por trayectoria.

La V2 retira la autoevaluación de nivel (§22): lo que alguien *dice* saber
ya no se muestra ni se usa como competencia. Cuando una pantalla o un motor
necesita «qué tecnologías ha usado» —perfil compartible, equipos (§55),
compañeros sugeridos, CV (§61), analítica de Dirección (§63)— la respuesta
sale de aquí, y solo de dos fuentes:

  - **proyectos**: las `skills_used` que el propio integrante confirmó
    (§33, §34), en proyectos con respaldo (`SUPPORTED` o mejor; ni
    `DECLARED` ni `FLAGGED`, §36) que no son borrador, y solo si esa
    tecnología tiene respaldo técnico en el proyecto (V7.1 §9);
  - **actividades**: las tecnologías de actividades con participación
    `CONFIRMED` (§29) y con resultado: «Sin resultado» no respalda nada
    (V7.1 D04);
  - **certificados** (V2 §41, V7.1 §9): las tecnologías de un certificado
    externo `CORROBORATED` cuya revisión de Dirección no está pendiente,
    observada ni rechazada: la misma regla con la que suma afinidad.

No es una certificación: dice dónde aparece la tecnología en la trayectoria
respaldada, no cuánto se domina (§5.2).

- **constructor** `inyecta: dataSource: DataSource`
- **forProfiles** _(async)_ `(profileIds: string[]) → Promise<Map<string, BackedSkill[]>>`
  - **SQL sobre:** `project_member_skills`, `project_members`, `projects`, `student_profiles`, `skills`, `project_skills`, `activity_registrations`, `activities`, `activity_skills`, `external_certificate_skills`, `external_certificates`, `validation_records`
  - **Usa:** `dataSource.query`
- **forProfile** _(async)_ `(profileId: string) → Promise<BackedSkill[]>`
  - **Llama internamente a:** `forProfiles`

## Módulo `trajectory`

Módulo Nest `api/src/trajectory/trajectory.module.ts`:

| | |
|---|---|
| Importa | `TypeOrmModule.forFeature([Recommendation]), AffinityRecalcModule, GamificationModule,` |
| Controladores |  |
| Proveedores | `TrajectoryRecalculationService, { provide: TRAJECTORY_RECALCULATION, useExisting: TrajectoryRecalculationService },` |
| Exporta | `TRAJECTORY_RECALCULATION` |

### `api/src/trajectory/cv-eligibility.rules.ts`

> Qué puede entrar al currículo verificado y en qué nivel está cada cosa de
> la trayectoria (V3 §42, §43.3, §44, §45, §64).
> 
> Reglas puras: la pantalla, la vista previa y el PDF usan las mismas, y las
> pruebas unitarias las fijan sin base de datos.

#### función `projectCvEligible`

§43.3 / §64: proyecto ACTIVE y CORROBORATED o REVIEWED.

Firma: `(status: ProjectStatus, tier: ProjectBackingTier | null) → boolean`

#### función `activityCvEligible`

§43.3 / §44: actividad interna con participación CONFIRMED.

V7.1 D04: y con resultado. «Sin resultado» es asistencia operativa: no es
una experiencia de la trayectoria ni un ítem exportable.

Firma: `(status: RegistrationStatus, origin: ActivityOrigin | null | undefined, outcomePolicy?: ActivityOutcomePolicy | string | null) → boolean`

#### función `certificateCvEligible`

§43.3 / §45: credencial externa CORROBORATED. La oportunidad en sí, o una
credencial SUPPORTED, sigue en la trayectoria, pero no afirma finalización.

Firma: `(tier: BackingTier | null | undefined, revision?: ManualReviewStatus | null) → boolean`

#### función `projectLevel`

§42: nivel de un proyecto, en lenguaje natural.

Firma: `(status: ProjectStatus, tier: ProjectBackingTier | null) → TrajectoryLevel`

#### función `certificateLevel`

§42: nivel de una credencial externa. La revisión manual de Dirección es «Revisado».

Firma: `(tier: BackingTier | null | undefined, manual: ManualReviewStatus | null | undefined) → TrajectoryLevel`

#### función `registrationLevel`

§42: nivel de una inscripción. Confirmada la confirma el responsable de la
actividad; inscrito, aceptado o interesado todavía no es haberla hecho.
Ausente o dada de baja no forma parte de la trayectoria.

Firma: `(status: RegistrationStatus) → TrajectoryLevel | null`

### `api/src/trajectory/pdf-writer.ts`

> Escritor de PDF mínimo (especificación §67, «Exportable a PDF»).
> 
> ## Por qué escrito y no una dependencia
> 
> El BATCH 3 ya escribió un **extractor** de texto de PDF para el motor de
> validación, así que este escritor se puede verificar de verdad: la suite
> genera el resumen, lo lee con el extractor y comprueba que el texto está —
> incluida la advertencia obligatoria de §67—. Un PDF que no se puede releer es
> un archivo que nadie sabe si sirve hasta que alguien intenta abrirlo.
> 
> Las librerías del ramo pesan entre 1 y 3 MB y traen tipografías embebidas que
> aquí no hacen falta: un resumen de trayectoria es texto en párrafos.
> 
> ## Alcance
> 
> Texto en las catorce tipografías estándar del formato —Helvetica o Times,
> normal y negrita—, paginación automática y saltos de línea por ancho. Sin
> imágenes ni tablas. Desde la V2 (§61.2) hay un **tema** por plantilla:
> tipografía, color de acento, densidad y una línea bajo cada sección. El
> contenido es el mismo en todas; cambia la presentación.
> 
> Las tipografías estándar no se embeben: todo lector de PDF las tiene. Eso es
> lo que permite que el archivo pese unos pocos kilobytes.

#### constante `ANCHO` (interna)

Tamaño de página A4 en puntos.

Valor: `595.28`

#### interfaz `PdfTheme`

Presentación de una plantilla (V2 §61.2).

#### constante `PDF_THEMES`

#### constante `ANCHO_MEDIO` (interna)

Anchos aproximados de Helvetica, en milésimas de em.

Valor: `0.5`

#### función `estiloEscalado` (interna)

El estilo del bloque con tamaños y espacios escalados por el tema.

Firma: `(nombre: keyof typeof ESTILOS, k: number)`

#### función `reglaBajoTitulo` (interna)

Línea fina bajo un título de sección, del ancho útil.

Firma: `(acento: string | null, margen: number, yl: number) → string`

#### clase `PdfWriter`

Compone un documento por bloques y lo serializa.

La API es deliberadamente pobre —título, sección, párrafo, viñeta, nota—
porque un resumen de trayectoria no necesita más y cada primitiva de más es
una forma nueva de que dos secciones no se parezcan entre sí.

- **constructor** `inyecta: titulo: string, tema: PdfTheme`
- **title** `(texto: string) → this`
  - **Usa:** `bloques.push`
- **subtitle** `(texto: string) → this`
  - **Usa:** `bloques.push`
- **section** `(texto: string) → this`
  - **Usa:** `bloques.push`
- **paragraph** `(texto: string) → this`
  - **Usa:** `bloques.push`
- **bullet** `(texto: string) → this`
  - **Usa:** `bloques.push`
- **note** `(texto: string) → this`
  - **Usa:** `bloques.push`
- **build** `() → Buffer`
  > Serializa el documento.
  >
  > Sin compresión: los flujos van en claro. Un resumen ronda los pocos
  > kilobytes, comprimirlo ahorraría una nadería y haría el archivo imposible
  > de inspeccionar a ojo cuando algo salga raro.
  - **Llama internamente a:** `paginar`, `ensamblar`
- **lineaDeTexto** _(private)_ `(linea: string, estilo: { bold?: boolean; size: number }, x: number, y: number, acento: string | null) → string`
  > Operadores PDF de una línea de texto; `acento` la pinta del color del tema.
  - **Llama internamente a:** `escapar`
- **paginar** _(private)_ `() → string[]`
  - **Llama internamente a:** `partir`, `lineaDeTexto`
- **partir** _(private)_ `(texto: string, size: number, ancho: number) → string[]`
  > Parte un texto en líneas que quepan en el ancho dado.
  >
  > El ancho de cada carácter se estima en media eme. Helvetica varía entre
  > 0,22 y 0,83, así que la estimación se queda corta con textos de mayúsculas
  > y sobra con los de minúsculas; para un documento de párrafos, el error se
  > traduce en un margen derecho algo irregular y nunca en texto salido de la
  > página, que es lo único que importaría.
- **escapar** _(private)_ `(texto: string) → string`
  > Escapa lo que el formato trata como sintaxis dentro de una cadena.
- **ensamblar** _(private)_ `(objetos: string[]) → Buffer`
  > Cabecera, objetos, tabla de referencias cruzadas y tráiler.
  - **Llama internamente a:** `escapar`

### `api/src/trajectory/trajectory-recalculation.port.ts`

#### constante `TRAJECTORY_RECALCULATION`

Puerto de recomputacion centralizada (especificacion §109).

Un solo punto de entrada para decir «a este estudiante le cambio algo
relevante». Quien lo llama no tiene que saber que hay que recalcular ni en
que orden: esa decision vive en un sitio, y cuando aparezca la gamificacion
(§66) no habra que volver a recorrer diecisiete servicios para engancharla.

Sustituye a `AFFINITY_RECALCULATION`, que nombraba solo la mitad de lo que
hacia desde que las recomendaciones tambien dependen del calculo.

Valor: `'TRAJECTORY_RECALCULATION'`

#### enum `TrajectorySignal`

Que señal cambio, para poder explicar el recalculo y, mas adelante, decidir
que hace falta recomputar y que no (§57 enumera las que obligan).

### `api/src/trajectory/trajectory-recalculation.service.ts`

#### clase @Injectable `TrajectoryRecalculationService`

Recomputacion centralizada de la trayectoria de un estudiante (§109).

§109 pide «un mecanismo central que coordine afinidad, recomendaciones y
gamificacion cuando corresponda», y que reciba el `student_profile_id`
correcto. Esto es ese mecanismo.

Hasta el BATCH 6 no hacia falta: el unico consumidor era la afinidad, y un
coordinador con un solo coordinado es un cascaron. Desde que las
recomendaciones consumen el respaldo de V2 (§58), ya son dos, y el orden
importa: recomendar con la afinidad vieja produciria consejos que contradicen
lo que el estudiante acaba de hacer.

## Por que las recomendaciones se invalidan y no se regeneran

Regenerarlas aqui obligaria a recorrer el catalogo entero de actividades y
recursos en medio de la transaccion de quien subio un certificado. Se marcan
como no vigentes, que es barato, y la proxima consulta las vuelve a calcular
con datos frescos. Lo que el estudiante decidio -guardada, descartada- no se
toca: es suyo y sobrevive a cualquier recalculo (RN-16).

- **constructor** `inyecta: affinity: AffinityEngineService, gamification: GamificationService, recommendations ← @InjectRepository(Recommendation)`
- **requestRecalculation** _(async)_ `(studentProfileId: string, signal: TrajectorySignal = TrajectorySignal.PROFILE) → Promise<void>`
  - **Entidades:** Recommendation (update)
  - **Usa:** `affinity.requestRecalculation`, `gamification.sync`

### `api/src/trajectory/trajectory-summary.service.ts`

#### interfaz `CvOptions`

Opciones del CV (V2 §61, V3 §43): plantilla, presentación propia e ítems.

#### interfaz `CvItem`

Un ítem elegible del currículo, tal como se ofrece para marcar (V3 §43.2).

#### interfaz `TrajectoryEntry`

Una entrada de «Mi trayectoria» (V3 §42).

#### función `detalleDeDocumento` (interna)

Descripción de un documento institucional en el resumen de trayectoria.

Firma: `(kind: string, emisor: string | null | undefined, actividad: string | null | undefined) → string`

#### constante `lista` (interna)

Lo que venga como lista; cualquier otra cosa cuenta como vacía.

#### función `seccionConVinetas` (interna)

Escribe la sección con una viñeta por elemento, solo si hay elementos.

Firma: `(pdf: PdfWriter, titulo: string, items: unknown, texto: (x: any) => string) → void`

#### función `describirArea` (interna)

Un área: nombre, afinidad y respaldo, lo que haya.

Firma: `(a: any) → string`

#### función `entradaDeProyecto` (interna)

Un proyecto del portafolio, con su nivel de respaldo.

Firma: `(p: FuentesDeTrayectoria['proyectos'][number]) → TrajectoryEntry`

#### función `entradaDeInscripcion` (interna)

Una inscripción, en palabras del estado en que quedó; `null` si no cuenta en la trayectoria.

Firma: `(r: FuentesDeTrayectoria['inscripciones'][number]) → TrajectoryEntry | null`

#### función `entradaDeConstancia` (interna)

Un documento registrado por la carrera: corroborado por definición.

Firma: `(c: FuentesDeTrayectoria['constancias'][number]) → TrajectoryEntry`

#### función `armarHistorial` (interna)

El historial con el conteo por nivel y la evolución actual por área.

Firma: `(entradas: TrajectoryEntry[], areas: AffinityResult[])`

#### clase @Injectable `TrajectorySummaryService`

- **constructor** `inyecta: profiles ← @InjectRepository(StudentProfile), affinities ← @InjectRepository(AffinityResult), projects ← @InjectRepository(Project), members ← @InjectRepository(ProjectMember), registrations ← @InjectRepository(ActivityRegistration), certificates ← @InjectRepository(ExternalCertificate), constancies ← @InjectRepository(InternalConstancy), evidences ← @InjectRepository(ProjectEvidence), badges ← @InjectRepository(StudentBadge), channels ← @InjectRepository(StudentContactChannel), aiRuns ← @InjectRepository(AiAssistanceRun), validations ← @InjectRepository(ValidationRecord), feedback ← @InjectRepository(ProjectFeedback), teamMembers ← @InjectRepository(TeamMember), backedSkills: BackedSkillsService, audit: AuditService`
- **assertTextoAprobado** _(private async)_ `(opts: CvOptions) → Promise<void>`
  > V2 §61.3: un texto generado se exporta solo si su autor lo aprobó. Si la
  > presentación viene de una sugerencia, esa sugerencia tiene que ser suya,
  > de redacción del CV y aceptada.
  - **Errores:** 409 «CV_TEXT_NOT_APPROVED: Acepta la sugerencia antes de usarla en tu CV.»
  - **Entidades:** AiAssistanceRun (findOne)
- **sections** `()`
  > Las secciones disponibles, para que la pantalla no las invente.
- **fuentes** _(private async)_ `(studentProfileId: string)`
  > Todo lo que la trayectoria tiene y lo que de ello puede ir al currículo.
  - **Errores:** 404 «Perfil no encontrado.»
  - **Entidades:** StudentProfile (findOne) · Project (find) · ProjectMember (find) · ActivityRegistration (find) · ExternalCertificate (find) · InternalConstancy (find) · ValidationRecord (find)
- **respaldoPorActividad** _(private)_ `(constancias: InternalConstancy[]) → Map<string, string>`
  > V3 §44, V3.2 §28.3: lo que respalda cada actividad, en la misma línea del
  > currículo. Un certificado institucional nombra a su emisor real; si hay
  > los dos, manda el certificado.
- **eligibleItems** _(async)_ `(studentProfileId: string)`
  > V3 §43.2: por sección, los ítems que se pueden marcar y cuántos quedan fuera y por qué.
  - **Entidades:** StudentBadge (find)
  - **Usa:** `backedSkills.forProfile`
  - **Llama internamente a:** `fuentes`, `respaldoPorActividad`, `fecha`
- **elegir** _(private)_ `(seccion: TrajectorySection, items: T[], idDe: (t: T) => string, opts: CvOptions) → T[]`
  > Aplica la selección de un nivel (V3 §43.2): sin lista, todos los elegibles;
  > con lista, solo esos y en ese orden. Un id que no es elegible no se cuela
  > en silencio: se rechaza, porque el currículo no afirma lo que no puede.
  - **Errores:** 400 «CV_ITEM_NOT_ELIGIBLE: Uno de los ítems elegidos no puede ir al currículo: no existe, no es tuyo o todavía no está respaldado.»
- **validarItems** _(private)_ `(opts: CvOptions)`
  - **Errores:** 400 «CV_ITEMS_INVALID: La selección de ítems no es válida.»
- **build** _(async)_ `(studentProfileId: string, pedidas: TrajectorySection[], opts: CvOptions = {})`
  > Arma el resumen con las secciones y los ítems pedidos.
  >
  > Sin secciones, se incluyen los datos básicos y nada más: un documento vacío
  > confundiría más que ayudaría, y quien no eligió nada probablemente aún no
  > sabe qué puede elegir.
  - **Entidades:** AffinityResult (find) · ProjectEvidence (find) · StudentBadge (find) · StudentContactChannel (find)
  - **Usa:** `backedSkills.forProfile`
  - **Llama internamente a:** `assertTextoAprobado`, `validarItems`, `fuentes`, `elegir`, `respaldoPorActividad`
- **history** _(async)_ `(studentProfileId: string)`
  > El histórico completo, con el nivel de cada cosa en lenguaje natural:
  > declarado, con respaldo, corroborado, revisado o inconcluso. Incluye lo
  > que no entra al currículo, para que el estudiante sepa qué le falta.
  - **Entidades:** TeamMember (find) · ProjectFeedback (find) · AffinityResult (find)
  - **Llama internamente a:** `fuentes`
- **escribirCurriculo** _(private)_ `(pdf: PdfWriter, datos: any) → void`
  > El contenido del currículo, sección por sección; las vacías no se escriben.
  - **Llama internamente a:** `escribirEncabezado`, `escribirProyectos`, `fecha`
- **escribirEncabezado** _(private)_ `(pdf: PdfWriter, datos: any) → void`
  - **Llama internamente a:** `fecha`
- **escribirProyectos** _(private)_ `(pdf: PdfWriter, proyectos: unknown) → void`
- **buildPdf** _(async)_ `(studentProfileId: string, pedidas: TrajectorySection[], opts: CvOptions = {}) → Promise<{ filename: string; buffer: Buffer }>`
  > El mismo resumen, en PDF (§67).
  >
  > Se construye desde el mismo objeto que devuelve la vista en pantalla: si
  > fueran dos caminos, tarde o temprano el papel diría algo distinto de lo que
  > el estudiante vio antes de descargarlo.
  - **Auditoría:** `CURRICULUM_EXPORTED`
  - **Usa:** `audit.record`
  - **Llama internamente a:** `build`, `escribirCurriculo`
- **fecha** _(private)_ `(valor: string | Date) → string`

## Módulo `recommendations`

Módulo Nest `api/src/recommendations/recommendations.module.ts`:

| | |
|---|---|
| Importa | `TypeOrmModule.forFeature([ StudentProfile, AffinityResult, StudentInterest, StudentFreeInterest, StudentSkillInterest, AcademicArea, Activity, ActivityRegistration, LearningResource, Project, ProjectMember, Recommendation, ]),` |
| Controladores | `RecommendationsController` |
| Proveedores | `RecommendationsEngine, RecommendationsService` |
| Exporta | `RecommendationsService` |

### `api/src/recommendations/recommendation.rules.ts`

#### constante `RULES`

Reglas del motor de recomendaciones (§58 a §62, RF18, RN-16).

El puntaje de un elemento es un porcentaje de 0 a 100 repartido exactamente
como manda §60. Eso es un cambio de fondo respecto a la version anterior, que
sumaba puntos sueltos sin techo: dos recomendaciones de 7 y 9 puntos no
decian nada sobre cuanto encaja cada una, solo cual iba antes.

El puntaje ordena la lista y nada mas. No es una nota ni una evaluacion:
RN-15 y las condiciones de la Tabla 2.27 lo excluyen.

#### constante `RULES_VERSION`

Huella de las reglas vigentes. Si una regla cambia, cambia la huella, y una
recomendacion guardada puede distinguirse de una generada con otras reglas.

Valor: `createHash('sha256') .update(JSON.stringify(RULES)) .digest('hex') .slice(0, 16)`

#### enum `RecommendationRegime`

Que conviene recomendarle a alguien en un area, segun lo que ya tiene.

§59 distingue dos situaciones que piden cosas opuestas:

  - afinidad alta y respaldo bajo: sabe hacia donde va y todavia no puede
    demostrarlo. Necesita practica, proyectos y material con el que construir
    experiencia;
  - afinidad alta y respaldo alto: ya lo demostro. Recomendarle una
    introduccion seria hacerle perder el tiempo; lo que corresponde son
    retos, convocatorias y colaboracion.

#### constante `HANDS_ON_CATEGORIES`

Categorias de actividad con las que se construye experiencia demostrable
(§59, primer regimen).

El criterio es si de participar sale algo que pueda respaldarse despues: de
un taller o un hackathon sale un producto; de una charla, no.

Valor: `[ 'taller_academico', 'hackathon', 'reto', 'club_estudio', 'investigacion', 'responsabilidad_social', 'actividad_sociedad_cientifica', ]`

#### constante `ADVANCED_CATEGORIES`

Categorias que llevan mas lejos a quien ya tiene respaldo (§59, segundo
regimen): retos, convocatorias e investigacion.

Valor: `['hackathon', 'reto', 'convocatoria', 'investigacion']`

#### función `fitsRegime`

Si un elemento encaja con el regimen del area a la que pertenece.

Firma: `(regime: RecommendationRegime, categoryCode: string | null | undefined, resourceType: LearningResourceType | null, type: RecommendationType) → boolean`

#### constante `CATALOGUED_AS_RESOURCE_CATEGORIES`

Categorias que dejaron de tratarse como actividades (§61).

Un recurso no tiene fecha, ni cupo, ni inscripcion, ni participacion que
confirmar. Desde el BATCH 7 viven en `learning_resources`, que es el catalogo
controlado que pide §61. Estas categorias se excluyen del reparto de
actividades para no recomendar dos veces lo mismo por dos caminos.

Valor: `[ 'curso_externo_recomendado', 'recurso_de_apoyo', ]`

#### constante `OPPORTUNITY_CATEGORIES`

Categorias que el documento trata como oportunidades: llamados con plazo.

Valor: `['convocatoria', 'hackathon', 'reto']`

#### función `typeForCategory`

Firma: `(code: string | null | undefined) → RecommendationType`

#### función `typeForResource`

A que grupo de la pantalla pertenece un recurso del catalogo (§61).

Firma: `(resourceType: LearningResourceType) → RecommendationType`

#### constante `ELEMENT_TYPES`

Tipos que apuntan a un elemento concreto y no a un area o una persona.

Valor: `[ RecommendationType.ACTIVITY, RecommendationType.OPPORTUNITY, RecommendationType.EXTERNAL_COURSE, RecommendationType.RESOURCE, ]`

#### constante `ACTIVITY_BACKED_TYPES`

Tipos que apuntan a una actividad de la plataforma.

Valor: `[ RecommendationType.ACTIVITY, RecommendationType.OPPORTUNITY, ]`

#### constante `TYPE_ORDER`

Orden y nombre de los grupos, tal como los enumera RN-16.

#### constante `TYPE_LABEL`

#### constante `LEVEL_LABEL`

Valor: `{ high: 'alta', medium: 'media', low: 'baja', }`

#### constante `SUPPORT_LABEL`

Valor: `{ high: 'alto', medium: 'medio', low: 'bajo', }`

#### constante `STOPWORDS` (interna)

Palabras que no aportan coincidencia. Incluye las genericas del idioma y las
que aparecen en casi todas las actividades de la carrera: si "sistemas" o
"ingenieria" contaran, cualquier interes coincidiria con todo.

#### función `normalize`

Minusculas, sin tildes y con cualquier signo convertido en espacio.

Firma: `(text: string | null | undefined) → string`

#### función `significantTokens`

Palabras significativas de un texto, sin repetir.

Los numeros sueltos no cuentan. Un año, un codigo o un identificador que
aparezca a la vez en un interes y en el titulo de una actividad no dice nada
sobre si esa actividad le interesa a nadie, y dejarlo pasar produce
coincidencias que no se pueden explicar a quien pregunte por que se le
recomendo algo.

Firma: `(text: string, minLength: number) → string[]`

#### función `containsTerm`

Coincidencia por palabra completa, nunca por fragmento de palabra.

Firma: `(normalizedHaystack: string, normalizedTerm: string) → boolean`

#### función `matchesDeclaredTerm`

Un termino declarado por el estudiante coincide con un texto si aparece la
frase completa, o si aparece alguna de sus palabras significativas.

Firma: `(normalizedHaystack: string, declared: string, minTokenLength: number) → boolean`

### `api/src/recommendations/recommendations.engine.ts`

#### constante `REGISTRABLE_STATUSES` (interna)

Estados de actividad que admiten inscripcion, igual que en ActivitiesService.

Valor: `[ActivityStatus.PUBLISHED, ActivityStatus.OPEN]`

#### interfaz `Produced` (interna)

Una recomendacion calculada, antes de guardarse.

#### interfaz `AffinityInfo` (interna)

Lo que el motor de afinidad V2 dice de un area (§49).

Los dos puntajes viajan juntos porque §59 necesita los dos a la vez: la misma
afinidad pide cosas opuestas segun se pueda o no demostrar.

#### interfaz `Contexto` (interna)

Lo que el motor necesita saber del estudiante para comparar (§58).

#### tipo `TecnologiaUtil` (interna)

Motor de recomendaciones academicas (§58 a §62, RF18, RN-16).

§58 es explicito en que **no debe operar como motor aislado**: consume la
afinidad, el nivel de respaldo, los intereses, las areas de mejora, las
actividades abiertas, el catalogo de recursos y la disponibilidad declarada.

Sigue el flujo de la Tabla 2.27 -obtener el perfil, compararlo con lo
disponible, identificar lo relacionado y organizarlo por tipo- y cada
recomendacion responde las cuatro preguntas de §92: que se recomienda, por
que, que area se relaciona y que senal la origino.

Lo que el estudiante decidio (guardar o descartar) se conserva entre
calculos: el motor actualiza el contenido de una recomendacion existente,
nunca su estado (RN-16).

#### función `areasFuertesPorCompanero` (interna)

Las áreas más fuertes de cada compañero (las primeras `topAreas` por puntaje).

Firma: `(filas: AffinityResult[]) → Map<string, AffinityResult[]>`

#### función `tecnologiasUtiles` (interna)

Tecnologías respaldadas del compañero en áreas que le importan al estudiante y que él no tiene.

Firma: `(porCompanero: Map<string, TecnologiaUtil[]>, areasQueImportan: Set<string>, yaTengo: Set<string>) → Map<string, TecnologiaUtil[]>`

#### función `motivoDeDisponibilidad` (interna)

4. Disponibilidad declarada: suma solo si busca equipo o escucha propuestas.

Firma: `(disponibilidad: AvailabilityStatus) → RecommendationReason | null`

#### función `tarjetaDeCompanero` (interna)

La tarjeta del compañero sugerido, ordenada por cercanía de semestre y nombre.

Firma: `(ctx: Contexto, peer: Companero, m: MotivosDeCompanero, score: number) → Produced`

#### función `descripcionDisponibles` (interna)

«Hay N actividades… disponibles» o que no hay, para la tarjeta de un área por fortalecer.

Firma: `(count: number) → string`

#### función `hayCupo` (interna)

Sin plazas confirmables no tiene sentido recomendarla. La API cuenta el cupo
sobre participaciones confirmadas, y aquí se usa el mismo criterio.

Firma: `(a: Activity, confirmadas: Map<string, number>) → boolean`

#### función `esDeSuSemestre` (interna)

V2 §54 · filtro duro de semestre: una actividad dirigida a otros semestres no se recomienda.

Firma: `(a: Activity, semestre: number | null | undefined) → boolean`

#### clase @Injectable `RecommendationsEngine`

- **constructor** `inyecta: dataSource: DataSource, profiles ← @InjectRepository(StudentProfile), affinities ← @InjectRepository(AffinityResult), preferred ← @InjectRepository(StudentInterest), freeInterests ← @InjectRepository(StudentFreeInterest), skillInterests ← @InjectRepository(StudentSkillInterest), backedSkills: BackedSkillsService, areas ← @InjectRepository(AcademicArea), activities ← @InjectRepository(Activity), registrations ← @InjectRepository(ActivityRegistration), resources ← @InjectRepository(LearningResource), projects ← @InjectRepository(Project), members ← @InjectRepository(ProjectMember), decided ← @InjectRepository(Recommendation)`
- **generate** _(async)_ `(profileId: string) → Promise<GenerationResult>`
  - **Errores:** 404 «Perfil no encontrado.»
  - **Entidades:** StudentProfile (findOne) · AffinityResult (find) · StudentInterest (find) · StudentFreeInterest (find) · StudentSkillInterest (find) · AcademicArea (find) · Recommendation (find)
  - **Llama internamente a:** `persist`, `activityCandidates`, `resourceCandidates`, `strengtheningCandidates`, `teammateCandidates`, `limitByType`
- **scoreElement** _(private)_ `(ctx: Contexto, areaId: string | null, haystack: string, contexto: { factor: number; label: string | null }, elementSkillIds: string[] = [], type: Recommendat…) → { score: number; reasons: RecommendationReason[] }`
  > Puntua un elemento segun el reparto de §60, sobre 100.
  >
  > Cada componente devuelve ademas su motivo legible, porque §60 cierra con
  > «mostrar siempre la razon» y §92 exige que la recomendacion diga que senal
  > la origino. Un elemento sin ningun motivo no se recomienda: seria un enlace
  > puesto ahi porque si.
  - **Llama internamente a:** `redondear`, `puntuarIntereses`, `puntuarTecnologias`
- **puntuarIntereses** _(private)_ `(ctx: Contexto, areaId: string | null, name: string | undefined, haystack: string, interes: (code: RecommendationReasonCode, label: string, factor: number) =>…) → void`
  > 40 %: el área preferida (según su prioridad) y los intereses escritos con palabras propias.
- **puntuarTecnologias** _(private)_ `(ctx: Contexto, haystack: string, suyas: Set<string>, tecnologia: (code: RecommendationReasonCode, label: string, factor: number) => void) → void`
  > 15 %: tecnologías de interés y de mejora, por id del elemento o por nombre en su texto.
- **applyRegime** _(private)_ `(_ctx: Contexto, _areaId: string | null, _categoryCode: string | null, _resourceType: LearningResourceType | null, _type: RecommendationType, _reasons: Recomm…) → number`
  > §59 · Refuerzo por regimen, y su explicacion.
  >
  > El refuerzo no penaliza: un elemento que no encaja simplemente no lo
  > recibe. Nada desaparece de la lista por esto, solo cambia el orden.
- **mejorAreaDeActividad** _(private)_ `(ctx: Contexto, a: Activity, haystack: string, contexto: { factor: number; label: string | null }, type: RecommendationType) → { score: number; reasons: RecommendationReason[]; areaId: string | null }`
  > V3 §12.1: una oportunidad puede tocar varias áreas; cuenta la que mejor
  > encaja con el estudiante (la primera, si empatan).
  - **Llama internamente a:** `scoreElement`
- **activityCandidates** _(private async)_ `(profileId: string, ctx: Contexto) → Promise<{ elements: Produced[]; availableByArea: Map<string, number> }>`
  - **Entidades:** Activity (find) · ActivityRegistration (find)
  - **Llama internamente a:** `confirmedCounts`, `activityContext`, `mejorAreaDeActividad`, `applyRegime`
- **activityContext** _(private)_ `(ctx: Contexto, a: Activity) → { factor: number; label: string | null }`
  > §60 · El 10 % de disponibilidad y contexto, para una actividad.
  >
  > Todo lo que entra aqui es comprobable: si ocurre pronto, si va dirigida a
  > su semestre, si la modalidad coincide con como dijo que prefiere colaborar
  > y si declaro estar disponible. Nada de suposiciones sobre la persona.
  - **Llama internamente a:** `formatDate`, `modalityMatches`
- **modalityMatches** _(private)_ `(modality: ActivityModality, modos: CollaborationMode[]) → boolean`
  > La modalidad hibrida encaja con cualquiera; el resto, con la suya.
- **resourceCandidates** _(private async)_ `(ctx: Contexto) → Promise<Produced[]>`
  > Recursos del catalogo que encajan con el perfil.
  >
  > Todos salen de `learning_resources`, que es el catalogo que §61 exige. No
  > se consulta Internet ni se construye ninguna URL: lo que se recomienda es
  > lo que alguien de la carrera decidio incluir, y los retirados no entran.
  - **Entidades:** LearningResource (find)
  - **Llama internamente a:** `resourceContextFactor`, `scoreElement`, `applyRegime`
- **resourceContextFactor** _(private)_ `(ctx: Contexto, _resource: LearningResource, porHabilidad: boolean) → number`
  > Un recurso no tiene fecha ni semestre, asi que su contexto es mas simple:
  > pesa la coincidencia de habilidad y, si acaso, la disponibilidad declarada.
- **motivosParaFortalecer** _(private)_ `(ctx: Contexto, areaId: string, name: string, info: Contexto['affinityByArea'] extends Map<string, infer V> ? V | undefined : never, respaldoBajo: boolean) → RecommendationReason[]`
  > Por qué conviene fortalecer el área: lo declarado, la poca trayectoria y el respaldo bajo.
- **strengtheningCandidates** _(private)_ `(ctx: Contexto, availableByArea: Map<string, number>) → Produced[]`
  > Un area se recomienda para fortalecer cuando al estudiante le importa -la
  > declaro como area de mejora o de preferencia- y todavia no tiene
  > trayectoria en ella, o la tiene sin respaldo.
  >
  > §59 lo pide expresamente para las areas de mejora, y anade la condicion que
  > faltaba: un area con afinidad pero respaldo bajo tambien hay que
  > fortalecerla, aunque el puntaje de afinidad se vea bien.
  - **Llama internamente a:** `motivosParaFortalecer`, `sum`
- **motivosDeCompanero** _(private)_ `(ctx: Contexto, yo: { strongAreas: Set<string>; wantsToGrow: Set<string>; miPuntaje: Map<string, number> }, rows: AffinityResult[], tecnologias: TecnologiaUtil[]) → MotivosDeCompanero`
  > §62: motivos de las tres primeras prioridades, en orden: 1. habilidades
  > faltantes, 2. respaldo relacionado y 3. afinidad contextual (áreas que
  > comparten o donde el compañero puede aportar).
- **teammateCandidates** _(private async)_ `(ctx: Contexto) → Promise<Produced[]>`
  > Companeros que pueden aportar lo que al estudiante le falta.
  >
  > §62 fija el orden de prioridad y este metodo lo respeta: primero las
  > habilidades faltantes, despues el respaldo relacionado, luego la afinidad
  > contextual y la disponibilidad. Un equipo se forma por lo que le falta, no
  > por lo que ya tiene repetido.
  >
  > Privacidad: solo participan estudiantes con cuenta activa que aceptaron
  > aparecer en sugerencias. De cada companero se guarda su nombre, su semestre
  > y las areas que justifican la sugerencia; nunca su correo, sus puntajes ni
  > sus proyectos.
  - **Entidades:** AffinityResult (find)
  - **Usa:** `backedSkills.forProfiles`, `backedSkills.forProfile`
  - **Llama internamente a:** `currentTeammates`, `motivosDeCompanero`, `sum`
- **currentTeammates** _(private async)_ `(profile: StudentProfile) → Promise<Set<string>>`
  > Usuarios que ya comparten un proyecto con el estudiante.
  - **Entidades:** Project (find) · ProjectMember (find)
- **limitByType** _(private)_ `(items: Produced[]) → Produced[]`
- **persist** _(private async)_ `(profileId: string, produced: Produced[], generatedAt: Date) → Promise<void>`
  > Guarda el calculo en una transaccion.
  >
  >  - Lo producido se inserta o actualiza. En una recomendacion existente se
  >    actualiza el contenido, NUNCA el estado: guardar o descartar es decision
  >    del estudiante y sobrevive a cualquier recalculo.
  >  - Lo que ya no se produce deja de estar vigente, sin perder su estado.
  >  - Una recomendacion que deja de estar vigente sin que el estudiante la
  >    haya abierto ni decidido nada se elimina: no hay nada que conservar.
  - **Concurrencia:** transacción, ON CONFLICT (idempotente)
  - **Usa:** `dataSource.transaction`
- **confirmedCounts** _(private async)_ `(activityIds: string[]) → Promise<Map<string, number>>`
- **sum** _(private)_ `(reasons: RecommendationReason[]) → number`
  - **Llama internamente a:** `redondear`
- **redondear** _(private)_ `(n: number) → number`
- **formatDate** _(private)_ `(date: Date) → string`

### `api/src/recommendations/recommendations.service.ts`

#### clase @Injectable `RecommendationsService`

Consulta de recomendaciones y decisiones del estudiante (RF18, RN-16).

Solo el estudiante consulta sus recomendaciones: el actor de RF18 y de la
Tabla 2.27 es el Estudiante. Una recomendacion ajena responde 404, no 403,
para no revelar siquiera que existe.

- **constructor** `inyecta: engine: RecommendationsEngine, audit: AuditService, profiles ← @InjectRepository(StudentProfile), recommendations ← @InjectRepository(Recommendation), activities ← @InjectRepository(Activity), resources ← @InjectRepository(LearningResource)`
- **getMine** _(async)_ `(userId: string)`
  > Tabla 2.27, flujo basico: al acceder a la pantalla el sistema obtiene el
  > perfil, lo compara con los elementos disponibles y muestra lo que coincide.
  > Por eso cada consulta genera de nuevo: una actividad en la que el
  > estudiante se acaba de inscribir no debe seguir recomendandose.
  - **Entidades:** Recommendation (count, find)
  - **Usa:** `engine.generate`
  - **Llama internamente a:** `resolveProfileId`, `emptyByType`, `toView`
- **getOne** _(async)_ `(userId: string, id: string)`
  > Tabla 2.27, paso 7: el estudiante accede al detalle del elemento que le
  > interesa. Abrir el detalle es lo que el diagrama de clases llama
  > markAsViewed().
  - **Entidades:** Recommendation (save)
  - **Llama internamente a:** `resolveProfileId`, `findOwn`, `toView`, `detailFor`
- **decide** _(async)_ `(userId: string, id: string, status: RecommendationStatus)`
  > RN-16: el estudiante conserva la decision sobre cada recomendacion.
  - **Entidades:** Recommendation (save)
  - **Auditoría:** `RECOMMENDATION_DISMISSED`
  - **Usa:** `audit.record`, `engine.generate`
  - **Llama internamente a:** `resolveProfileId`, `findOwn`, `toView`
- **history** _(async)_ `(userId: string, status: RecommendationStatus)`
  > Recomendaciones guardadas o descartadas, vigentes o no.
  - **Entidades:** Recommendation (find)
  - **Llama internamente a:** `resolveProfileId`, `toView`
- **getRules** `()`
  > Las reglas con que se genera cada recomendacion, de solo lectura.
  >
  > §60 reparte el ranking en porcentajes y §59 anade el refuerzo por regimen.
  > Se publican los dos: un estudiante que ve «43 de 100» tiene derecho a saber
  > de donde sale ese 43, igual que con la afinidad.
- **detailFor** _(private async)_ `(profileId: string, r: Recommendation)`
  - **Entidades:** Activity (findOne) · LearningResource (findOne) · Recommendation (find) · StudentProfile (findOne)
- **toView** _(private)_ `(r: Recommendation)`
- **findOwn** _(private async)_ `(profileId: string, id: string) → Promise<Recommendation>`
  - **Errores:** 404 «Recomendación no encontrada.»
  - **Entidades:** Recommendation (findOne)
- **resolveProfileId** _(private async)_ `(userId: string) → Promise<string>`
  - **Errores:** 404 «Aún no has creado tu perfil estudiantil.»
  - **Entidades:** StudentProfile (findOne)
- **emptyByType** _(private)_ `() → Record<RecommendationType, number>`

