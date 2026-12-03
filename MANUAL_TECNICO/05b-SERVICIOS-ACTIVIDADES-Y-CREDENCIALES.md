# Parte 5b · Servicios: actividades, constancias, credenciales externas y motor de validación

Generado de los archivos de cada módulo de `api/src` (excepto controladores, DTO y entidades, que están en las Partes 1 a 3). Por cada archivo: su propósito, y por cada clase o función, **su documentación tal como está en el código**, la firma y la visibilidad. Las dependencias que recibe cada servicio salen de su constructor (inyección de NestJS).

## Módulo `activities`

Módulo Nest `api/src/activities/activities.module.ts`:

| | |
|---|---|
| Importa | `TypeOrmModule.forFeature([ Activity, ActivityRegistration, StudentProfile, AcademicArea, ActivityCategory, ActivitySkill, ActivityArea, InternalConstancy, Skill, ActivityReview, ActivityGamificationRule, GamificationCriterion, ExternalCertificate, ExternalOpportunityValidationReference, ActivityResponsible, ActivityContact, ]), TrajectoryModule, AccessModule, StorageModule, CertificadoGeneralModule,` |
| Controladores | `ActivitiesController` |
| Proveedores | `ActivitiesService, CredentialEligibilityService, ActivityLifecycleWorker` |
| Exporta | `ActivitiesService, CredentialEligibilityService` |

### `api/src/activities/activities.service.ts`

#### constante `REGISTRABLE_STATUSES` (interna)

Estados en los que un estudiante puede manifestar interes o inscribirse.

Valor: `REGISTRABLE_ACTIVITY_STATUSES`

#### constante `OWNER_ROLE_BY_TYPE` (interna)

Quien responde por cada tipo de actividad a nivel de carrera (§22):
  - Academica       -> Director de carrera
  - Extracurricular -> Sociedad cientifica

El docente tambien gestiona academicas, pero no por rol sino por
alcance: solo las que caen dentro de sus semestres habilitados. Esa
distincion vive en `canManage`, porque depende de la actividad concreta
y no puede resolverse con una tabla.

Valor: `{ [ActivityType.ACADEMICA]: RolNombre.CAREER_DIRECTOR, [ActivityType.EXTRACURRICULAR]: RolNombre.SCIENTIFIC_SOCIETY, }`

#### constante `toLocalDate` (interna)

Convierte el valor del filtro a una fecha local.

Ojo: JavaScript parsea "2026-09-12" como medianoche UTC, no local. En una
zona con desfase negativo eso cae en el dia anterior y el rango se corre un
dia. Por eso una fecha sin hora se construye componente a componente.

#### constante `startOfDay` (interna)

Inicio del dia local de una fecha ISO o yyyy-mm-dd.

#### constante `endOfDay` (interna)

Fin del dia local, para que el limite "hasta" incluya toda la jornada.

#### constante `listaSemestres` (interna)

«1.º, 3.º, 5.º»: semestres listos para un mensaje.

#### función `eventoDeDecision` (interna)

Evento de auditoría de la decisión del responsable sobre una participación.

Firma: `(status: RegistrationStatus, externa: boolean)`

- **Auditoría:** `EXTERNAL_OPPORTUNITY_ACCEPTED`, `REGISTRATION_ADMITTED`, `REGISTRATION_REJECTED`, `PARTICIPATION_CONFIRMED`

#### constante `REVISION_DE_DIRECCION` (interna)

V7.1 §4.1: estados de revisión en los que una propuesta ajena es solo lectura para Administración.

Valor: `[ ActivityReviewStatus.PENDING, ActivityReviewStatus.OBSERVED, ActivityReviewStatus.REJECTED, ]`

#### función `vistaEstudiante` (interna)

Lo que un estudiante recibe de una actividad (V2 §80, minimización).

El listado completo arrastraba la entidad del creador —con su correo, rol y
estado— y los datos internos de la revisión de Dirección (comentario, quién
y cuándo). Nada de eso le sirve para inscribirse y no es suyo de ver; además
duplicaba el peso de la respuesta.

Firma: `(actividad: T)`

#### interfaz `Asignacion` (interna)

V6 §3.2: un responsable y los semestres de la audiencia que cubre.

#### función `filtroDeFechas` (interna)

Rango de fechas (RF8). Una actividad sin fecha declarada queda fuera cuando
se filtra por fecha: no hay forma de ubicarla en el rango.

Firma: `(fromDate: QueryActivitiesDto['fromDate'], toDate: QueryActivitiesDto['toDate'])`

#### función `revisarFechas` (interna)

Inicio y fin presentes, y el fin después del inicio.

Firma: `(activity: Activity, poner: PonerError) → void`

#### función `revisarModalidad` (interna)

V5-11 (§5.4): la modalidad se valida igual en internas y externas. En una
externa virtual, el enlace oficial del proveedor sirve de enlace de acceso
(un curso asíncrono no tiene «reunión»), pero alguno tiene que haber.

Firma: `(activity: Activity, poner: PonerError) → void`

#### función `assertPuedeDecidirAdmision` (interna)

Admitir o rechazar es una decisión sobre la solicitud, no sobre la
asistencia: no se toma después de registrarla, ni con el acta cerrada.

Firma: `(activity: Activity, anterior: RegistrationStatus, yaAsistencia: boolean, status: RegistrationStatus, reason: string | undefined) → void`

- **Errores:** 409 «ATTENDANCE_LOCKED» · 409 «ADMISSION_AFTER_ATTENDANCE» · 409 «NO_PENDING_REQUEST» · 400 «REJECTION_REASON_REQUIRED»

#### función `avisoDeDecision` (interna)

V3 §33 y V5 §6: cada aviso dice lo que pasó. Admitir no es asistir.

Firma: `(activity: Activity, saved: ActivityRegistration, status: RegistrationStatus, externa: boolean) → { kind: string; title: string; body: string } | undefined`

- **Notificaciones:** `PARTICIPATION_CONFIRMED`, `ACTIVITY_REGISTRATION_ACCEPTED`, `ACTIVITY_REGISTRATION_REJECTED`

#### función `aplicarCamposDeEdicion` (interna)

Los campos sin reglas propias: se copian tal cual llegan.

Firma: `(activity: Activity, dto: UpdateActivityDto) → void`

#### función `aplicarAgendaDeEdicion` (interna)

Fecha, lugar, cupo, etiquetas, requisitos, modo de inscripción y fin.

Firma: `(activity: Activity, dto: UpdateActivityDto) → void`

#### función `mensajeDeResponsableInvalido` (interna)

Por qué no vale el responsable pedido, según quién asigna y el tipo (§17).

Firma: `(rol: RolNombre, type: ActivityType) → string`

#### clase @Injectable `ActivitiesService`

- **constructor** `inyecta: activities ← @InjectRepository(Activity), registrations ← @InjectRepository(ActivityRegistration), profiles ← @InjectRepository(StudentProfile), areas ← @InjectRepository(AcademicArea), categories ← @InjectRepository(ActivityCategory), activitySkills ← @InjectRepository(ActivitySkill), activityAreas ← @InjectRepository(ActivityArea), constancies ← @InjectRepository(InternalConstancy), skills ← @InjectRepository(Skill), trajectory ← @Inject(TRAJECTORY_RECALCULATION), teacherScope: TeacherScopeService, audit: AuditService, reviews ← @InjectRepository(ActivityReview), rules ← @InjectRepository(ActivityGamificationRule), criteria ← @InjectRepository(GamificationCriterion), config: ConfigService, references ← @InjectRepository(ExternalOpportunityValidationReference), eligibility: CredentialEligibilityService, certificadoGeneral: CertificadoGeneralService, uploads: UploadsService, notifications ← @Inject(NOTIFICATION_EMITTER)`
- **requiereRevision** _(private)_ `(role: RolNombre) → boolean`
  > Docente, Sociedad (y Administración) proponen; Dirección decide (§27.3–§27.5).
- **politicaResultado** _(private)_ `(dto: { outcomePolicy?: ActivityOutcomePolicy; internalConstancyEnabled?: boolean; credentialExpected?: boolean }, origen: ActivityOrigin, actual: ActivityOut…) → ActivityOutcomePolicy`
  > Política de resultado (V3 §14). Acepta `outcomePolicy` o, por
  > compatibilidad, `internalConstancyEnabled` / `credentialExpected`.
  > Una externa no emite constancia interna: su resultado es la credencial del
  > proveedor.
  - **Errores:** 400 · 400 «CONSTANCY_ISSUANCE_DISABLED»
- **aplicarPolitica** _(private)_ `(activity: Activity, politica: ActivityOutcomePolicy) → void`
  > Lleva la política a las columnas que la reflejan.
- **llevaDatosDeProveedor** _(private)_ `(activity: Activity) → boolean`
  > Datos de proveedor: los lleva una externa o una interna que conduce a una credencial (§14.2).
- **sincronizarConstancia** _(private async)_ `(activity: Activity, registration: ActivityRegistration, confirmerId: string) → Promise<void>`
  > Constancia de una participación (V3 §14.1, ajustado por V5 §1.2 y §7).
  >
  > Afinia ya no emite constancias: la asistencia confirmada es el registro.
  > Lo que se conserva es la historia de las que ya existían: si se corrige
  > la asistencia, la constancia queda revocada (no se borra); si se vuelve a
  > confirmar, esa misma constancia vuelve a estar vigente. Nunca se crea una
  > nueva.
  - **Entidades:** InternalConstancy (findOne, save)
- **areasPedidas** _(private)_ `(dto: { areaIds?: string[]; areaId?: string | null }) → string[] | undefined`
  > Áreas pedidas: `areaIds` (V3) o el `areaId` de siempre.
- **rolesResponsables** _(private)_ `(asigna: RolNombre, type: ActivityType) → RolNombre[]`
  > Roles que pueden ser responsables según quién asigna y el tipo (§17).
- **resolverResponsables** _(private async)_ `(user: AuthenticatedUser, type: ActivityType, dto: { responsibleUserIds?: string[]; responsibleUserId?: string; responsibleAssignments?: { userId: string }[] …) → Promise<string[]>`
  > Responsables de una actividad (V3.2 §17). El primero es el principal y
  > queda también en `responsible_user_id`.
  >
  > - Docente: él mismo; suma contactos, no responsables.
  > - Sociedad: él mismo o integrantes activos de Sociedad.
  > - Dirección: docentes, Sociedad o Dirección (él mismo por omisión).
  > - Administración: tiene que indicarlo, según el tipo.
  - **Errores:** 400
  - **Entidades:** User (find)
  - **Llama internamente a:** `rolesResponsables`
- **resolverContactos** _(private async)_ `(user: AuthenticatedUser, ids: string[] | undefined) → Promise<string[] | undefined>`
  > Contactos visibles para el estudiante (V3.2 §16). Personal activo de la
  > carrera; un estudiante solo si lo asigna un docente y está en su alcance.
  > Ese estudiante es solo un contacto: no gestiona nada.
  - **Errores:** 400
  - **Entidades:** StudentProfile (findOne) · User (find)
  - **Usa:** `teacherScope.allowedSemesters`
- **replaceResponsables** _(private async)_ `(activityId: string, asignaciones: Asignacion[], m: EntityManager) → Promise<void>`
- **resolverAsignaciones** _(private async)_ `(responsables: string[], audiencia: number[] | null, pedidas?: { userId: string; semesters: number[] }[], previas?: Map<string, number[]>, audienciaAnterior?:…) → Promise<Asignacion[]>`
  > V6 §3.2: qué semestres de la audiencia cubre cada responsable.
  >
  > - Un docente, solo dentro de su alcance: pedirle un semestre ajeno es 403
  >   (`RESPONSIBLE_SCOPE_EXCEEDED`), también si la petición se fabrica a mano.
  > - Sin asignación explícita, el docente conserva la que tenía (recortada a
  >   la audiencia) y suma los semestres nuevos de la audiencia que sí cubre;
  >   si es nuevo, la intersección de su alcance y la audiencia.
  > - Dirección, Sociedad o Administración: lista vacía = cubre toda la
  >   audiencia. Compartir la actividad no extiende el alcance de un docente.
  - **Entidades:** User (find)
  - **Llama internamente a:** `validarAsignacionPedida`, `asignacionPorDefecto`
- **validarAsignacionPedida** _(private async)_ `(userId: string, nombre: string, pedida: number[], docente: boolean, enAudiencia: (s: number) => boolean) → Promise<number[]>`
  > Semestres pedidos para un responsable: dentro de la audiencia y, si es docente, de su alcance.
  - **Errores:** 400 «ASSIGNMENT_OUTSIDE_AUDIENCE» · 403 «RESPONSIBLE_SCOPE_EXCEEDED»
  - **Usa:** `teacherScope.allowedSemesters`
- **asignacionPorDefecto** _(private async)_ `(userId: string, audiencia: number[] | null, enAudiencia: (s: number) => boolean, previa: number[] | undefined, audienciaAnterior?: number[] | null) → Promise<number[]>`
  > Sin asignación explícita, el docente conserva la que tenía (recortada a la
  > audiencia) y suma los semestres nuevos de la audiencia que cubre; si es
  > nuevo, la intersección de su alcance y la audiencia.
  - **Usa:** `teacherScope.allowedSemesters`
- **assertCoberturaAsignada** _(private)_ `(activity: Activity, asignaciones: Asignacion[]) → void`
  > V6 §3.2 (regla 3): cada semestre de la audiencia tiene al menos un
  > responsable asignado a ese semestre. Vale para académicas,
  > extracurriculares y externas, al publicar y en cada cambio de una
  > actividad que ya no es borrador. Una actividad «de toda la carrera» con
  > solo docentes necesita a Dirección o a la Sociedad.
  - **Errores:** 400 «ACTIVITY_SCOPE_NOT_COVERED»
- **semestresQueOpera** _(private async)_ `(user: AuthenticatedUser, activity: Activity) → Promise<number[] | null>`
  > V6 §3.2 (regla 9): semestres de los estudiantes que un docente opera en
  > esta actividad. `null` = sin límite (Dirección, Sociedad, Administración).
  - **Entidades:** ActivityResponsible (findOne)
  - **Usa:** `teacherScope.allowedSemesters`
- **replaceContactos** _(private async)_ `(activityId: string, ids: string[], m: EntityManager) → Promise<void>`
- **esResponsable** _(private async)_ `(activityId: string, userId: string) → Promise<boolean>`
  > ¿Es uno de los responsables de la actividad? (V3.2 §16)
  - **Entidades:** ActivityResponsible (exists)
- **derivarPalabrasClave** _(private async)_ `(activityId: string, m: EntityManager) → Promise<void>`
  > V3.2 §20: términos de búsqueda derivados de áreas (nombre y etiquetas) y
  > habilidades (nombre y alias). Se recalculan al guardar; nadie los escribe.
  - **SQL sobre:** `activities`, `activity_areas`, `academic_areas`, `activity_skills`, `skills`
- **normalizarModalidad** _(private)_ `(activity: Activity) → void`
  > V3.2 §18.1: virtual no muestra aula; presencial no lleva enlace de reunión.
- **assertImagen** _(private async)_ `(user: AuthenticatedUser, imageFileId: string | null | undefined, campo: 'imageFileId' | 'imageFileIds' = 'imageFileId') → Promise<void>`
  > V3.2 §18.3: la imagen es un archivo de imagen que subió quien la pone.
  - **Errores:** 400
  - **Entidades:** StoredFileRecord (findOne)
- **resolverImagenes** _(private async)_ `(user: AuthenticatedUser, dto: { imageFileIds?: string[]; imageFileId?: string | null }, actuales: string[], portadaActual: string | null) → Promise<string[] | undefined>`
  > V4.1 A41-006 (A.5): la lista final de imágenes, en orden (la primera es la
  > portada). Solo se validan las que se agregan: quien edita una actividad
  > ajena conserva las imágenes que subió otra persona. Un cliente anterior
  > que solo conoce `imageFileId` cambia o quita la portada sin perder el resto.
  > `undefined` si el pedido no toca las imágenes.
  - **Errores:** 400
  - **Llama internamente a:** `assertImagen`
- **imagenesDe** _(private async)_ `(activityId: string) → Promise<string[]>`
  - **Entidades:** ActivityImage (find)
- **replaceImagenes** _(private async)_ `(activityId: string, ids: string[], m: EntityManager) → Promise<void>`
- **creadaPorAutoridad** _(private async)_ `(activity: Activity) → Promise<boolean>`
  > V4.1 A41-008/009 (§4.2–§4.4): ¿la creó una autoridad (Dirección o Administración)?
  - **Entidades:** User (findOne)
- **assertSoloOperacion** _(private async)_ `(user: AuthenticatedUser, activity: Activity, dto: UpdateActivityDto) → Promise<void>`
  > V4.1 A41-009 (§4.4, §20): quien fue asignado responsable por una
  > autoridad opera la actividad (abrir o cerrar inscripciones, finalizar,
  > gestionar participantes y asistencia) pero no cambia su contenido, no la
  > cancela ni la devuelve a borrador. El contenido lo ajusta quien la creó o
  > Dirección.
  - **Errores:** 403 «ACTIVITY_RESPONSIBLE_OPERATION_ONLY: Como responsable asignado gestionas la operación (inscripciones, asistencia, abrir o cerrar). '
       »
  - **Llama internamente a:** `creadaPorAutoridad`
- **toleranciaInicioMin** _(private)_ `() → number`
  > V5 §5.5: tolerancia, en minutos, al comparar el inicio con «ahora».
- **ventanaAsistenciaDias** _(private)_ `() → number`
  > V5 ND-06: días después del fin para regularizar la asistencia.
- **assertInicioFuturo** _(private)_ `(activity: Activity) → void`
  > V4.1 A41-010 (§4.6, 23.5): una actividad nueva no se publica con un inicio
  > que ya pasó. V5 §5.5 (B04): se compara al minuto con tolerancia acotada,
  > porque la interfaz elige la hora al minuto y el servidor mide milisegundos.
  - **Errores:** 400 «ACTIVITY_START_IN_PAST»
  - **Llama internamente a:** `toleranciaInicioMin`
- **deleteDraft** _(async)_ `(user: AuthenticatedUser, id: string) → Promise<void>`
  > V5-06 (§5.6, B07): borrar un borrador. Solo un DRAFT que nunca se envió
  > ni se publicó, de quien lo creó (o Administración, auditado), y sin
  > historia: inscripciones, revisiones, constancias, credenciales,
  > evidencias o necesidades de equipo. Se va con su propia configuración
  > (áreas, tecnologías, responsables, contactos, imágenes y reglas). Lo
  > publicado nunca se borra: se cancela con motivo.
  - **Errores:** 403 «Solo quien creó el borrador puede borrarlo.» · 409 «ACTIVITY_NOT_DELETABLE: Solo se borra un borrador que nunca se envió ni se publicó. Una actividad publicada se cancela con un motivo.» · 409 «ACTIVITY_HAS_HISTORY: Este borrador ya tiene historia (inscripciones, revisiones o documentos): no se borra. Puedes dejarlo como está o canc»
  - **Entidades:** Activity (delete)
  - **SQL sobre:** `activity_registrations`, `activity_reviews`, `internal_constancies`, `external_certificates`, `project_evidences`, `team_needs`
  - **Concurrencia:** transacción
  - **Auditoría:** `ACTIVITY_DRAFT_DELETED`
  - **Usa:** `audit.record`
  - **Llama internamente a:** `findOne`
- **duplicate** _(async)_ `(user: AuthenticatedUser, id: string) → Promise<Activity & { duplicateNotice?: string }>`
  - **Entidades:** Activity (update) · ActivityResponsible (update)
  - **Auditoría:** `ACTIVITY_DUPLICATED`
  - **Usa:** `teacherScope.allowedSemesters`, `audit.record`
  - **Llama internamente a:** `findOne`, `assertCanManage`, `create`
- **assertSemestresDelDocente** _(private)_ `(user: AuthenticatedUser, activity: Activity) → void`
  > V6 §3.5: un docente no envía a revisión ni publica una actividad sin
  > semestres (sería «toda la carrera», que no le corresponde).
  - **Errores:** 400 «SEMESTERS_REQUIRED»
- **assertCompleta** _(private)_ `(activity: Activity, areaIds: string[], _skillIds: string[], responsables?: number) → void`
  > V3.2 §18, §19, §21.1: un borrador puede estar incompleto; lo que se
  > publica o se envía a revisión, no. Errores por campo (§6.4).
  - **Errores:** 400 «Completa estos datos antes de publicar o enviar a revisión.»
- **avanzarCicloDeVida** _(async)_ `() → Promise<{ cerradas: number; finalizadas: number }>`
  > V3.2 §21.4–§21.5: cierre y fin automáticos. Lo que ya empezó deja de
  > aceptar inscripciones (CLOSED); lo que ya terminó queda FINISHED, y si
  > espera una credencial se avisa a quienes pueden acreditarla. Lo llama el
  > trabajador de ciclo de vida.
  - **Entidades:** Activity (query, update) · ActivityRegistration (find)
  - **SQL sobre:** `activities`
  - **Concurrencia:** transacción
  - **Auditoría:** `ACTIVITY_STATUS_CHANGED`
  - **Usa:** `audit.record`, `eligibility.announce`, `certificadoGeneral.entregarSiCorresponde`
  - **Llama internamente a:** `findOne`
- **candidatos** _(async)_ `(user: AuthenticatedUser, tipo: 'responsible' | 'contact', type: ActivityType, q?: string) → Promise<{ id: string; firstName: string; lastName: string; role: string; email: string; semesters?: number[] }[]>`
  > V3.2 §6.3, §17: candidatos para los combobox de responsables y contactos,
  > con búsqueda y acotados (20). Solo lo que quien pregunta podría asignar.
  - **Entidades:** User (createQueryBuilder)
  - **Usa:** `teacherScope.allowedSemesters`
  - **Llama internamente a:** `rolesResponsables`
- **replaceAreas** _(private async)_ `(activityId: string, areaIds: string[], m: EntityManager = this.activities.manager) → Promise<void>`
  > Reemplaza las áreas de una oportunidad; la primera es la principal.
- **soloFila** _(private)_ `(activity: Activity) → Activity`
  > V3.2 C6: al guardar la actividad, las relaciones que trajo `findOne`
  > (áreas, habilidades, categoría…) no deben viajar con ella. Si viajan,
  > TypeORM intenta «sincronizar» la lista vieja con lo recién reemplazado y
  > termina escribiendo `activity_id = NULL`. Se guarda solo la fila.
  >
  > Las relaciones se quitan **antes** de `create`: si llegan, `create` toma el
  > id de la relación cargada (la vieja) y pisa `academicAreaId` o
  > `categoryId` recién cambiados.
- **assertExterna** _(private)_ `(origen: ActivityOrigin, provider: string | null | undefined, url: string | null | undefined) → void`
  > Una externa nombra a su proveedor y su enlace (V3 §12.1); una interna no
  > lleva datos de proveedor.
  - **Errores:** 400 «Faltan datos de la oportunidad externa.»
- **cambiaContenido** _(private)_ `(dto: UpdateActivityDto) → boolean`
  > Campos que cambian QUÉ es la actividad. Lo que Dirección aprobó no puede
  > cambiar después sin que lo vuelva a ver. Fechas, lugar o cupo son
  > operación, no contenido.
- **submitForReview** _(async)_ `(user: AuthenticatedUser, id: string, comment?: string) → Promise<Activity>`
  > Envía a Dirección una actividad en borrador (§27.3).
  - **Errores:** 400 «Esta actividad no necesita revisión: la gestiona Dirección.» · 400 «Solo se envía a revisión una actividad en borrador.» · 409 «Ya está en revisión.» · 409 «Ya está aprobada y publicada.» · 409 «Fue rechazada. No se reutiliza: crea una actividad nueva.»
  - **Entidades:** Activity (save) · ActivityReview (save) · User (find)
  - **Auditoría:** `ACTIVITY_SUBMITTED`
  - **Usa:** `audit.record`
  - **Llama internamente a:** `findOne`, `assertCanManage`, `assertCompleta`, `assertSemestresDelDocente`, `avisar`
- **avisar** _(private async)_ `(userId: string, kind: string, title: string, body: string, link: string, activityId: string, dedupeKey: string) → Promise<void>`
  > Aviso sin efecto sobre la operación si la notificación falla.
  - **Usa:** `notifications.emit`
- **cancelSubmission** _(async)_ `(user: AuthenticatedUser, id: string) → Promise<Activity>`
  > V3.2 §23.1: «Cancelar envío». Mientras Dirección no decidió, quien la
  > propuso la retira para corregirla: vuelve a borrador sin revisión.
  - **Errores:** 403 «Solo quien la propuso puede retirar el envío.» · 409 «Solo se retira un envío que Dirección todavía no decidió.»
  - **Entidades:** Activity (update) · ActivityReview (save)
  - **Concurrencia:** transacción
  - **Auditoría:** `ACTIVITY_SUBMISSION_CANCELLED`
  - **Usa:** `audit.record`
  - **Llama internamente a:** `findOne`, `esResponsable`
- **veBorrador** _(private async)_ `(user: AuthenticatedUser, activity: Activity, responsableDe?: Set<string>) → Promise<boolean>`
  > V3.2 §24: un borrador es privado. Lo ven quien lo creó y sus
  > responsables; Dirección y Administración solo desde que se envía a
  > revisión. Ningún otro docente, nunca un estudiante.
  - **Llama internamente a:** `esResponsable`, `creadaPorAutoridad`
- **findOneForStaff** _(async)_ `(user: AuthenticatedUser, id: string) → Promise<Activity>`
  > Detalle para el personal: un borrador ajeno no existe para quien no puede verlo (§24).
  - **Errores:** 404 «Actividad no encontrada.»
  - **Llama internamente a:** `findOne`, `veBorrador`
- **review** _(async)_ `(user: AuthenticatedUser, id: string, decision: 'approve' | 'observe' | 'reject', comment?: string) → Promise<Activity>`
  > Dirección aprueba, observa o rechaza (§27.3). Queda en la historia (§88.12).
  >
  > V7.1 D02: aprobar es publicar y abrir inscripciones, en la misma
  > operación. Antes se comprueba lo que exige publicar: datos completos,
  > inicio futuro y responsables que cubran la audiencia. Si algo falla, nada
  > cambia: la propuesta sigue pendiente y el motivo dice qué corregir. Una
  > actividad que ya empezó o terminó no se abre; se observa para corregir la
  > fecha o se rechaza. La fila se bloquea mientras se decide, así que dos
  > decisiones a la vez no se pisan ni avisan dos veces.
  - **Errores:** 403 «Las actividades las aprueba la Dirección de carrera.» · 409 «Solo se decide sobre una actividad enviada a revisión.» · 400 «Escribe la observación para quien la propuso.»
  - **Entidades:** Activity (update) · ActivityReview (save)
  - **SQL sobre:** `activities`
  - **Concurrencia:** transacción, SELECT … FOR UPDATE
  - **Auditoría:** `ACTIVITY_APPROVED`, `ACTIVITY_OBSERVED`, `ACTIVITY_REJECTED`, `ACTIVITY_STATUS_CHANGED`
  - **Usa:** `audit.record`
  - **Llama internamente a:** `findOne`, `assertAprobablePublicable`, `avisar`
- **assertAprobablePublicable** _(private async)_ `(activity: Activity) → Promise<void>`
  > V7.1 D02: lo que exige publicar, comprobado antes de aprobar. Nunca se
  > abre una actividad vencida o en curso: la inscripción tiene que poder
  > ocurrir antes del inicio.
  - **Errores:** 409 «ACTIVITY_APPROVAL_EXPIRED» · 409 «ACTIVITY_APPROVAL_STARTED»
  - **Entidades:** ActivityResponsible (find)
  - **Llama internamente a:** `toleranciaInicioMin`, `assertCompleta`, `resolverAsignaciones`, `assertCoberturaAsignada`
- **pendingReviews** _(async)_ `(user: AuthenticatedUser)`
  > Lo que espera la decisión de Dirección.
  - **Errores:** 403 «Las aprobaciones son de la Dirección de carrera.»
  - **Entidades:** Activity (find) · ActivityGamificationRule (find)
- **reviewHistory** _(async)_ `(user: AuthenticatedUser, id: string)`
  > Historia de la revisión de una actividad.
  - **Entidades:** ActivityReview (find)
  - **Llama internamente a:** `findOne`, `assertCanManage`
- **replaceRules** _(private async)_ `(activityId: string, userId: string, reglas: ActivityGamificationRuleDto[], m: EntityManager = this.activities.manager)`
  > Reglas de puntos de la actividad (§31.2): hechos permitidos y rango.
  - **Errores:** 400 «En una actividad solo se premia la participación confirmada.» · 400 · 400 «Una actividad puede dar como máximo ${max} puntos por participación.»
  - **Entidades:** GamificationCriterion (findOne)
- **myScope** _(async)_ `(user: AuthenticatedUser) → Promise<{ semesters: number[] }>`
  > Semestres habilitados del docente: los únicos que puede elegir (§28).
  - **Usa:** `teacherScope.allowedSemesters`
- **rulesOf** _(async)_ `(activityId: string)`
  - **Entidades:** ActivityGamificationRule (find)
- **create** _(async)_ `(user: AuthenticatedUser, dto: CreateActivityDto) → Promise<Activity>`
  - **Errores:** 409 «Se crea como borrador y se envía a revisión de Dirección antes de publicarse.»
  - **Entidades:** Activity (save)
  - **Concurrencia:** transacción
  - **Auditoría:** `ACTIVITY_CREATED`
  - **Usa:** `audit.record`
  - **Llama internamente a:** `assertCanPublish`, `areasPedidas`, `assertAreaExists`, `assertCategoryUsable`, `assertExterna`, `resolverResponsables`, `resolverContactos`, `resolverImagenes`, `resolveSemesterScope`, `assertDateWindow`, `requiereRevision`, `aplicarPolitica`, `politicaResultado`, `llevaDatosDeProveedor`, `normalizarModalidad`, `resolverAsignaciones`, `assertCompleta`, `assertInicioFuturo`, `assertCoberturaAsignada`, `replaceAreas`
- **findAll** _(async)_ `(user: AuthenticatedUser, filters: QueryActivitiesDto) → Promise<Array<ActivityWithCounts | ReturnType<typeof vistaEstudiante>>>`
  > Listado de actividades.
  > El estudiante nunca ve borradores. Los responsables ven, ademas de las
  > publicadas, sus propios borradores para poder terminarlos.
  - **Llama internamente a:** `listar`
- **findPage** _(async)_ `(user: AuthenticatedUser, filters: QueryActivitiesDto)`
  > V3 BATCH 23: una página del listado del estudiante. Lo próximo primero
  > (fecha futura más cercana), luego lo pasado y lo que no tiene fecha. Los
  > filtros son los mismos del listado completo, más texto y «las mías».
  - **Entidades:** Activity (createQueryBuilder)
  - **SQL sobre:** `activity_favorites`
  - **Llama internamente a:** `aplicarFiltrosDePagina`, `listar`
- **aplicarFiltrosDePagina** _(private async)_ `(qb: SelectQueryBuilder<Activity>, user: AuthenticatedUser, filters: QueryActivitiesDto) → Promise<void>`
  > Filtros del listado paginado: los del listado completo, más texto, «las mías» y favoritas.
  - **SQL sobre:** `activity_areas`, `activity_responsibles`, `activity_favorites`
  - **Llama internamente a:** `filtrarLasMias`
- **filtrarLasMias** _(private async)_ `(qb: SelectQueryBuilder<Activity>, user: AuthenticatedUser, mine: string) → Promise<void>`
  > «Las mías»: actividades en las que el estudiante mostró interés o tiene una inscripción vigente.
  - **Entidades:** StudentProfile (findOne)
  - **SQL sobre:** `activity_registrations`
- **setFavorite** _(async)_ `(user: AuthenticatedUser, id: string, favorita: boolean) → Promise<{ isFavorite: boolean }>`
  > V5-01 (§14.1): marcar o quitar una actividad de favoritas. Es un marcador
  > personal: no reserva lugar, no es «Me interesa» y no cambia las
  > recomendaciones, la afinidad ni los puntos. Idempotente.
  - **Errores:** 404 «Actividad no encontrada.»
  - **SQL sobre:** `activity_favorites`
  - **Concurrencia:** ON CONFLICT (idempotente)
  - **Llama internamente a:** `findOne`, `veBorrador`
- **responsablesPublicados** _(async)_ `(q?: string) → Promise<{ id: string; name: string; role: string }[]>`
  > V5-02: personas que responden por actividades publicadas, para filtrar por
  > responsable. Solo el nombre y el rol: ni correo ni datos de contacto.
  - **SQL sobre:** `users`, `roles`, `activity_responsibles`, `activities`
- **listar** _(private async)_ `(user: AuthenticatedUser, filters: QueryActivitiesDto, soloIds?: string[]) → Promise<Array<ActivityWithCounts | ReturnType<typeof vistaEstudiante>>>`
  > Lista completa o, con `soloIds`, solo esas actividades (para una página).
  - **Entidades:** ActivityArea (find) · Activity (find)
  - **Llama internamente a:** `filtrarGestionables`, `adjuntarPersonas`, `attachCounts`, `attachMyRegistration`
- **findManagedBy** _(async)_ `(user: AuthenticatedUser, filtros: QueryManagedActivitiesDto = {}) → Promise<ActivityWithCounts[]>`
  > Actividades cuyo responsable es el usuario (panel de gestion).
  >
  > V7.1 §4.1: los filtros se aplican en SQL antes de decidir qué gestiona
  > cada quien. Solo restringen: nunca dejan ver algo que sin filtro no se
  > vería, porque el permiso se sigue comprobando fila por fila.
  - **Entidades:** Activity (find)
  - **Llama internamente a:** `filtrarGestionables`, `esPropuestaAjenaEnRevision`, `adjuntarPersonas`, `attachCounts`
- **esPropuestaAjenaEnRevision** _(private)_ `(user: AuthenticatedUser, a: Activity) → boolean`
  > V7.1 §4.1: lo que otra persona envió a Dirección y todavía no está aprobado.
- **findOne** _(async)_ `(id: string) → Promise<Activity>`
  - **Errores:** 404 «Actividad no encontrada.»
  - **Entidades:** Activity (findOne) · ActivityGamificationRule (find)
  - **Llama internamente a:** `adjuntarPersonas`
- **adjuntarPersonas** _(async)_ `(lista: Activity[]) → Promise<void>`
  > V3.2 §16: responsables y contactos, con lo justo para mostrarlos (nombre,
  > rol y, de los contactos, el correo para escribirles). Una consulta por
  > tipo para todo el lote.
  - **Entidades:** ActivityResponsible (find) · ActivityContact (find) · ActivityImage (find) · StoredFileRecord (find)
  - **Usa:** `teacherScope.allowedSemestersMany`
- **findOneForStudent** _(async)_ `(user: AuthenticatedUser, id: string)`
  > Detalle para el estudiante, con su propio estado de inscripcion.
  - **Errores:** 404 «Actividad no encontrada.»
  - **Entidades:** StudentProfile (findOne) · ActivityRegistration (findOne, count)
  - **Llama internamente a:** `findOne`, `registrationBlockReason`
- **update** _(async)_ `(user: AuthenticatedUser, id: string, dto: UpdateActivityDto) → Promise<Activity>`
  - **Llama internamente a:** `findOne`, `assertCanManage`, `assertSoloOperacion`, `assertRevisionPermiteEditar`, `assertCanPublish`, `areasPedidas`, `contextosDeEdicion`, `aplicarOrigenYPolitica`, `responsablesDeEdicion`, `resolverContactos`, `resolverImagenes`, `imagenesDe`, `assertCategoryUsable`, `assertDateWindow`, `resolveSemesterScope`, `aplicarCambioDeEstado`, `normalizarModalidad`, `assertCompletaTrasEdicion`, `asignacionesDeEdicion`, `guardarEdicion`
- **assertRevisionPermiteEditar** _(private)_ `(user: AuthenticatedUser, activity: Activity, dto: UpdateActivityDto) → void`
  > V2 §27: lo que Dirección revisa no cambia a sus espaldas.
  - **Errores:** 409 «Fue rechazada por Dirección: no se reutiliza. Puedes cancelarla o crear una nueva.» · 409 «Está en revisión: espera la decisión de Dirección para cambiar su contenido.» · 409 «ACTIVITY_APPROVED_LOCKED: Ya fue aprobada por Dirección: el contenido ya no lo cambia quien la propuso. Pide a Dirección los ajustes.»
  - **Llama internamente a:** `cambiaContenido`
- **contextosDeEdicion** _(private async)_ `(activity: Activity, dto: UpdateActivityDto, areasNuevas: string[] | undefined) → Promise<SkillContext[] | undefined>`
  > Si cambian áreas o habilidades: las habilidades finales con el área en que
  > se usa cada una (validadas). Sin cambios, undefined.
  - **Entidades:** ActivityArea (find)
  - **Llama internamente a:** `assertAreaExists`
- **aplicarOrigenYPolitica** _(private)_ `(activity: Activity, dto: UpdateActivityDto) → void`
  > Origen (interna o externa), proveedor y política de resultado.
  - **Llama internamente a:** `assertExterna`, `aplicarPolitica`, `politicaResultado`, `llevaDatosDeProveedor`
- **responsablesDeEdicion** _(private async)_ `(user: AuthenticatedUser, activity: Activity, dto: UpdateActivityDto) → Promise<string[] | undefined>`
  > V3.2 §17: reasignan responsables Administración, Dirección y Sociedad
  > (en lo suyo); el docente no: suma contactos. Sin cambios, undefined.
  - **Errores:** 403 «Los responsables los reasignan Dirección o Administración.»
  - **Llama internamente a:** `resolverResponsables`
- **aplicarCambioDeEstado** _(private async)_ `(activity: Activity, dto: UpdateActivityDto) → Promise<void>`
  > Cambio de estado; V3.2 §21.6: cancelar exige motivo, que el estudiante verá.
  - **Errores:** 400
  - **Llama internamente a:** `assertStatusTransition`
- **assertCompletaTrasEdicion** _(private async)_ `(user: AuthenticatedUser, activity: Activity, dto: UpdateActivityDto, e: { publica: boolean; areasNuevas?: string[]; contextos?: SkillContext[]; responsablesN…) → Promise<void>`
  > V3.2 §21.1: lo que se publica (o sigue publicado y cambia) tiene que estar completo.
  - **Entidades:** ActivityArea (find) · ActivityResponsible (count)
  - **Llama internamente a:** `assertCompleta`, `assertInicioFuturo`, `assertSemestresDelDocente`
- **asignacionesDeEdicion** _(private async)_ `(activity: Activity, dto: UpdateActivityDto, responsablesNuevos: string[] | undefined, audienciaAnterior: number[] | null) → Promise<Asignacion[]>`
  > V6 §3.2: quién cubre qué semestres tras la edición.
  - **Entidades:** ActivityResponsible (find)
  - **Llama internamente a:** `resolverAsignaciones`, `assertCoberturaAsignada`
- **guardarEdicion** _(private async)_ `(user: AuthenticatedUser, activity: Activity, dto: UpdateActivityDto, estadoAnterior: ActivityStatus, n: { areasNuevas?: string[]; contextos?: SkillContext[];…) → Promise<void>`
  > Escribe la actividad y todo lo que cuelga de ella en una sola transacción.
  - **Entidades:** Activity (save)
  - **Concurrencia:** transacción
  - **Auditoría:** `ACTIVITY_STATUS_CHANGED`
  - **Usa:** `audit.record`
  - **Llama internamente a:** `soloFila`, `replaceAreas`, `replaceSkills`, `replaceResponsables`, `replaceContactos`, `replaceImagenes`, `derivarPalabrasClave`, `replaceRules`
- **anunciarSiFinaliza** _(private async)_ `(activity: Activity, status: ActivityStatus, actorUserId: string) → Promise<void>`
  > §15: al darla por finalizada, quienes fueron aceptados (o confirmados, si
  > es interna con credencial de un tercero) ya pueden adjuntar su credencial.
  - **Entidades:** ActivityRegistration (find)
  - **Usa:** `certificadoGeneral.entregarSiCorresponde`, `eligibility.announce`
- **registerInterest** `(userId: string, activityId: string) → Promise<ActivityRegistration>`
  - **Llama internamente a:** `upsertRegistration`
- **register** `(userId: string, activityId: string) → Promise<ActivityRegistration>`
  - **Llama internamente a:** `upsertRegistration`
- **cancelRegistration** _(async)_ `(userId: string, activityId: string) → Promise<ActivityRegistration>`
  > El estudiante se da de baja de una actividad (§23, CANCELLED).
  >
  > Solo antes de que se le confirme la participación: una vez confirmada
  > ya es experiencia registrada, y esa no se borra por decisión propia.
  > Quien se equivocó al confirmar es el responsable, y es él quien lo
  > corrige marcando ausencia.
  - **Errores:** 400 «Debe crear su perfil estudiantil antes de inscribirse.» · 404 «No está inscrito ni manifestó interés en esta actividad.» · 400 «El responsable ya registró que el proveedor te aceptó. Si hubo un error, avísale.» · 400 «La actividad ya empezó: avisa al responsable si no pudiste asistir.» · 400 «Tu solicitud no fue admitida: no hay inscripción que cancelar.» · 400 · 400 «El responsable ya registró su ausencia.»
  - **Entidades:** StudentProfile (findOne) · ActivityRegistration (findOne, save) · Activity (findOne)
- **confirmParticipation** _(async)_ `(confirmer: AuthenticatedUser, activityId: string, studentProfileId: string, status: RegistrationStatus, reason?: string) → Promise<ActivityRegistration>`
  > Registro de asistencia / participacion (RF10).
  > Solo el responsable de la actividad puede hacerlo, y nunca sobre si mismo.
  - **Errores:** 403 «La participación la confirma el responsable de la actividad, no la administración.» · 400 «EXTERNAL_USES_ACCEPTANCE» · 409 «ACTIVITY_CANCELLED»
  - **Usa:** `trajectory.requestRecalculation`, `audit.record`, `eligibility.announce`
  - **Llama internamente a:** `findOne`, `assertCanManage`, `perfilEInscripcion`, `assertPuedeRegistrarAsistencia`, `guardarDecision`, `sincronizarConstancia`, `avisarDecision`
- **perfilEInscripcion** _(private async)_ `(confirmer: AuthenticatedUser, activity: Activity, studentProfileId: string)`
  > El perfil del estudiante y su inscripción, si el que confirma puede operarlo.
  - **Errores:** 400 «El perfil del estudiante no existe.» · 403 «No puede confirmar su propia participación.» · 403 «STUDENT_OUT_OF_RESPONSIBLE_SCOPE» · 404 «El estudiante no manifestó interés ni se inscribió en esta actividad.»
  - **Entidades:** StudentProfile (findOne) · ActivityRegistration (findOne)
  - **Llama internamente a:** `semestresQueOpera`
- **assertPuedeRegistrarAsistencia** _(private async)_ `(activity: Activity, registration: ActivityRegistration, anterior: RegistrationStatus, status: RegistrationStatus) → Promise<void>`
  > V5 §6.1 / §5.7 / ND-06: asistir solo se registra con el evento empezado,
  > dentro de la ventana de regularización y con el acta abierta.
  - **Errores:** 409 · 409 «ATTENDANCE_REQUIRES_ADMISSION» · 409 «PARTICIPATION_CONSOLIDATED»
  - **Llama internamente a:** `toleranciaInicioMin`, `ventanaAsistenciaDias`, `participacionConsolidada`
- **guardarDecision** _(private)_ `(activity: Activity, registration: ActivityRegistration, ocupa: boolean) → Promise<ActivityRegistration>`
  > V5 §6.1 (C05): ocupar plaza es atómico. La fila de la actividad se
  > bloquea y el cupo se cuenta dentro de la misma transacción, así dos
  > decisiones simultáneas no superan el cupo.
  - **Errores:** 409 «ACTIVITY_FULL»
  - **Entidades:** Activity (createQueryBuilder) · ActivityRegistration (count, save)
  - **Concurrencia:** transacción
- **avisarDecision** _(private async)_ `(a: { kind: string; title: string; body: string } | undefined, userId: string, registrationId: string, status: RegistrationStatus) → Promise<void>`
  > Avisa al estudiante; un fallo del aviso no deshace la decisión.
  - **Usa:** `notifications.emit`
- **participacionConsolidada** _(private async)_ `(activity: Activity, registration: ActivityRegistration) → Promise<boolean>`
  > V7.1 §6.1: se consolida al **cerrar la lista** (o al entregar el
  > documento), no al terminar el evento. Con FINISHED y la lista abierta, el
  > responsable todavía corrige presente o ausente, dentro de la ventana de
  > asistencia. Cerrada la lista, la corrige Dirección con un motivo.
  - **Entidades:** InternalConstancy (findOne)
- **closeAttendance** _(async)_ `(user: AuthenticatedUser, activityId: string) → Promise<Activity>`
  > V4.1 A41-011 (§5, B19): «Cerrar asistencia». Solo cuando el evento ya
  > terminó; después, el responsable no edita filas. El cierre no es automático.
  - **Errores:** 403 «La asistencia la cierra el responsable de la actividad.» · 409 «ATTENDANCE_NOT_FINISHED: La asistencia se cierra cuando la actividad terminó. Antes, puedes seguir registrándola.»
  - **Entidades:** Activity (save)
  - **Auditoría:** `ATTENDANCE_CLOSED`
  - **Usa:** `audit.record`, `certificadoGeneral.entregarSiCorresponde`
  - **Llama internamente a:** `findOne`, `assertCanManage`, `soloFila`
- **correctParticipation** _(async)_ `(user: AuthenticatedUser, activityId: string, studentProfileId: string, status: RegistrationStatus, reason: string) → Promise<ActivityRegistration>`
  > V4.1 A41-011 (§5, B18, 23.5): corrección excepcional de una participación,
  > solo Dirección o Administración, con motivo. Vale con el acta cerrada o la
  > participación consolidada, y reconcilia lo que dependía de ella: la
  > constancia, la trayectoria y la afinidad (recálculo) y los puntos (un
  > reverso o una restitución auditables en el historial; nada se borra).
  - **Errores:** 404 «El estudiante no está inscrito en esta actividad.»
  - **Entidades:** ActivityRegistration (findOne, save)
  - **Auditoría:** `PARTICIPATION_CORRECTED`
  - **Usa:** `trajectory.requestRecalculation`, `audit.record`
  - **Llama internamente a:** `validarPedidoDeCorreccion`, `findOne`, `assertCorreccionPosible`, `assertConfirmCapacity`, `ajustarPuntosParticipacion`, `sincronizarConstancia`, `avisarCorreccion`
- **validarPedidoDeCorreccion** _(private)_ `(user: AuthenticatedUser, status: RegistrationStatus, reason: string) → string`
  > Quién y con qué datos se pide una corrección excepcional. Devuelve el motivo limpio.
  - **Errores:** 403 «Una corrección excepcional la hacen Dirección o Administración.» · 400
- **assertCorreccionPosible** _(private)_ `(activity: Activity, status: RegistrationStatus) → void`
  > La actividad admite la corrección pedida: interna, no cancelada si se confirma y ya empezada.
  - **Errores:** 400 «En una oportunidad externa no se confirma asistencia.» · 409 «ACTIVITY_CANCELLED: La actividad está cancelada: no se registra asistencia.» · 409 «ATTENDANCE_BEFORE_START: La actividad todavía no empezó: no hay asistencia que corregir.»
  - **Llama internamente a:** `toleranciaInicioMin`
- **avisarCorreccion** _(private async)_ `(studentProfileId: string, activity: Activity, saved: ActivityRegistration, motivo: string) → Promise<void>`
  > Aviso al estudiante de una corrección; si el aviso falla, la corrección sigue en pie.
  - **Entidades:** StudentProfile (findOne)
  - **Notificaciones:** `PARTICIPATION_CONFIRMED`
  - **Usa:** `notifications.emit`
- **ajustarPuntosParticipacion** _(private async)_ `(reg: ActivityRegistration, confirmada: boolean, motivo: string) → Promise<void>`
  > Puntos de una participación corregida: si deja de estar confirmada y su
  > saldo neto es positivo, se agrega un reverso; si vuelve a confirmarse y
  > ya había sido revertida, una restitución. Cada movimiento queda en el
  > historial (`gamification_events`) con su motivo; nada se borra.
  - **Entidades:** GamificationEvent (insert, createQueryBuilder) · StudentPoints (upsert)
  - **Concurrencia:** transacción
- **getParticipants** _(async)_ `(user: AuthenticatedUser, activityId: string)`
  - **Entidades:** ActivityRegistration (find)
  - **Llama internamente a:** `findOne`, `assertCanManage`, `semestresQueOpera`
- **findMyRegistrations** _(async)_ `(userId: string)`
  > Actividades del estudiante con su estado de participacion.
  - **Errores:** 400 «Debe crear su perfil estudiantil antes de ver sus actividades.»
  - **Entidades:** StudentProfile (findOne) · ActivityRegistration (find)
- **getValidationReference** _(async)_ `(user: AuthenticatedUser, activityId: string)`
  - **Entidades:** ExternalOpportunityValidationReference (findOne)
  - **Llama internamente a:** `findOne`, `assertCanManage`, `assertEsperaCredencial`, `vistaReferencia`
- **saveValidationReference** _(async)_ `(user: AuthenticatedUser, activityId: string, dto: SaveValidationReferenceDto)`
  - **Errores:** 400 · 403 «VALIDATION_REFERENCE_LOCKED: La oportunidad ya está aprobada: su referencia de validación no se edita. Si hay un certificado modelo, entréga» · 409 «VALIDATION_MODEL_USE_ACTION: Para cambiar el certificado modelo de una oportunidad aprobada usa «Adjuntar/actualizar certificado modelo» e i»
  - **Entidades:** ExternalOpportunityValidationReference (findOne)
  - **Concurrencia:** transacción
  - **Auditoría:** `VALIDATION_REFERENCE_UPDATED`
  - **Usa:** `uploads.requireOwned`, `audit.record`
  - **Llama internamente a:** `findOne`, `assertCanManage`, `assertEsperaCredencial`, `vistaReferencia`, `referenciaBloqueadaPara`, `referenciaBloqueada`
- **actualizarModeloDeReferencia** _(async)_ `(user: AuthenticatedUser, activityId: string, dto: { storedFileId: string; reason: string })`
  > V7.1 D03 · «Adjuntar/actualizar certificado modelo», solo Dirección.
  >
  > Sirve también después de aprobada o finalizada la oportunidad, para
  > apoyar revisiones. No cambia título, emisor, fechas, áreas, tecnologías,
  > cupo, aprobación, asistencia ni trayectoria, y no reprocesa nada: los
  > envíos nuevos usan el modelo vigente; una pendiente puede volver a
  > comprobarse si Dirección lo pide. Queda una versión con hash, autor,
  > fecha y motivo.
  - **Errores:** 403 «VALIDATION_MODEL_DIRECTION_ONLY: Solo Dirección adjunta o actualiza el certificado modelo.» · 409 «ACTIVITY_CANCELLED: La oportunidad está cancelada.» · 409 «VALIDATION_MODEL_UNCHANGED: Ese archivo ya es el certificado modelo vigente.»
  - **Entidades:** ExternalOpportunityValidationReference (findOne)
  - **Concurrencia:** transacción
  - **Auditoría:** `VALIDATION_REFERENCE_MODEL_VERSIONED`
  - **Usa:** `uploads.requireOwned`, `audit.record`
  - **Llama internamente a:** `findOne`, `assertEsperaCredencial`, `vistaReferencia`
- **referenciaBloqueada** _(private)_ `(activity: Activity) → boolean`
  > V7.1 D03: aprobada (si pasó por revisión) o ya publicada.
- **referenciaBloqueadaPara** _(private)_ `(activity: Activity, user: AuthenticatedUser) → boolean`
  > ¿Quien consulta ya no edita la referencia? Dirección nunca queda fuera (el
  > modelo lo reemplaza con la acción específica). Quien creó y publicó la
  > oportunidad sin pasar por revisión sigue siendo su autoridad. El resto
  > (el docente de una propuesta aprobada, un responsable asignado) no la
  > cambia después de aprobada o publicada.
  - **Llama internamente a:** `referenciaBloqueada`
- **assertEsperaCredencial** _(private)_ `(activity: Activity) → void`
  - **Errores:** 400 «NO_CREDENTIAL_EXPECTED: Solo una oportunidad externa, o una interna que conduce a una credencial de un tercero, lleva referencia de validaci»
- **vistaReferencia** _(private async)_ `(activity: Activity, ref: ExternalOpportunityValidationReference | null, user: AuthenticatedUser)`
  - **Llama internamente a:** `referenciaBloqueada`, `referenciaBloqueadaPara`
- **upsertRegistration** _(private async)_ `(userId: string, activityId: string, target: RegistrationStatus) → Promise<ActivityRegistration>`
  - **Errores:** 400 «Debe crear su perfil estudiantil antes de registrarse.»
  - **Entidades:** StudentProfile (findOne) · ActivityRegistration (findOne, save)
  - **Auditoría:** `ACTIVITY_REGISTERED`
  - **Usa:** `audit.record`
  - **Llama internamente a:** `findOne`, `assertAdmiteSolicitud`, `assertSolicitudNueva`, `guardarConCupo`
- **assertAdmiteSolicitud** _(private)_ `(activity: Activity, target: RegistrationStatus) → void`
  > V3.2 §36: «Me interesa» es un favorito o recordatorio personal. Se puede
  > guardar aunque la actividad ya cerró o terminó; inscribirse, no.
  - **Errores:** 400
  - **Llama internamente a:** `registrationBlockReason`
- **assertSolicitudNueva** _(private)_ `(registration: ActivityRegistration, target: RegistrationStatus) → void`
  > Una solicitud previa rechazada, ya resuelta por el responsable o idéntica no se repite.
  - **Errores:** 400 · 400 «Su participación ya fue registrada por el responsable de la actividad.»
- **guardarConCupo** _(private)_ `(activity: Activity, fila: ActivityRegistration) → Promise<ActivityRegistration>`
  > V6 §4.1: abierta con cupo = por orden de solicitud. Se bloquea la fila de
  > la actividad para que dos solicitudes simultáneas no tomen la misma última
  > plaza; agotado el cupo, la solicitud no se guarda.
  - **Errores:** 409 «ACTIVITY_FULL»
  - **Entidades:** Activity (createQueryBuilder) · ActivityRegistration (count, save)
  - **Concurrencia:** transacción
- **registrationBlockReason** _(private)_ `(activity: Activity) → string | null`
  > Motivo por el que una actividad no admite inscripciones, o null si si.
  > Se expone tambien en el detalle para que la interfaz pueda deshabilitar el
  > boton y explicar el porque en lugar de dejar fallar la peticion.
- **assertConfirmCapacity** _(private async)_ `(activity: Activity) → Promise<void>`
  - **Errores:** 400 «La actividad alcanzó su cupo máximo de … participantes confirmados.»
  - **Entidades:** ActivityRegistration (count)
- **assertStatusTransition** _(private async)_ `(activity: Activity, next: ActivityStatus) → Promise<void>`
  > Máquina de estados de la actividad (§22).
  >
  > La tabla de transiciones vive en `shared` para que web y móvil puedan
  > ofrecer solo los cambios posibles en vez de mostrar seis botones y
  > dejar que el servidor rechace cinco.
  >
  > Aquí se añade la condición que la tabla no puede expresar: volver a
  > borrador exige que nadie tenga aún participación confirmada, porque esa
  > participación ya alimentó perfiles de estudiantes.
  - **Errores:** 409 · 400 «Una actividad … ya no cambia de estado.» · 400 · 400 «La actividad ya tiene participación confirmada: no puede volver a borrador.»
  - **Entidades:** ActivityRegistration (count)
  - **Llama internamente a:** `assertPuedeReabrir`
- **assertPuedeReabrir** _(private async)_ `(activity: Activity) → Promise<void>`
  > V4.1 A41-010 (§4.6, B14/B15): reabrir inscripciones dice por qué no se puede.
  - **Errores:** 400 «ACTIVITY_REOPEN_STARTED» · 400 «ACTIVITY_REOPEN_FULL»
  - **Entidades:** ActivityRegistration (count)
- **assertCanPublish** _(private)_ `(role: RolNombre, type: ActivityType) → void`
  > Quién puede crear cada tipo de actividad (§22).
  >
  > El docente vuelve a poder crear actividades académicas, que es lo que
  > pide §22. No es una vuelta atrás respecto del Objetivo 3: entonces se
  > le quitó porque no había forma de acotar su alcance, y ahora la hay.
  > Lo que crea queda limitado a sus semestres habilitados.
  - **Errores:** 403 «Las actividades … las gestiona ….»
- **canManage** _(private async)_ `(user: AuthenticatedUser, activity: Activity) → Promise<boolean>`
  > Quien puede gestionar una actividad (§22).
  >
  > Cuatro caminos, y el cuarto es el que introduce este batch:
  >
  >   1. el administrador;
  >   2. quien la creo;
  >   3. quien responde por ella —que puede no ser su creador, porque la
  >      persona que la publico puede dejar el cargo—;
  >   4. el rol responsable de ese tipo a nivel de carrera.
  >
  > El docente NO entra por ninguno de los cuatro: entra por alcance, y
  > eso exige consultar sus semestres. Por eso `canManage` es asincrono
  > ahora; comprobar un alcance no se puede hacer sin ir a la base.
  - **Llama internamente a:** `veBorrador`, `esPropuestaAjenaEnRevision`, `esResponsable`
- **teacherReaches** _(private async)_ `(user: AuthenticatedUser, activity: Activity) → Promise<boolean>`
  > ¿Alcanza este docente a esta actividad? (§22)
  >
  > Solo las academicas, y solo si el alcance de la actividad se cruza con
  > sus semestres habilitados.
  >
  > Una actividad **sin** alcance declarado es de toda la carrera, y esas
  > no las gestiona un docente: son del director. Tratar «sin alcance» como
  > «alcanza a todos» convertiria el olvido de un campo en una via para
  > gestionar actividades de cualquier semestre.
  - **Usa:** `teacherScope.allowedSemesters`
- **attachMyRegistration** _(private async)_ `(userId: string, activities: ActivityWithCounts[]) → Promise<ActivityWithCounts[]>`
  > Añade al listado la inscripción propia del estudiante.
  >
  > Se resuelve con una sola consulta para todas las actividades, no una
  > por fila: el listado las trae todas y consultar por cada una
  > multiplicaría las idas a la base sin motivo.
  - **Entidades:** StudentProfile (findOne) · ActivityRegistration (find)
- **filtrarGestionables** _(private async)_ `(user: AuthenticatedUser, activities: Activity[], { incluirPublicadas }: { incluirPublicadas: boolean }) → Promise<Activity[]>`
  > Filtra las actividades que este usuario puede gestionar.
  >
  > Se resuelve el alcance del docente **una vez** y se reutiliza: hacerlo
  > por fila significaria una consulta por actividad, y el listado las trae
  > todas.
  - **Entidades:** ActivityResponsible (find)
  - **Llama internamente a:** `veBorrador`
- **assertCanManage** _(private async)_ `(user: AuthenticatedUser, activity: Activity, message?: string) → Promise<void>`
  - **Errores:** 403 «ACTIVITY_PROPOSAL_READ_ONLY: Es una propuesta que decide Dirección: Administración la consulta, pero no la edita, ni la publica, ni la cance» · 403
  - **Llama internamente a:** `esPropuestaAjenaEnRevision`, `canManage`
- **resolveSemesterScope** _(private async)_ `(user: AuthenticatedUser, pedido: number[] | undefined) → Promise<number[] | null>`
  > Alcance por semestre que puede declarar quien crea o edita (§22).
  >
  > Un docente no puede declarar semestres fuera de los suyos, ni dejarlo
  > vacio —que significaria «toda la carrera»—. Director, sociedad y
  > administrador declaran lo que corresponda.
  - **Errores:** 403
  - **Usa:** `teacherScope.allowedSemesters`
- **assertDateWindow** _(private)_ `(inicio?: string | null, fin?: string | null) → void`
  > El fin no puede ser anterior al inicio (§22).
  - **Errores:** 400
- **replaceSkills** _(private async)_ `(activityId: string, contextos: SkillContext[], m: EntityManager = this.activities.manager) → Promise<void>`
  > Reemplaza las habilidades declaradas de una actividad (§73.3), cada una
  > con el área en que se trabaja (V3.2 §11.4).
  - **Errores:** 400 «Alguna de las habilidades indicadas no existe.»
  - **Entidades:** Skill (count)
- **attachCounts** _(private async)_ `(activities: Activity[]) → Promise<ActivityWithCounts[]>`
  > Conteo de solicitudes y confirmados para un conjunto de actividades.
  > Se resuelve con una sola consulta agrupada, no una por fila.
  - **Llama internamente a:** `registrationBlockReason`
- **assertCategoryUsable** _(private async)_ `(categoryId: string, type: ActivityType) → Promise<void>`
  > La categoria debe existir, estar vigente y admitir el tipo de actividad.
  > Una categoria con applies_to nulo sirve para ambos tipos.
  - **Errores:** 400 «La categoría indicada no existe.» · 400 «La categoría "…" está dada de baja.» · 400 «La categoría "…" solo aplica a actividades ….»
  - **Entidades:** ActivityCategory (findOne)
- **assertAreaExists** _(private async)_ `(areaId: string) → Promise<void>`
  - **Errores:** 400 «El área académica no existe.»
  - **Entidades:** AcademicArea (exists)

### `api/src/activities/activity-lifecycle.worker.ts`

#### clase @Injectable `ActivityLifecycleWorker`

V3.2 §21.4–§21.5 · Ciclo de vida automático de las actividades.

Cada vuelta cierra las inscripciones de lo que ya empezó (CLOSED) y da por
finalizado lo que ya terminó (FINISHED). Se agenda con `setTimeout`
encadenado, igual que los otros trabajadores: una vuelta lenta nunca se
solapa con la siguiente.

`ACTIVITY_LIFECYCLE_INTERVAL_MS` (60000 por omisión; 0 lo apaga).

- **constructor** `inyecta: activities: ActivitiesService, config: ConfigService`
- **onApplicationBootstrap** `() → void`
  - **Llama internamente a:** `agendar`
- **onApplicationShutdown** `() → void`
- **agendar** _(private)_ `(ms: number) → void`
  - **Llama internamente a:** `vuelta`
- **vuelta** _(private async)_ `() → Promise<void>`
  - **Usa:** `activities.avanzarCicloDeVida`
  - **Llama internamente a:** `agendar`

### `api/src/activities/credential-eligibility.rules.ts`

#### interfaz `OportunidadMin` (interna)

Reglas puras de elegibilidad de credenciales (V3 §15, §14.2).

Viven aparte del servicio para poder probarlas sin base de datos.

#### función `esperaCredencial`

¿Esta oportunidad espera una credencial de un tercero?

Firma: `(a: Pick<OportunidadMin, 'originType' | 'outcomePolicy'>) → boolean`

#### función `estadoQueHabilita`

Estado de inscripción que habilita la credencial: aceptado en externa, confirmado en interna.

Firma: `(a: Pick<OportunidadMin, 'originType'>) → RegistrationStatus`

#### función `terminada`

¿Ya terminó? (§15 «fecha finalizada»): fin pasado, o dada por finalizada. Cancelada, nunca.

Firma: `(a: Pick<OportunidadMin, 'status' | 'endAt' | 'eventDate'>, ahora = new Date()) → boolean`

#### función `elegible`

INTERESTED → REGISTERED → ACCEPTED → fecha finalizada → EVIDENCE_ELIGIBLE.

Firma: `(a: OportunidadMin, status: RegistrationStatus, ahora = new Date()) → boolean`

### `api/src/activities/credential-eligibility.service.ts`

#### interfaz `CredentialOpportunity`

Oportunidad que ya admite que el estudiante adjunte su credencial (§15).

#### clase @Injectable `CredentialEligibilityService`

Elegibilidad para adjuntar una credencial de una oportunidad (V3 §15).

  INTERESTED → REGISTERED → ACCEPTED → fecha finalizada → EVIDENCE_ELIGIBLE

Una oportunidad entra en el selector «Adjuntar credencial» cuando:
  - es externa y el responsable registró que el proveedor lo aceptó, o
  - es interna, conduce a una credencial de un tercero (§14.2) y la
    participación está confirmada;
  - y ya terminó: `end_at` (o la fecha del evento, si no tiene fin) es
    pasada, o el responsable la dio por finalizada.

Aceptado no es haber obtenido la credencial: por eso esto habilita
adjuntarla, no suma nada a la trayectoria.

Se calcula al consultar, no con una tarea programada: la fecha de fin
puede pasar en cualquier momento y no hace falta nada que «se dispare»
para que el estado sea correcto.

- **constructor** `inyecta: registrations ← @InjectRepository(ActivityRegistration), certificates ← @InjectRepository(ExternalCertificate), references ← @InjectRepository(ExternalOpportunityValidationReference), profiles ← @InjectRepository(StudentProfile), audit: AuditService, notifications ← @Inject(NOTIFICATION_EMITTER)`
- **eligibleFor** _(async)_ `(studentProfileId: string) → Promise<CredentialOpportunity[]>`
  > Oportunidades en las que este perfil puede adjuntar su credencial y
  > todavía no lo hizo.
  - **SQL sobre:** `external_certificates`
  - **Llama internamente a:** `describir`
- **assertEligible** _(async)_ `(studentProfileId: string, activityId: string) → Promise<Activity | null>`
  > ¿Puede este perfil adjuntar ahora la credencial de esta oportunidad?
  - **Entidades:** ActivityRegistration (findOne)
- **oportunidadPara** _(async)_ `(studentProfileId: string, activityId: string) → Promise<CredentialOpportunity | null>`
  > V7.1 §5.2: la oportunidad tal como la hereda la credencial, si este perfil
  > puede adjuntarla ahora. `null` si no es elegible (otra cuenta, no
  > aceptado, sin terminar): un id conocido no basta.
  - **Llama internamente a:** `assertEligible`, `describir`
- **descripcionDe** _(async)_ `(activityId: string) → Promise<CredentialOpportunity | null>`
  > Lo que hereda una credencial de esa oportunidad, sin mirar la elegibilidad (para editar una ya enviada).
  - **Entidades:** Activity (findOne)
  - **Llama internamente a:** `describir`
- **describir** _(private async)_ `(actividades: Activity[]) → Promise<CredentialOpportunity[]>`
  > Nombre esperado, emisor, áreas, tecnologías y modelo de cada oportunidad.
  - **Entidades:** ExternalOpportunityValidationReference (find)
- **announce** _(async)_ `(activity: Activity, registrations: ActivityRegistration[], actorUserId: string) → Promise<void>`
  > Avisa que la credencial ya puede adjuntarse (§15, EXTERNAL_EVIDENCE_ENABLED).
  >
  > Se llama cuando el hecho ocurre por una acción de una persona —se
  > registra la aceptación de una oportunidad ya terminada, o el responsable
  > la da por finalizada—. Cuando simplemente pasa la fecha, la elegibilidad
  > se ve al consultar; la notificación de recordatorio la programa B16.
  - **Entidades:** StudentProfile (findOne)
  - **Auditoría:** `EXTERNAL_EVIDENCE_ENABLED`
  - **Notificaciones:** `EXTERNAL_EVIDENCE_AVAILABLE`
  - **Usa:** `audit.record`, `notifications.emit`
- **alreadyAttached** _(async)_ `(studentProfileId: string, activityId: string) → Promise<boolean>`
  > Para el servicio de certificados: ¿ya adjuntó la de esta oportunidad?
  - **Entidades:** ExternalCertificate (exists)

### `api/src/activities/credential-pattern.ts`

> Patrón del código de credencial de una oportunidad externa (V3 §17).
> 
> `#` dígito · `@` letra · `*` varios caracteres alfanuméricos; el resto se
> toma literal. Nunca se compila una expresión regular escrita por un
> usuario: eso abriría la puerta a un ReDoS.

#### función `credentialPatternToRegExp`

Convierte el patrón de §17 en una expresión anclada y sin retroceso peligroso.

Firma: `(pattern: string) → RegExp`

#### constante `CREDENTIAL_PATTERN_CHARS`

Caracteres admitidos en el patrón: los del código más los tres comodines.

Valor: `/^[A-Za-z0-9#@*._/ -]+$/`

### `api/src/activities/registration.rules.ts`

> V5 §6: reglas puras de inscripción, admisión y asistencia.
> 
> Tres cosas distintas: solicitar un lugar, tener el lugar (admisión) y haber
> asistido. Aquí viven las decisiones que no dependen de la base de datos,
> para que se puedan probar con el reloj fijado.

#### función `admisionAutomatica`

V6 §4.1: cupo y admisión son ejes independientes. Una interna abierta admite
sola: sin cupo, a todos; con cupo, por orden de solicitud hasta llenarlo
(la plaza se adjudica de forma atómica, sin sobrerreserva). Por aprobación
decide el responsable. En una externa la «aceptación» es del proveedor:
nunca es automática.

Firma: `(a: ActividadMin) → boolean`

#### función `yaEmpezo`

§5.5: ¿ya empezó? Se compara al minuto, con una tolerancia acotada, porque
la interfaz elige horas al minuto y el servidor mide milisegundos.

Firma: `(inicio: Date | null, ahora: Date, toleranciaMin: number) → boolean`

#### función `inicioYaPaso`

V5 §5.5 (B04/B05): ¿el inicio ya pasó, para publicar? Al minuto y con la
misma tolerancia acotada: «ahora» (el minuto en curso) se puede publicar;
una hora de la mañana a medianoche, no.

Firma: `(inicio: Date | null, ahora: Date, toleranciaMin: number) → boolean`

#### tipo `BloqueoAsistencia`

Código y mensaje del motivo por el que no se puede registrar asistencia, o null.

#### función `bloqueoAsistencia`

§6.1 / §5.7 / ND-06: la asistencia se registra cuando el evento ya empezó y
hasta `ventanaDias` después de su fin, mientras el acta siga abierta.
Pasado eso, la corrige Dirección con un motivo (`participation-correction`).

Firma: `(a: ActividadMin, ahora: Date, toleranciaMin: number, ventanaDias: number) → BloqueoAsistencia`

#### función `admitidoParaAsistencia`

¿Desde este estado se puede registrar asistencia? Se necesita la admisión.
En una interna abierta y SIN cupo, una solicitud anterior a V5
(`registered`) cuenta como admitida: nadie tenía que admitirla. Con cupo no
(V6 §4.1): esa solicitud nunca recibió una plaza y contarla superaría el
cupo; la sigue admitiendo el responsable.

Firma: `(a: ActividadMin, actual: RegistrationStatus) → boolean`

## Módulo `constancies`

Módulo Nest `api/src/constancies/certificado-general.module.ts`:

| | |
|---|---|
| Importa | `TypeOrmModule.forFeature([Activity, ActivityRegistration, InternalConstancy, StoredFileRecord]), TrajectoryModule` |
| Controladores |  |
| Proveedores | `CertificadoGeneralService` |
| Exporta | `CertificadoGeneralService` |

Módulo Nest `api/src/constancies/constancies.module.ts`:

| | |
|---|---|
| Importa | `TypeOrmModule.forFeature([ InternalConstancy, StudentProfile, Activity, ActivityRegistration, ]), TrajectoryModule, AccessModule, CertificadoGeneralModule,` |
| Controladores | `ConstanciesController` |
| Proveedores | `ConstanciesService` |
| Exporta |  |

### `api/src/constancies/certificado-general.service.ts`

#### tipo `PendienteGeneral`

Por qué todavía no se entregó el certificado general (§6.3).

#### clase @Injectable `CertificadoGeneralService`

V7.1 D05 · Entrega del certificado institucional GENERAL.

Al cumplirse las dos condiciones —la actividad FINISHED y la lista de
asistencia cerrada—, el archivo real común se entrega a cada asistente
CONFIRMED, sin otro clic. Lo disparan el cierre de la lista, el fin
(automático o manual) y la carga tardía del archivo. Es idempotente: quien
ya tiene su certificado no recibe otro ni cambia el suyo. Sin archivo, queda
pendiente y se dice por qué; nunca se fabrica un PDF. Los ausentes, los
no admitidos y los externos no reciben nada por este camino.

- **constructor** `inyecta: activities ← @InjectRepository(Activity), registrations ← @InjectRepository(ActivityRegistration), constancies ← @InjectRepository(InternalConstancy), files ← @InjectRepository(StoredFileRecord), audit: AuditService, notifications ← @Inject(NOTIFICATION_EMITTER), trajectory ← @Inject(TRAJECTORY_RECALCULATION)`
- **pendienteDe** `(a: Activity, hayArchivo: boolean) → PendienteGeneral | null`
  > ¿Qué falta para entregar? `null` si ya se puede.
- **entregarSiCorresponde** _(async)_ `(activityId: string, actorUserId: string | null) → Promise<ResultadoGeneral>`
  > Entrega a los confirmados que todavía no lo tienen, si ya corresponde.
  - **Entidades:** Activity (findOne) · StoredFileRecord (findOne) · ActivityRegistration (find)
  - **SQL sobre:** `activity_registrations`
  - **Concurrencia:** transacción, SELECT … FOR UPDATE
  - **Auditoría:** `CONSTANCY_ISSUED`
  - **Notificaciones:** `CERTIFICATE_DELIVERED`
  - **Usa:** `audit.record`, `notifications.emit`, `trajectory.requestRecalculation`
  - **Llama internamente a:** `pendienteDe`
- **estado** _(async)_ `(a: Activity) → Promise<{ pendiente: PendienteGeneral | null; mensaje: string | null; archivo: string | null }>`
  > Para la interfaz: estado del certificado general sin entregar nada.
  - **Entidades:** StoredFileRecord (findOne)
  - **Llama internamente a:** `pendienteDe`

#### función `puedeEntregar`

Quién puede entregar o configurar un certificado institucional.

Firma: `(role: string) → boolean`

### `api/src/constancies/constancies.service.ts`

#### clase @Injectable `ConstanciesService`

- **constructor** `inyecta: constancies ← @InjectRepository(InternalConstancy), profiles ← @InjectRepository(StudentProfile), activities ← @InjectRepository(Activity), registrations ← @InjectRepository(ActivityRegistration), teacherScope: TeacherScopeService, trajectory ← @Inject(TRAJECTORY_RECALCULATION), audit: AuditService, notifications ← @Inject(NOTIFICATION_EMITTER), certificadoGeneral: CertificadoGeneralService`
- **create** _(async)_ `(authorizer: AuthenticatedUser, dto: CreateInternalConstancyDto) → Promise<InternalConstancy>`
  > Constancia interna (RF12), hoy solo de consulta.
  >
  > V5 §1.2 y §7.2: Afinia no emite documentos nuevos con apariencia oficial.
  > Se conservan las validaciones (quién puede pedirla, participación
  > confirmada) para que el motivo del rechazo sea claro, y una constancia
  > ya emitida se devuelve tal cual: es historia y no se borra.
  - **Errores:** 400 «El perfil del estudiante no existe.» · 400 «La actividad indicada no existe.» · 403 «Solo Dirección o el responsable de la actividad emiten su constancia.» · 400 «El estudiante no tiene participación registrada en esta actividad.» · 400 «Solo se emite constancia cuando la participación del estudiante está confirmada.» · 403 «CONSTANCY_ISSUANCE_DISABLED: Afinia ya no emite constancias: la asistencia confirmada queda registrada en la trayectoria del estudiante. '
»
  - **Entidades:** StudentProfile (findOne) · Activity (findOne) · ActivityRegistration (findOne) · InternalConstancy (findOne)
  - **Llama internamente a:** `assertActivityAuthorized`, `findOneOrFail`
- **assertActivityAuthorized** _(private)_ `(activity: Activity) → void`
  > "Actividad autorizada por la carrera" (RN-11, Tabla 2.21, Figura 2.24).
  >
  > El documento exige que la constancia solo se emita sobre una actividad
  > autorizada, pero no define un tramite de autorizacion aparte ni un actor que
  > la conceda. Para este proyecto una actividad esta autorizada cuando:
  >
  >   1. fue publicada, es decir salio de borrador y no esta cancelada; y
  >   2. la gestiona el actor institucional que corresponde a su tipo:
  >      academica -> director de carrera, extracurricular -> sociedad
  >      cientifica, o el administrador como soporte.
  >
  > Es una condicion derivada de datos que ya existen, no un modulo nuevo:
  > publicar una actividad siendo el responsable de su tipo ES el acto de
  > autorizacion dentro del alcance del sistema.
  - **Errores:** 400 «La actividad está en borrador: no está autorizada para emitir constancias.» · 400 «La actividad fue cancelada: no está autorizada para emitir constancias.» · 400 «La actividad no fue aprobada por Dirección: no emite constancias.» · 400 «Esta actividad no tiene habilitadas las constancias internas.»
- **gestiona** _(private async)_ `(user: AuthenticatedUser, activity: Activity) → Promise<boolean>`
  > ¿Puede esta persona entregar documentos de esta actividad? Dirección, su
  > creador o uno de sus responsables (V3.2 §16). Cambiar el id en la URL no
  > alcanza: se comprueba siempre en el servidor.
  - **SQL sobre:** `activity_responsibles`
- **findEligible** _(async)_ `(activityId: string, user?: AuthenticatedUser)`
  - **Errores:** 404 «Actividad no encontrada.»
  - **Entidades:** Activity (findOne) · ActivityRegistration (find) · InternalConstancy (find)
  - **Llama internamente a:** `gestiona`, `confirmadosConDocumento`
- **confirmadosConDocumento** _(private async)_ `(activity: Activity)`
  > Confirmados de una actividad, marcando quién ya recibió su documento.
  - **Entidades:** ActivityRegistration (find) · InternalConstancy (find)
- **assertEntregaPosible** _(private)_ `(user: AuthenticatedUser, activity: Activity) → void`
  > Quién entrega y en qué actividad se puede entregar un certificado institucional.
  - **Errores:** 403 «Administración no entrega documentos académicos: lo hace el responsable o Dirección.» · 400 «Esta actividad no entrega un certificado institucional.» · 409 «CERTIFICATE_ACTIVITY_NOT_FINISHED: El certificado se entrega cuando la actividad terminó.» · 400 «Indica primero quién emite el certificado.»
- **assertArchivoPropio** _(private async)_ `(user: AuthenticatedUser, storedFileId: string) → Promise<void>`
  > El archivo del certificado tiene que haberlo subido quien lo entrega.
  - **Errores:** 400
  - **SQL sobre:** `stored_files`
- **deliverInstitutionCertificates** _(async)_ `(user: AuthenticatedUser, activityId: string, dto: { profileIds?: string[]; storedFileId?: string | null; certificateCode?: string | null; replaceReason?: str…)`
  > V3.2 §28.3 y V7.1 D05: el responsable entrega el certificado que emitió la
  > institución. Afinia lo registra con su emisor real (no se atribuye la
  > autoría) y el estudiante no lo vuelve a subir.
  >
  >  - GENERAL: no se elige a nadie ni se sube nada aquí. Se entrega el
  >    archivo común a todos los confirmados, si la actividad terminó y la
  >    lista está cerrada (lo mismo que hace solo el sistema).
  >  - INDIVIDUAL: un estudiante y su propio archivo por entrega. El mismo
  >    archivo no se entrega a dos personas.
  >  - Sin modo (anterior a V7.1): como antes, a los confirmados elegidos.
  >
  > Reintentar no duplica. Un certificado ya entregado no cambia en silencio:
  > reemplazarlo exige motivo y deja la versión anterior en el historial.
  - **Errores:** 404 «Actividad no encontrada.» · 409 «GENERAL_CERTIFICATE_PENDING» · 400 «Elige al menos un participante confirmado.» · 400 «INDIVIDUAL_ONE_BY_ONE» · 409 «INDIVIDUAL_FILE_REUSED» · 400 «Solo se entrega a participantes con la participación confirmada.» · 409 «CERTIFICATE_ALREADY_DELIVERED: Ese estudiante ya recibió su certificado. Reemplazarlo es excepcional: indica el motivo y quedará la versión »
  - **Entidades:** Activity (findOne) · InternalConstancy (findOne, save) · ActivityRegistration (find)
  - **Auditoría:** `CONSTANCY_ISSUED`
  - **Notificaciones:** `CERTIFICATE_DELIVERED`
  - **Usa:** `certificadoGeneral.entregarSiCorresponde`, `audit.record`, `notifications.emit`, `trajectory.requestRecalculation`
  - **Llama internamente a:** `gestiona`, `assertEntregaPosible`, `assertArchivoPropio`
- **setGeneralCertificateFile** _(async)_ `(user: AuthenticatedUser, activityId: string, storedFileId: string)`
  > V7.1 D05: el archivo real común del modo GENERAL. Queda privado hasta la
  > entrega. Si la actividad ya terminó con la lista cerrada, se entrega en el
  > acto; si no, se entregará solo al cumplirse. Una vez entregado no se cambia
  > por aquí: cada certificado se reemplaza con su motivo.
  - **Errores:** 404 «Actividad no encontrada.» · 403 «Administración no entrega documentos académicos: lo hace el responsable o Dirección.» · 400 «NOT_GENERAL_CERTIFICATE: Esta actividad no entrega un certificado general.» · 409 «GENERAL_CERTIFICATE_ALREADY_DELIVERED: El certificado general ya se entregó: no se cambia en silencio. Reemplaza el de cada estudiante con s»
  - **Entidades:** Activity (findOne, update) · InternalConstancy (count)
  - **Auditoría:** `CONSTANCY_ISSUED`
  - **Usa:** `audit.record`, `certificadoGeneral.entregarSiCorresponde`
  - **Llama internamente a:** `gestiona`, `assertArchivoPropio`, `estadoInstitucional`
- **estadoInstitucional** _(async)_ `(user: AuthenticatedUser, activityId: string)`
  > V7.1 D05: modo, si falta algo y cuántos ya lo recibieron, para la interfaz del responsable.
  - **Errores:** 404 «Actividad no encontrada.»
  - **Entidades:** Activity (findOne) · ActivityRegistration (count) · InternalConstancy (count)
  - **Usa:** `certificadoGeneral.estado`
  - **Llama internamente a:** `gestiona`
- **findMine** _(async)_ `(userId: string) → Promise<InternalConstancy[]>`
  - **Errores:** 400 «Aún no has creado tu perfil estudiantil.»
  - **Entidades:** StudentProfile (findOne) · InternalConstancy (find)
  - **Llama internamente a:** `conArchivo`
- **conArchivo** _(private async)_ `(lista: InternalConstancy[]) → Promise<InternalConstancy[]>`
  > V3.2 §28.3: la ruta protegida del certificado entregado, si lo hay.
  - **SQL sobre:** `stored_files`
- **findByStudent** _(async)_ `(user: AuthenticatedUser, profileId: string) → Promise<InternalConstancy[]>`
  > Constancias de un estudiante, respetando el alcance por semestre.
  - **Entidades:** InternalConstancy (find)
  - **Usa:** `teacherScope.assertCanAccessProfile`
- **findByActivity** _(async)_ `(activityId: string) → Promise<InternalConstancy[]>`
  > Constancias emitidas para una actividad.
  - **Entidades:** InternalConstancy (find)
- **findOneOrFail** _(private async)_ `(id: string) → Promise<InternalConstancy>`
  - **Errores:** 404 «Constancia no encontrada.»
  - **Entidades:** InternalConstancy (findOne)
- **findOrphans** _(async)_ `() → Promise<InternalConstancy[]>`
  > Constancias sin actividad asociada (no forman parte del flujo de RF12).
  - **Entidades:** InternalConstancy (find)

## Módulo `certificates`

Módulo Nest `api/src/certificates/certificates.module.ts`:

| | |
|---|---|
| Importa | `TypeOrmModule.forFeature([ExternalCertificate, ExternalCertificateSkill, ExternalCertificateArea, Skill, StudentProfile, AcademicArea]), TrajectoryModule, StorageModule, ActivitiesModule,` |
| Controladores | `CertificatesController` |
| Proveedores | `CertificatesService` |
| Exporta |  |

### `api/src/certificates/certificates.service.ts`

#### interfaz `DatosDeCredencial` (interna)

Lo que se guarda como identidad y clasificación de la credencial.

#### clase @Injectable `CertificatesService`

- **constructor** `inyecta: certificates ← @InjectRepository(ExternalCertificate), profiles ← @InjectRepository(StudentProfile), areas ← @InjectRepository(AcademicArea), skillsRepo ← @InjectRepository(Skill), certificateSkills ← @InjectRepository(ExternalCertificateSkill), areasCert ← @InjectRepository(ExternalCertificateArea), uploads: UploadsService, validation: ValidationService, trajectory ← @Inject(TRAJECTORY_RECALCULATION), eligibility: CredentialEligibilityService, audit: AuditService`
- **eligibleOpportunities** _(async)_ `(userId: string)`
  > V3 §15: oportunidades en las que ya puede adjuntar su credencial.
  - **Usa:** `eligibility.eligibleFor`
  - **Llama internamente a:** `requireProfile`
- **create** _(async)_ `(userId: string, dto: CreateExternalCertificateDto) → Promise<ExternalCertificate>`
  - **Entidades:** ExternalCertificate (save)
  - **Auditoría:** `EXTERNAL_CREDENTIAL_CREATED`
  - **Usa:** `uploads.requireOwned`, `audit.record`, `validation.encaminarCredencial`, `trajectory.requestRecalculation`
  - **Llama internamente a:** `requireProfile`, `datosDeVinculada`, `datosDeHistorica`, `assertNoDuplicada`, `replaceAreas`, `replaceSkills`
- **datosDeVinculada** _(private async)_ `(profileId: string, dto: CreateExternalCertificateDto & { activityId: string }) → Promise<DatosDeCredencial>`
  > V7.1 §5.2 · Vinculada: lo que la credencial hereda de la oportunidad.
  > Solo si de verdad es elegible para este estudiante; el archivo es
  > obligatorio en las nuevas.
  - **Errores:** 409 «CREDENTIAL_ALREADY_ATTACHED» · 400 «CREDENTIAL_OPPORTUNITY_NOT_ELIGIBLE» · 400 «CREDENTIAL_FILE_REQUIRED» · 400 «CREDENTIAL_ISSUER_REQUIRED»
  - **Usa:** `eligibility.alreadyAttached`, `eligibility.oportunidadPara`
- **datosDeHistorica** _(private async)_ `(dto: CreateExternalCertificateDto) → Promise<DatosDeCredencial>`
  > Histórica: lo declara el estudiante, con las validaciones del catálogo de siempre.
  - **Llama internamente a:** `assertAreaExists`, `assertSkillsExist`, `areasDeCredencial`
- **assertNoDuplicada** _(private async)_ `(studentProfileId: string, c: { certificateName: string; issuer: string; issueDate: string | null; sha256: string | null; vinculada: boolean; excepto?: string }) → Promise<void>`
  > V7.1 §5.2: evita duplicados por reintento sin prohibir certificados
  > legítimos distintos que solo comparten el título. Es el mismo certificado
  > si coinciden el nombre, el emisor y la fecha, o si es el mismo archivo
  > (SHA-256) del mismo estudiante. El hash dice que el archivo es idéntico;
  > no dice nada de su autenticidad, y nunca se compara entre estudiantes aquí.
  - **Errores:** 409 «CREDENTIAL_DUPLICATE: Ya registraste esta credencial («${mismo.certificateName}»): mismo nombre, emisor y fecha, o el mismo archivo.»
  - **Entidades:** ExternalCertificate (find)
- **findMine** _(async)_ `(userId: string)`
  - **Entidades:** ExternalCertificate (find)
  - **Llama internamente a:** `requireProfile`
- **update** _(async)_ `(userId: string, id: string, dto: UpdateExternalCertificateDto) → Promise<ExternalCertificate>`
  - **Errores:** 400 «CREDENTIAL_FILE_REQUIRED»
  - **Entidades:** ExternalCertificate (save)
  - **Usa:** `eligibility.descripcionDe`, `uploads.requireOwned`, `uploads.remove`, `validation.encaminarCredencial`, `trajectory.requestRecalculation`
  - **Llama internamente a:** `requireOwned`, `assertAreaExists`, `actualizarAreasYTecnologias`, `cambiarArchivo`, `assertNoDuplicada`
- **actualizarAreasYTecnologias** _(private async)_ `(certificate: ExternalCertificate, dto: UpdateExternalCertificateDto) → Promise<void>`
  > Áreas (si vienen) y, si cambia algo de eso, las tecnologías con su contexto.
  - **Entidades:** ExternalCertificateSkill (find) · ExternalCertificateArea (find)
  - **Llama internamente a:** `areasDeCredencial`, `replaceAreas`, `assertSkillsExist`, `replaceSkills`
- **cambiarArchivo** _(private async)_ `(userId: string, certificate: ExternalCertificate, storedFileId: string | null) → Promise<string | null>`
  > Pone el archivo nuevo (o ninguno) y devuelve el anterior si hay que borrarlo.
  - **Usa:** `uploads.requireOwned`
- **check** _(async)_ `(userId: string, id: string)`
  > V7.1 §5.3 · «Comprobar información»: vuelve a pasar la vinculada por las
  > fases 1 y 2 con su archivo actual. El envío a Dirección no depende de esto.
  - **Usa:** `validation.recomprobarPorEstudiante`
  - **Llama internamente a:** `requireOwned`
- **requestManualReview** _(async)_ `(userId: string, id: string, note: string | null)`
  > V3 §16: pide la revisión manual excepcional de una histórica.
  - **Usa:** `validation.requestManualReview`
  - **Llama internamente a:** `requireOwned`
- **remove** _(async)_ `(userId: string, id: string) → Promise<void>`
  - **Entidades:** ExternalCertificate (delete)
  - **Usa:** `uploads.remove`, `trajectory.requestRecalculation`
  - **Llama internamente a:** `requireOwned`
- **assertSkillsExist** _(private async)_ `(skillIds?: string[] | null) → Promise<void>`
  > Solo tecnologías activas del catálogo (§41, §23).
  - **Errores:** 400
  - **Entidades:** Skill (count)
- **replaceSkills** _(private async)_ `(certificateId: string, skillIds: string[], contextos: { skillId: string; areaId: string | null }[] = []) → Promise<void>`
  - **Entidades:** ExternalCertificateSkill (delete, save)
- **areasDeCredencial** _(private async)_ `(principal: string | null, otras?: string[]) → Promise<string[]>`
  > V3.2 §33: la principal primero, sin repetir; todas existen.
  - **Llama internamente a:** `assertAreaExists`
- **replaceAreas** _(private async)_ `(certificateId: string, areaIds: string[]) → Promise<void>`
  - **Entidades:** ExternalCertificateArea (delete, insert)
- **assertAreaExists** _(private async)_ `(areaId?: string | null) → Promise<void>`
  - **Errores:** 400 «El área académica no existe.»
  - **Entidades:** AcademicArea (exists)
- **requireOwned** _(private async)_ `(userId: string, id: string) → Promise<ExternalCertificate>`
  - **Errores:** 404 «Certificado no encontrado.» · 403 «Solo el propietario puede gestionar este certificado.»
  - **Entidades:** ExternalCertificate (findOne)
- **requireProfile** _(private async)_ `(userId: string) → Promise<StudentProfile>`
  - **Errores:** 400 «Debe crear su perfil estudiantil antes de registrar certificados.»
  - **Entidades:** StudentProfile (findOne)

## Módulo `evidences`

Módulo Nest `api/src/evidences/evidences.module.ts`:

| | |
|---|---|
| Importa | `TypeOrmModule.forFeature([ ProjectEvidence, StudentProfile, Project, ProjectMember, Activity, ActivityRegistration, AcademicArea, ]), TrajectoryModule, StorageModule,` |
| Controladores | `EvidencesController` |
| Proveedores | `EvidencesService` |
| Exporta | `EvidencesService` |

### `api/src/evidences/evidences.service.ts`

#### clase @Injectable `EvidencesService`

- **constructor** `inyecta: evidences ← @InjectRepository(ProjectEvidence), profiles ← @InjectRepository(StudentProfile), projects ← @InjectRepository(Project), members ← @InjectRepository(ProjectMember), activities ← @InjectRepository(Activity), registrations ← @InjectRepository(ActivityRegistration), areas ← @InjectRepository(AcademicArea), uploads: UploadsService, validation: ValidationService, trajectory ← @Inject(TRAJECTORY_RECALCULATION)`
- **create** _(async)_ `(user: AuthenticatedUser, dto: CreateEvidenceDto) → Promise<ProjectEvidence>`
  - **Errores:** 400 «ACTIVITY_EVIDENCE_NOT_REQUIRED»
  - **Entidades:** ProjectEvidence (save)
  - **Usa:** `uploads.requireOwned`, `validation.enqueue`, `trajectory.requestRecalculation`
  - **Llama internamente a:** `requireProfile`, `assertPayloadMatchesType`, `assertProjectAccess`, `assertAreaExists`, `findOneOrFail`
- **findMine** _(async)_ `(userId: string) → Promise<ProjectEvidence[]>`
  - **Entidades:** ProjectEvidence (find)
  - **Llama internamente a:** `requireProfile`
- **remove** _(async)_ `(user: AuthenticatedUser, id: string) → Promise<void>`
  > Elimina la evidencia y, si era un archivo subido, tambien el archivo del
  > almacenamiento: no se dejan huerfanos en disco.
  - **Entidades:** ProjectEvidence (delete)
  - **Usa:** `uploads.remove`, `trajectory.requestRecalculation`
  - **Llama internamente a:** `requireOwned`
- **assertPayloadMatchesType** _(private)_ `(dto: CreateEvidenceDto) → void`
  - **Errores:** 400 «Una evidencia de tipo enlace requiere externalUrl.» · 400
- **findOneOrFail** _(private async)_ `(id: string) → Promise<ProjectEvidence>`
  - **Errores:** 404 «Evidencia no encontrada.»
  - **Entidades:** ProjectEvidence (findOne)
- **requireOwned** _(private async)_ `(user: AuthenticatedUser, id: string) → Promise<ProjectEvidence>`
  - **Errores:** 404 «Evidencia no encontrada.» · 403 «Solo el propietario puede gestionar esta evidencia.»
  - **Entidades:** ProjectEvidence (findOne)
- **requireProfile** _(private async)_ `(userId: string) → Promise<StudentProfile>`
  - **Errores:** 400 «Debe crear su perfil estudiantil antes de registrar evidencias.»
  - **Entidades:** StudentProfile (findOne)
- **assertProjectAccess** _(private async)_ `(user: AuthenticatedUser, projectId: string) → Promise<void>`
  > Solo el creador o un integrante puede adjuntar evidencia a un proyecto.
  - **Errores:** 400 «El proyecto indicado no existe.» · 403 «Solo el creador o un integrante del proyecto puede adjuntar evidencias.»
  - **Entidades:** Project (findOne) · ProjectMember (exists)
- **assertAreaExists** _(private async)_ `(areaId: string) → Promise<void>`
  - **Errores:** 400 «El área académica no existe.»
  - **Entidades:** AcademicArea (exists)

## Módulo `validation`

Módulo Nest `api/src/validation/validation.module.ts`:

| | |
|---|---|
| Importa | `TypeOrmModule.forFeature([ ValidationRecord, StoredFileRecord, ProjectEvidence, ExternalCertificate, StudentProfile, ExternalOpportunityValidationReference, StudentVerifiedEmail, User, ]), StorageModule, TrajectoryModule,` |
| Controladores | `ValidationController, VerifiedEmailsController` |
| Proveedores | `{ provide: OCR_PORT, useFactory: (config: ConfigService) => new TesseractOcrAdapter(config), inject: [ConfigService` |
| Exporta | `ValidationService, ValidationWorker, DocumentExtractionService, LinkCheckerService` |

### `api/src/validation/credential-check.rules.ts`

> Reglas puras de la validación escalonada de credenciales externas (V3 §18–§20).
> 
> Todo lo que decide un nivel de respaldo vive aquí, sin red ni base de
> datos, para que pueda probarse y leerse de un vistazo. El servicio solo
> reúne las señales y llama a estas funciones.
> 
> La regla de confianza (§20) se cumple así:
>   - con una fuente oficial verificable, se comprueba de forma determinista;
>   - con solo archivo u OCR, el respaldo es parcial (SUPPORTED como mucho);
>   - si no se puede concluir, no se inventa una conclusión (INCONCLUSIVE).

#### constante `BADGE_PLATFORM_DOMAINS`

Plataformas de credenciales digitales que emiten en nombre de terceros.

Valor: `[ 'credly.com', 'youracclaim.com', 'accredible.com', 'credential.net', 'badgr.com', 'badgr.io', 'openbadgefactory.com', 'parchment.com', ] as const`

#### constante `KNOWN_ISSUER_DOMAINS`

Emisores conocidos y sus dominios de verificación.

La clave se busca como palabra dentro del emisor declarado («Cisco
Networking Academy» → cisco). Sirve para las credenciales históricas, que
no traen dominios esperados de una oportunidad. Es un catálogo inicial,
no una promesa de universalidad (§20): un emisor que no está aquí no
puede corroborarse por dominio, y se dice.

#### función `hostMatches`

`host` es `dominio` o un subdominio suyo. Nunca por subcadena: `evilcredly.com` no es `credly.com`.

Firma: `(host: string, domain: string) → boolean`

#### función `officialDomainsFor`

Dominios oficiales contra los que se juzga una URL de verificación.

Devuelve `null` cuando no hay base para juzgar: emisor desconocido y sin
dominios esperados. En ese caso una URL que responde no corrobora nada,
porque cualquiera puede publicar una página con el texto que quiera.

Firma: `(issuer: string | null, expected: readonly string[] = []) → string[] | null`

#### función `isOfficialUrl`

¿La URL apunta a un dominio oficial? `null` si no hay base para decirlo.

Firma: `(url: string | null, official: string[] | null) → boolean | null`

#### función `htmlToText`

Texto visible de una página HTML: sin scripts, estilos ni etiquetas.

Firma: `(html: string) → string`

#### función `phraseFound`

¿Aparecen en el texto la mayoría de las palabras significativas de `frase`?

Firma: `(text: string, frase: string | null | undefined, umbral = 0.6) → boolean`

#### función `credentialIdFound`

¿Aparece el código de credencial, tal cual (sin distinguir mayúsculas)?

Firma: `(text: string, id: string | null | undefined) → boolean`

#### función `holderFound`

El nombre del titular aparece completo (nombre y apellido).

Firma: `(text: string, holder: string) → boolean`

#### constante `ETIQUETAS_DE_TITULAR` (interna)

Etiquetas con las que una página nombra al titular. La inicial puede ir en
mayúscula o en minúscula; el resto se escribe tal cual.

Valor: `[ 'issued to', 'awarded to', 'earned by', 'presented to', 'granted to', 'otorgado a', 'otorgada a', 'emitido a', 'emitida a', 'expedido a', 'expedida a', 'conferido a', 'conferida a', ]`

#### función `finEn` (interna)

Fin de lo que reconoce `re` (con bandera «y») justo en `desde`, o -1.

Firma: `(re: RegExp, texto: string, desde: number) → number`

#### función `finDeEspacios` (interna)

Firma: `(texto: string, desde: number) → number`

#### función `finDeEtiqueta` (interna)

Fin de la etiqueta que empieza en `i`, o -1.

Firma: `(texto: string, i: number) → number`

#### función `inicioDelNombre` (interna)

Tras la etiqueta va «: » o al menos un espacio; devuelve dónde empieza el nombre, o -1.

Firma: `(texto: string, finEtiqueta: number) → number`

#### función `finDeOtraPalabra` (interna)

Fin de la palabra siguiente del nombre (con su partícula, si la hay), o -1.

Firma: `(texto: string, desde: number) → number`

#### función `nombreEn` (interna)

Nombre de dos a cinco palabras que empieza en `inicio`, o null.

Firma: `(texto: string, inicio: number) → string | null`

#### función `pageRecipientName`

Nombre que la página declara como titular, si lo dice con una etiqueta
reconocible. `null` si no hay etiqueta: nunca se adivina un nombre suelto.

Se lee por pasos para que ninguna expresión regular sea compleja
(SonarQube S5843). Da lo mismo que la expresión única de antes;
test/jest/unit/titular-de-pagina.spec.ts lo comprueba con miles de entradas.

Firma: `(text: string) → string | null`

#### función `comparePage`

Firma: `(text: string, ctx: { holderName: string; credentialId: string | null; course: string | null; issuer: string | null }) → PageComparison`

#### función `destinatarioOb2` (interna)

OB 2.0: el destinatario, por correo en claro o por hash `sha256$…` con su sal.

Firma: `(r: Record<string, any>, emails: string[]) → boolean | null`

#### función `destinatarioVc` (interna)

VC / OB 3.0: el sujeto, por correo si lo trae; si no, por nombre.

Firma: `(sujeto: Record<string, any> | undefined, ctx: { emails: string[]; holderName: string }) → boolean | null`

#### función `parseOpenBadge`

Reconoce una aserción Open Badges 2.0 o una credencial verificable (OB 3.0).

- OB 2.0 «hosted»: la aserción publicada por el emisor en su dominio ES la
  verificación. El destinatario se comprueba con el hash `sha256$…` y la
  sal que trae, contra los correos del estudiante.
- VC / OB 3.0: se valida la estructura, el sujeto y el estado; la prueba
  criptográfica se informa como presente, pero no se da por verificada
  (verificarla exige resolver claves del emisor y canonicalizar JSON-LD,
  fuera del alcance del MVP; se dice en lugar de simularlo).

Firma: `(json: unknown, ctx: { fetchedUrl: string | null; emails: string[]; holderName: string }) → OpenBadgeResult | null`

#### función `sameResource` (interna)

Firma: `(a: string, b: string) → boolean`

#### función `bloqueOpenBadges` (interna)

Lo que trae un bloque tEXt/iTXt con la clave «openbadges»: la aserción (JSON)
o su URL; `null` si no se puede leer; `undefined` si el bloque es de otra cosa.

Firma: `(tipo: string, datos: Buffer) → InsigniaHorneada | null | undefined`

#### función `readBakedBadge`

Busca una aserción Open Badges horneada en un PNG (§18.3).

El estándar la guarda en un bloque `iTXt` (o `tEXt`) con la clave
`openbadges`: puede ser la aserción en JSON o la URL donde está publicada.

Firma: `(png: Buffer) → { json: unknown; url: string | null } | null`

#### función `decisionPorInsignia` (interna)

Lo que decide por sí sola una insignia: revocada o de otra persona, o verificada en fuente oficial.

Firma: `(i: CredentialCheckInput) → CredentialCheckStatus | null`

#### función `decisionPorEnlace` (interna)

Lo que decide el enlace cuando no está disponible o no es oficial.

Firma: `(i: CredentialCheckInput) → CredentialCheckStatus | null`

#### función `decideCredentialCheck`

Firma: `(i: CredentialCheckInput) → CredentialCheckStatus`

#### tipo `CredentialContradiction`

Contradicciones que marcan una credencial como FLAGGED (§19).

#### función `decideCredentialBacking`

Nivel de respaldo determinista (§19).

FLAGGED gana a todo: una contradicción significativa se señala aunque
otra señal sea buena. No se borra nada: queda para revisión (§19).
CORROBORATED solo con una señal verificable fuerte; un archivo legible,
un OCR coherente o un contexto de oportunidad que coincide dan SUPPORTED.

Firma: `(i: BackingInput) → BackingTier`

#### constante `MANUAL_REVIEW_CHECKS`

¿Puede pedirse la revisión manual excepcional? Solo histórica y sin verificador que concluya.

Valor: `[ CredentialCheckStatus.NO_VERIFIER, CredentialCheckStatus.INCONCLUSIVE, CredentialCheckStatus.UNREACHABLE, CredentialCheckStatus.REACHABLE_NO_STRUCTURED_PROOF, ]`

#### función `deriveCredentialValidationStatus`

Estado de validación (§6.2, A.8), derivado de lo ya registrado.

- AUTO_VERIFIED: la fuente oficial identifica la credencial y al titular, sin contradicciones.
- REJECTED: contradicción fuerte de una fuente oficial (otro titular, revocada) o decisión humana documentada.
- INCONCLUSIVE: no se pudo comprobar (proveedor caído, verificador apagado) o una revisión sin fuente externa.
- MANUAL_REVIEW_REQUIRED: no hay verificador que concluya, o algo no cuadra sin ser una prueba de falsedad.

Indisponibilidad no es falsedad, y una revisión que solo miró el documento no verifica (B31, B32).

Firma: `(i: ValidationStatusInput) → CredentialValidationStatus`

#### constante `PROVIDER_ADAPTERS`

Verificadores de proveedor (V4.1 §6.3, actualizado en V9).

V9 probó cada portal con una consulta real (23/11/2026):
 - Credly responde su aserción Open Badges 2.0 en JSON por una API pública
   (`api.credly.com/v1/obi/v2/badge_assertions/{id}`): **integrado**. El
   destinatario va como hash con sal de su correo; se reconoce con los
   correos que el estudiante comprobó.
 - Udemy (Cloudflare «Just a moment…»), Huawei (Akamai «Access Denied»),
   Accredible (API con token) y Cisco NetAcad (página que exige JavaScript)
   bloquean las consultas automáticas. No se intenta burlar esos bloqueos:
   quedan sin conclusión y van a revisión humana, nunca a «falso».

#### función `providerSupportFor`

Proveedor reconocido por emisor o dominio de la URL, con su estado de integración.

Firma: `(issuer: string | null, url: string | null) → { provider: string; integrated: boolean; note: string } | null`

### `api/src/validation/credential-integrity.rules.ts`

> V9 · Reglas puras de integridad de credenciales externas.
> 
>  - coherencia entre el código impreso y el que lleva el QR;
>  - normalización de códigos y enlaces para detectar la misma credencial
>    registrada por dos estudiantes;
>  - el conector de Credly (IBM, Cisco, AWS, Microsoft…): de la página
>    pública de la insignia a su aserción Open Badges oficial.
> 
> Sin base de datos ni red: se prueban con datos fijos.

#### función `normalizarCodigo`

Código comparable: mayúsculas y solo letras y dígitos.

Firma: `(c: string | null | undefined) → string | null`

#### función `fichasDeCodigo`

Fichas con forma de identificador (≥ 6 caracteres y al menos un dígito).

Firma: `(texto: string) → string[]`

#### función `forma` (interna)

Forma de un código: letras iniciales y largo. «ICTCRA20250827001275» → «ICTCRA:20».

Firma: `(c: string) → string`

#### función `qrContradiceCodigo`

¿El QR lleva un código **de la misma forma** que el impreso, pero distinto?

Es la huella típica de una edición: se cambió el número impreso y se dejó el
QR original (que apunta a la credencial de otra persona). Se exige la misma
forma —mismas letras iniciales y mismo largo— y que compartan el comienzo,
para no confundir el número del certificado con otro identificador que
también viaja en el QR (por ejemplo, el UUID de una insignia de Credly).

Firma: `(codigosImpresos: (string | null | undefined)[], qrPayloads: string[]) → { impreso: string; enQr: string } | null`

#### función `enlaceDeCredencial`

Enlace comparable entre estudiantes: sin esquema, sin «www.», sin barra
final, sin fragmento y con el host en minúsculas. Solo enlaces que
identifican **una** credencial (con una ficha tipo código en la ruta o en la
consulta): la portada de un proveedor la comparten todos y no dice nada.

Firma: `(url: string | null | undefined) → string | null`

#### constante `CREDLY_ASSERTION_API`

API pública Open Badges 2.0 de Credly: devuelve la aserción oficial en JSON.

Valor: `'https://api.credly.com/v1/obi/v2/badge_assertions/'`

#### función `credlyBadgeId`

UUID de una insignia de Credly a partir de su enlace público, o null.

Firma: `(url: string | null | undefined) → string | null`

#### función `credlyAssertionUrl`

Dirección de la aserción oficial para un enlace de Credly, o null si no lo es.

Firma: `(url: string | null | undefined) → string | null`

#### función `credlyAssertionMatches`

¿La aserción que devolvió Credly es la de esa insignia? Su `id` puede venir
con la forma de la API o con la de la página pública; basta con que sea de
Credly y lleve el mismo UUID.

Firma: `(assertionId: unknown, badgeId: string) → boolean`

#### función `firmanteEsEmisor`

¿El firmante del PDF es el emisor declarado? Por organización o nombre del
certificado (alguna palabra distintiva del emisor, de 4 letras o más: «Huawei
ICT Academy» frente a «Huawei Technologies Co., Ltd.») o por el dominio de
su correo frente a los dominios oficiales del emisor.

Es tolerante a propósito porque solo se consulta cuando la cadena del
firmante ya llegó a una raíz pública: esa autoridad comprobó la
organización, así que nadie consigue un certificado «Huawei» de confianza.

Firma: `(firmante: { organization: string | null; name: string | null; email: string | null }, emisorDeclarado: string | null, dominiosOficiales: string[] | null) → boolean | null`

### `api/src/validation/credential-phases.rules.ts`

#### tipo `EstadoDeFase`

V7.1 §5.4 · Las tres fases de ayuda a la revisión, tal como se muestran.

Cada fase dice lo que de verdad pasó: «no aplica», «omitida», «pendiente»,
un resultado con sus limitaciones, o un error técnico. Nunca un check verde
ficticio, y sin códigos internos: esos quedan en los registros técnicos.

#### función `faseSinResultado` (interna)

Lo común a las fases 1 y 2 antes de que haya un resultado.

Firma: `(r: Registro, fase: 1 | 2, titulo: string) → FaseDeCredencial | null`

#### función `fase1` (interna)

Firma: `(r: Registro) → FaseDeCredencial`

#### función `fase2` (interna)

Firma: `(r: Registro) → FaseDeCredencial`

#### función `fase3` (interna)

Firma: `(r: Registro, cert: { storedFileId: string | null; certificateUrl: string | null }) → FaseDeCredencial`

#### función `fasesDeCredencial`

Firma: `(r: Registro, cert: { storedFileId: string | null; certificateUrl: string | null }) → FaseDeCredencial[]`

### `api/src/validation/credential-route.rules.ts`

> V7.1 §5.2–§5.3 · Reglas puras del envío de una credencial externa.
> 
> Sin base de datos ni red: el servicio decide con ellas y las pruebas
> unitarias las fijan.

#### tipo `RutaDeCredencial`

Qué hace el sistema con una credencial al enviarse.

#### función `rutaDeCredencial`

- Histórica (antes o fuera de Afinia): las fases 1 y 2 no aplican. No se
  lee el archivo ni se consulta nada; va directo a Dirección.
- Vinculada sin certificado modelo: se omiten por falta de referencia.
- Vinculada con modelo: se comprueba (fase 1 con el modelo, fase 2 con el
  QR, el enlace o el código).

Firma: `(source: ExternalCredentialSource, tieneModelo: boolean) → RutaDeCredencial`

#### función `tieneEvidenciaMinima`

D08: la evidencia mínima no cambia. Un archivo o un enlace individual
bastan para pedir la revisión; sin ninguno de los dos, la credencial queda
declarada y no llega a Dirección.

Firma: `(c: { storedFileId: string | null; certificateUrl: string | null }) → boolean`

#### función `revisionDecidida`

¿Hay una decisión de Dirección (no solo un pedido)?

Firma: `(estado: ManualReviewStatus | null | undefined) → boolean`

#### función `resultadoVigente`

C19 / C28: un resultado del worker se aplica solo si el trabajo sigue
siendo el suyo. Es decir, la fila sigue en proceso, la reclamó él y el
archivo es el mismo. Si el estudiante reemplazó el archivo o se volvió a
encaminar mientras tanto, el resultado viejo se descarta.

Firma: `(actual: Pick<ValidationRecord, 'status' | 'claimedBy' | 'fileSha256'>, reclamado: Pick<ValidationRecord, 'claimedBy' | 'fileSha256'>) → boolean`

#### constante `MAX_RESULTADOS_ARCHIVADOS`

Cuántos intentos anteriores se conservan por credencial.

Valor: `10`

#### función `hayResultadoQueArchivar`

¿Hay algo que valga la pena archivar antes de volver a empezar?

Firma: `(r: ValidationRecord) → boolean`

#### función `fotoDelResultado`

Foto del resultado vigente, tal como quedó, para el historial.

Firma: `(r: ValidationRecord, reason: PreviousValidationResult['reason'], ahora = new Date()) → PreviousValidationResult`

#### función `archivar`

El historial con la foto nueva al principio, acotado.

Firma: `(historial: PreviousValidationResult[] | null | undefined, foto: PreviousValidationResult) → PreviousValidationResult[]`

### `api/src/validation/credential-verifier.service.ts`

#### función `candidatosDeVerificacion` (interna)

Dónde se puede comprobar, por orden de preferencia: lo declarado, el QR, el documento y la insignia.

Firma: `(i: VerifyInput) → { url: string; source: CredentialCheckResult['urlSource'] }[]`

#### función `leerCuerpo` (interna)

Lo que dice la página: una insignia en JSON (que reemplaza a la del archivo)
o, si no la hay, la comparación de su texto con lo declarado.

Firma: `(cuerpo: string, contentType: string | null, urlConsultada: string, i: VerifyInput, previa: OpenBadgeResult | null) → { openBadge: OpenBadgeResult | null; page: PageComparison | null }`

#### función `resumenDeInsignia` (interna)

Lo que se guarda de la insignia en el resultado.

Firma: `(ob: OpenBadgeResult | null)`

#### clase @Injectable `CredentialVerifierService`

Verificación contra la fuente oficial (V3 §18.2, §18.3).

1. elige la URL: la declarada, la del QR, la del documento o la de la insignia;
2. la consulta con la protección SSRF de siempre —también la del QR, que
   la escribió quien imprimió el documento, no el sistema—;
3. juzga el dominio contra los oficiales del emisor;
4. compara la página (o la insignia) con lo declarado.

No promete universalidad (§20): una página que necesita JavaScript o
inicio de sesión queda «responde, sin prueba legible», no «falsa».

- **constructor** `inyecta: links: LinkCheckerService, proofs: ProofVerifierService`
- **conFirma** _(private async)_ `(ob: OpenBadgeResult | null, crudo: unknown, ctx: { emails: string[]; holderName: string }) → Promise<OpenBadgeResult | null>`
  > V8: si la insignia trae firma (Data Integrity o VC-JWT), se comprueba de
  > verdad. Antes `proofVerified` era siempre false: la firma se detectaba,
  > pero no se validaba. Una firma inválida nunca rebaja nada por sí sola; una
  > válida y del emisor cuenta como prueba fuerte (§18.3).
  - **Usa:** `proofs.verify`
- **completarCredly** _(private async)_ `(ob: OpenBadgeResult, i: VerifyInput) → Promise<OpenBadgeResult>`
  > V9: Credly guarda la clase de la insignia y su emisor en direcciones
  > aparte. Se consultan (con la misma protección SSRF) para saber **quién**
  > la emitió: en Credly emite cualquier organización, así que una insignia
  > «Cisco» de un emisor que no es Cisco no corrobora nada.
  - **Llama internamente a:** `json`
- **json** _(private async)_ `(url: string) → Promise<Record<string, any> | null>`
  > JSON de una dirección pública, con la protección SSRF del verificador de enlaces.
  - **Usa:** `links.fetchPage`
- **verify** _(async)_ `(i: VerifyInput) → Promise<VerifyOutput>`
  - **Usa:** `links.fetchPage`
  - **Llama internamente a:** `conFirma`, `completarCredly`

#### función `emisorCoincide`

V9: ¿el emisor de la insignia es el declarado? Por nombre (alguna palabra
distintiva del emisor declarado) o por el dominio de su sitio frente a los
dominios oficiales conocidos de ese emisor. `null` si no hay con qué juzgar.

Firma: `(issuerName: string | null, issuerUrl: string | null, i: Pick<VerifyInput, 'issuer' | 'expectedDomains'>) → boolean | null`

### `api/src/validation/document-comparison.rules.ts`

> V7.1 §5.3 · Fase 1: comparación documental con el certificado modelo.
> 
> Compara los textos **estables** del modelo (curso, proveedor, estructura)
> con el texto del archivo del estudiante. Lo variable no se compara: el
> titular del modelo es otra persona, y las fechas y los códigos cambian de
> un certificado a otro. El resultado dice qué coincide, qué varía y qué
> falta. No es un porcentaje de autenticidad ni decide nada: es ayuda para la
> revisión de Dirección.
> 
> Funciones puras: sin archivos ni red.

#### constante `FRASES_DE_TITULAR` (interna)

Frases con las que un certificado presenta a su titular (español e inglés).

#### constante `UMBRAL_VARIACION` (interna)

Proporción de palabras compartidas para hablar de «variación» y no de «falta».

Valor: `0.6`

#### función `normalizarTexto`

Firma: `(s: string) → string`

#### función `palabras` (interna)

Palabras con contenido: tres letras o más.

Firma: `(normalizada: string) → string[]`

#### función `esVariable` (interna)

Una fecha, un código o un número largo: cambia de un certificado a otro.

Firma: `(original: string, normalizada: string) → boolean`

#### función `esLineaDeTitular` (interna)

Firma: `(normalizada: string, titularModelo: string | null) → boolean`

#### función `lineasEstables`

Líneas estables del modelo: las que todo certificado de ese curso repite.

Firma: `(textoModelo: string, titularModelo: string | null = null) → string[]`

#### función `compararConModelo`

Compara el modelo con el archivo. `titularModelo` es el nombre que la
extracción encontró en el modelo, si encontró alguno: sus líneas no se
comparan (no es una discrepancia que el estudiante tenga otro nombre).

Firma: `(textoModelo: string, textoArchivo: string, opciones: { titularModelo?: string | null; modeloPorOcr?: boolean; archivoPorOcr?: boolean } = {}) → ComparacionDocumental`

### `api/src/validation/document-extraction.service.ts`

#### interfaz `FullExtraction`

Resultado completo: lo persistible más lo que solo se usa para comparar.

#### clase @Injectable `DocumentExtractionService`

Extracción documental (especificacion §29).

El orden lo fija la propia especificación y no es arbitrario: el texto nativo
de un PDF es exacto, el OCR es una aproximación y el QR es una tercera
fuente que puede corroborar lo que las otras dos dijeron. Se empieza por lo
fiable y solo se baja un escalón cuando el anterior no dio lo suficiente.

  1. texto nativo del PDF;
  2. detección de QR (V3 §18: la URL oficial vale más que cualquier OCR);
  3. si no hay texto suficiente, OCR;
  4. normalización;
  5. candidatos de metadata.

Nada de esto afirma que el documento sea auténtico. Determina qué puede
corroborarse técnicamente, que es la responsabilidad del Motor de Validación
y no la del de Afinidad (§26).

- **constructor** `inyecta: ocr ← @Inject(OCR_PORT)`
- **extract** _(async)_ `(buffer: Buffer, mimeType: string) → Promise<ExtractedDocumentData>`
  - **Llama internamente a:** `extractFull`
- **extractFull** _(async)_ `(buffer: Buffer, mimeType: string) → Promise<FullExtraction>`
  - **Usa:** `ocr.recognize`
  - **Llama internamente a:** `readQr`
- **readQr** _(private async)_ `(buffer: Buffer, mimeType: string) → Promise<string[]>`
  > Códigos QR presentes en la imagen (§29, paso 3).
  >
  > Solo sobre PNG y JPG: leer un QR de un PDF exigiría rasterizarlo, que es
  > otra dependencia pesada. §128 pide el QR «si es viable», y sobre imagen lo
  > es con tres paquetes pequeños; sobre PDF no, y se dice en lugar de
  > simularlo.
  - **Llama internamente a:** `decodeImage`
- **decodeImage** _(private)_ `(buffer: Buffer, mimeType: string) → { data: Uint8ClampedArray; width: number; height: number } | null`
  > Imagen a píxeles RGBA, que es lo que espera el lector de QR.

### `api/src/validation/forensics/forensic-report.ts`

#### tipo `ForensicSeverity`

V9 · Análisis forense del archivo de una credencial externa.

El validador de V3 comprueba lo que el documento **dice** contra la fuente
oficial. Esto mira el **archivo en sí**: con qué se hizo, si se retocó
después de emitido, si trae una firma digital que se pueda comprobar y si
declara haber sido generado por inteligencia artificial.

Reglas de interpretación (las aplica `decideCredentialBacking`):

- Una señal `critical` es una contradicción: la credencial queda Observada.
  Solo se usan para hechos comprobables (firma rota, edición posterior a la
  firma, marca explícita de contenido generado por IA).
- Una señal `warning` nunca acusa, pero impide que el documento por sí solo
  dé respaldo: hace falta una fuente oficial o una persona.
- `info` se muestra a quien revisa y no cambia nada.

Nada de esto prueba que un documento sin señales sea auténtico: la ausencia
de rastros de edición no es una prueba (los metadatos se pueden borrar).

#### constante `emptyReport`

#### constante `EDITORES_DE_IMAGEN` (interna)

Editores de imagen: con ellos se cambia un nombre sobre un certificado escaneado.

#### constante `EDITORES_EN_LINEA` (interna)

Editores de PDF y de diseño, casi siempre en línea.

#### constante `REIMPRESION` (interna)

«Imprimir a PDF»: no es una edición, pero ya no es el archivo del emisor.

Valor: `[ [/microsoft:?\s*print to pdf/i, 'Microsoft Print to PDF'], [/cutepdf/i, 'CutePDF'], [/pdfcreator/i, 'PDFCreator'], [/bullzip/i, 'Bullzip'], [/dopdf/i, 'doPDF'], [/skia\/pdf/i, 'Chrome (imprimir)'], ]`

#### constante `GENERADORES_IA` (interna)

Herramientas de generación con IA que dejan su nombre en los metadatos.

#### constante `FUENTE_IA` (interna)

IPTC Digital Source Type: el vocabulario estándar para declarar contenido de IA.

Valor: `/(trainedAlgorithmicMedia|compositeWithTrainedAlgorithmicMedia|algorithmicMedia|compositeSynthetic)/`

#### función `clasificarPrograma`

Firma: `(nombre: string | null) → ForensicSignal | null`

#### función `fuenteIa`

Marca IPTC de contenido generado por IA en un bloque de metadatos completo
(XMP o manifiesto C2PA). Es un URI del vocabulario estándar: no aparece por
casualidad en el título de un curso.

Solo marcas explícitas: no se «adivina» si una imagen parece hecha con IA.
Un detector estadístico daría falsos positivos y acusaría a estudiantes
honestos; una marca escrita por la propia herramienta no.

Firma: `(metadatos: string) → string | null`

#### función `generadorIa`

Generador de IA en un campo de **programa** (CreatorTool, Producer,
Software, claim_generator). Nunca se busca en el texto visible ni en el
título: un certificado del curso «Generative AI with Gemini» no es una
imagen generada por Gemini.

Firma: `(programa: string | null) → string | null`

#### función `recortar`

Firma: `(s: string, max = 120) → string`

#### función `agregarSenal`

Agrega una señal sin repetir el mismo código con el mismo detalle.

Firma: `(lista: ForensicSignal[], s: ForensicSignal | null) → void`

#### constante `CRITICAL_FORENSIC_CODES`

Las señales que convierten la credencial en Observada.

Valor: `[ 'ai_generated', 'signature_broken', 'modified_after_signature', ]`

### `api/src/validation/forensics/forensics.service.ts`

#### clase @Injectable `ForensicsService`

V9 · Orquesta el análisis forense de un archivo de credencial.

Nunca lanza: si algo no se puede leer, el informe queda vacío y el resto
de la validación sigue. Un archivo raro no debe tumbar al worker ni, peor,
hacer que una credencial quede sin evaluar.

- **analyze** _(async)_ `(buffer: Buffer, mimeType: string, ctx: ForensicsContext) → Promise<ForensicReport>`
  - **Llama internamente a:** `pdf`
- **pdf** _(private async)_ `(buffer: Buffer, ctx: ForensicsContext) → Promise<ForensicReport>`

#### función `firmadoPorElEmisor`

¿El documento está firmado por el emisor de forma verificable de punta a
punta? Integridad, firma válida, raíz pública, firmante = emisor y nada
agregado después de firmar.

Firma: `(r: ForensicReport | null) → boolean`

### `api/src/validation/forensics/image-forensics.ts`

#### constante `PNG_FIRMA` (interna)

V9 · Lectura forense de una imagen PNG o JPEG, sin dependencias nuevas.

 - PNG: bloques de texto (tEXt, iTXt, zTXt), EXIF (eXIf) y C2PA (caBX).
 - JPEG: EXIF (APP1), XMP (APP1), Photoshop (APP13) y C2PA/JUMBF (APP11).

Marcas de IA que se reconocen, todas escritas por la propia herramienta:
 - IPTC DigitalSourceType «trainedAlgorithmicMedia» (XMP o C2PA): lo usan
   OpenAI, Adobe Firefly, Google, Microsoft y Meta;
 - el generador del manifiesto C2PA (claim_generator);
 - parámetros de Stable Diffusion (AUTOMATIC1111 «parameters», ComfyUI
   «prompt»/«workflow», InvokeAI, NovelAI).

Además, un hash perceptual (dHash de 256 bits) para reconocer la misma
imagen aunque se haya vuelto a comprimir o recortar levemente.

Valor: `Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])`

#### constante `CLAVES_PNG_IA` (interna)

Claves de texto PNG que solo escriben los generadores de imágenes con IA.

Valor: `new Set(['parameters', 'prompt', 'workflow', 'dream', 'invokeai_metadata', 'sd-metadata', 'generation_data'])`

#### función `analyzeImage`

Firma: `(buffer: Buffer, mimeType: string) → ForensicReport`

#### función `leerPng`

Firma: `(png: Buffer) → MetaImagen | null`

#### función `textoPng` (interna)

Firma: `(tipo: string, d: Buffer) → { clave: string; valor: string } | null`

#### función `procesarTextoPng` (interna)

Firma: `(m: MetaImagen, clave: string, valor: string) → void`

#### función `leerJpeg`

Firma: `(jpg: Buffer) → MetaImagen | null`

#### función `procesarExif`

EXIF (TIFF): Software (0x0131), DateTime (0x0132) y Artist (0x013b) del IFD0.

Firma: `(m: MetaImagen, tiff: Buffer) → void`

#### función `generadorC2pa`

`claim_generator` de un manifiesto C2PA (cadena CBOR que le sigue).

Firma: `(manifiesto: string) → string | null`

#### función `dHashDeImagen`

dHash de 256 bits: la imagen en gris reducida a 17×16 y, por fila, si cada
celda es más clara que la siguiente. Sobrevive a recompresión, cambio de
tamaño y leves ajustes de brillo; cambia si cambia el contenido.

Firma: `(buffer: Buffer, mimeType: string) → string | null`

#### función `hamming`

Bits distintos entre dos hashes hexadecimales del mismo largo.

Firma: `(a: string, b: string) → number`

#### función `decodificar` (interna)

Firma: `(buffer: Buffer, mimeType: string) → { data: Uint8Array; width: number; height: number } | null`

#### función `reducir` (interna)

Promedio por área a W×H en escala de grises (luma BT.601).

Firma: `(rgba: Uint8Array, w: number, h: number, W: number, H: number) → number[]`

### `api/src/validation/forensics/pdf-forensics.ts`

> V9 · Lectura forense de un PDF, sin dependencias.
> 
> Qué mira:
>  - los diccionarios /Info de todas las revisiones (Producer, Creator,
>    fechas) y el XMP (CreatorTool, historial de guardado, origen IA);
>  - cuántas veces se guardó el archivo sobre sí mismo (actualizaciones
>    incrementales, cada una termina en `%%EOF`);
>  - las firmas digitales: dónde están, qué cubren y qué viene después.
> 
> La comprobación criptográfica de la firma vive en `pdf-signature.ts`; aquí
> solo se localizan los bytes. Todo está acotado: un PDF malformado o enorme
> no puede colgar al worker.

#### interfaz `PdfSignatureLocation`

Firma localizada en el archivo, todavía sin comprobar.

#### constante `MAX_DECODIFICADO` (interna)

Límite de bytes descomprimidos que se examinan en busca de metadatos.

Valor: `8 * 1024 * 1024`

#### constante `MAX_FIRMAS` (interna)

Límite de firmas que se procesan: un certificado real trae una o dos.

Valor: `5`

#### constante `UN_DIA_MS` (interna)

Tolerancia entre creación y modificación antes de considerarlo «modificado después».

Valor: `24 * 60 * 60 * 1000`

#### función `analyzePdf`

Firma: `(buffer: Buffer, now: Date = new Date()) → PdfForensics`

#### función `flujosDecodificados` (interna)

Firma: `(buffer: Buffer) → Generator<string>`

#### función `valoresDeClave`

Valores de `/Clave (cadena)` o `/Clave <hex>` en todo el texto.

Firma: `(texto: string, clave: string) → string[]`

#### función `cadenaLiteral` (interna)

Cadena literal `( … )` con escapes y paréntesis anidados.

Firma: `(texto: string, abre: number) → string | null`

#### función `cadenaHex` (interna)

Firma: `(texto: string, abre: number) → string | null`

#### función `decodificarCadenaPdf` (interna)

UTF-16BE con BOM, UTF-8 con BOM o PDFDocEncoding (≈ latin1).

Firma: `(b: Buffer) → string`

#### función `fechaPdf`

`D:YYYYMMDDHHmmSSOHH'mm'` → Date.

Firma: `(v: string) → Date | null`

#### función `fechaIso` (interna)

Firma: `(v: string) → Date | null`

#### función `bloqueXmp`

Firma: `(texto: string) → string | null`

#### función `etiquetasXmp`

Valores de una propiedad XMP, como atributo o como elemento.

Firma: `(xmp: string, nombre: string) → string[]`

#### función `programasDeXmp`

Programas que tocaron el archivo según el XMP: CreatorTool, Producer y el historial.

Firma: `(xmp: string) → string[]`

#### función `desescaparXml` (interna)

Firma: `(s: string) → string`

#### función `contarRevisiones`

Revisiones = marcas `%%EOF`. Un PDF linealizado («optimizado para la web»)
trae dos de fábrica, así que se descuenta una.

Firma: `(buffer: Buffer) → number`

#### función `localizarFirmas`

Localiza las firmas: /ByteRange y el /Contents que queda en el hueco.

Firma: `(buffer: Buffer) → PdfSignatureLocation[]`

#### función `esAgregadoBenigno`

Lo agregado después de la **última** firma es benigno solo si es
información de validación a largo plazo (LTV): el diccionario DSS/VRI, el
catálogo reescrito para apuntarlo y flujos **nuevos** con certificados,
respuestas OCSP o CRL. Todo eso lo agregan los firmadores legítimamente.

Cualquier otra cosa es una edición posterior a la firma: una página, una
anotación, una fuente o —el truco más fino— volver a definir un objeto que
ya existía (por ejemplo, el flujo de contenido de la página con otro nombre).
Por eso un flujo nuevo solo se acepta si su número de objeto no existía.

Firma: `(resto: Buffer, firmado: Buffer) → boolean`

#### función `largoDer`

Largo total de un SEQUENCE DER (cabecera incluida), o null si no lo es.

Firma: `(b: Buffer) → number | null`

#### función `primero` (interna)

Firma: `(s: Set<string>) → string | null`

#### función `minimo` (interna)

Firma: `(ds: Date[]) → Date | null`

#### función `maximo` (interna)

Firma: `(ds: Date[]) → Date | null`

### `api/src/validation/forensics/pdf-signature.ts`

#### constante `motorListo` (interna)

V9 · Verificación criptográfica de la firma digital de un PDF (PAdES /
adbe.pkcs7.detached).

Tres preguntas, por separado y en este orden:

 1. **Integridad**: ¿el resumen que se firmó corresponde a los bytes que
    cubre /ByteRange? Si no, alguien cambió el documento firmado.
 2. **Firma**: ¿la firma del firmante sobre ese resumen es válida?
 3. **Confianza**: ¿el certificado del firmante lleva a una raíz pública
    (el almacén de Mozilla que trae Node)? Un certificado autofirmado puede
    llamarse «Huawei» y no prueba nada.

Solo las tres juntas, con el firmante correspondiente al emisor declarado,
permiten decir que el documento salió del emisor. Muchas firmas
institucionales encadenan a la lista de Adobe (AATL), que no es pública en
Node: esas quedan «sin confianza verificable», nunca «falsas».

Valor: `false`

#### función `motor` (interna)

Firma: `() → void`

#### función `raicesDeConfianza` (interna)

Firma: `() → pkijs.Certificate[]`

#### función `toArrayBuffer` (interna)

Firma: `(b: Buffer) → ArrayBuffer`

#### función `verifyPdfSignature`

Firma: `(pdf: Buffer, firma: PdfSignatureLocation, coversWholeFile: boolean, opts: SignatureCheckOptions = {}) → Promise<DocumentSignatureReport>`

#### función `atributo` (interna)

Valor de un atributo del sujeto (CN, O, correo), leído de la estructura y
no del texto: así da igual si el emisor los puso en RDN separados o en uno
solo con varios valores, y no hay escapes que deshacer.

Firma: `(cert: pkijs.Certificate, oid: string) → string | null`

#### función `correoDeSan` (interna)

Firma: `(san: string | undefined) → string | null`

### `api/src/validation/fraud/shared-credential.service.ts`

#### constante `NEAR_DUPLICATE_MAX_BITS`

Bits distintos (de 256) por debajo de los cuales dos imágenes son «la misma».

Valor: `6`

#### clase @Injectable `SharedCredentialService`

V9 · Antifraude entre estudiantes.

El duplicado de V3 (§28) solo miraba al mismo dueño. Aquí se mira a los
**demás**: una credencial es de una sola persona, así que el mismo archivo,
el mismo código o el mismo enlace individual en dos perfiles distintos es
una contradicción fuerte.

Privacidad: solo se cuentan coincidencias. Ni el estudiante ni el informe
guardan quién es el otro; Dirección lo encuentra con la auditoría.

Solo se marca a quien registra **después**: si se marcara también al
primero, cualquiera podría perjudicar a otro registrando su código.

- **constructor** `inyecta: ds: DataSource`
- **check** _(async)_ `(i: SharedCredentialInput) → Promise<SharedCredentialResult>`
  - **Llama internamente a:** `mismoArchivo`, `mismoCodigo`, `mismoEnlace`, `casiIgual`
- **mismoArchivo** _(private async)_ `(i: SharedCredentialInput) → Promise<number>`
  - **SQL sobre:** `external_certificates`, `stored_files`
  - **Usa:** `ds.query`
- **mismoCodigo** _(private async)_ `(i: SharedCredentialInput) → Promise<number>`
  - **SQL sobre:** `external_certificates`, `validation_records`
  - **Usa:** `ds.query`
- **mismoEnlace** _(private async)_ `(i: SharedCredentialInput) → Promise<number>`
  - **SQL sobre:** `external_certificates`, `validation_records`
  - **Usa:** `ds.query`
- **casiIgual** _(private async)_ `(i: SharedCredentialInput) → Promise<number>`
  - **SQL sobre:** `validation_records`, `external_certificates`
  - **Usa:** `ds.query`

### `api/src/validation/link-checker.service.ts`

#### constante `MAX_REDIRECTS` (interna)

Comprobación de enlaces externos (especificacion §31).

Este servicio hace peticiones a direcciones que escribe un usuario. Sin
cuidado eso es una falsificación de peticiones del lado del servidor: el
atacante no puede alcanzar la red interna, pero el servidor sí, y aquí se le
está pidiendo que vaya a donde le digan. Por eso:

  - solo HTTP y HTTPS;
  - se resuelve el DNS **antes** de conectar y se rechaza toda IP privada,
    de bucle local, enlace local o reservada;
  - se comprueba cada salto de una redirección, no solo el primero, porque
    un servidor externo puede redirigir a `127.0.0.1` a propósito;
  - número de saltos, tiempo y tamaño de respuesta acotados.

`BLOCKED` es un estado distinto de `UNAVAILABLE` a propósito: si fueran el
mismo, la respuesta diría si una dirección interna existe o no, y el
verificador se convertiría en un escáner de la red a disposición de
cualquiera.

Valor: `3`

#### constante `CLOUD_METADATA` (interna)

Rangos que nunca se consultan.

`169.254.169.254` merece mención aparte: es el servicio de metadata de AWS,
GCP y Azure, y desde dentro de una instancia entrega credenciales. Está
cubierto por el rango enlace-local, pero se comprueba explícitamente porque
es el objetivo concreto de este tipo de ataque.

Valor: `new Set(['169.254.169.254', 'fd00:ec2::254', '100.100.100.200'])`

#### constante `NO_RESUELVE` (interna)

Motivo que no es un bloqueo de seguridad sino un servidor ausente.

Valor: `'No se pudo resolver el nombre del servidor.'`

#### interfaz `FetchedPage`

Lo consultado más el cuerpo, que se usa para comparar y nunca se guarda.

#### función `resolverDirecciones` (interna)

Las direcciones del host: él mismo si ya es una IP, o lo que resuelve el DNS; `null` si no resuelve.

Firma: `(host: string) → Promise<string[] | null>`

#### función `rangoIpv4Prohibido` (interna)

Rangos IPv4 que no se consultan: privados, reservados, bucle local, enlace-local y multidifusión.

Firma: `(ip: string) → string | null`

#### clase @Injectable `LinkCheckerService`

- **constructor** `inyecta: config: ConfigService`
- **esOrigenDePrueba** `(url: string) → boolean`
  > ¿El enlace apunta a un origen de prueba configurado (solo fuera de
  > producción)? Lo usan las reglas que exigen https para dejar probar con el
  > verificador simulado local.
  - **Usa:** `testOrigins.has`
- **check** _(async)_ `(url: string) → Promise<LinkCheckResult>`
  - **Llama internamente a:** `fetchPage`
- **fetchPage** _(async)_ `(url: string) → Promise<FetchedPage>`
  > Igual que `check`, pero devuelve también el cuerpo (como mucho 256 KB)
  > para comparar la página oficial con lo declarado (V3 §18.2). El cuerpo
  > no se persiste: puede contener datos de terceros.
  - **Llama internamente a:** `unSalto`
- **unSalto** _(private async)_ `(actual: URL, salto: number, base: LinkCheckResult) → Promise<{ fin: FetchedPage } | { siguiente: URL }>`
  > Un salto: consulta `actual` y devuelve el resultado final o la dirección a la que redirige.
  - **Llama internamente a:** `assertSafe`, `fetchOnce`, `logFallo`, `paginaFinal`
- **paginaFinal** _(private async)_ `(respuesta: Response, actual: URL, base: LinkCheckResult) → Promise<FetchedPage>`
  > La respuesta que no redirige: su estado, su título (si es HTML) y su cuerpo si fue exitosa.
  - **Llama internamente a:** `readBody`, `titleOf`
- **assertSafe** _(private async)_ `(url: URL) → Promise<string | null>`
  > Decide si es seguro consultar esta dirección.
  >
  > Devuelve el motivo del rechazo, o `null` si puede consultarse.
  - **Usa:** `testOrigins.has`
  - **Llama internamente a:** `motivoDeDirecciones`
- **motivoDeDirecciones** _(private)_ `(direcciones: string[]) → string | null`
  - **Llama internamente a:** `rangoProhibido`
- **rangoProhibido** _(private)_ `(ip: string) → string | null`
  > Motivo por el que una IP no debe consultarse, o `null` si es pública.
  - **Llama internamente a:** `rangoIpv6Prohibido`
- **rangoIpv6Prohibido** _(private)_ `(ip: string) → string | null`
  - **Llama internamente a:** `expandirIpv6`, `rangoProhibido`
- **expandirIpv6** _(private)_ `(ip: string) → number[] | null`
  > Expande una IPv6 a sus ocho grupos de 16 bits.
  >
  > Hace falta porque la misma dirección se escribe de muchas formas —`::1`,
  > `0:0:0:0:0:0:0:1`, `::ffff:127.0.0.1`, `::ffff:7f00:1`— y comparar cadenas
  > deja pasar las variantes que no se previeron. Comparando números no hay
  > variantes.
- **fetchOnce** _(private async)_ `(original: URL) → Promise<Response>`
  > Una sola petición, acotada en tiempo y sin seguir redirecciones sola.
  >
  > `redirect: 'manual'` es deliberado: seguirlas automáticamente saltaría la
  > comprobación de cada salto, que es justo donde vive el ataque.
  - **Usa:** `testOrigins.get`
- **readBody** _(private async)_ `(respuesta: Response) → Promise<string | null>`
  > Cuerpo de texto (HTML, JSON o texto), leyendo como mucho MAX_BODY_BYTES.
- **titleOf** _(private)_ `(html: string) → string | null`
- **logFallo** _(private)_ `(url: URL, error: unknown) → void`

### `api/src/validation/metadata.extractor.ts`

#### constante `ETIQUETAS` (interna)

Candidatos de metadata a partir del texto del documento (§29, paso 5).

Son *candidatos*, no hechos. El sistema los usa para decidir si lo declarado
es coherente con lo que dice el papel, nunca para sustituir lo que declaró el
estudiante ni para afirmar que el documento sea auténtico (§30).

Todo funciona por etiquetas en español e inglés, que es como vienen los
certificados reales. Cuando una etiqueta no aparece, el campo queda en
`null`: preferimos no saber a inventar.

#### constante `RUIDO_EN_NOMBRE` (interna)

Palabras que nunca forman parte de un nombre propio.

Valor: `new Set([ 'de', 'del', 'la', 'el', 'los', 'las', 'y', 'por', 'para', 'en', 'con', 'certificado', 'diploma', 'constancia', 'curso', 'participacion', 'participación', 'the', 'of', 'and', 'for', 'to', 'in', ])`

#### función `extractMetadata`

Firma: `(texto: string, extras: { links?: string[]; qrPayloads?: string[] } = {}) → Omit<ExtractedDocumentData, 'source' | 'textLength'>`

#### función `buscarEtiqueta` (interna)

Devuelve lo que sigue a cualquiera de las etiquetas, en la misma línea.

Firma: `(lineas: string[], etiquetas: string[]) → string | null`

#### función `buscarNombre` (interna)

Firma: `(lineas: string[]) → string | null`

#### función `buscarTitulo` (interna)

Firma: `(lineas: string[]) → string | null`

#### función `buscarFecha` (interna)

Fecha en formato ISO.

Se prefiere `AAAA-MM-DD` porque no tiene ambigüedad. Para `DD/MM/AAAA` se
asume día primero, que es la convención local; si el primer número es mayor
que 12 la lectura es inequívoca y se corrige sola.

Firma: `(texto: string) → string | null`

#### función `buscarCredencial` (interna)

Firma: `(lineas: string[], texto: string) → string | null`

#### función `buscarUrl` (interna)

URL de verificación.

Prioridad: lo que dice un QR, luego las anotaciones de enlace del PDF, y solo
después el texto plano, que es donde el OCR más se equivoca.

Firma: `(texto: string, extras: { links?: string[]; qrPayloads?: string[] }) → string | null`

#### función `limpiar` (interna)

Firma: `(valor: string | null, max: number) → string | null`

#### función `pareceNombre` (interna)

Firma: `(linea: string) → boolean`

#### función `compareHolderName`

Compara el nombre del titular con el que aparece en el documento.

Se compara por palabras y no por cadena completa porque los nombres reales
no coinciden literalmente casi nunca: sobra un apellido, falta el segundo
nombre, cambia el orden o el documento abrevia.

`UNKNOWN` cuando no se leyó ningún nombre. `MISMATCH` solo cuando sí se leyó
uno y no comparte casi nada: acusar de discrepancia por no haber podido leer
sería peor que no decir nada.

Firma: `(declarado: string, enDocumento: string | null) → IdentityMatchStatus`

#### función `tokenizar` (interna)

Firma: `(nombre: string) → string[]`

### `api/src/validation/ocr.port.ts`

#### constante `OCR_PORT`

Reconocimiento óptico de caracteres (especificacion §29, paso 2).

Es un puerto, como el almacenamiento y el correo, porque el OCR es lo más
pesado y lo más reemplazable de todo el pipeline: hoy se resuelve con
`tesseract.js`, mañana puede ser un servicio externo, y el resto del motor
no debería enterarse.

Valor: `Symbol('OCR_PORT')`

#### clase @Injectable `TesseractOcrAdapter`

Adaptador sobre `tesseract.js`, cargado de forma perezosa.

No es dependencia declarada del proyecto a propósito: el paquete descarga en
su primer uso unos 15 MB de modelo de idioma, y eso no puede ser un
requisito para clonar el repositorio y levantar la API. Quien quiera OCR
real instala `tesseract.js` y esta clase lo detecta sola.

Sin el paquete, `available` es `false` y el recurso queda `INCONCLUSIVE`, que
es exactamente lo que §29 manda hacer cuando el OCR no puede ejecutarse: el
recurso se conserva y nadie afirma nada sobre él.

- **constructor** `inyecta: config: ConfigService`
- **recognize** _(async)_ `(buffer: Buffer, mimeType: string) → Promise<OcrResult>`

### `api/src/validation/pdf-text.ts`

> Extracción de texto nativo de un PDF (§29, paso 1).
> 
> Se escribe a mano en lugar de traer una librería porque las dos opciones
> habituales pesan entre 21 y 33 MB —vendoran su propio corpus de PDFs de
> prueba— y este proyecto se entrega y se clona. Esto son unas 150 líneas que
> usan `zlib`, que ya viene con Node.
> 
> Qué cubre: PDFs generados por herramientas ofimáticas y por los emisores de
> certificados habituales, con flujos sin comprimir o en FlateDecode y fuentes
> con codificación estándar.
> 
> Qué no cubre: fuentes con CMap embebido o codificaciones CID exóticas, y
> cifrado. En esos casos devuelve poco texto o ninguno, y el pipeline lo trata
> como lo que es —texto insuficiente— y pasa a OCR. §29 diseñó esa escalera
> precisamente porque ningún extractor lo lee todo.

#### constante `MIN_USEFUL_TEXT`

Por debajo de esto se considera que el PDF no tiene texto aprovechable.

Valor: `40`

#### constante `MAX_TEXT` (interna)

Tope de salida: un certificado no necesita más y acota el consumo.

Valor: `20_000`

#### función `extractPdfText`

Firma: `(buffer: Buffer) → PdfTextResult`

#### función `esPdf`

Firma: `(buffer: Buffer) → boolean`

#### función `recorrerStreams`

Recorre los objetos `stream ... endstream` con su diccionario.

No se construye la tabla de referencias cruzadas: para extraer texto basta
con recorrer el archivo de principio a fin, y así un PDF con la tabla rota
—que los hay— sigue dando texto.

Firma: `(buffer: Buffer) → Generator<{ datos: Buffer; filtros: string[] }>`

#### función `leerFiltros` (interna)

Firma: `(diccionario: string) → string[]`

#### función `decodificar`

Firma: `(datos: Buffer, filtros: string[]) → string | null`

#### función `textoDeContenido` (interna)

Extrae los literales de los operadores que muestran texto.

`Tj` y `'`/`"` reciben una cadena; `TJ` recibe un arreglo donde se alternan
cadenas y ajustes de posición. Los ajustes grandes y negativos separan
palabras, así que se traducen a un espacio: sin eso el texto sale pegado.

Firma: `(contenido: string) → string`

#### función `lineaDeArreglo` (interna)

El texto de un arreglo `TJ`: sus cadenas, con un espacio donde un ajuste grande separa palabras.

Firma: `(arreglo: string) → string`

#### función `literalSuelto` (interna)

El texto del literal de un operador `Tj` o `'`; vacío si no lo tiene.

Firma: `(operacion: string) → string`

#### función `literal` (interna)

Convierte un literal `(...)` de PDF a texto, resolviendo sus escapes.

Firma: `(crudo: string) → string`

#### función `desdeHex` (interna)

Firma: `(crudo: string) → string`

#### función `extraerEnlaces` (interna)

URLs de las anotaciones de enlace: suelen ser la de verificación (§29).

Firma: `(buffer: Buffer) → string[]`

#### función `normalizar`

Normaliza el texto para que sea comparable (§29, paso 4).

Los PDF reparten una palabra en varios literales, así que llegan espacios
repetidos y saltos donde no corresponden.

Firma: `(texto: string) → string`

### `api/src/validation/reference-model.ts`

#### interfaz `ModeloVigente`

V7.1 D03 · Certificado modelo vigente de una oportunidad y sus versiones.

Funciones sobre un `EntityManager`, como las guardas del catálogo: las usan
el validador, la elegibilidad y la gestión de actividades sin que esos
módulos dependan unos de otros.

#### función `modeloVigente`

El modelo que se usa hoy, con su versión. `null` si la oportunidad no tiene.

Un modelo cargado antes del versionado (V7.1) no tiene versión: se le
registra la suya («previo») la primera vez que hace falta, con el autor y
la fecha de la referencia. Es idempotente aunque dos procesos lleguen a la vez.

Firma: `(em: EntityManager, activityId: string) → Promise<ModeloVigente | null>`

- **SQL sobre:** `validation_reference_versions`
- **Concurrencia:** ON CONFLICT (idempotente)

#### función `conModelo`

¿Qué oportunidades de la lista tienen modelo? (para el selector del estudiante)

Firma: `(em: EntityManager, activityIds: string[]) → Promise<Set<string>>`

#### función `ultimaVersion`

Firma: `(em: EntityManager, activityId: string) → Promise<ValidationReferenceVersion | null>`

#### función `versionesDelModelo`

Firma: `(em: EntityManager, activityId: string) → Promise<ValidationReferenceVersion[]>`

#### función `registrarVersion`

Registra una versión nueva del modelo. Se llama dentro de la transacción que
cambia la referencia, con la fila de la referencia bloqueada: así dos
cambios simultáneos no compiten por el mismo número.

Firma: `(em: EntityManager, datos: { activityId: string; archivo: Pick<StoredFileRecord, 'id' | 'sha256' | 'originalFilename'> | null; origin: ReferenceVersionOrigin;…) → Promise<ValidationReferenceVersion>`

### `api/src/validation/validation.service.ts`

> Version del validador. Subirla permite reprocesar lo ya validado
> (`POST /validation/reprocess-outdated`).
> 
> 2 — V3 §18–§20: validación escalonada de credenciales, FLAGGED y
>     CORROBORATED solo con señal verificable fuerte.
> 3 — V4.1 A41-018: la fuente oficial que nombra a otro titular contradice (B30).

#### constante `VALIDATOR_VERSION`

V9: análisis forense del archivo, antifraude entre estudiantes, coherencia
QR/código, conector de Credly y correos personales comprobados. Subir la
versión hace que `reprocess-outdated` vuelva a evaluar lo ya validado.

Valor: `4`

#### constante `MAX_ATTEMPTS` (interna)

Tope de reintentos antes de darlo por fallido (§76).

Valor: `3`

#### constante `BACKOFF_SECONDS` (interna)

Retroceso por intento, en segundos. Acotado: no crece sin límite.

Valor: `[30, 120, 600]`

#### función `exigirPruebaExterna` (interna)

Una verificación manual necesita un método independiente y una prueba externa que no sea la URL del propio certificado.

Firma: `(method: ManualReviewMethod | null | undefined, prueba: string | null, urlDelCertificado: string | null) → void`

- **Errores:** 400 «MANUAL_REVIEW_PROOF_REQUIRED: Una verificación manual necesita una prueba externa independiente del archivo.»

#### función `respaldoTrasRevision` (interna)

El respaldo después de la revisión de Dirección.

Firma: `(decision: ManualReviewStatus, actual: BackingTier) → BackingTier`

#### función `sinCorroboracionDeMaquina` (interna)

V7.1 §5.1: la máquina deja hallazgos; CORROBORATED solo lo da Dirección con prueba externa.

Firma: `(tier: BackingTier) → BackingTier`

#### función `avisoDeRevision` (interna)

El aviso al estudiante según la decisión de Dirección.

Firma: `(decision: ManualReviewStatus, nombre: string, motivo: string | null) → string`

#### función `ajustarPorRevisionManual` (interna)

§16: la revisión manual excepcional se respeta mientras nada la contradiga; si
aparece una contradicción, manda la contradicción. V4.1 A41-018: una revisión
inconclusa no sube de SUPPORTED; un rechazo documentado queda señalado.

Firma: `(tier: BackingTier, revision: ManualReviewStatus | null | undefined) → BackingTier`

#### constante `CAMPOS_DE_REVISION` (interna)

Columnas de la revisión humana: el worker nunca las escribe (§5.3, C28).

Valor: `[ 'manualReviewStatus', 'manualReviewNote', 'manualReviewRequestedAt', 'manualReviewerId', 'manualReviewedAt', 'manualReviewReason', 'manualReviewMethod', 'manualReviewProof', ] as const`

#### función `limpiarResultado` (interna)

Lo que produjo una comprobación anterior: no describe un archivo nuevo.

Firma: `(r: ValidationRecord) → void`

#### función `limpiarRevision` (interna)

Firma: `(r: ValidationRecord) → void`

#### clase @Injectable `ValidationService`

- **constructor** `inyecta: records ← @InjectRepository(ValidationRecord), files ← @InjectRepository(StoredFileRecord), evidences ← @InjectRepository(ProjectEvidence), certificates ← @InjectRepository(ExternalCertificate), profiles ← @InjectRepository(StudentProfile), storage ← @Inject(STORAGE_PORT), extraction: DocumentExtractionService, linkChecker: LinkCheckerService, audit: AuditService, trajectory ← @Inject(TRAJECTORY_RECALCULATION), references ← @InjectRepository(ExternalOpportunityValidationReference), verifier: CredentialVerifierService, notifications ← @Inject(NOTIFICATION_EMITTER), forensics: ForensicsService, shared: SharedCredentialService, verifiedEmails ← @InjectRepository(StudentVerifiedEmail)`
- **enqueue** _(async)_ `({ resourceType, resourceId, force = false }: EnqueueInput) → Promise<ValidationRecord>`
  > Encola un recurso para validar (§76).
  >
  > Es idempotente: encolar dos veces el mismo recurso no crea dos trabajos.
  > Si ya hay veredicto y no se fuerza, no se vuelve a procesar.
  - **Entidades:** ValidationRecord (findOne, save)
  - **Llama internamente a:** `recomprobarCredencial`
- **encaminarCredencial** _(async)_ `(cert: ExternalCertificate, actorUserId: string | null, motivo: PreviousValidationResult['reason'] | null) → Promise<ValidationRecord>`
  > Decide qué pasa con una credencial al enviarse o corregirse.
  >
  >  - Histórica, o vinculada sin certificado modelo: las fases 1 y 2 no
  >    aplican. No se lee el archivo ni se consulta ninguna fuente.
  >  - Vinculada con modelo: se encola la comprobación (fases 1 y 2).
  >
  > En los tres casos, con la evidencia mínima de D08 (archivo o enlace), la
  > credencial queda pendiente de la revisión de Dirección: el envío no
  > depende de lo que digan las comprobaciones. Lo que había antes
  > (resultados, una decisión) se archiva como intento anterior; no se pisa.
  - **Entidades:** ValidationRecord (save)
  - **Auditoría:** `EXTERNAL_CREDENTIAL_MANUAL_REVIEW_REQUESTED`
  - **Usa:** `audit.record`
  - **Llama internamente a:** `modeloDe`, `findFor`, `shaDe`
- **recomprobarCredencial** _(async)_ `(certificateId: string, opts: { actorUserId: string | null; explicita: boolean; force?: boolean }) → Promise<ValidationRecord>`
  > Vuelve a comprobar una credencial ya enviada, con su archivo actual
  > («Comprobar información», o Dirección sobre una pendiente).
  >
  >  - Solo se procesan las vinculadas con modelo. Las demás no cambian.
  >  - El resultado vigente se archiva como intento anterior; no se pisa.
  >  - La revisión de Dirección no se toca, y una ya decidida no se vuelve a
  >    comprobar (C28).
  >
  > `explicita` = la pidió una persona: si no corresponde, se le dice por qué.
  > Si la pide el sistema (p. ej., cambió un correo comprobado), se omite sin error.
  - **Errores:** 404 «Credencial no encontrada.» · 409
  - **Entidades:** ExternalCertificate (findOne) · ValidationRecord (save)
  - **Auditoría:** `EXTERNAL_CREDENTIAL_RECHECK_REQUESTED`
  - **Usa:** `audit.record`
  - **Llama internamente a:** `findFor`, `encaminarCredencial`, `modeloDe`, `shaDe`
- **modeloDe** _(private async)_ `(cert: Pick<ExternalCertificate, 'source' | 'activityId'>) → Promise<ModeloVigente | null>`
  > Modelo vigente de la oportunidad de una vinculada; `null` en las demás.
- **shaDe** _(private async)_ `(storedFileId: string | null) → Promise<string | null>`
  - **Entidades:** StoredFileRecord (findOne)
- **claimNext** _(async)_ `(workerId: string) → Promise<ValidationRecord | null>`
  > Reclama un trabajo pendiente para este worker (§76).
  >
  > El `UPDATE ... WHERE status = 'pending'` es lo que impide el procesamiento
  > doble: si dos procesos intentan reclamar la misma fila, la base decide, y
  > solo uno ve filas afectadas. No hace falta Redis ni un bloqueo externo.
  - **Entidades:** ValidationRecord (findOne)
- **recoverStale** _(async)_ `(olderThanMs: number) → Promise<number>`
  > Recupera trabajos que quedaron a medias (§76).
  >
  > Si la API se reinicia mientras un worker procesaba, la fila queda en
  > `PROCESSING` sin nadie detrás. Persistir el trabajo solo sirve si algo lo
  > rescata: esto es ese algo.
- **process** _(async)_ `(record: ValidationRecord) → Promise<ValidationRecord>`
  > Procesa un trabajo reclamado y escribe su veredicto.
  - **Llama internamente a:** `loadContext`, `finish`, `omitirFases`, `evaluate`, `fail`
- **evaluate** _(private async)_ `(record: ValidationRecord, ctx: ValidationContext) → Promise<ValidationRecord>`
  > Decide el nivel de respaldo (§30).
  >
  >   DECLARED     — hay algo aportado, pero nada pudo corroborarse.
  >   SUPPORTED    — el documento se leyó y su metadata es coherente.
  >   CORROBORATED — además, una URL o un QR externo respondió y encaja.
  >
  > Un nombre que no corresponde impide subir de DECLARED por mucho que el
  > documento se lea perfectamente: si el papel es de otra persona, lo demás
  > da igual.
  - **Auditoría:** `VALIDATION_COMPLETED`
  - **Usa:** `extraction.extract`, `linkChecker.check`, `audit.record`
  - **Llama internamente a:** `evaluateCredential`, `registrarEvidenciaDeProyecto`, `findDuplicate`, `metadataEncaja`, `finish`
- **registrarEvidenciaDeProyecto** _(private async)_ `(record: ValidationRecord, ctx: ValidationContext) → Promise<ValidationRecord>`
  > V6 §7.1–§7.2: la evidencia de un proyecto es un registro privado de
  > funcionamiento y procedencia, no un documento que se lea. Queda
  > «declarada» (no se afirma que sea auténtica); si es un enlace, solo se
  > comprueba que responde (con la misma protección SSRF de siempre).
  - **Auditoría:** `VALIDATION_COMPLETED`
  - **Usa:** `linkChecker.check`, `audit.record`
  - **Llama internamente a:** `finish`
- **metadataEncaja** _(private)_ `(extracted: NonNullable<ValidationRecord['extractedData']>, ctx: ValidationContext) → boolean`
  > ¿Lo que dice el papel encaja con lo que declaró el estudiante?
  >
  > Se es deliberadamente tolerante: basta que **algo** comprobable coincida.
  > Exigir que coincida todo dejaría en DECLARED a certificados legítimos cuyo
  > emisor se escribe distinto, y el objetivo es medir corroboración, no
  > castigar la ortografía.
  - **Llama internamente a:** `parecido`
- **parecido** _(private)_ `(a: string, b: string) → boolean`
- **evaluateCredential** _(private async)_ `(record: ValidationRecord, ctx: ValidationContext, cred: CredentialContext) → Promise<ValidationRecord>`
  > PDF nativo → QR/URL → OCR → comparación → IA opcional → respaldo determinista.
  >
  > La extracción ya respeta ese orden (texto nativo, QR, OCR). Aquí se
  > consulta la fuente oficial, se buscan contradicciones y se decide el
  > nivel con reglas puras (`credential-check.rules.ts`). La IA no
  > interviene: es opcional y nunca puede marcar CORROBORATED (§18.6).
  - **Auditoría:** `EXTERNAL_CREDENTIAL_CHECKED`, `EXTERNAL_CREDENTIAL_SHARED`
  - **Usa:** `forensics.analyze`, `verifier.verify`, `audit.record`
  - **Llama internamente a:** `leerDocumento`, `compararConElModelo`, `contradicciones`, `compartida`, `metadataEncaja`, `encajaConOportunidad`, `finish`, `avisarCredencialSenalada`
- **compartida** _(private async)_ `(ctx: ValidationContext, cred: CredentialContext, extracted: ValidationRecord['extractedData'], check: { url: string | null; finalUrl: string | null }, forens…) → Promise<SharedCredentialResult>`
  > V9: ¿la misma credencial (archivo, código, enlace o imagen) está en otro perfil?
  - **Usa:** `shared.check`
- **leerDocumento** _(private async)_ `(ctx: ValidationContext, pipeline: string[])`
  > Lee el archivo (si lo hay): datos, texto, insignia horneada, titular y posible duplicado.
  - **Usa:** `extraction.extractFull`
  - **Llama internamente a:** `findDuplicate`
- **compararConElModelo** _(private async)_ `(modelo: ModeloVigente, textoArchivo: string, extracted: ValidationRecord['extractedData'], identity: IdentityMatchStatus) → Promise<DocumentComparison>`
  > V7.1 §5.3 · Fase 1: compara el archivo con el certificado modelo. Primero
  > el texto nativo del PDF y OCR solo si hace falta (lo resuelve la
  > extracción). El titular del modelo es otra persona: sus líneas no cuentan,
  > y el del archivo se compara con el estudiante (`identity`).
  - **Usa:** `extraction.extractFull`
  - **Llama internamente a:** `loadFile`
- **omitirFases** _(private async)_ `(record: ValidationRecord, motivo: ProcessingSkipReason, evidenciaMinima: boolean) → Promise<ValidationRecord>`
  > V7.1 §5.2: cierra sin procesar un trabajo que no corresponde (histórica o
  > vinculada sin modelo). Archiva lo que hubiera y, con la evidencia mínima,
  > deja pedida la revisión de Dirección si nadie la había pedido.
  - **Entidades:** ValidationRecord (findOne, update)
  - **Llama internamente a:** `aplicarSiVigente`
- **avisarCredencialSenalada** _(private async)_ `(userId: string, resourceId: string, guardado: ValidationRecord) → Promise<void>`
  > Avisa al estudiante que una credencial quedó señalada; el aviso nunca deshace el veredicto.
  - **Notificaciones:** `EXTERNAL_CREDENTIAL_FLAGGED`
  - **Usa:** `notifications.emit`
- **contradicciones** _(private)_ `(cred: CredentialContext, extracted: ValidationRecord['extractedData'], texto: string, identity: IdentityMatchStatus, check: CredentialCheckStatus) → CredentialContradiction[]`
  > Contradicciones significativas (§19 FLAGGED). Solo con datos legibles: sin texto no se acusa a nadie.
- **encajaConOportunidad** _(private)_ `(texto: string, op: NonNullable<CredentialContext['opportunity']>) → boolean`
  > §19 SUPPORTED: el documento coincide con lo que se esperaba de la oportunidad.
- **canRequestManualReview** `(record: ValidationRecord, cert: Pick<ExternalCertificate, 'source' | 'storedFileId' | 'certificateUrl'>) → boolean`
  > ¿Puede pedirse? Histórica, ya comprobada, sin verificador que concluya, sin contradicciones.
- **puedeRecomprobar** `(record: ValidationRecord, cert: Pick<ExternalCertificate, 'source' | 'storedFileId' | 'certificateUrl'>) → boolean`
  > V7.1 §5.3: ¿el estudiante puede pedir «Comprobar información»? Solo una
  > vinculada que ya va por la ruta de comprobación (tenía modelo al
  > enviarse), terminada, sin decisión de Dirección y con algo que comprobar.
- **recomprobarPorEstudiante** _(async)_ `(ownerUserId: string, cert: ExternalCertificate) → Promise<ValidationRecord>`
  > «Comprobar información» del estudiante: con las mismas reglas que la UI.
  - **Errores:** 409 «RECHECK_NOT_APPLICABLE»
  - **Llama internamente a:** `findForOrFail`, `recomprobarCredencial`
- **requestManualReview** _(async)_ `(ownerUserId: string, cert: ExternalCertificate, note: string | null) → Promise<ValidationRecord>`
  - **Errores:** 409 «MANUAL_REVIEW_ALREADY_REQUESTED: Ya pediste la revisión de esta credencial.» · 400 «MANUAL_REVIEW_NOT_AVAILABLE»
  - **Entidades:** ValidationRecord (save)
  - **Auditoría:** `EXTERNAL_CREDENTIAL_MANUAL_REVIEW_REQUESTED`
  - **Usa:** `audit.record`
  - **Llama internamente a:** `findForOrFail`, `canRequestManualReview`
- **validationStatusOf** `(record: ValidationRecord) → CredentialValidationStatus`
  > V4.1 A41-018: estado de validación de una credencial (eje aparte del respaldo).
- **validationStatusView** `(record: ValidationRecord)`
  - **Llama internamente a:** `validationStatusOf`
- **pendingManualReviews** _(async)_ `(estado: 'pendientes' | 'observadas' | 'decididas' | 'todas' = 'todas', limite = 200)`
  > V7.1 §5.3 fase 3 · Bandeja de Dirección: **todas** las credenciales
  > presentadas, las pendientes primero, con lo que hace falta para decidir:
  > origen, oportunidad, áreas y tecnologías, emisor, fecha, archivo, las tres
  > fases y la decisión anterior si la hubo. Administración la consulta en
  > solo lectura (D01).
  - **SQL sobre:** `external_certificate_areas`, `academic_areas`, `external_certificate_skills`, `skills`
  - **Llama internamente a:** `validationStatusView`
- **decideManualReview** _(async)_ `(reviewer: { userId: string; role: string }, certificateId: string, decisionPedida: ManualReviewStatus, reason: string, method?: ManualReviewMethod | null, pr…) → Promise<ValidationRecord>`
  > V4.1 A41-018 (§6.2, A.8, B32). Tres decisiones posibles:
  > - verificada: método con prueba externa independiente + la prueba
  >   (URL distinta de la del propio certificado, o referencia concreta);
  > - inconclusa: hubo revisión, pero sin fuente que verifique emisor o
  >   titular; el respaldo no sube de SUPPORTED;
  > - rechazada: contradicción fuerte documentada; queda FLAGGED.
  > Dirección decide; Administración puede hacerlo como soporte excepcional
  > (queda auditado con su rol).
  - **Errores:** 403 «CREDENTIAL_REVIEW_DIRECTION_ONLY: Solo Dirección decide la revisión de una credencial externa.» · 409 «MANUAL_REVIEW_NOT_REQUESTED: Esta credencial no tiene una revisión pendiente.» · 404 «Credencial no encontrada.»
  - **Entidades:** ExternalCertificate (findOne) · ValidationRecord (save)
  - **Auditoría:** `EXTERNAL_CREDENTIAL_MANUAL_REVIEWED`
  - **Notificaciones:** `EXTERNAL_CREDENTIAL_MANUAL_REVIEWED`
  - **Usa:** `audit.record`, `trajectory.requestRecalculation`, `notifications.emit`
  - **Llama internamente a:** `findForOrFail`, `validationStatusOf`
- **reprocessOutdated** _(async)_ `(limit: number) → Promise<{ encolados: number; pendientes: number }>`
  > Vuelve a encolar lo validado con una versión anterior del validador.
  >
  > No borra nada ni reinicia revisiones manuales: solo pide que se
  > recalcule con las reglas vigentes.
  - **Entidades:** ValidationRecord (save, count)
  - **SQL sobre:** `external_certificates`, `external_opportunity_validation_references`
- **findDuplicate** _(private async)_ `(file: LoadedFile) → Promise<string | null>`
  > Archivo **anterior** del mismo dueño con el mismo contenido (§28).
  >
  > Solo cuenta lo subido antes. El primero de dos archivos idénticos no es
  > duplicado de su propia copia: si lo fuera, el original dejaría de
  > respaldar nada por el mero hecho de que alguien lo volviera a subir.
  - **Entidades:** StoredFileRecord (findOne)
- **finish** _(private async)_ `(record: ValidationRecord, cambios: Partial<ValidationRecord>) → Promise<ValidationRecord | null>`
  > Escribe el veredicto. `null` si ya no corresponde aplicarlo (ver
  > `aplicarSiVigente`): quien llama no debe auditarlo ni avisar nada.
  - **Llama internamente a:** `aplicarSiVigente`, `recalcularDueno`
- **aplicarSiVigente** _(private async)_ `(record: ValidationRecord, valores: Partial<ValidationRecord>, archivarComo?: PreviousValidationResult['reason']) → Promise<ValidationRecord | null>`
  > V7.1 §5.3 (C19, C28) · Aplica lo que produjo el worker solo si el trabajo
  > sigue siendo suyo: la fila en proceso, reclamada por él y con el mismo
  > archivo. La fila queda bloqueada mientras tanto.
  >
  > Nunca escribe la revisión humana. Si Dirección decidió mientras se
  > procesaba, el respaldo se ajusta a su decisión, que es la que manda. Antes
  > se guardaba la entidad entera leída al reclamar, y un resultado tardío
  > podía devolver la revisión a su estado anterior.
  - **Concurrencia:** transacción
  - **Auditoría:** `VALIDATION_RESULT_DISCARDED`
  - **Usa:** `audit.record`
- **recalcularDueno** _(private async)_ `(record: ValidationRecord) → Promise<void>`
  > Avisa al Motor de Afinidad de que hay un veredicto nuevo (§57).
  >
  > §51.4 puntua un certificado **segun lo que se pudo corroborar**, y §53
  > hace lo mismo con el respaldo. Hasta ahora el veredicto se guardaba y ahi
  > se quedaba: un certificado pasaba a CORROBORATED y el puntaje del
  > estudiante seguia siendo el del nivel anterior hasta que tocara cualquier
  > otra cosa. §57 lo nombra entre las senales que obligan a recalcular.
  >
  > Recalcula al dueno del recurso, no a quien disparo la validacion: son
  > personas distintas cuando un docente pide reprocesar (§57, «al propietario
  > correcto de la senal»).
  - **Usa:** `trajectory.requestRecalculation`
  - **Llama internamente a:** `duenoDe`
- **duenoDe** _(private async)_ `(record: ValidationRecord) → Promise<string | null>`
  > Perfil estudiantil al que pertenece el recurso validado.
  - **Entidades:** ExternalCertificate (findOne) · ProjectEvidence (findOne)
- **fail** _(private async)_ `(record: ValidationRecord, error: unknown) → Promise<ValidationRecord>`
  > Registra el fallo y decide si se reintenta (§76).
  >
  > Con intentos disponibles vuelve a PENDING con retroceso; agotados, queda
  > FAILED. En ningún caso se toca el recurso: un error del validador no puede
  > borrar la evidencia de nadie.
  - **Llama internamente a:** `aplicarSiVigente`, `finish`
- **loadContext** _(private async)_ `(record: ValidationRecord) → Promise<ValidationContext | null>`
  - **Entidades:** ExternalCertificate (findOne) · ExternalOpportunityValidationReference (findOne) · StudentVerifiedEmail (find) · ProjectEvidence (findOne)
  - **Llama internamente a:** `modeloDe`, `nombreDe`, `loadFile`
- **nombreDe** _(private)_ `(profile: StudentProfile | null | undefined) → string`
- **loadFile** _(private async)_ `(storedFileId: string | null) → Promise<LoadedFile | null>`
  > Lee el archivo del almacenamiento junto a sus metadatos.
  - **Entidades:** StoredFileRecord (findOne)
  - **Usa:** `storage.read`
- **findFor** _(async)_ `(resourceType: ValidationResourceType, resourceId: string) → Promise<ValidationRecord | null>`
  - **Entidades:** ValidationRecord (findOne)
- **findForOrFail** _(async)_ `(resourceType: ValidationResourceType, resourceId: string) → Promise<ValidationRecord>`
  - **Errores:** 404 «Este recurso no tiene validación registrada.»
  - **Llama internamente a:** `findFor`
- **queueStats** _(async)_ `()`
  > Estado de la cola, para diagnóstico del administrador.
  - **Entidades:** ValidationRecord (count)

#### interfaz `CredentialContext` (interna)

Lo propio de una credencial externa (V3 §18).

### `api/src/validation/validation.worker.ts`

#### clase @Injectable `ValidationWorker`

Worker de validación dentro del monolito (especificacion §76).

§76 permite resolverlo con base de datos y un temporizador en lugar de
introducir Redis, y eso se hace: la cola es una tabla y esto es un bucle que
la mira cada pocos segundos. Menos piezas que mantener y una menos que
levantar para que el sistema funcione.

Lo que exige §76 y aquí se cumple:

  - **reclamar de forma segura**: el reclamo es un UPDATE condicional, así
    que dos procesos no pueden llevarse el mismo trabajo;
  - **no procesar dos veces**: consecuencia de lo anterior;
  - **registrar intentos**: cada reclamo incrementa el contador;
  - **retroceso acotado**: el reintento se aleja, pero con tope;
  - **no perder trabajos al reiniciar**: al arrancar se devuelven a la cola
    los que quedaron reclamados por un proceso que ya no existe.

El bucle se agenda con `setTimeout` encadenado y no con `setInterval`: así
una vuelta lenta nunca solapa con la siguiente.

- **constructor** `inyecta: validation: ValidationService, config: ConfigService`
- **onModuleInit** _(async)_ `() → Promise<void>`
  - **Usa:** `validation.recoverStale`
  - **Llama internamente a:** `agendar`
- **onApplicationShutdown** `() → void`
- **runOnce** _(async)_ `(limite = this.batchSize) → Promise<number>`
  > Procesa hasta `limite` trabajos y devuelve cuántos hizo.
  >
  > Es público porque las pruebas necesitan disparar una vuelta y esperar su
  > resultado, en lugar de dormir confiando en que el temporizador haya
  > pasado.
  - **Usa:** `validation.claimNext`, `validation.process`
- **agendar** _(private)_ `(retraso: number) → void`
  - **Llama internamente a:** `vuelta`
- **vuelta** _(private async)_ `() → Promise<void>`
  - **Llama internamente a:** `runOnce`, `agendar`
- **num** _(private)_ `(config: ConfigService, clave: string, porDefecto: number) → number`

### `api/src/validation/verified-emails.service.ts`

#### constante `MAX_VERIFIED_EMAILS`

Correos personales por estudiante (pendientes y comprobados).

Valor: `3`

#### constante `OWNERSHIP_CODE_MINUTES`

Vigencia del código.

Valor: `15`

#### constante `OWNERSHIP_MAX_ATTEMPTS`

Intentos por código antes de invalidarlo.

Valor: `5`

#### constante `REENVIO_MS` (interna)

Espera mínima entre dos envíos al mismo correo.

Valor: `60 * 1000`

#### constante `MAX_ENVIOS_DIA` (interna)

Envíos por correo cada 24 horas.

Valor: `5`

#### clase @Injectable `VerifiedEmailsService`

V9 · Correos personales comprobados del estudiante.

Sirven para una sola cosa: reconocer al destinatario de una insignia
(Credly y Open Badges guardan el correo como hash con sal). Por eso solo
cuentan los comprobados con un código enviado a ese buzón: declarar un
correo no basta, porque cualquiera puede escribir el de otra persona.

- **constructor** `inyecta: emails ← @InjectRepository(StudentVerifiedEmail), users ← @InjectRepository(User), profiles ← @InjectRepository(StudentProfile), certificates ← @InjectRepository(ExternalCertificate), mail ← @Inject(MAIL_PORT), audit: AuditService, validation: ValidationService`
- **verifiedFor** _(async)_ `(userId: string) → Promise<string[]>`
  > Correos comprobados de un usuario (los que usa el validador).
  - **Entidades:** StudentVerifiedEmail (find)
- **list** _(async)_ `(userId: string) → Promise<VerifiedEmailView[]>`
  - **Entidades:** StudentVerifiedEmail (find)
  - **Llama internamente a:** `vista`
- **request** _(async)_ `(userId: string, crudo: string) → Promise<VerifiedEmailView>`
  > Agrega el correo (o reenvía el código si ya estaba pendiente).
  - **Errores:** 400 «Escribe un correo válido.» · 404 «Usuario no encontrado.» · 400 «Ese ya es tu correo institucional: Afinia ya lo reconoce.» · 409 «Ese correo ya está comprobado.» · 409 «Ese correo no se puede agregar.» · 400 «Puedes tener hasta … correos personales. Quita uno para agregar otro.» · Http «Espera un minuto antes de pedir otro código.» · Http «Pediste demasiados códigos para este correo. Prueba mañana.» · 503 «No se pudo enviar el código a …. Inténtalo más tarde.»
  - **Entidades:** User (findOne) · StudentVerifiedEmail (findOne, count, save)
  - **Usa:** `mail.send`
  - **Llama internamente a:** `vista`
- **confirm** _(async)_ `(userId: string, id: string, codigo: string) → Promise<VerifiedEmailView>`
  > Comprueba el código. Al acertar, vuelve a validar las credenciales del estudiante.
  - **Errores:** 404 «Correo no encontrado.» · 400 «El código venció. Pide otro.» · 400 «Demasiados intentos. Pide otro código.» · 400 «El código no es correcto.» · 409 «Ese correo no se puede agregar.»
  - **Entidades:** StudentVerifiedEmail (findOne, save)
  - **Auditoría:** `VERIFIED_EMAIL_ADDED`
  - **Usa:** `audit.record`
  - **Llama internamente a:** `vista`, `revalidar`
- **remove** _(async)_ `(userId: string, id: string) → Promise<void>`
  - **Errores:** 404 «Correo no encontrado.»
  - **Entidades:** StudentVerifiedEmail (findOne, delete)
  - **Auditoría:** `VERIFIED_EMAIL_REMOVED`
  - **Usa:** `audit.record`
  - **Llama internamente a:** `revalidar`
- **revalidar** _(private async)_ `(userId: string) → Promise<void>`
  - **Entidades:** StudentProfile (findOne) · ExternalCertificate (find)
  - **Usa:** `validation.enqueue`
- **vista** _(private)_ `(f: StudentVerifiedEmail) → VerifiedEmailView`

#### función `hashCodigo` (interna)

Firma: `(id: string, codigo: string) → string`

## Módulo `verifiable-credentials`

Módulo Nest `api/src/verifiable-credentials/verifiable-credentials.module.ts`:

| | |
|---|---|
| Importa | `TypeOrmModule.forFeature([VerifiableCredential, CredentialLedgerEntry, CredentialSigningKey, CredentialIssuancePolicy]),` |
| Controladores | `RetiredCredentialsController` |
| Proveedores |  |
| Exporta |  |

### `api/src/verifiable-credentials/credential-keys.service.ts`

#### clase @Injectable `CredentialKeysService`

Claves de firma de Afinia (V8).

La clave privada nunca toca la base ni los registros: se lee de
`CREDENTIALS_SIGNING_KEY` o, si falta, se deriva del secreto JWT con HKDF.
Al iniciar, su clave pública se registra (y queda en la bitácora). Las
claves anteriores no se borran: lo que firmaron se sigue verificando.

- **constructor** `inyecta: config: ConfigService, dataSource: DataSource, keys ← @InjectRepository(CredentialSigningKey), ledger: CredentialLedgerService`
- **onApplicationBootstrap** _(async)_ `() → Promise<void>`
  - **Llama internamente a:** `ensureSigner`
- **ensureSigner** _(async)_ `() → Promise<ActiveSigner>`
  > La clave activa, registrada en la base.
  - **Concurrencia:** transacción, pg_advisory_xact_lock
  - **Usa:** `dataSource.transaction`, `ledger.append`, `cache.set`
- **publicKey** _(async)_ `(kid: string) → Promise<KeyObject | null>`
  > Clave pública de un `kid` propio, o `null` si Afinia nunca firmó con ella.
  - **Entidades:** CredentialSigningKey (findOne)
  - **Usa:** `cache.get`, `cache.set`
- **listPublic** `() → Promise<CredentialSigningKey[]>`
  - **Entidades:** CredentialSigningKey (find)

### `api/src/verifiable-credentials/credential-ledger.service.ts`

#### constante `GENESIS_HASH`

Hash con el que empieza la cadena: 64 ceros.

Valor: `'0'.repeat(64)`

#### función `ledgerEntryHash`

El hash de una entrada: depende de la anterior, de su número, del evento y de sus datos.

Firma: `(prevHash: string, seq: string | number, event: string, publicCode: string | null, data: unknown) → string`

#### clase @Injectable `CredentialLedgerService`

Bitácora de transparencia encadenada (V8).

Funciona como un registro de transparencia: cada entrada sella a la
anterior. La cabeza (último hash) se publica sin sesión, de modo que un
tercero que la anote hoy puede comprobar mañana que nadie reescribió el
pasado. La base, además, impide modificar o borrar entradas.

- **constructor** `inyecta: entries ← @InjectRepository(CredentialLedgerEntry)`
- **append** _(async)_ `(manager: EntityManager, input: { event: LedgerEvent; publicCode?: string | null; data: Record<string, unknown>; actorUserId?: string | null }) → Promise<CredentialLedgerEntry>`
  > Agrega una entrada dentro de la transacción de quien llama.
  >
  > El candado de transacción serializa a los que escriben a la vez: dos
  > entradas nunca reclaman el mismo número ni el mismo hash anterior.
  - **SQL sobre:** `credential_ledger`
  - **Concurrencia:** pg_advisory_xact_lock
- **head** _(async)_ `() → Promise<LedgerVerification['head']>`
  - **Entidades:** CredentialLedgerEntry (query)
  - **SQL sobre:** `credential_ledger`
- **forCode** `(publicCode: string) → Promise<CredentialLedgerEntry[]>`
  > Entradas de un código, en orden.
  - **Entidades:** CredentialLedgerEntry (find)
- **verifyEntry** _(async)_ `(entry: CredentialLedgerEntry) → Promise<boolean>`
  > Comprueba una entrada aislada: su hash y que enlaza con la anterior.
  - **Entidades:** CredentialLedgerEntry (findOne)
- **verifyChain** _(async)_ `() → Promise<LedgerVerification>`
  > Recorre la cadena entera, por lotes, y devuelve la primera rotura.
  > Detecta un hash recalculado a mano, un hueco en la numeración y un
  > eslabón que no apunta a la entrada anterior.

### `api/src/verifiable-credentials/credential-verification.service.ts`

#### clase @Injectable `CredentialVerificationService`

Verificador público (V8).

Responde siempre con un informe que explica cada comprobación, no solo un
«sí» o «no». Una persona ajena al sistema (una empresa, otra universidad)
entiende qué se comprobó, qué falló y qué significa.

No expone el correo, el motivo de una revocación ni datos internos: solo lo
que el propio titular decidió mostrar al compartir el código.

- **constructor** `inyecta: vcs: VerifiableCredentialsService, proofs: ProofVerifierService, links: LinkCheckerService, dataSource: DataSource`
- **informe** _(private)_ `(outcome: Outcome, summary: string, partes: Partial<VerificationReport> = {}) → VerificationReport`
- **byCode** _(async)_ `(entrada: string) → Promise<VerificationReport>`
  - **Usa:** `vcs.findByCode`
  - **Llama internamente a:** `informe`, `reportLocal`
- **reportLocal** _(async)_ `(vc: VerifiableCredential, extra: { checks?: Check[]; file?: Record<string, unknown>; altered?: boolean; presentedMismatch?: boolean } = {}) → Promise<VerificationReport>`
  > Las comprobaciones de un registro propio. Las de integridad son
  > independientes entre sí: firma, huella, bitácora y clave. Alterar la
  > base no basta para engañarlas, porque la bitácora es inmutable y la
  > firma exige la clave privada, que no está en la base.
  - **Usa:** `vcs.keyFor`, `vcs.ledgerSeal`, `vcs.fuenteVigente`, `vcs.effectiveStatus`, `vcs.factsOf`
  - **Llama internamente a:** `informe`
- **presented** _(async)_ `(entrada: unknown, origen?: Record<string, unknown>) → Promise<VerificationReport>`
  - **Errores:** 400 «La credencial es demasiado grande.»
  - **Usa:** `proofs.verify`, `vcs.findByCode`
  - **Llama internamente a:** `byUrl`, `identicaAlRegistro`, `reportLocal`, `reportExternal`
- **identicaAlRegistro** _(private)_ `(vc: VerifiableCredential, entrada: unknown, prueba: ProofResult) → boolean`
- **reportExternal** _(private async)_ `(prueba: ProofResult, origen?: Record<string, unknown>) → Promise<VerificationReport>`
  > Una credencial de otro emisor: firma, emisor, vigencia y estado publicados.
  - **Llama internamente a:** `informe`, `ob2Alojada`, `estadoExterno`
- **estadoExterno** _(private async)_ `(doc: Record<string, unknown>) → Promise<Check[]>`
  > Listas de estado de un emisor externo (BitstringStatusListEntry), consultadas con protección SSRF.
  - **Usa:** `links.fetchPage`, `proofs.verify`
- **ob2Alojada** _(private async)_ `(doc: Record<string, unknown>, checks: Check[], origen?: Record<string, unknown>) → Promise<VerificationReport>`
  - **Usa:** `vcs.findByCode`, `links.fetchPage`
  - **Llama internamente a:** `reportLocal`, `informe`
- **byUrl** _(private async)_ `(url: string, origen?: Record<string, unknown>) → Promise<VerificationReport>`
  > Una URL: si es de Afinia, por su código; si no, se descarga la credencial.
  - **Usa:** `links.fetchPage`
  - **Llama internamente a:** `byCode`, `conAvisoDeSitio`, `informe`, `presented`
- **conAvisoDeSitio** _(private)_ `(r: VerificationReport, url: string, origen?: Record<string, unknown>) → VerificationReport`
  > Si el QR o el enlace apuntan a otro sitio, se advierte: puede ser una imitación.
  - **Usa:** `vcs.settingsSnapshot`
- **file** _(async)_ `(buffer: Buffer, nombre: string) → Promise<VerificationReport>`
  - **Errores:** 400 «Adjunta un archivo.»
  - **Usa:** `vcs.findByCode`, `vcs.pdf`
  - **Llama internamente a:** `tipoDeArchivo`, `reportLocal`, `byUrl`, `presented`, `porHuella`
- **porHuella** _(private async)_ `(sha: string, base: Record<string, unknown>) → Promise<VerificationReport>`
  - **SQL sobre:** `internal_constancies`, `stored_files`, `activities`
  - **Usa:** `vcs.findByDocumentSha`, `dataSource.query`
  - **Llama internamente a:** `reportLocal`, `informe`
- **tipoDeArchivo** _(private)_ `(b: Buffer) → 'pdf' | 'png' | 'jpeg' | 'svg' | 'json' | 'jwt' | 'other'`
- **batch** _(async)_ `(codigos: string[])`
  - **Llama internamente a:** `byCode`

### `api/src/verifiable-credentials/credentials.config.ts`

#### interfaz `CredentialsSettings`

Configuración de los registros verificables (V8).

- `CREDENTIALS_PUBLIC_API_URL`: dirección pública de la API con `/api`.
  Es parte de lo firmado (emisor, claves, listas de estado), así que debe
  ser estable. En desarrollo se deduce del puerto. En producción, si falta,
  no se emite nada nuevo, aunque se sigue verificando lo ya emitido.
- `CREDENTIALS_ISSUER_NAME`: nombre del emisor que ven los verificadores.
- `CREDENTIALS_SIGNING_KEY`: semilla Ed25519 de 32 bytes (hex o base64url).
  Sin ella, la clave se deriva del secreto JWT con HKDF.

#### función `readCredentialsSettings`

Firma: `(config: ConfigService) → CredentialsSettings`

#### constante `CREDENTIAL_VERIFY_RATE_LIMIT`

Verificación pública por código o credencial: 30 por minuto y por IP.

Valor: `{ limit: envNum('RATE_LIMIT_CREDENTIAL_VERIFY_PER_MINUTE', 30), ttl: 60_000 }`

#### constante `CREDENTIAL_FILE_RATE_LIMIT`

Verificación de archivos: más cara, 10 por minuto y por IP.

Valor: `{ limit: envNum('RATE_LIMIT_CREDENTIAL_FILE_PER_MINUTE', 10), ttl: 60_000 }`

#### constante `CREDENTIAL_DOCS_RATE_LIMIT`

Documentos públicos (emisor, claves, listas, insignias): 120 por minuto.

Valor: `{ limit: envNum('RATE_LIMIT_CREDENTIAL_DOCS_PER_MINUTE', 120), ttl: 60_000 }`

#### constante `RUTAS`

Rutas de los documentos públicos, relativas a `apiBase`.

#### constante `paginaDeVerificacion`

La página web donde una persona verifica un código.

### `api/src/verifiable-credentials/crypto/codec.ts`

#### constante `ALFABETO_58` (interna)

Codificaciones que piden los estándares de credenciales verificables.

- base58btc (multibase «z»): las claves Multikey y los `proofValue` de
  Data Integrity (W3C VC Data Integrity 1.0).
- base64url sin relleno (multibase «u»): JWS y listas de estado.
- CRC-32: los bloques de un PNG «horneado» (Open Badges Baking).

Escritas aquí, sin dependencias: son pocas líneas, tienen vectores de
prueba conocidos y así no hay un paquete más que auditar.

Valor: `'123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'`

#### función `base58btcEncode`

Firma: `(bytes: Uint8Array) → string`

#### función `base58btcDecode`

Firma: `(texto: string) → Uint8Array`

#### constante `base64urlEncode`

#### función `base64urlDecode`

Firma: `(texto: string) → Buffer`

#### función `multibaseDecode`

Multibase: el primer carácter dice la base. Solo las dos que usa el sistema.

Firma: `(texto: string) → Uint8Array`

#### función `crc32`

Firma: `(datos: Uint8Array) → number`

### `api/src/verifiable-credentials/crypto/data-integrity.ts`

#### constante `CRYPTOSUITE`

Prueba Data Integrity con el conjunto `eddsa-jcs-2022`
(W3C Data Integrity EdDSA Cryptosuites v1.0, §3.3).

1. El documento sin `proof` se canoniza con JCS.
2. La configuración de la prueba (sin `proofValue`) se canoniza con JCS,
   llevando el `@context` del documento.
3. Se firma SHA-256(configuración) ‖ SHA-256(documento) con Ed25519.
4. `proofValue` = multibase base58btc de la firma.

Cualquier cambio en un solo carácter del documento, en la fecha de la
prueba o en la clave que dice usar invalida la firma.

Valor: `'eddsa-jcs-2022'`

#### función `sinPrueba` (interna)

Firma: `(documento: Record<string, unknown>) → Record<string, unknown>`

#### función `datosAFirmar` (interna)

Firma: `(documento: Record<string, unknown>, opciones: Record<string, unknown>) → Buffer`

#### función `createProof`

Firma: `(documento: Record<string, unknown>, privateKey: KeyObject, opciones: { verificationMethod: string; created: string; proofPurpose?: string }) → Record<string, unknown>`

#### función `proofOf`

La prueba única del documento, o el motivo por el que no se puede evaluar.

Firma: `(documento: Record<string, unknown>) → DataIntegrityProof | string`

#### función `verifyProof`

Verifica una prueba `eddsa-jcs-2022` con la clave pública dada.
Quien llama resuelve antes la clave a partir de `verificationMethod`.

Firma: `(documento: Record<string, unknown>, publicKey: KeyObject) → ProofCheck`

### `api/src/verifiable-credentials/crypto/jcs.ts`

#### función `canonicalize`

JSON Canonicalization Scheme (RFC 8785).

Dos documentos con el mismo contenido producen exactamente los mismos
bytes, sin importar el orden de las claves ni los espacios. Es lo que se
firma con `eddsa-jcs-2022` y lo que se encadena en la bitácora.

- Claves ordenadas por unidades UTF-16 (el orden de `<` sobre strings en JS).
- Números con la serialización de ECMAScript, que es la que fija la RFC.
- Cadenas con el escape mínimo de `JSON.stringify`, también conforme.

Firma: `(valor: unknown) → string`

#### función `compararUtf16` (interna)

Firma: `(a: string, b: string) → number`

### `api/src/verifiable-credentials/crypto/jws.ts`

#### constante `pareceJws`

JWS compacto (RFC 7515): `cabecera.carga.firma`, todo en base64url.

Es el formato VC-JWT que admite Open Badges 3.0 (§8.2) y el de las
aserciones firmadas de Open Badges 2.0.

#### función `signJwsEdDSA`

Firma: `(header: Record<string, unknown>, payload: unknown, privateKey: KeyObject) → string`

#### función `decodeJws`

Firma: `(token: string) → JwsDecoded`

#### función `verifyJws`

Firma: `(decoded: JwsDecoded, key: KeyObject) → boolean`

### `api/src/verifiable-credentials/crypto/keys.ts`

#### constante `PKCS8_ED25519` (interna)

Claves Ed25519 y su representación en los formatos de los estándares.

Ed25519 es la curva de `eddsa-jcs-2022` (Data Integrity) y de `EdDSA` en
JOSE. Node la trae de serie: no hace falta ninguna librería criptográfica.

Valor: `Buffer.from('302e020100300506032b657004220420', 'hex')`

#### constante `MULTICODEC_ED25519_PUB` (interna)

Código multicodec de una clave pública Ed25519 (0xed como varint).

Valor: `Buffer.from([0xed, 0x01])`

#### función `ed25519FromSeed`

Firma: `(seed: Uint8Array) → Ed25519KeyPair`

#### función `ed25519PublicRaw`

Firma: `(publicKey: KeyObject) → Buffer`

#### función `ed25519PublicFromRaw`

Firma: `(raw: Uint8Array) → KeyObject`

#### función `deriveSeed`

Semilla derivada de un secreto con HKDF-SHA256 (RFC 5869).

Solo cuando no se configuró una clave propia: es estable mientras el
secreto no cambie, y si cambia, las claves públicas anteriores siguen
registradas, así que lo ya firmado se sigue verificando.

Firma: `(secreto: string, contexto: string) → Buffer`

#### constante `toMultikey`

Clave pública como Multikey (`publicKeyMultibase`): «z6Mk…».

#### función `fromMultikey`

Firma: `(multibase: string) → Buffer`

#### constante `toDidKey`

`did:key` de una clave Ed25519 (W3C CCG did:key).

#### constante `toJwk`

#### constante `keyIdOf`

Huella corta y estable de una clave pública: su identificador.

#### constante `ed25519Sign`

#### función `ed25519Verify`

Firma: `(publicKey: KeyObject, datos: Uint8Array, firma: Uint8Array) → boolean`

#### función `publicKeyFromJwk`

Una clave pública JWK (OKP, EC o RSA) como KeyObject.

Firma: `(jwk: Record<string, unknown>) → KeyObject`

#### constante `ALGORITMOS` (interna)

Algoritmos JWS admitidos y cómo se verifican (RFC 7518, RFC 8037).

#### constante `ALGORITMOS_JWS`

Valor: `Object.keys(ALGORITMOS)`

#### función `verifyWithAlg`

Firma: `(alg: string, key: KeyObject, datos: Uint8Array, firma: Uint8Array) → boolean`

#### función `parseSeed`

Semilla desde la variable de entorno: base64url o hex de 32 bytes.

Firma: `(valor: string) → Buffer`

### `api/src/verifiable-credentials/crypto/status-list.ts`

#### constante `STATUS_LIST_SIZE`

Lista de estado de bits (W3C Bitstring Status List v1.0).

Cada credencial ocupa una posición de una cadena de bits. Un 1 significa
revocada (o suspendida, en la lista de suspensión). La lista se publica
comprimida con GZIP y en multibase base64url («u…»).

El tamaño mínimo es de 131 072 bits (16 KB). Así una consulta no revela
qué credencial se está verificando, porque todas comparten la misma lista
(privacidad de grupo, §6.1 de la recomendación).

Valor: `131_072`

#### función `encodeStatusList`

Firma: `(indicesEnUno: Iterable<number>, tamano = STATUS_LIST_SIZE) → string`

#### constante `MAX_DESCOMPRIMIDO` (interna)

Hasta 16 MB descomprimidos: una lista más grande es un abuso, no una lista.

Valor: `16 * 1024 * 1024`

#### función `decodeStatusList`

Firma: `(encodedList: string) → Buffer`

#### función `statusBit`

Firma: `(lista: Buffer, indice: number) → boolean`

### `api/src/verifiable-credentials/open-badges.ts`

#### constante `VC_V2_CONTEXT`

Documentos de Open Badges 3.0 (1EdTech, sobre W3C VC Data Model 2.0) y de
Open Badges 2.0 alojado, construidos como objetos puros: sin base de datos
ni firma. Quien los usa decide cómo asegurarlos.

Valor: `'https://www.w3.org/ns/credentials/v2'`

#### constante `OB3_CONTEXT`

Valor: `'https://purl.imsglobal.org/spec/ob/v3p0/context-3.0.3.json'`

#### constante `OB2_CONTEXT`

Valor: `'https://w3id.org/openbadges/v2'`

#### constante `OB3_SCHEMA`

Valor: `'https://purl.imsglobal.org/spec/ob/v3p0/schema/json/ob_v3p0_achievementcredential_schema.json'`

#### constante `hashIdentity`

`sha256$` + hex(SHA-256(identidad + sal)), la forma de Open Badges 2.0 y 3.0.

#### constante `issuerId`

#### constante `verificationMethodId`

#### función `criteriaNarrative`

Qué afirma el registro, en palabras simples, según su origen.

Firma: `(f: Pick<CredentialFacts, 'sourceType' | 'documentIssuer' | 'activityTitle'>) → string`

#### función `achievementType`

Firma: `(sourceType: CredentialSourceType) → string`

#### función `buildOb3Credential`

La credencial Open Badges 3.0 sin firmar.

Firma: `(f: CredentialFacts, b: Bases) → Record<string, unknown>`

#### función `buildIssuerProfile`

Perfil del emisor (OB 3.0) con sus claves Multikey.

Firma: `(b: Bases, keys: { id: string; publicKeyMultibase: string }[]) → Record<string, unknown>`

#### función `buildStatusListCredential`

Firma: `(b: Bases, proposito: 'revocation' | 'suspension', encodedList: string, validFrom: Date) → Record<string, unknown>`

#### función `buildOb2Issuer`

Firma: `(b: Bases) → Record<string, unknown>`

#### función `buildOb2BadgeClass`

Firma: `(f: CredentialFacts, b: Bases) → Record<string, unknown>`

#### función `buildOb2Assertion`

Firma: `(f: CredentialFacts, b: Bases, estado: { revoked: boolean; reason: string | null }) → Record<string, unknown>`

#### función `linkedInAddUrl`

Enlace «Agregar a mi perfil de LinkedIn» (sección Licencias y certificaciones).

Firma: `(f: Pick<CredentialFacts, 'code' | 'achievementName' | 'issuedAt'>, b: Bases) → string`

### `api/src/verifiable-credentials/proof-verifier.service.ts`

#### tipo `LocalKeyResolver`

Resolver de claves propias: lo registra el módulo de credenciales.

#### función `emisorDe` (interna)

Firma: `(doc: Record<string, unknown>) → string | null`

#### función `vinculadoAlEmisor` (interna)

¿El método de verificación es del emisor? Mismo DID/URL base o controlador declarado.

Firma: `(emisor: string | null, vm: string | null, controller: string | null) → boolean | null`

#### clase @Injectable `ProofVerifierService`

Verificador de pruebas criptográficas de credenciales (V8).

Admite:
- Data Integrity `eddsa-jcs-2022` (Open Badges 3.0 / VC 2.0);
- VC-JWT (JWS compacto con EdDSA, ES256/384, RS256/384/512 o PS256);
- aserciones firmadas de Open Badges 2.0 (JWS con `verification.creator`).

Las claves se resuelven desde `did:key`, `did:jwk`, `did:web` o una URL
https, siempre con la protección SSRF del verificador de enlaces. Lo que
no puede evaluar (por ejemplo `eddsa-rdfc-2022`, que exige canonizar RDF)
lo dice como «no evaluable», nunca como válido ni como falso.

- **constructor** `inyecta: links: LinkCheckerService`
- **registerLocalResolver** `(resolver: LocalKeyResolver) → void`
- **verify** _(async)_ `(entrada: unknown) → Promise<ProofResult>`
  > Entrada: un objeto JSON, un texto JSON o un JWS compacto.
  - **Llama internamente a:** `verifyJwt`, `verifyDataIntegrity`
- **verifyDataIntegrity** _(private async)_ `(doc: Record<string, unknown>) → Promise<ProofResult>`
  - **Llama internamente a:** `resolveKey`
- **verifyJwt** _(private async)_ `(token: string) → Promise<ProofResult>`
  - **Llama internamente a:** `verifyOb2Signed`, `resolveKey`
- **verifyOb2Signed** _(private async)_ `(dec: ReturnType<typeof decodeJws>) → Promise<ProofResult>`
  > Open Badges 2.0 firmada: la clave pública está en `verification.creator`.
  - **Llama internamente a:** `fetchJson`
- **resolveKey** _(async)_ `(vm: string) → Promise<ClaveResuelta | { error: string }>`
  > Una clave pública a partir de un método de verificación.
  - **Usa:** `links.esOrigenDePrueba`
  - **Llama internamente a:** `localResolver`, `resolverDidWeb`, `resolverUrl`
- **resolverDidWeb** _(private async)_ `(vm: string) → Promise<ClaveResuelta | { error: string }>`
  - **Llama internamente a:** `fetchJson`, `claveDeDocumento`
- **resolverUrl** _(private async)_ `(vm: string) → Promise<ClaveResuelta | { error: string }>`
  - **Llama internamente a:** `fetchJson`, `claveDeDocumento`
- **claveDeDocumento** _(private)_ `(json: Record<string, unknown>, vm: string, controladorPorDefecto: string) → ClaveResuelta | { error: string }`
  > Busca la clave en un documento: DID/perfil con `verificationMethod`, JWKS o la clave misma.
- **fetchJson** _(private async)_ `(url: string) → Promise<{ json: Record<string, unknown> } | { error: string }>`
  - **Usa:** `links.fetchPage`

### `api/src/verifiable-credentials/public-code.ts`

#### constante `ALFABETO` (interna)

Código público de verificación: `AF-XXXX-XXXX-XXXXC`.

- 12 símbolos Crockford Base32: 60 bits aleatorios. Con el límite de
  peticiones del verificador, adivinar uno lleva millones de años.
- Sin I, L, O ni U: no se confunden al dictarlos o copiarlos de un papel.
- Un símbolo de control Luhn mod 32 detecta cualquier error en un solo
  carácter y casi todas las transposiciones de dos vecinos, antes de
  consultar la base. Usa el mismo alfabeto: la URL queda limpia.

Valor: `'0123456789ABCDEFGHJKMNPQRSTVWXYZ'`

#### función `luhnSuma` (interna)

Firma: `(simbolos: string, factorInicial: number) → number`

#### función `checkSymbol`

Firma: `(cuerpo: string) → string`

#### función `generatePublicCode`

Firma: `() → string`

#### función `normalizePublicCode`

Normaliza lo que escribió una persona y comprueba el control. Devuelve el
código canónico o `null` si no puede ser un código válido.

Firma: `(entrada: unknown) → string | null`

#### constante `PUBLIC_CODE_PATTERN`

Patrón del código canónico, para validar rutas sin consultar la base.

Valor: `/^AF-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{5}$/`

### `api/src/verifiable-credentials/render/badge-image.ts`

#### constante `COLORES` (interna)

Imagen de la insignia y su versión «horneada» (Open Badges Baking 3.0).

Una insignia horneada es una imagen que lleva la credencial firmada dentro:
- SVG: en un elemento `<openbadges:credential>` (§5.3.2 del estándar).
- PNG: en un bloque `iTXt` con la clave `openbadgecredential` (§5.3.1).
Quien recibe solo la imagen tiene todo lo necesario para verificarla.

#### función `partirTitulo`

Parte un título en hasta `max` líneas de unos `ancho` caracteres.

Firma: `(titulo: string, ancho = 20, max = 3) → string[]`

#### función `badgeSvg`

Firma: `(input: { title: string; sourceType: CredentialSourceType; code: string }, horneado?: { credentialJson: string }) → string`

#### función `distanciaASegmento` (interna)

Distancia de un punto a un segmento, para dibujar el trazo del visto.

Firma: `(px: number, py: number, ax: number, ay: number, bx: number, by: number) → number`

#### función `bakedBadgePng`

PNG de la insignia (sin texto: el PNG no tiene tipografías), horneado con la credencial.

Firma: `(sourceType: CredentialSourceType, credentialJson: string) → Buffer`

#### función `insertarITxt`

Inserta un bloque iTXt sin comprimir justo antes de IEND.

Firma: `(png: Buffer, clave: string, texto: string) → Buffer`

#### función `readBakedCredential`

La credencial horneada en una imagen: PNG (iTXt `openbadgecredential` u
`openbadges`) o SVG (`<openbadges:credential>` o `<openbadges:assertion>`).
Devuelve el texto (JSON, JWT o URL) o `null`.

Firma: `(buffer: Buffer) → string | null`

### `api/src/verifiable-credentials/render/image-qr.ts`

#### constante `MAX_PIXELS` (interna)

Lee el contenido de un QR en una imagen PNG o JPG (para el verificador de
archivos). Usa los mismos paquetes que el lector de certificados.

Valor: `25_000_000`

#### función `readQrFromImage`

Firma: `(buffer: Buffer, mime: 'image/png' | 'image/jpeg') → string | null`

### `api/src/verifiable-credentials/render/record-pdf.ts`

> PDF imprimible del registro verificable.
> 
> Es **determinista**: los mismos datos producen siempre los mismos bytes, sin
> fecha de creación ni identificadores aleatorios. Así, al verificar un PDF,
> el sistema lo vuelve a generar y compara byte a byte. Si alguien cambió un
> nombre, una fecha o una letra, la comparación falla y el verificador lo
> dice: «este archivo fue modificado».
> 
> Lleva:
> - el QR y un enlace activo a la página de verificación;
> - la credencial Open Badges 3.0 firmada como archivo adjunto
>   (`registro-verificable.json`);
> - el código en el diccionario de información (`/AfiniaCode`), para
>   encontrarlo sin leer el texto.
> 
> Escrito a mano, sin dependencias: la API no tiene un generador de PDF y
> uno completo sería mucho más de lo que hace falta para una página.

#### constante `RECORD_PDF_VERSION`

Cambia si cambia el diseño: un PDF viejo se compara con su versión.

Valor: `'1'`

#### función `literal` (interna)

Texto a cadena literal de PDF en WinAnsi, con los escapes de §7.3.4.2.

Firma: `(texto: string) → string`

#### función `anchoHelvetica` (interna)

Ancho aproximado de Helvetica (en milésimas de em), suficiente para partir líneas.

Firma: `(texto: string, tamano: number, negrita = false) → number`

#### función `partir` (interna)

Firma: `(texto: string, tamano: number, ancho: number, negrita = false) → string[]`

#### constante `MESES` (interna)

Fecha en Bolivia (UTC−4, sin horario de verano), formateada sin depender de ICU.

Valor: `['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']`

#### función `fechaBolivia`

Firma: `(d: Date) → string`

#### función `renderRecordPdf`

Firma: `(i: RecordPdfInput) → Buffer`

#### función `readRecordPdfMarker`

El código y la versión que lleva un PDF de Afinia, si los lleva.

Firma: `(buffer: Buffer) → { code: string; version: string } | null`

### `api/src/verifiable-credentials/verifiable-credentials.service.ts`

#### tipo `EffectiveStatus`

Estado efectivo de un registro, combinando lo que decidió Dirección y su origen.

#### constante `SOURCE_LABEL`

Valor: `{ participation: 'Participación confirmada', institution_certificate: 'Certificado institucional entregado', internal_constancy: 'Constancia histórica', }`

#### constante `MIN_MOTIVO` (interna)

Mínimo para justificar una decisión de Dirección: una frase de verdad.

Valor: `10`

#### clase @Injectable `VerifiableCredentialsService`

Registros verificables (V8).

Firma lo que Afinia ya registra y lo deja comprobable por cualquiera:
Open Badges 3.0 (Data Integrity + VC-JWT), Open Badges 2.0 alojado, PDF
con QR, e insignias horneadas. Cada hecho importante queda en la bitácora
encadenada, y la base impide reescribir lo firmado.

Nada de esto toca los flujos existentes: lee participaciones y constancias
y calcula su vigencia en vivo. Si una participación deja de estar
confirmada, su registro aparece «sin efecto» de inmediato, sin que el
módulo de actividades tenga que avisar.

- **constructor** `inyecta: config: ConfigService, dataSource: DataSource, credentials ← @InjectRepository(VerifiableCredential), policies ← @InjectRepository(CredentialIssuancePolicy), profiles ← @InjectRepository(StudentProfile), keys: CredentialKeysService, ledger: CredentialLedgerService, audit: AuditService, proofs: ProofVerifierService`
- **onApplicationBootstrap** `() → void`
  - **Usa:** `proofs.registerLocalResolver`, `keys.publicKey`
- **bases** `() → Bases | null`
- **requireBases** _(private)_ `() → Bases`
  - **Errores:** 503 «CREDENTIALS_NOT_CONFIGURED: Falta CREDENTIALS_PUBLIC_API_URL: sin una dirección pública estable no se puede firmar.»
- **policy** _(async)_ `()`
  - **Entidades:** CredentialIssuancePolicy (find)
  - **Llama internamente a:** `nombres`
- **isEnabled** _(async)_ `() → Promise<boolean>`
  - **Entidades:** CredentialIssuancePolicy (find)
- **setPolicy** _(async)_ `(user: AuthenticatedUser, enabled: boolean, justification: string)`
  - **Errores:** 403 «Solo Dirección decide la política de emisión (V5 ND-01).» · 400 «Explica la decisión en una frase.» · 409
  - **Concurrencia:** transacción
  - **Auditoría:** `CREDENTIAL_POLICY_CHANGED`
  - **Usa:** `dataSource.transaction`, `ledger.append`, `audit.record`
  - **Llama internamente a:** `isEnabled`, `policy`
- **eligibleFor** _(async)_ `(profileId: string) → Promise<EligibleSource[]>`
  > Hechos del estudiante que todavía no tienen registro verificable.
  - **Entidades:** VerifiableCredential (find)
  - **SQL sobre:** `activity_registrations`, `activities`, `internal_constancies`, `stored_files`
  - **Usa:** `dataSource.query`
- **nombreDeLogro** _(private)_ `(s: EligibleSource) → string`
- **exigirEmisionPosible** _(private async)_ `() → Promise<Bases>`
  - **Errores:** 403 «CREDENTIAL_ISSUANCE_DISABLED: Dirección no habilitó la emisión de registros verificables (V5 ND-01). Lo ya emitido se sigue verificando.»
  - **Llama internamente a:** `requireBases`, `isEnabled`
- **issueMine** _(async)_ `(user: AuthenticatedUser)`
  > El estudiante pide sus registros: se firman todos los que falten.
  - **Llama internamente a:** `perfilDe`, `exigirEmisionPosible`, `issueForProfile`, `mine`
- **issuePending** _(async)_ `(user: AuthenticatedUser, activityId?: string)`
  > Dirección emite lo pendiente de una actividad (o de todos), por lotes.
  - **Errores:** 403 «Solo Dirección emite en lote.»
  - **Entidades:** StudentProfile (findOne)
  - **SQL sobre:** `activity_registrations`, `activities`, `internal_constancies`
  - **Usa:** `dataSource.query`
  - **Llama internamente a:** `exigirEmisionPosible`, `issueForProfile`
- **issueForProfile** _(private async)_ `(profile: StudentProfile, bases: Bases, actorId: string, activityId?: string)`
  - **Llama internamente a:** `eligibleFor`, `issueOne`
- **issueOne** _(private async)_ `(profile: StudentProfile, s: EligibleSource, bases: Bases, actorId: string) → Promise<VerifiableCredential | null>`
  > Firma un hecho y lo registra.
  >
  > Todo ocurre en una transacción con un candado de emisión: el código, la
  > posición en la lista de estado y la entrada de bitácora no pueden
  > chocar con otra emisión simultánea. Si algo falla, no queda nada a medias.
  - **Concurrencia:** transacción, pg_advisory_xact_lock
  - **Auditoría:** `CREDENTIAL_ISSUED`
  - **Usa:** `keys.ensureSigner`, `dataSource.transaction`, `ledger.append`, `audit.record`
  - **Llama internamente a:** `fuenteVigente`, `codigoLibre`, `indiceLibre`, `nombreDeLogro`
- **codigoLibre** _(private async)_ `(manager: EntityManager) → Promise<string>`
  - **SQL sobre:** `verifiable_credentials`
- **indiceLibre** _(private async)_ `(manager: EntityManager) → Promise<number>`
  > Posición aleatoria en la lista de estado (Bitstring Status List §6.1):
  > una posición secuencial revelaría el orden de emisión.
  - **SQL sobre:** `verifiable_credentials`
- **fuenteVigente** _(async)_ `(manager: EntityManager | DataSource, sourceType: CredentialSourceType, sourceId: string) → Promise<boolean>`
  > ¿El hecho de origen sigue vigente ahora?
  - **SQL sobre:** `activity_registrations`, `internal_constancies`
- **effectiveStatus** `(vc: VerifiableCredential, fuenteVigente: boolean) → EffectiveStatus`
- **vigencias** _(private async)_ `(ids: string[]) → Promise<Map<string, boolean>>`
  > Vigencia del origen de muchos registros en una sola consulta.
  - **SQL sobre:** `activity_registrations`, `internal_constancies`, `verifiable_credentials`
  - **Usa:** `dataSource.query`
- **statusList** _(async)_ `(proposito: 'revocation' | 'suspension') → Promise<Record<string, unknown>>`
  > Listas de revocación y suspensión firmadas. Se recalculan como mucho cada 30 s.
  - **SQL sobre:** `activity_registrations`, `internal_constancies`, `verifiable_credentials`
  - **Usa:** `dataSource.query`, `keys.ensureSigner`
  - **Llama internamente a:** `requireBases`
- **issuerProfile** _(async)_ `()`
  - **Usa:** `keys.ensureSigner`, `keys.listPublic`
  - **Llama internamente a:** `requireBases`
- **jwks** _(async)_ `()`
  - **Usa:** `keys.listPublic`
- **exigirDireccion** _(private)_ `(user: AuthenticatedUser)`
  - **Errores:** 403 «Solo Dirección suspende o revoca registros verificables.»
- **motivoValido** _(private)_ `(reason: string) → string`
  - **Errores:** 400 «Indica el motivo.»
- **suspend** _(async)_ `(user: AuthenticatedUser, id: string, reason: string)`
  - **Errores:** 409 «El registro ya está revocado: la revocación es definitiva.» · 409 «El registro ya está suspendido.»
  - **Entidades:** VerifiableCredential (update)
  - **Auditoría:** `CREDENTIAL_SUSPENDED`
  - **Llama internamente a:** `exigirDireccion`, `motivoValido`, `cambiarEstado`
- **liftSuspension** _(async)_ `(user: AuthenticatedUser, id: string, reason: string)`
  - **Errores:** 409 «El registro está revocado: la revocación es definitiva.» · 409 «El registro no está suspendido.»
  - **Entidades:** VerifiableCredential (update)
  - **Auditoría:** `CREDENTIAL_SUSPENSION_LIFTED`
  - **Llama internamente a:** `exigirDireccion`, `motivoValido`, `cambiarEstado`
- **revoke** _(async)_ `(user: AuthenticatedUser, id: string, reason: string)`
  - **Errores:** 409 «El registro ya está revocado.»
  - **Entidades:** VerifiableCredential (update)
  - **Auditoría:** `CREDENTIAL_REVOKED`
  - **Llama internamente a:** `exigirDireccion`, `motivoValido`, `cambiarEstado`
- **cambiarEstado** _(private async)_ `(id: string, user: AuthenticatedUser, accion: (vc: VerifiableCredential, manager: EntityManager) => Promise<{ event: 'SUSPENDED' | 'SUSPENSION_LIFTED' | 'REVO…)`
  - **Errores:** 404 «Registro no encontrado.»
  - **Entidades:** VerifiableCredential (findOne)
  - **Concurrencia:** transacción
  - **Usa:** `dataSource.transaction`, `ledger.append`, `audit.record`
  - **Llama internamente a:** `detail`
- **perfilDe** _(private async)_ `(userId: string) → Promise<StudentProfile>`
  - **Errores:** 400 «Aún no has creado tu perfil estudiantil.»
  - **Entidades:** StudentProfile (findOne)
- **nombres** _(private async)_ `(ids: (string | null)[]) → Promise<Map<string, string>>`
  - **SQL sobre:** `users`
  - **Usa:** `dataSource.query`
- **vista** _(private)_ `(vc: VerifiableCredential, vigente: boolean, nombres?: Map<string, string>)`
  > Vista de un registro para su titular o para Dirección.
  - **Llama internamente a:** `effectiveStatus`
- **mine** _(async)_ `(user: AuthenticatedUser)`
  - **Entidades:** VerifiableCredential (find)
  - **Llama internamente a:** `perfilDe`, `vigencias`, `eligibleFor`, `policy`, `vista`, `nombreDeLogro`
- **list** _(async)_ `(params: { status?: string; q?: string; sourceType?: string; limit?: number; offset?: number })`
  - **Entidades:** VerifiableCredential (createQueryBuilder)
  - **SQL sobre:** `verifiable_credentials`
  - **Usa:** `dataSource.query`
  - **Llama internamente a:** `vigencias`, `nombres`, `vista`
- **detail** _(async)_ `(id: string)`
  - **Errores:** 404 «Registro no encontrado.»
  - **Entidades:** VerifiableCredential (findOne)
  - **Usa:** `ledger.forCode`
  - **Llama internamente a:** `fuenteVigente`, `nombres`, `vista`
- **ownedOrDirector** _(async)_ `(user: AuthenticatedUser, id: string) → Promise<VerifiableCredential>`
  > El registro, si quien pide es su titular o Dirección. Para cualquier otro, «no existe».
  - **Errores:** 404 «Registro no encontrado.»
  - **Entidades:** VerifiableCredential (findOne) · StudentProfile (findOne)
- **findByCode** `(code: string) → Promise<VerifiableCredential | null>`
  - **Entidades:** VerifiableCredential (findOne)
- **findByDocumentSha** `(sha: string) → Promise<VerifiableCredential[]>`
  - **Entidades:** VerifiableCredential (find)
- **findByIds** `(ids: string[]) → Promise<VerifiableCredential[]>`
  - **Entidades:** VerifiableCredential (find)
- **factsOf** `(vc: VerifiableCredential) → CredentialFacts & { narrative: string }`
  > Hechos de un registro, leídos de lo firmado: una sola fuente de verdad.
- **credentialJsonText** `(vc: VerifiableCredential) → string`
- **pdf** `(vc: VerifiableCredential) → Buffer`
  - **Llama internamente a:** `factsOf`
- **badgeSvg** `(vc: VerifiableCredential, horneado: boolean) → string`
- **badgePng** `(vc: VerifiableCredential) → Buffer`
- **qrSvg** `(vc: VerifiableCredential) → string`
- **ob2Issuer** `()`
  - **Llama internamente a:** `requireBases`
- **ob2Badge** _(async)_ `(vc: VerifiableCredential)`
  - **Llama internamente a:** `factsOf`, `requireBases`
- **ob2Assertion** _(async)_ `(vc: VerifiableCredential)`
  - **Llama internamente a:** `fuenteVigente`, `effectiveStatus`, `factsOf`, `requireBases`
- **integrity** _(async)_ `()`
  > Auditoría completa: la cadena de la bitácora y, por cada registro, que
  > su firma verifique, que su huella sea la del contenido y que coincida con
  > la que quedó sellada en la bitácora al emitirlo.
  - **Entidades:** VerifiableCredential (find)
  - **SQL sobre:** `credential_ledger`
  - **Usa:** `ledger.verifyChain`, `dataSource.query`, `keys.publicKey`
- **ledgerSeal** _(async)_ `(code: string)`
  > Para la verificación pública: la emisión sellada de un código.
  - **Usa:** `ledger.forCode`, `ledger.verifyEntry`, `ledger.head`
- **keyFor** _(async)_ `(kid: string)`
  - **Usa:** `keys.publicKey`
- **settingsSnapshot** `()`

