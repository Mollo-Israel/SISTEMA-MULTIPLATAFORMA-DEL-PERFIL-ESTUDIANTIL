# Parte 3 · Modelo de datos: todas las tablas

Generado de las entidades TypeORM de `api/src/entities` (PostgreSQL 16). `synchronize` está apagado: el esquema real lo crean las migraciones (Parte 4); las entidades describen ese esquema. Convención: propiedades en camelCase, columnas en snake_case (`name:`).

**92** entidades.

## Índice

- [`academic_areas`](#academicareas) — AcademicArea
- [`account_tokens`](#accounttokens) — AccountToken
- [`activities`](#activities) — Activity
- [`activity_areas`](#activityareas) — ActivityArea
- [`activity_categories`](#activitycategories) — ActivityCategory
- [`activity_contacts`](#activitycontacts) — ActivityContact
- [`activity_gamification_rules`](#activitygamificationrules) — ActivityGamificationRule
- [`activity_images`](#activityimages) — ActivityImage
- [`activity_registrations`](#activityregistrations) — ActivityRegistration
- [`activity_responsibles`](#activityresponsibles) — ActivityResponsible
- [`activity_reviews`](#activityreviews) — ActivityReview
- [`activity_skills`](#activityskills) — ActivitySkill
- [`affinity_contributions`](#affinitycontributions) — AffinityContribution
- [`affinity_results`](#affinityresults) — AffinityResult
- [`affinity_snapshot_items`](#affinitysnapshotitems) — AffinitySnapshotItem
- [`affinity_snapshots`](#affinitysnapshots) — AffinitySnapshot
- [`affinity_weights`](#affinityweights) — AffinityWeight
- [`ai_assistance_runs`](#aiassistanceruns) — AiAssistanceRun
- [`approval_policies`](#approvalpolicies) — ApprovalPolicy
- [`audit_events`](#auditevents) — AuditEvent
- [`auth_sessions`](#authsessions) — AuthSession
- [`badges`](#badges) — Badge
- [`contact_notes`](#contactnotes) — ContactNote
- [`contact_requests`](#contactrequests) — ContactRequest
- [`contacts`](#contacts) — Contact
- [`conversation_members`](#conversationmembers) — ConversationMember
- [`conversations`](#conversations) — Conversation
- [`credential_issuance_policies`](#credentialissuancepolicies) — CredentialIssuancePolicy
- [`credential_ledger`](#credentialledger) — CredentialLedgerEntry
- [`credential_signing_keys`](#credentialsigningkeys) — CredentialSigningKey
- [`external_certificate_areas`](#externalcertificateareas) — ExternalCertificateArea
- [`external_certificate_skills`](#externalcertificateskills) — ExternalCertificateSkill
- [`external_certificates`](#externalcertificates) — ExternalCertificate
- [`external_opportunity_validation_references`](#externalopportunityvalidationreferences) — ExternalOpportunityValidationReference
- [`gamification_challenges`](#gamificationchallenges) — GamificationChallenge
- [`gamification_criteria`](#gamificationcriteria) — GamificationCriterion
- [`gamification_events`](#gamificationevents) — GamificationEvent
- [`gamification_proposals`](#gamificationproposals) — GamificationProposal
- [`gamification_rewards`](#gamificationrewards) — GamificationReward
- [`github_api_cache`](#githubapicache) — GithubApiCache
- [`import_batch_rows`](#importbatchrows) — ImportBatchRow
- [`import_batches`](#importbatches) — ImportBatch
- [`internal_constancies`](#internalconstancies) — InternalConstancy
- [`learning_resource_areas`](#learningresourceareas) — LearningResourceArea
- [`learning_resource_favorites`](#learningresourcefavorites) — LearningResourceFavorite
- [`learning_resource_skills`](#learningresourceskills) — LearningResourceSkill
- [`learning_resources`](#learningresources) — LearningResource
- [`mail_jobs`](#mailjobs) — MailJob
- [`messages`](#messages) — Message
- [`notifications`](#notifications) — Notification
- [`onboarding_answers`](#onboardinganswers) — OnboardingAnswer
- [`onboarding_runs`](#onboardingruns) — OnboardingRun
- [`project_areas`](#projectareas) — ProjectArea
- [`project_events`](#projectevents) — ProjectEvent
- [`project_evidences`](#projectevidences) — ProjectEvidence
- [`project_feedback`](#projectfeedback) — ProjectFeedback
- [`project_images`](#projectimages) — ProjectImage
- [`project_invitations`](#projectinvitations) — ProjectInvitation
- [`project_link_checks`](#projectlinkchecks) — ProjectLinkCheck
- [`project_member_skills`](#projectmemberskills) — ProjectMemberSkill
- [`project_members`](#projectmembers) — ProjectMember
- [`project_repository_checks`](#projectrepositorychecks) — ProjectRepositoryCheck
- [`project_skills`](#projectskills) — ProjectSkill
- [`projects`](#projects) — Project
- [`recommendations`](#recommendations) — Recommendation
- [`reward_redemptions`](#rewardredemptions) — RewardRedemption
- [`roles`](#roles) — Role
- [`skill_area_relations`](#skillarearelations) — SkillAreaRelation
- [`skill_requests`](#skillrequests) — SkillRequest
- [`skills`](#skills) — Skill
- [`stored_files`](#storedfiles) — StoredFileRecord
- [`student_badges`](#studentbadges) — StudentBadge
- [`student_contact_channels`](#studentcontactchannels) — StudentContactChannel
- [`student_free_interests`](#studentfreeinterests) — StudentFreeInterest
- [`student_interests`](#studentinterests) — StudentInterest
- [`student_points`](#studentpoints) — StudentPoints
- [`student_profiles`](#studentprofiles) — StudentProfile
- [`student_skill_interests`](#studentskillinterests) — StudentSkillInterest
- [`student_skills`](#studentskills) — StudentSkill
- [`student_verified_emails`](#studentverifiedemails) — StudentVerifiedEmail
- [`teacher_semester_access`](#teachersemesteraccess) — TeacherSemesterAccess
- [`team_applications`](#teamapplications) — TeamApplication
- [`team_invitations`](#teaminvitations) — TeamInvitation
- [`team_members`](#teammembers) — TeamMember
- [`team_need_areas`](#teamneedareas) — TeamNeedArea
- [`team_need_skills`](#teamneedskills) — TeamNeedSkill
- [`team_needs`](#teamneeds) — TeamNeed
- [`teams`](#teams) — Team
- [`users`](#users) — User
- [`validation_records`](#validationrecords) — ValidationRecord
- [`validation_reference_versions`](#validationreferenceversions) — ValidationReferenceVersion
- [`verifiable_credentials`](#verifiablecredentials) — VerifiableCredential

## academic_areas

Entidad `AcademicArea` · `api/src/entities/academic-area.entity.ts`

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `name` | `name` | varchar | `string` | no |  | length 120 · @Index({ unique: true }) |  |
| `code` | `code` | varchar | `string` | no |  | length 60 · único | Identificador estable, único y legible (p. ej. «bases_de_datos»). |
| `description` | `description` | varchar | `string \| null` | sí |  | length 255 |  |
| `tags` | `tags` | text | `string[] \| null` | sí |  | arreglo |  |
| `is_active` | `isActive` | boolean | `boolean` | no | `true` |  |  |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |
| `updated_at` | `updatedAt` | fecha de actualización (automática) | `Date` | no |  | UpdateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `skills` | OneToMany | `Skill` |  |  |  |
| `interests` | OneToMany | `StudentInterest` |  |  |  |
| `projects` | OneToMany | `Project` |  |  |  |
| `activities` | OneToMany | `Activity` |  |  |  |
| `affinityResults` | OneToMany | `AffinityResult` |  |  |  |

## account_tokens

Entidad `AccountToken` · `api/src/entities/account-token.entity.ts`

> Token de un solo uso para activar una cuenta o restablecer la contraseña
> (especificacion §12).
> 
> Se guarda **solo el hash**: si alguien lee esta tabla no obtiene enlaces
> utilizables. El token en claro existe unicamente el tiempo que tarda en
> llegar al correo de su destinatario.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `user_id` | `userId` | uuid | `string` | no |  |  |  |
| `purpose` | `purpose` | enum | `AccountTokenPurpose` | no |  | enum account_token_purpose_enum · valores de AccountTokenPurpose |  |
| `token_hash` | `tokenHash` | varchar | `string` | no |  | length 64 · @Index({ unique: true }) | SHA-256 del token entregado. Unico: dos tokens no colisionan. |
| `expires_at` | `expiresAt` | timestamptz | `Date` | no |  |  |  |
| `used_at` | `usedAt` | timestamptz | `Date \| null` | sí |  |  | Sellado al consumirlo. Un token usado no vuelve a servir. |
| `revoked_at` | `revokedAt` | timestamptz | `Date \| null` | sí |  |  | Sellado cuando se emite otro token del mismo proposito: pedir un enlace nuevo invalida el anterior (§12). |
| `revoked_reason` | `revokedReason` | varchar | `TokenRevocationReason \| null` | sí |  | length 30 | Por qué se revocó: se pidió otro, se agotaron los intentos o se suspendió la cuenta. |
| `code_hash` | `codeHash` | varchar | `string \| null` | sí |  | length 64 | HMAC del código de seis dígitos que acompaña al enlace. |
| `failed_attempts` | `failedAttempts` | int | `number` | no | `0` |  | Intentos fallidos con el código. Al quinto, el token se revoca. |
| `created_at` | `createdAt` | timestamptz | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `user` | ManyToOne | `User` | `{ name: 'user_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |

**Índices y restricciones de tabla:** `@Index(['userId', 'purpose'])`

## activities

Entidad `Activity` · `api/src/entities/activity.entity.ts`

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `title` | `title` | varchar | `string` | no |  | length 160 |  |
| `description` | `description` | text | `string \| null` | sí |  |  |  |
| `type` | `type` | enum | `ActivityType` | no |  | valores de ActivityType · @Index() |  |
| `category_id` | `categoryId` | uuid | `string` | no |  | @Index() | Categoria del catalogo administrable (RF4). |
| `modality` | `modality` | enum | `ActivityModality` | no | `ActivityModality.PRESENCIAL` | valores de ActivityModality |  |
| `location` | `location` | varchar | `string \| null` | sí |  | length 200 |  |
| `external_url` | `externalUrl` | varchar | `string \| null` | sí |  | length 500 |  |
| `origin_type` | `originType` | enum | `ActivityOrigin` | no | `ActivityOrigin.INTERNAL` | enum activity_origin_enum · valores de ActivityOrigin · @Index('idx_activities_origin') | V3 §12: interna (la organiza la carrera) o externa (un proveedor). |
| `outcome_policy` | `outcomePolicy` | enum | `ActivityOutcomePolicy` | no | `ActivityOutcomePolicy.NONE` | enum activity_outcome_policy_enum · valores de ActivityOutcomePolicy | V3 §14: qué puede generarse al terminar (constancia, credencial externa…). |
| `provider` | `provider` | varchar | `string \| null` | sí |  | length 160 | V3 §12.1 · Externa: quién la ofrece (Cisco, IBM, Coursera…). |
| `credential_expected` | `credentialExpected` | boolean | `boolean` | no | `false` |  | V3 §12.1 · Externa: si al terminarla se espera una credencial del proveedor. |
| `expected_issuer_domains` | `expectedIssuerDomains` | text | `string[]` | no | `() => "'{}'"` | arreglo | V3 §12.1 · Dominios oficiales del emisor, para validar credenciales (B9). |
| `expected_keywords` | `expectedKeywords` | text | `string[]` | no | `() => "'{}'"` | arreglo | V3 §12.1 · Palabras que se esperan en la credencial (nombre del curso…). |
| `evidence_required` | `evidenceRequired` | boolean | `boolean` | no | `false` |  |  |
| `academic_area_id` | `academicAreaId` | uuid | `string \| null` | sí |  | @Index() |  |
| `creator_id` | `creatorId` | uuid | `string` | no |  | @Index() |  |
| `event_date` | `eventDate` | timestamptz | `Date \| null` | sí |  |  | Inicio de la actividad. |
| `end_at` | `endAt` | timestamptz | `Date \| null` | sí |  |  | Fin de la actividad (§22, `end_at`). Nulo si dura un solo momento. |
| `semester_scope` | `semesterScope` | smallint | `number[] \| null` | sí |  | arreglo | Semestres a los que va dirigida (§22, `semester_scope`). |
| `registration_mode` | `registrationMode` | enum | `RegistrationMode` | no | `RegistrationMode.OPEN` | valores de RegistrationMode | Como se entra (§22, `registration_mode`). |
| `requirements` | `requirements` | varchar | `string \| null` | sí |  | length 500 | Requisitos previos, en texto libre (§22, `requirements`). |
| `responsible_user_id` | `responsibleUserId` | uuid | `string \| null` | sí |  | @Index() | Quien responde por la actividad (§22, `responsible_user_id`). |
| `capacity` | `capacity` | int | `number \| null` | sí |  |  |  |
| `status` | `status` | enum | `ActivityStatus` | no | `ActivityStatus.DRAFT` | valores de ActivityStatus · @Index() |  |
| `tags` | `tags` | text | `string[] \| null` | sí |  | arreglo | Etiquetas escritas a mano (histórico). V3.2 §20: ya no se piden; la búsqueda usa `searchKeywords`, que se derivan de áreas y habilidades. |
| `meeting_url` | `meetingUrl` | varchar | `string \| null` | sí |  | length 500 | V3.2 §18.2: enlace de la reunión (virtual o híbrida). |
| `resource_links` | `resourceLinks` | jsonb | `{ label: string; url: string }[]` | no | `() => "'[]'"` |  | V3.2 §18.2: 0..N enlaces de apoyo (guía, material, sitio, patrocinador). |
| `image_file_id` | `imageFileId` | uuid | `string \| null` | sí |  |  | V3.2 §18.3: imagen ilustrativa opcional (archivo subido por quien la gestiona). |
| `certificate_issuer` | `certificateIssuer` | varchar | `string \| null` | sí |  | length 200 | V3.2 §28.3: quién emite el certificado cuando el resultado es INSTITUTION_ISSUED_CERTIFICATE (Univalle, una facultad…). |
| `certificate_mode` | `certificateMode` | varchar | `'general' \| 'individual' \| null` | sí |  | length 12 | V7.1 D05: con certificado institucional, GENERAL (un archivo real común, entrega automática al finalizar con la lista cerrada) o INDIVIDUAL (un archivo por estudiante). `null` en lo anterior a V7.1. |
| `general_certificate_file_id` | `generalCertificateFileId` | uuid | `string \| null` | sí |  |  | V7.1 D05: archivo común del modo GENERAL; privado hasta la entrega. |
| `cancellation_reason` | `cancellationReason` | varchar | `string \| null` | sí |  | length 500 | V3.2 §21.6: cancelar exige motivo; el estudiante lo ve. |
| `cancelled_at` | `cancelledAt` | timestamptz | `Date \| null` | sí |  |  |  |
| `attendance_status` | `attendanceStatus` | varchar | `'open' \| 'locked'` | no | `'open'` | length 16 | V4.1 A41-011 (§5): acta de asistencia. `open` incluso después de FINISHED (regularización: se registran pendientes); `locked` cuando el responsable la cierra. Una corrección posterior la hace Dirección o Administración. |
| `attendance_closed_at` | `attendanceClosedAt` | timestamptz | `Date \| null` | sí |  |  |  |
| `attendance_closed_by` | `attendanceClosedById` | uuid | `string \| null` | sí |  |  |  |
| `updated_by` | `updatedById` | uuid | `string \| null` | sí |  |  | V3.2 §9: quién hizo el último cambio. |
| `search_keywords` | `searchKeywords` | text | `string[]` | no | `() => "'{}'"` | arreglo | V3.2 §20: términos de búsqueda derivados de las áreas (nombre y etiquetas) y de las habilidades (nombre y alias). Metadata de búsqueda: no alimenta ningún motor ni es evidencia. |
| `review_status` | `reviewStatus` | enum | `ActivityReviewStatus \| null` | sí |  | enum activity_review_status_enum · valores de ActivityReviewStatus | Revisión de Dirección (V2 §27.2). `null` con `requiresReview` = todavía no se envió. Publicar exige `not_required` o `approved`. |
| `requires_review` | `requiresReview` | boolean | `boolean` | no | `false` |  | La creó Docente o Sociedad: necesita aprobación de Dirección (§27.3, §27.4). |
| `submitted_at` | `submittedAt` | timestamptz | `Date \| null` | sí |  |  |  |
| `reviewed_at` | `reviewedAt` | timestamptz | `Date \| null` | sí |  |  |  |
| `reviewed_by` | `reviewedById` | uuid | `string \| null` | sí |  |  |  |
| `review_comment` | `reviewComment` | varchar | `string \| null` | sí |  | length 1000 | Última observación o motivo de rechazo de Dirección. |
| `internal_constancy_enabled` | `internalConstancyEnabled` | boolean | `boolean` | no | `false` |  | La actividad emite constancias internas (§30); parte de lo que se aprueba. |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |
| `updated_at` | `updatedAt` | fecha de actualización (automática) | `Date` | no |  | UpdateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `category` | ManyToOne | `ActivityCategory` | `{ name: 'category_id' }` | `{ nullable: false, onDelete: 'RESTRICT', }` |  |
| `academicArea` | ManyToOne | `AcademicArea` | `{ name: 'academic_area_id' }` | `{ nullable: true, onDelete: 'SET NULL', }` |  |
| `creator` | ManyToOne | `User` | `{ name: 'creator_id' }` | `{ nullable: false, onDelete: 'RESTRICT' }` |  |
| `responsible` | ManyToOne | `User` | `{ name: 'responsible_user_id' }` | `{ nullable: true, onDelete: 'SET NULL' }` |  |
| `registrations` | OneToMany | `ActivityRegistration` |  |  |  |
| `activitySkills` | OneToMany | `ActivitySkill` |  |  | Habilidades que la actividad trabaja (§22, §73.3). |
| `activityAreas` | OneToMany | `ActivityArea` |  |  | Todas sus áreas (V3 §12.1); `academicAreaId` es la principal. |

## activity_areas

Entidad `ActivityArea` · `api/src/entities/activity-area.entity.ts`

> Áreas de una oportunidad (V3 §12.1, `areas[]`). Una oportunidad puede tocar
> varias áreas; `activities.academic_area_id` conserva la principal.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `activity_id` | `activityId` | uuid | `string` | no |  | PrimaryColumn |  |
| `academic_area_id` | `academicAreaId` | uuid | `string` | no |  | PrimaryColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `activity` | ManyToOne | `Activity` | `{ name: 'activity_id' }` | `{ onDelete: 'CASCADE' }` |  |
| `academicArea` | ManyToOne | `AcademicArea` | `{ name: 'academic_area_id' }` | `{ onDelete: 'CASCADE' }` |  |

## activity_categories

Entidad `ActivityCategory` · `api/src/entities/activity-category.entity.ts`

> Catalogo administrable de categorias de actividad (RF4).
> 
> Antes las categorias eran un enum fijo en el codigo; el documento exige que el
> administrador pueda registrarlas y actualizarlas como el resto de catalogos.
> 
> `appliesTo` restringe la categoria a un tipo de actividad; en null la
> categoria sirve para actividades academicas y extracurriculares por igual.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `code` | `code` | varchar | `string` | no |  | length 60 · @Index({ unique: true }) |  |
| `name` | `name` | varchar | `string` | no |  | length 120 · @Index({ unique: true }) |  |
| `description` | `description` | varchar | `string \| null` | sí |  | length 255 |  |
| `applies_to` | `appliesTo` | enum | `ActivityType \| null` | sí |  | valores de ActivityType |  |
| `is_active` | `isActive` | boolean | `boolean` | no | `true` |  |  |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |
| `updated_at` | `updatedAt` | fecha de actualización (automática) | `Date` | no |  | UpdateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `activities` | OneToMany | `Activity` |  |  |  |

## activity_contacts

Entidad `ActivityContact` · `api/src/entities/activity-contact.entity.ts`

> Persona de contacto de una actividad (V3.2 §16).
> 
> A quien el estudiante puede escribir. Puede ser un estudiante de contexto si
> un docente lo asigna: ese estudiante no publica, no aprueba, no confirma
> asistencia y no adquiere ningún rol nuevo.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `activity_id` | `activityId` | uuid | `string` | no |  | PrimaryColumn |  |
| `user_id` | `userId` | uuid | `string` | no |  | PrimaryColumn |  |
| `created_at` | `createdAt` | timestamptz | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `activity` | ManyToOne | `Activity` | `{ name: 'activity_id' }` | `{ onDelete: 'CASCADE' }` |  |
| `user` | ManyToOne | `User` | `{ name: 'user_id' }` | `{ onDelete: 'CASCADE' }` |  |

## activity_gamification_rules

Entidad `ActivityGamificationRule` · `api/src/entities/activity-review.entity.ts`

> Regla de gamificación propia de una actividad (V2 §31.2): cuántos puntos da
> un hecho permitido en ESTA actividad. Sin expresiones ni scripts: un hecho
> de la lista controlada, unos puntos en rango y, opcionalmente, una insignia.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `activity_id` | `activityId` | uuid | `string` | no |  | @Index() |  |
| `criterion_id` | `criterionId` | uuid | `string \| null` | sí |  |  | Criterio del catálogo global del que parte la regla. |
| `trigger` | `trigger` | enum | `GamificationTrigger` | no |  | enum gamification_criteria_trigger_enum · valores de GamificationTrigger |  |
| `points` | `points` | int | `number` | no |  |  |  |
| `badge_id` | `badgeId` | uuid | `string \| null` | sí |  |  |  |
| `description` | `description` | varchar | `string \| null` | sí |  | length 300 |  |
| `created_by` | `createdById` | uuid | `string \| null` | sí |  |  |  |
| `created_at` | `createdAt` | timestamptz | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `activity` | ManyToOne | `Activity` | `{ name: 'activity_id' }` | `{ onDelete: 'CASCADE' }` |  |
| `criterion` | ManyToOne | `GamificationCriterion` | `{ name: 'criterion_id' }` | `{ nullable: true, onDelete: 'SET NULL' }` |  |

## activity_images

Entidad `ActivityImage` · `api/src/entities/activity-image.entity.ts`

> Imágenes de una actividad (V4.1 A41-006, A.5).
> 
> Hasta cinco, en orden: la de `position` 0 es la portada y se copia también
> en `activities.image_file_id`, para que los clientes que solo conocen una
> imagen (la app móvil, versiones anteriores de la web) sigan viendo la misma.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `activity_id` | `activityId` | uuid | `string` | no |  | PrimaryColumn |  |
| `stored_file_id` | `storedFileId` | uuid | `string` | no |  | PrimaryColumn |  |
| `position` | `position` | smallint | `number` | no | `0` |  |  |
| `created_at` | `createdAt` | timestamptz | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `activity` | ManyToOne | `Activity` | `{ name: 'activity_id' }` | `{ onDelete: 'CASCADE' }` |  |
| `storedFile` | ManyToOne | `StoredFileRecord` | `{ name: 'stored_file_id' }` | `{ onDelete: 'CASCADE' }` |  |

## activity_registrations

Entidad `ActivityRegistration` · `api/src/entities/activity-registration.entity.ts`

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `activity_id` | `activityId` | uuid | `string` | no |  | @Index() |  |
| `student_profile_id` | `studentProfileId` | uuid | `string` | no |  | @Index() |  |
| `status` | `status` | enum | `RegistrationStatus` | no | `RegistrationStatus.INTERESTED` | valores de RegistrationStatus |  |
| `accepted_at` | `acceptedAt` | timestamptz | `Date \| null` | sí |  |  | Cuándo se admitió la inscripción: el responsable de una interna (o la admisión automática, V5 §6.1) o el proveedor de una externa (V3 §15). |
| `decision_reason` | `decisionReason` | varchar | `string \| null` | sí |  | length 300 | V5 §6: motivo de una solicitud no admitida. Lo ve el estudiante. |
| `confirmed_by` | `confirmedById` | uuid | `string \| null` | sí |  |  |  |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |
| `updated_at` | `updatedAt` | fecha de actualización (automática) | `Date` | no |  | UpdateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `activity` | ManyToOne | `Activity` | `{ name: 'activity_id' }` | `{ nullable: false, onDelete: 'CASCADE', }` |  |
| `studentProfile` | ManyToOne | `StudentProfile` | `{ name: 'student_profile_id' }` | `{ nullable: false, onDelete: 'CASCADE', }` |  |
| `confirmedBy` | ManyToOne | `User` | `{ name: 'confirmed_by' }` | `{ nullable: true, onDelete: 'SET NULL' }` |  |

**Índices y restricciones de tabla:** `@Unique('uq_activity_registration', ['activityId', 'studentProfileId'])`

## activity_responsibles

Entidad `ActivityResponsible` · `api/src/entities/activity-responsible.entity.ts`

> Responsable académico u operativo de una actividad (V3.2 §16).
> 
> Una actividad tiene uno o varios. Gestionan la actividad y confirman la
> participación. No es lo mismo que su creador (`creator_id`) ni que un
> contacto visible para el estudiante.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `activity_id` | `activityId` | uuid | `string` | no |  | PrimaryColumn |  |
| `user_id` | `userId` | uuid | `string` | no |  | PrimaryColumn |  |
| `semesters` | `semesters` | smallint | `number[]` | no | `() => "'{}'"` | arreglo | V6 §3.2: semestres de la audiencia que cubre este responsable. Un docente, solo dentro de su alcance; vacío = cubre toda la audiencia (Dirección, Sociedad o Administración). Compartir la actividad no extiende el alcance de un docente. |
| `created_at` | `createdAt` | timestamptz | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `activity` | ManyToOne | `Activity` | `{ name: 'activity_id' }` | `{ onDelete: 'CASCADE' }` |  |
| `user` | ManyToOne | `User` | `{ name: 'user_id' }` | `{ onDelete: 'CASCADE' }` |  |

## activity_reviews

Entidad `ActivityReview` · `api/src/entities/activity-review.entity.ts`

> Una decisión en la revisión de una actividad (V2 §27): envío, aprobación,
> observación o rechazo. Es la auditoría de la aprobación (§88, punto 12).

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `activity_id` | `activityId` | uuid | `string` | no |  |  |  |
| `actor_user_id` | `actorUserId` | uuid | `string \| null` | sí |  |  |  |
| `action` | `action` | varchar | `ActivityReviewAction` | no |  | length 20 |  |
| `comment` | `comment` | varchar | `string \| null` | sí |  | length 1000 |  |
| `created_at` | `createdAt` | timestamptz | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `activity` | ManyToOne | `Activity` | `{ name: 'activity_id' }` | `{ onDelete: 'CASCADE' }` |  |
| `actor` | ManyToOne | `User` | `{ name: 'actor_user_id' }` | `{ nullable: true, onDelete: 'SET NULL' }` |  |

**Índices y restricciones de tabla:** `@Index(['activityId', 'createdAt'])`

## activity_skills

Entidad `ActivitySkill` · `api/src/entities/activity-skill.entity.ts`

> Habilidad que una actividad trabaja (especificacion §22, §73.3).
> 
> Hasta ahora una actividad solo declaraba su area academica, de modo que
> participar en un taller de React y en uno de bases de datos aportaba lo mismo
> si ambos estaban en la misma area. Declarar las habilidades permite que la
> participacion confirmada diga *que* se trabajo, no solo donde.
> 
> Es lo que declara quien organiza, no una medicion: que una actividad trabaje
> React no significa que quien asistio sepa React. Alimenta respaldo y
> recomendaciones, nunca una autoevaluacion ajena.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `activity_id` | `activityId` | uuid | `string` | no |  | @Index() |  |
| `skill_id` | `skillId` | uuid | `string` | no |  | @Index() |  |
| `academic_area_id` | `academicAreaId` | uuid | `string \| null` | sí |  | @Index() | V3.2 §11.4: en cuál de las áreas de la actividad se trabajó esta habilidad. La afinidad usa este contexto explícito (§11.5). |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `activity` | ManyToOne | `Activity` | `{ name: 'activity_id' }` | `{ nullable: false, onDelete: 'CASCADE', }` |  |
| `skill` | ManyToOne | `Skill` | `{ name: 'skill_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |
| `academicArea` | ManyToOne | `AcademicArea` | `{ name: 'academic_area_id' }` | `{ nullable: true, onDelete: 'SET NULL' }` |  |

**Índices y restricciones de tabla:** `@Unique('uq_activity_skill', ['activityId', 'skillId'])`

## affinity_contributions

Entidad `AffinityContribution` · `api/src/entities/affinity-contribution.entity.ts`

> Una linea del desglose que explica un puntaje de afinidad (RF17, RN-14).
> 
> El motor ya calculaba un numero, pero el estudiante no tenia forma de saber
> de donde salia. RN-15 dice que la afinidad es orientacion: una orientacion
> que no se puede explicar es una caja negra, y un tribunal la cuestiona con
> razon.
> 
> Cada fila responde una pregunta concreta: que sumo, cuanto sumo, a que area
> y por que se asocio a esa area. Ejemplo legible:
> 
>   "Proyecto propio: Sistema de riego inteligente" -> Desarrollo Movil,
>   +5.00 puntos, area declarada por el estudiante.
> 
> VIGENCIA: las contribuciones describen el ULTIMO calculo del perfil. Cada
> recalculo las reemplaza dentro de la misma transaccion que reescribe los
> resultados, de modo que el desglose nunca queda desincronizado del puntaje
> que explica. La evolucion historica vive en `affinity_snapshots`.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `student_profile_id` | `studentProfileId` | uuid | `string` | no |  | @Index() |  |
| `academic_area_id` | `academicAreaId` | uuid | `string` | no |  | @Index() |  |
| `signal_type` | `signalType` | enum | `AffinitySignalType` | no |  | enum affinity_signal_type_enum · valores de AffinitySignalType | Familia de senal, para agrupar el desglose por origen. |
| `weight_code` | `weightCode` | enum | `AffinityWeightCode` | no |  | enum affinity_weight_code_enum · valores de AffinityWeightCode | Regla concreta que se aplico. Referencia a `affinity_weights.code`. |
| `match_type` | `matchType` | enum | `AffinityMatchType` | no |  | enum affinity_match_type_enum · valores de AffinityMatchType | Si el area venia declarada o el sistema la dedujo, y como. |
| `signal_family` | `signalFamily` | enum | `AffinitySignalFamily` | no | `AffinitySignalFamily.OTHER` | enum affinity_signal_family_enum · valores de AffinitySignalFamily | Familia de prueba a la que pertenece (§53, §54). |
| `source_entity_type` | `sourceEntityType` | enum | `AffinitySourceEntityType \| null` | sí |  | enum affinity_source_entity_type_enum · valores de AffinitySourceEntityType | Tipo de registro del que salio, para poder volver a el (§56). |
| `raw_points` | `rawPoints` | numeric | `number` | no | `0` | precision 5,2 | Puntos que dictaba la regla antes de aplicar rendimientos (§56). |
| `multiplier` | `multiplier` | numeric | `number` | no | `1` | precision 4,2 | Multiplicador aplicado por rendimientos decrecientes (§51). |
| `points` | `points` | numeric | `number` | no |  | precision 5,2 | Puntos finales de afinidad. Es el `final_points` de §56; conserva el nombre `points` porque es el que ya leen la web y el movil. |
| `support_points` | `supportPoints` | numeric | `number` | no | `0` | precision 5,2 | Puntos de respaldo que aporto esta misma senal (§53). |
| `engine_version` | `engineVersion` | smallint | `number` | no | `1` |  | Version del motor que produjo la linea (§56). |
| `source_label` | `sourceLabel` | varchar | `string` | no |  | length 300 | Explicacion legible, tal como se le muestra al estudiante. Es el `reason` de §56; conserva el nombre `source_label` por compatibilidad. |
| `source_id` | `sourceId` | uuid | `string \| null` | sí |  |  | Identificador del registro de origen (proyecto, actividad, certificado). Sin clave foranea a proposito: apunta a tablas distintas segun la senal, y el desglose debe sobrevivir aunque ese registro se elimine despues. |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `studentProfile` | ManyToOne | `StudentProfile` | `{ name: 'student_profile_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |
| `academicArea` | ManyToOne | `AcademicArea` | `{ name: 'academic_area_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |

**Índices y restricciones de tabla:** `@Index('idx_affinity_contribution_profile_area', ['studentProfileId', 'academicAreaId'])`

## affinity_results

Entidad `AffinityResult` · `api/src/entities/affinity-result.entity.ts`

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `student_profile_id` | `studentProfileId` | uuid | `string` | no |  | @Index() |  |
| `academic_area_id` | `academicAreaId` | uuid | `string` | no |  | @Index() |  |
| `score` | `score` | numeric | `number` | no | `0` | precision 6,2 | AFFINITY_SCORE de §49: de 0 a 100, normalizado contra el maximo teorico. |
| `raw_points` | `rawPoints` | numeric | `number` | no | `0` | precision 6,2 | Puntos crudos antes de normalizar, sobre 60 (§52). |
| `level` | `level` | enum | `AffinityLevel` | no | `AffinityLevel.LOW` | valores de AffinityLevel |  |
| `support_score` | `supportScore` | smallint | `number` | no | `0` |  | SUPPORT_SCORE de §49: cuanta informacion trazable sostiene la afinidad. |
| `support_level` | `supportLevel` | enum | `AffinityLevel` | no | `AffinityLevel.LOW` | enum affinity_results_level_enum · valores de AffinityLevel |  |
| `support_families` | `supportFamilies` | text | `string[]` | no | `() => "'{}'"` | arreglo | Familias independientes que aportaron respaldo (§54). |
| `engine_version` | `engineVersion` | smallint | `number` | no | `1` |  | Version del motor que produjo esta fila (§56). |
| `calculated_at` | `calculatedAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |
| `updated_at` | `updatedAt` | fecha de actualización (automática) | `Date` | no |  | UpdateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `studentProfile` | ManyToOne | `StudentProfile` | `{ name: 'student_profile_id' }` | `{ nullable: false, onDelete: 'CASCADE', }` |  |
| `academicArea` | ManyToOne | `AcademicArea` | `{ name: 'academic_area_id' }` | `{ nullable: false, onDelete: 'CASCADE', }` |  |

**Índices y restricciones de tabla:** `@Unique('uq_affinity_result', ['studentProfileId', 'academicAreaId'])`

## affinity_snapshot_items

Entidad `AffinitySnapshotItem` · `api/src/entities/affinity-snapshot-item.entity.ts`

> Puntaje de un area academica dentro de una instantanea de afinidad (RF17).
> 
> Es la linea de detalle de `affinity_snapshots`: una fila por area con
> puntaje. Comparando la misma area entre dos instantaneas se obtiene su
> evolucion, que es lo que RF17 llama "actualizar".
> 
> Se guarda tambien la posicion en el ranking porque el orden importa tanto
> como el numero: al estudiante le orienta mas saber que un area subio al
> primer lugar que saber que paso de 12 a 14 puntos.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `snapshot_id` | `snapshotId` | uuid | `string` | no |  | @Index() |  |
| `academic_area_id` | `academicAreaId` | uuid | `string` | no |  | @Index() |  |
| `score` | `score` | numeric | `number` | no |  | precision 6,2 |  |
| `raw_points` | `rawPoints` | numeric | `number` | no | `0` | precision 6,2 | Puntos crudos sobre 60 en ese momento (§52). |
| `level` | `level` | enum | `AffinityLevel` | no |  | enum affinity_results_level_enum · valores de AffinityLevel |  |
| `support_score` | `supportScore` | smallint | `number` | no | `0` |  | SUPPORT_SCORE del area en ese momento (§49). |
| `support_level` | `supportLevel` | enum | `AffinityLevel` | no | `AffinityLevel.LOW` | enum affinity_results_level_enum · valores de AffinityLevel |  |
| `rank` | `rank` | smallint | `number` | no |  |  | Posicion del area en el ranking de este calculo. 1 es la mas afin. |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `snapshot` | ManyToOne | `AffinitySnapshot` | `{ name: 'snapshot_id' }` | `{ nullable: false, onDelete: 'CASCADE', }` |  |
| `academicArea` | ManyToOne | `AcademicArea` | `{ name: 'academic_area_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |

**Índices y restricciones de tabla:** `@Unique('uq_affinity_snapshot_item', ['snapshotId', 'academicAreaId'])`

## affinity_snapshots

Entidad `AffinitySnapshot` · `api/src/entities/affinity-snapshot.entity.ts`

> Instantanea de una ejecucion del motor de afinidad (RF17).
> 
> RF17 pide "calcular, ACTUALIZAR y permitir consultar" las afinidades. Sin
> historial, "actualizar" es indistinguible de "sobrescribir": no hay forma de
> ver como evoluciono la orientacion del estudiante ni de auditar un calculo
> anterior.
> 
> Cada recalculo deja una fila con el encabezado y sus lineas por area en
> `affinity_snapshot_items`. Es deliberadamente ligero -del orden de una fila
> por area- para que conservar historia no cueste caro.
> 
> LIMITE DE ALCANCE: esto es historia, no prediccion. Las estimaciones de
> tendencias son el decimo objetivo especifico y RN-15 prohibe expresamente
> usar estos datos para evaluar rendimiento o anticipar resultados academicos.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `student_profile_id` | `studentProfileId` | uuid | `string` | no |  | @Index() |  |
| `status` | `status` | enum | `AffinityCalculationStatus` | no |  | enum affinity_calculation_status_enum · valores de AffinityCalculationStatus | Distingue un calculo con resultado de uno sin datos suficientes. RF17 exige informar ese caso de forma explicita, no como una lista vacia. |
| `total_score` | `totalScore` | numeric | `number` | no | `0` | precision 8,2 | Suma de los puntajes de todas las areas en este calculo. |
| `areas_count` | `areasCount` | smallint | `number` | no | `0` |  | Cuantas areas obtuvieron puntaje. |
| `signals_count` | `signalsCount` | smallint | `number` | no | `0` |  | Cuantas senales individuales alimentaron el calculo. |
| `rules_version` | `rulesVersion` | varchar | `string` | no |  | length 64 | Huella de las ponderaciones vigentes al calcular. Si las reglas cambian, la huella cambia, y se puede distinguir una variacion de puntaje causada por nueva actividad del estudiante de una causada por un ajuste de reglas. |
| `engine_version` | `engineVersion` | smallint | `number` | no | `1` |  | Version del motor que produjo la instantanea (§56). |
| `average_support` | `averageSupport` | smallint | `number` | no | `0` |  | Respaldo promedio de las areas con puntaje, para leer la evolucion. |
| `calculated_at` | `calculatedAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `studentProfile` | ManyToOne | `StudentProfile` | `{ name: 'student_profile_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |
| `items` | OneToMany | `AffinitySnapshotItem` |  |  |  |

**Índices y restricciones de tabla:** `@Index('idx_affinity_snapshot_profile_date', ['studentProfileId', 'calculatedAt'])`

## affinity_weights

Entidad `AffinityWeight` · `api/src/entities/affinity-weight.entity.ts`

> Ponderacion configurable del motor de afinidad (RN-14).
> 
> RN-14 exige que el calculo se realice "mediante reglas, etiquetas,
> puntuaciones, coincidencias y mecanismos de ponderacion definidos para el
> sistema". Antes esos pesos vivian como una constante dentro del codigo
> fuente: el resultado no era auditable y nadie fuera del repositorio podia
> saber que regla se habia aplicado.
> 
> Ahora cada peso es una fila. Eso permite:
>  - registrar en cada calculo la version de reglas que se uso;
>  - explicar al estudiante cuanto sumo cada senal y por que;
>  - revisar las ponderaciones sin recompilar el sistema.
> 
> NO existe pantalla de administracion de pesos: ningun requerimiento
> funcional del documento la concede. Son configuracion del sistema, sembrada
> por la migracion, no un catalogo editable como los de RF4.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `code` | `code` | enum | `AffinityWeightCode` | no |  | enum affinity_weight_code_enum · valores de AffinityWeightCode | Identificador estable de la regla. El motor la busca por este codigo. |
| `signal_type` | `signalType` | enum | `AffinitySignalType` | no |  | enum affinity_signal_type_enum · valores de AffinitySignalType | Familia de senal a la que pertenece, para agrupar la explicacion. |
| `points` | `points` | numeric | `number` | no |  | precision 5,2 | Puntos que aporta la senal cada vez que se cumple. |
| `label` | `label` | varchar | `string` | no |  | length 120 | Texto corto que se muestra al estudiante en el desglose. |
| `description` | `description` | varchar | `string` | no |  | length 400 | Justificacion de la ponderacion, para la defensa y la auditoria. |
| `is_active` | `isActive` | boolean | `boolean` | no | `true` |  | Una regla desactivada deja de sumar, pero no se borra: los calculos anteriores que la usaron siguen siendo explicables. |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |
| `updated_at` | `updatedAt` | fecha de actualización (automática) | `Date` | no |  | UpdateDateColumn |  |

**Índices y restricciones de tabla:** `@Unique('uq_affinity_weight_code', ['code'])`

## ai_assistance_runs

Entidad `AiAssistanceRun` · `api/src/entities/ai-assistance-run.entity.ts`

> Una ejecución del asistente de IA (V2 §43.3).
> 
> Guarda lo que §43.3 exige —proveedor, modelo, tarea, huella de la entrada,
> resultado, fecha y quién lo aceptó— y **no** guarda la entrada: la huella
> permite reconocer que dos pedidos fueron iguales sin conservar el texto,
> que puede incluir redacción personal del estudiante (§43.4).

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `provider` | `provider` | varchar | `string` | no |  | length 40 |  |
| `model` | `model` | varchar | `string \| null` | sí |  | length 120 |  |
| `task_type` | `taskType` | varchar | `AiTaskType` | no |  | length 40 |  |
| `input_fingerprint` | `inputFingerprint` | char | `string` | no |  | length 64 | SHA-256 de la entrada ya saneada. |
| `result` | `result` | jsonb | `Record<string, unknown> \| null` | sí |  |  |  |
| `status` | `status` | varchar | `AiRunStatus` | no |  | length 20 |  |
| `error_message` | `errorMessage` | varchar | `string \| null` | sí |  | length 300 |  |
| `latency_ms` | `latencyMs` | int | `number \| null` | sí |  |  |  |
| `target_type` | `targetType` | varchar | `string \| null` | sí |  | length 40 | Sobre qué se pidió: `project`, `skill`, `cv`, `team`... |
| `target_id` | `targetId` | uuid | `string \| null` | sí |  |  |  |
| `requested_by` | `requestedById` | uuid | `string \| null` | sí |  |  |  |
| `accepted_by` | `acceptedById` | uuid | `string \| null` | sí |  |  |  |
| `accepted_at` | `acceptedAt` | timestamptz | `Date \| null` | sí |  |  |  |
| `created_at` | `createdAt` | timestamptz | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `requestedBy` | ManyToOne | `User` | `{ name: 'requested_by' }` | `{ nullable: true, onDelete: 'SET NULL' }` |  |
| `acceptedBy` | ManyToOne | `User` | `{ name: 'accepted_by' }` | `{ nullable: true, onDelete: 'SET NULL' }` |  |

**Índices y restricciones de tabla:** `@Index(['requestedById', 'createdAt'])`

## approval_policies

Entidad `ApprovalPolicy` · `api/src/entities/approval-policy.entity.ts`

> Excepción de revisión concedida por Dirección a un docente (V5 §9.2).
> 
> Sin fila vigente, el docente está en REQUIRE_REVIEW. La fila no se borra al
> revocar: `revokedAt` cierra la excepción para lo que venga, y lo que ya se
> publicó u otorgó con ella sigue apuntando aquí.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `module` | `module` | varchar | `ApprovalModule` | no |  | length 20 |  |
| `teacher_user_id` | `teacherUserId` | uuid | `string` | no |  |  |  |
| `decision` | `decision` | varchar | `'DIRECT_ALLOWED'` | no | `'DIRECT_ALLOWED'` | length 20 |  |
| `justification` | `justification` | varchar | `string` | no |  | length 500 |  |
| `granted_by` | `grantedBy` | uuid | `string` | no |  |  |  |
| `granted_at` | `grantedAt` | timestamptz | `Date` | no | `() => 'now()'` |  |  |
| `revoked_at` | `revokedAt` | timestamptz | `Date \| null` | sí |  |  |  |
| `revoked_by` | `revokedBy` | uuid | `string \| null` | sí |  |  |  |
| `revoke_reason` | `revokeReason` | varchar | `string \| null` | sí |  | length 500 |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `teacher` | ManyToOne | `User` | `{ name: 'teacher_user_id' }` | `{ onDelete: 'RESTRICT' }` |  |

## audit_events

Entidad `AuditEvent` · `api/src/entities/audit-event.entity.ts`

> Evento de auditoria (especificacion §70).
> 
> Responde "quien hizo que, sobre que y cuando" para las acciones que cambian
> acceso, identidad o trayectoria. No sustituye al log de aplicacion: aqui solo
> entra lo que alguien podria tener que justificar despues.
> 
> §70 prohibe expresamente guardar contraseñas, tokens, contenido de chat o
> binarios. `metadata` es para identificadores y valores cortos.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `actor_user_id` | `actorUserId` | uuid | `string \| null` | sí |  |  | Nulo solo si lo origina el propio sistema (por ejemplo, un worker). |
| `event_type` | `eventType` | varchar | `string` | no |  | length 60 · @Index() | Verbo en mayusculas: USER_PROVISIONED, PARTICIPATION_CONFIRMED, etc. |
| `entity_type` | `entityType` | varchar | `string` | no |  | length 60 |  |
| `entity_id` | `entityId` | varchar | `string \| null` | sí |  | length 64 |  |
| `metadata` | `metadata` | jsonb | `Record<string, unknown>` | no | `() => "'{}'::jsonb"` |  |  |
| `created_at` | `createdAt` | timestamptz | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `actor` | ManyToOne | `User` | `{ name: 'actor_user_id' }` | `{ nullable: true, onDelete: 'SET NULL' }` |  |

**Índices y restricciones de tabla:** `@Index(['entityType', 'entityId'])` · `@Index(['actorUserId', 'createdAt'])`

## auth_sessions

Entidad `AuthSession` · `api/src/entities/auth-session.entity.ts`

> Sesion abierta de un usuario (especificacion §14).
> 
> Existe para poder **revocar**. Un JWT por si solo no se puede retirar antes
> de que expire; con una fila por sesion, cerrar sesion, cambiar la contraseña
> o suspender una cuenta cortan el acceso de inmediato.
> 
> Igual que con los tokens de activacion, se guarda solo el hash del refresh
> token.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `user_id` | `userId` | uuid | `string` | no |  |  |  |
| `refresh_token_hash` | `refreshTokenHash` | varchar | `string` | no |  | length 64 · @Index({ unique: true }) | SHA-256 del refresh token vigente de esta sesion. |
| `previous_refresh_token_hash` | `previousRefreshTokenHash` | varchar | `string \| null` | sí |  | length 64 · @Index('idx_auth_sessions_previous_hash') | SHA-256 del refresh token que este reemplazó en la última rotación. |
| `rotated_at` | `rotatedAt` | timestamptz | `Date \| null` | sí |  |  |  |
| `expires_at` | `expiresAt` | timestamptz | `Date` | no |  |  |  |
| `revoked_at` | `revokedAt` | timestamptz | `Date \| null` | sí |  |  |  |
| `last_used_at` | `lastUsedAt` | timestamptz | `Date \| null` | sí |  |  | Ultima vez que esta sesion rotó su refresh token. |
| `user_agent` | `userAgent` | varchar | `string \| null` | sí |  | length 200 | Contexto minimo para que el usuario reconozca sus sesiones. No se guarda nada que permita reconstruir el token ni identificar de mas. |
| `ip_address` | `ipAddress` | varchar | `string \| null` | sí |  | length 64 |  |
| `created_at` | `createdAt` | timestamptz | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `user` | ManyToOne | `User` | `{ name: 'user_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |

**Índices y restricciones de tabla:** `@Index(['userId', 'revokedAt'])`

## badges

Entidad `Badge` · `api/src/entities/gamification.entity.ts`

> Insignia del catálogo (§73.8).
> 
> Cada una reconoce una cantidad de un hecho concreto —`trigger` más
> `threshold`— y no el puntaje total. Una insignia por acumular puntos
> premiaría acumular; §66 quiere reconocer cosas hechas.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `code` | `code` | enum | `BadgeCode` | no |  | enum badge_code_enum · valores de BadgeCode · @Index({ unique: true }) |  |
| `name` | `name` | varchar | `string` | no |  | length 120 |  |
| `description` | `description` | varchar | `string` | no |  | length 300 |  |
| `trigger` | `trigger` | enum | `GamificationTrigger` | no |  | enum gamification_criteria_trigger_enum · valores de GamificationTrigger | Qué hecho cuenta para esta insignia. |
| `threshold` | `threshold` | smallint | `number` | no | `1` |  | Cuántas veces hace falta. El progreso se mide contra esto. |
| `is_active` | `isActive` | boolean | `boolean` | no | `true` |  |  |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |

## contact_notes

Entidad `ContactNote` · `api/src/entities/contact-channel.entity.ts`

> Lo que cada uno anota de un contacto (V2 §56): alias, contexto y canal
> preferido. Es personal: A y B tienen cada uno su nota sobre el otro.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `contact_id` | `contactId` | uuid | `string` | no |  |  |  |
| `owner_profile_id` | `ownerProfileId` | uuid | `string` | no |  |  |  |
| `alias` | `alias` | varchar | `string \| null` | sí |  | length 60 |  |
| `context` | `context` | varchar | `string \| null` | sí |  | length 300 |  |
| `preferred_channel` | `preferredChannel` | varchar | `ContactChannelType \| null` | sí |  | length 20 |  |
| `created_at` | `createdAt` | timestamptz | `Date` | no |  | CreateDateColumn |  |
| `updated_at` | `updatedAt` | timestamptz | `Date` | no |  | UpdateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `contact` | ManyToOne | `Contact` | `{ name: 'contact_id' }` | `{ onDelete: 'CASCADE' }` |  |
| `owner` | ManyToOne | `StudentProfile` | `{ name: 'owner_profile_id' }` | `{ onDelete: 'CASCADE' }` |  |

**Índices y restricciones de tabla:** `@Unique('uq_contact_note_owner', ['contactId', 'ownerProfileId'])`

## contact_requests

Entidad `ContactRequest` · `api/src/entities/collaboration.entity.ts`

> Solicitud de contacto entre dos estudiantes (§45).
> 
> §45 describe el flujo entero y lo cierra con una frase que manda sobre todo
> lo demas: *«El QR no establece contacto automaticamente»*. Escanear lleva al
> perfil publico; el contacto nace de una solicitud que la otra persona
> responde.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `requester_profile_id` | `requesterProfileId` | uuid | `string` | no |  | @Index() |  |
| `target_profile_id` | `targetProfileId` | uuid | `string` | no |  |  |  |
| `status` | `status` | enum | `ContactRequestStatus` | no | `ContactRequestStatus.PENDING` | enum contact_request_status_enum · valores de ContactRequestStatus |  |
| `source` | `source` | enum | `ContactSource` | no | `ContactSource.DIRECTORY` | enum contact_source_enum · valores de ContactSource |  |
| `message` | `message` | varchar | `string \| null` | sí |  | length 300 | Presentacion breve. Quien recibe decide con algo mas que un nombre. |
| `decided_at` | `decidedAt` | timestamptz | `Date \| null` | sí |  |  |  |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |
| `updated_at` | `updatedAt` | fecha de actualización (automática) | `Date` | no |  | UpdateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `requester` | ManyToOne | `StudentProfile` | `{ name: 'requester_profile_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |
| `target` | ManyToOne | `StudentProfile` | `{ name: 'target_profile_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |

**Índices y restricciones de tabla:** `@Index('idx_contact_requests_destino', ['targetProfileId', 'status'])` · `@Check('chk_contact_request_distintos', '"requester_profile_id" <> "target_profile_id"')`

## contacts

Entidad `Contact` · `api/src/entities/collaboration.entity.ts`

> Contacto establecido (§45).
> 
> Una sola fila por pareja, con los dos identificadores ordenados. Guardar dos
> filas simetricas obligaria a mantenerlas de acuerdo, y basta con que una se
> borre a medias para que A vea a B entre sus contactos y B no vea a A.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `profile_a_id` | `profileAId` | uuid | `string` | no |  | @Index() |  |
| `profile_b_id` | `profileBId` | uuid | `string` | no |  | @Index() |  |
| `source` | `source` | enum | `ContactSource` | no | `ContactSource.DIRECTORY` | enum contact_source_enum · valores de ContactSource |  |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `profileA` | ManyToOne | `StudentProfile` | `{ name: 'profile_a_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |
| `profileB` | ManyToOne | `StudentProfile` | `{ name: 'profile_b_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |

**Índices y restricciones de tabla:** `@Unique('uq_contact_pareja', ['profileAId', 'profileBId'])` · `@Check('chk_contact_orden', '"profile_a_id" < "profile_b_id"')`

## conversation_members

Entidad `ConversationMember` · `api/src/entities/collaboration.entity.ts`

> Quien participa de una conversacion (§42, §107 `canAccessConversation`).

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `conversation_id` | `conversationId` | uuid | `string` | no |  | @Index() |  |
| `student_profile_id` | `studentProfileId` | uuid | `string` | no |  | @Index() |  |
| `last_read_at` | `lastReadAt` | timestamptz | `Date \| null` | sí |  |  | Hasta donde leyo. Sirve para marcar lo no leido, nada mas. |
| `joined_at` | `joinedAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `conversation` | ManyToOne | `Conversation` | `{ name: 'conversation_id' }` | `{ nullable: false, onDelete: 'CASCADE', }` |  |
| `studentProfile` | ManyToOne | `StudentProfile` | `{ name: 'student_profile_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |

**Índices y restricciones de tabla:** `@Unique('uq_conversation_member', ['conversationId', 'studentProfileId'])`

## conversations

Entidad `Conversation` · `api/src/entities/collaboration.entity.ts`

> Conversacion (§42).
> 
> §42 la llama «apoyo contextual» y es exactamente eso: existe porque hay una
> relacion detras -un contacto aceptado o un equipo-, no al reves. Sus reglas
> son igual de explicitas: no alimenta afinidad, no puntua por cantidad, no se
> analiza el contenido y no sirve como prueba de contribucion. La bitacora del
> proyecto (§41) es la fuente de auditoria.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `kind` | `kind` | enum | `ConversationKind` | no |  | enum conversation_kind_enum · valores de ConversationKind |  |
| `team_id` | `teamId` | uuid | `string \| null` | sí |  | @Index() | Solo en las de equipo. Una directa no pertenece a ningun equipo. |
| `last_message_at` | `lastMessageAt` | timestamptz | `Date \| null` | sí |  |  |  |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `team` | ManyToOne | `Team` | `{ name: 'team_id' }` | `{ nullable: true, onDelete: 'CASCADE' }` |  |
| `members` | OneToMany | `ConversationMember` |  |  |  |

## credential_issuance_policies

Entidad `CredentialIssuancePolicy` · `api/src/entities/credential-issuance-policy.entity.ts`

> Política de emisión de registros verificables (V5 ND-01, V8).
> 
> V5 §1.2 dejó a Afinia sin emitir documentos con apariencia oficial
> «mientras Dirección no defina su política». Esta tabla es esa política:
> cada decisión de Dirección es una fila nueva, con su justificación, y la
> vigente es la última. Sin filas, la emisión está apagada.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `enabled` | `enabled` | boolean | `boolean` | no |  |  |  |
| `justification` | `justification` | varchar | `string` | no |  | length 500 |  |
| `decided_by` | `decidedBy` | uuid | `string` | no |  |  |  |
| `decided_at` | `decidedAt` | timestamptz | `Date` | no | `() => 'now()'` |  |  |

## credential_ledger

Entidad `CredentialLedgerEntry` · `api/src/entities/credential-ledger-entry.entity.ts`

> Bitácora de transparencia de las credenciales (V8).
> 
> Cada entrada guarda el hash de la anterior: `entry_hash` =
> SHA-256(`prev_hash` | `seq` | evento | JCS(datos)). Cambiar o borrar una
> entrada rompe la cadena desde ahí hasta el final, y cualquiera que haya
> anotado la cabeza publicada lo nota.
> 
> La base no deja modificarla: un trigger rechaza UPDATE, DELETE y TRUNCATE.
> Los datos no llevan nombres ni correos, solo códigos, huellas y motivos
> resumidos por hash.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `seq` | `seq` | bigint | `string` | no |  | PrimaryColumn |  |
| `event` | `event` | varchar | `LedgerEvent` | no |  | length 30 |  |
| `public_code` | `publicCode` | varchar | `string \| null` | sí |  | length 20 |  |
| `data` | `data` | jsonb | `Record<string, unknown>` | no |  |  |  |
| `prev_hash` | `prevHash` | char | `string` | no |  | length 64 |  |
| `entry_hash` | `entryHash` | char | `string` | no |  | length 64 |  |
| `actor_user_id` | `actorUserId` | uuid | `string \| null` | sí |  |  |  |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |

## credential_signing_keys

Entidad `CredentialSigningKey` · `api/src/entities/credential-signing-key.entity.ts`

> Claves públicas con las que Afinia firmó alguna vez (V8).
> 
> Solo la parte pública: la privada vive en la variable de entorno o se
> deriva al iniciar, nunca en la base. Una clave retirada sigue aquí para
> que lo que firmó se pueda seguir verificando.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | varchar | `string` | no |  | PrimaryColumn · length 40 | `key-` + 16 caracteres de la huella SHA-256 de la clave pública. |
| `algorithm` | `algorithm` | varchar | `'Ed25519'` | no | `'Ed25519'` | length 20 |  |
| `public_key_multibase` | `publicKeyMultibase` | varchar | `string` | no |  | length 80 |  |
| `origin` | `origin` | varchar | `'configured' \| 'derived'` | no |  | length 20 | `configured` (CREDENTIALS_SIGNING_KEY) o `derived` (HKDF del secreto). |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |
| `last_used_at` | `lastUsedAt` | timestamptz | `Date \| null` | sí |  |  |  |

## external_certificate_areas

Entidad `ExternalCertificateArea` · `api/src/entities/external-certificate.entity.ts`

> V3.2 §33: áreas de una credencial externa; `academic_area_id` es la principal.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `certificate_id` | `certificateId` | uuid | `string` | no |  | PrimaryColumn |  |
| `academic_area_id` | `academicAreaId` | uuid | `string` | no |  | PrimaryColumn |  |

## external_certificate_skills

Entidad `ExternalCertificateSkill` · `api/src/entities/external-certificate.entity.ts`

> Tecnología de un certificado externo (V2 §41, `skills[]`).

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `certificate_id` | `certificateId` | uuid | `string` | no |  | PrimaryColumn |  |
| `skill_id` | `skillId` | uuid | `string` | no |  | PrimaryColumn |  |
| `academic_area_id` | `academicAreaId` | uuid | `string \| null` | sí |  |  | V3.2 §50.1: área de la credencial en la que se acredita esta tecnología. |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `certificate` | ManyToOne | `ExternalCertificate` | `{ name: 'certificate_id' }` | `{ onDelete: 'CASCADE' }` |  |
| `skill` | ManyToOne | `Skill` | `{ name: 'skill_id' }` | `{ onDelete: 'CASCADE' }` |  |

## external_certificates

Entidad `ExternalCertificate` · `api/src/entities/external-certificate.entity.ts`

> Certificado emitido por una entidad externa y adjuntado por el estudiante.
> 
> El sistema NO certifica ni valida legalmente el documento: lo registra como
> evidencia externa dentro del perfil.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `student_profile_id` | `studentProfileId` | uuid | `string` | no |  | @Index() |  |
| `certificate_name` | `certificateName` | varchar | `string` | no |  | length 200 |  |
| `issuer` | `issuer` | varchar | `string` | no |  | length 160 |  |
| `certificate_url` | `certificateUrl` | varchar | `string \| null` | sí |  | length 500 |  |
| `issue_date` | `issueDate` | date | `string \| null` | sí |  |  |  |
| `credential_id` | `credentialId` | varchar | `string \| null` | sí |  | length 80 | Identificador que imprime el emisor (§30). |
| `description` | `description` | varchar | `string \| null` | sí |  | length 300 |  |
| `academic_area_id` | `academicAreaId` | uuid | `string \| null` | sí |  | @Index() |  |
| `file_url` | `fileUrl` | varchar | `string \| null` | sí |  | length 500 | Archivo adjunto del certificado; alternativo al enlace externo. |
| `file_name` | `fileName` | varchar | `string \| null` | sí |  | length 160 |  |
| `mime_type` | `mimeType` | varchar | `string \| null` | sí |  | length 120 |  |
| `file_size` | `fileSize` | int | `number \| null` | sí |  |  |  |
| `stored_file_id` | `storedFileId` | uuid | `string \| null` | sí |  | @Index() | Archivo adjunto como entidad con dueno (§27.2). |
| `source` | `source` | enum | `ExternalCredentialSource` | no | `ExternalCredentialSource.HISTORICAL_EXTERNAL` | enum external_credential_source_enum · valores de ExternalCredentialSource | V3 §15/§16: de una oportunidad en la que participó o histórica. Lo decide el servidor según venga o no `activityId`, nunca el cliente. |
| `activity_id` | `activityId` | uuid | `string \| null` | sí |  |  | Oportunidad de la que viene, si viene de una (§15). |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `studentProfile` | ManyToOne | `StudentProfile` | `{ name: 'student_profile_id' }` | `{ nullable: false, onDelete: 'CASCADE', }` |  |
| `academicArea` | ManyToOne | `AcademicArea` | `{ name: 'academic_area_id' }` | `{ nullable: true, onDelete: 'SET NULL' }` |  |
| `storedFile` | ManyToOne | `StoredFileRecord` | `{ name: 'stored_file_id' }` | `{ nullable: true, onDelete: 'SET NULL' }` |  |
| `activity` | ManyToOne | `Activity` | `{ name: 'activity_id' }` | `{ nullable: true, onDelete: 'SET NULL' }` |  |
| `skills` | OneToMany | `ExternalCertificateSkill` |  |  | V2 §41: las tecnologías que el certificado acredita haber trabajado. |

## external_opportunity_validation_references

Entidad `ExternalOpportunityValidationReference` · `api/src/entities/external-opportunity-validation-reference.entity.ts`

> Referencia de validación de una oportunidad externa (V3 §17).
> 
> La registra el responsable para que la credencial que adjunte después el
> estudiante pueda leerse y compararse: nombre esperado del curso, patrón
> del código y un certificado de ejemplo. El proveedor, los dominios
> oficiales y las palabras clave ya viven en la oportunidad (§12) y no se
> duplican aquí.
> 
> Parecerse al ejemplo nunca prueba autenticidad: solo reduce falsos
> positivos y ayuda a extraer datos.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `activity_id` | `activityId` | uuid | `string` | no |  | único |  |
| `expected_course_name` | `expectedCourseName` | varchar | `string \| null` | sí |  | length 200 |  |
| `credential_id_pattern` | `credentialIdPattern` | varchar | `string \| null` | sí |  | length 80 | Patrón del código de credencial: `#` dígito, `@` letra, `*` varios caracteres alfanuméricos; el resto, literal. Nunca una expresión regular libre: compilarla desde datos de usuario abriría la puerta a un ReDoS. |
| `sample_stored_file_id` | `sampleStoredFileId` | uuid | `string \| null` | sí |  |  |  |
| `notes` | `notes` | varchar | `string \| null` | sí |  | length 300 |  |
| `updated_by` | `updatedById` | uuid | `string \| null` | sí |  |  |  |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |
| `updated_at` | `updatedAt` | fecha de actualización (automática) | `Date` | no |  | UpdateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `activity` | OneToOne | `Activity` | `{ name: 'activity_id' }` | `{ onDelete: 'CASCADE' }` |  |
| `sampleStoredFile` | ManyToOne | `StoredFileRecord` | `{ name: 'sample_stored_file_id' }` | `{ nullable: true, onDelete: 'SET NULL' }` |  |

## gamification_challenges

Entidad `GamificationChallenge` · `api/src/entities/gamification-extra.entity.ts`

> Un reto que define un docente para sus estudiantes.
> 
> «Completa el laboratorio de SQL», «mejor exposición del taller»: el docente
> lo crea con sus puntos y lo reconoce a quien lo cumple. Cada estudiante lo
> recibe una sola vez por reto.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `title` | `title` | varchar | `string` | no |  | length 120 |  |
| `description` | `description` | varchar | `string \| null` | sí |  | length 400 |  |
| `points` | `points` | int | `number` | no |  |  |  |
| `academic_area_id` | `academicAreaId` | uuid | `string \| null` | sí |  |  |  |
| `created_by_user_id` | `createdByUserId` | uuid | `string` | no |  | @Index() |  |
| `is_active` | `isActive` | boolean | `boolean` | no | `true` |  |  |
| `created_at` | `createdAt` | timestamptz | `Date` | no |  | CreateDateColumn |  |
| `updated_at` | `updatedAt` | timestamptz | `Date` | no |  | UpdateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `academicArea` | ManyToOne | `AcademicArea` | `{ name: 'academic_area_id' }` | `{ nullable: true, onDelete: 'SET NULL' }` |  |
| `createdBy` | ManyToOne | `User` | `{ name: 'created_by_user_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |

## gamification_criteria

Entidad `GamificationCriterion` · `api/src/entities/gamification-criterion.entity.ts`

> Criterio de gamificacion administrable (RF4).
> 
> ALCANCE: en el 40% esta entidad se administra de forma real y persistente,
> pero NINGUN modulo la consume todavia: el motor de gamificacion pertenece a
> una fase posterior. Se deja definida para que ese modulo la lea sin cambiar
> el esquema. No se generan puntos ni insignias en esta iteracion.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `code` | `code` | varchar | `string` | no |  | length 60 · @Index({ unique: true }) |  |
| `name` | `name` | varchar | `string` | no |  | length 120 |  |
| `description` | `description` | varchar | `string \| null` | sí |  | length 300 |  |
| `trigger` | `trigger` | enum | `GamificationTrigger` | no |  | valores de GamificationTrigger |  |
| `points` | `points` | int | `number` | no | `0` |  |  |
| `academic_area_id` | `academicAreaId` | uuid | `string \| null` | sí |  | @Index() |  |
| `is_active` | `isActive` | boolean | `boolean` | no | `true` |  |  |
| `is_bonus` | `isBonus` | boolean | `boolean` | no | `false` |  | V4.1 A41-016 (§9.3, A.10): extra de temporada. Un bono suma ADEMÁS de los puntos del hecho, solo dentro de su vigencia (hora de Bolivia) y, si tiene área, solo en hechos de esa área. No puntúa afinidad. |
| `valid_from` | `validFrom` | date | `string \| null` | sí |  |  |  |
| `valid_until` | `validUntil` | date | `string \| null` | sí |  |  |  |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |
| `updated_at` | `updatedAt` | fecha de actualización (automática) | `Date` | no |  | UpdateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `academicArea` | ManyToOne | `AcademicArea` | `{ name: 'academic_area_id' }` | `{ nullable: true, onDelete: 'SET NULL' }` |  |

## gamification_events

Entidad `GamificationEvent` · `api/src/entities/gamification.entity.ts`

> Un hecho reconocido con puntos (§66, §73.8).
> 
> `dedupe_key` es lo que hace el sistema idempotente, que §66 exige
> expresamente. Sin ella, confirmar dos veces una participación —o un recálculo
> que vuelve a pasar por el mismo proyecto— daría puntos otra vez, y los puntos
> dejarían de significar «hiciste esto» para significar «esto se procesó varias
> veces».
> 
> La clave es del hecho, no del momento: `participacion:<id de la inscripción>`
> vale para siempre y no depende de cuándo se registre.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `student_profile_id` | `studentProfileId` | uuid | `string` | no |  | @Index() |  |
| `trigger` | `trigger` | enum | `GamificationTrigger` | no |  | enum gamification_criteria_trigger_enum · valores de GamificationTrigger |  |
| `dedupe_key` | `dedupeKey` | varchar | `string` | no |  | length 120 | Identidad del hecho. Dos veces el mismo hecho es un solo evento. |
| `points` | `points` | int | `number` | no |  |  |  |
| `reason` | `reason` | varchar | `string` | no |  | length 300 | Texto legible: el estudiante ve por qué obtuvo cada punto. |
| `source_entity_type` | `sourceEntityType` | varchar | `string \| null` | sí |  | length 40 | Registro que originó el hecho. Sin clave foránea a propósito: apunta a tablas distintas según el disparador, y el historial debe sobrevivir aunque ese registro se elimine. |
| `source_entity_id` | `sourceEntityId` | uuid | `string \| null` | sí |  |  |  |
| `criterion_id` | `criterionId` | uuid | `string \| null` | sí |  |  | V5 §10.3: el criterio que fijó los puntos, quién los otorgó (el responsable que confirmó la asistencia, o el docente que reconoció) y quién los aprobó si hubo revisión. Nulos en lo anterior a V5 que no se pudo reconstruir con certeza. |
| `awarded_by` | `awardedBy` | uuid | `string \| null` | sí |  |  |  |
| `approved_by` | `approvedBy` | uuid | `string \| null` | sí |  |  |  |
| `occurred_at` | `occurredAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `studentProfile` | ManyToOne | `StudentProfile` | `{ name: 'student_profile_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |

**Índices y restricciones de tabla:** `@Unique('uq_gamification_event', ['studentProfileId', 'dedupeKey'])` · `@Index('idx_gamification_events_perfil', ['studentProfileId', 'occurredAt'])`

## gamification_proposals

Entidad `GamificationProposal` · `api/src/entities/gamification-proposal.entity.ts`

> Propuesta de puntos de un docente (V4.1 A41-016, §9.3, A.10).
> 
> El docente no otorga puntos: propone un criterio configurado sobre un hecho
> concreto (hoy, un proyecto de un estudiante de su alcance) y Dirección
> aprueba o rechaza. Al aprobarse, los puntos entran una sola vez al
> historial, con la clave (estudiante, criterio, origen).

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `criterion_id` | `criterionId` | uuid | `string` | no |  |  |  |
| `source_type` | `sourceType` | varchar | `'project' \| 'resource'` | no |  | length 20 | V5 §10: un proyecto (reconocimiento) o un recurso (completado atestiguado). |
| `source_id` | `sourceId` | uuid | `string` | no |  |  |  |
| `student_profile_id` | `studentProfileId` | uuid | `string` | no |  |  |  |
| `proposed_by` | `proposedBy` | uuid | `string` | no |  |  |  |
| `reason` | `reason` | varchar | `string` | no |  | length 500 |  |
| `status` | `status` | varchar | `'pending' \| 'approved' \| 'rejected'` | no | `'pending'` | length 12 |  |
| `review_comment` | `reviewComment` | varchar | `string \| null` | sí |  | length 500 |  |
| `reviewed_by` | `reviewedBy` | uuid | `string \| null` | sí |  |  |  |
| `reviewed_at` | `reviewedAt` | timestamptz | `Date \| null` | sí |  |  |  |
| `policy_id` | `policyId` | uuid | `string \| null` | sí |  |  | V5 §9.2: la excepción con la que el docente otorgó los puntos sin revisión. Null si los decidió Dirección. |
| `created_at` | `createdAt` | timestamptz | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `criterion` | ManyToOne | `GamificationCriterion` | `{ name: 'criterion_id' }` | `{ onDelete: 'RESTRICT' }` |  |

## gamification_rewards

Entidad `GamificationReward` · `api/src/entities/gamification-extra.entity.ts`

> Una recompensa que se obtiene canjeando puntos.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `name` | `name` | varchar | `string` | no |  | length 120 |  |
| `description` | `description` | varchar | `string \| null` | sí |  | length 400 |  |
| `cost` | `cost` | int | `number` | no |  |  |  |
| `stock` | `stock` | int | `number \| null` | sí |  |  | Unidades disponibles. Null: sin límite. |
| `created_by_user_id` | `createdByUserId` | uuid | `string` | no |  | @Index() |  |
| `is_active` | `isActive` | boolean | `boolean` | no | `true` |  |  |
| `created_at` | `createdAt` | timestamptz | `Date` | no |  | CreateDateColumn |  |
| `updated_at` | `updatedAt` | timestamptz | `Date` | no |  | UpdateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `createdBy` | ManyToOne | `User` | `{ name: 'created_by_user_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |

## github_api_cache

Entidad `GithubApiCache` · `api/src/entities/github-api-cache.entity.ts`

> Caché de respuestas de la API de GitHub (V3 §24.6).
> 
> Una fila por URL consultada, con su ETag: volver a preguntar con
> `If-None-Match` devuelve 304 si nada cambió, y GitHub no lo descuenta de
> la cuota. Así un recálculo o una edición del título no gastan cuota.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `url` | `url` | varchar | `string` | no |  | PrimaryColumn · length 600 |  |
| `etag` | `etag` | varchar | `string \| null` | sí |  | length 200 |  |
| `status` | `status` | smallint | `number` | no |  |  | Estado HTTP de la última respuesta útil (200 o 404). |
| `body` | `body` | text | `string \| null` | sí |  |  | Cuerpo JSON tal cual, o null en un 404. |
| `fetched_at` | `fetchedAt` | timestamptz | `Date` | no |  |  |  |

## import_batch_rows

Entidad `ImportBatchRow` · `api/src/entities/import-batch.entity.ts`

> Una fila del archivo, con el veredicto que produjo.
> 
> Se guarda el dato normalizado y el motivo del rechazo para que el
> administrador pueda corregir el archivo sin adivinar.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `batch_id` | `batchId` | uuid | `string` | no |  |  |  |
| `row_number` | `rowNumber` | int | `number` | no |  |  | Numero de linea en el archivo original, para senalar el error. |
| `university_code` | `universityCode` | varchar | `string \| null` | sí |  | length 40 |  |
| `institutional_email` | `institutionalEmail` | varchar | `string \| null` | sí |  | length 160 |  |
| `first_name` | `firstName` | varchar | `string \| null` | sí |  | length 100 |  |
| `last_name` | `lastName` | varchar | `string \| null` | sí |  | length 100 |  |
| `first_surname` | `firstSurname` | varchar | `string \| null` | sí |  | length 50 | V5-05: primer y segundo apellido de la plantilla nueva (null en la anterior). |
| `second_surname` | `secondSurname` | varchar | `string \| null` | sí |  | length 50 |  |
| `semester` | `semester` | int | `number \| null` | sí |  |  |  |
| `semesters` | `semesters` | smallint | `number[] \| null` | sí |  | arreglo | Semestres autorizados de una fila de docente (V3 §7.1). |
| `status` | `status` | enum | `ImportRowStatus` | no |  | enum import_row_status_enum · valores de ImportRowStatus |  |
| `message` | `message` | varchar | `string \| null` | sí |  | length 300 | Por que la fila es INVALID o CONFLICT. Vacio en el resto de casos. |
| `user_id` | `userId` | uuid | `string \| null` | sí |  |  | Usuario creado o actualizado al aplicar. Nulo mientras sea previsualizacion. |
| `created_at` | `createdAt` | timestamptz | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `batch` | ManyToOne | `ImportBatch` | `{ name: 'batch_id' }` | `{ nullable: false, onDelete: 'CASCADE', }` |  |

**Índices y restricciones de tabla:** `@Index(['batchId', 'status'])`

## import_batches

Entidad `ImportBatch` · `api/src/entities/import-batch.entity.ts`

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `original_filename` | `originalFilename` | varchar | `string` | no |  | length 255 |  |
| `file_sha256` | `fileSha256` | varchar | `string` | no |  | length 64 · @Index() | SHA-256 del archivo tal como se recibio. |
| `status` | `status` | enum | `ImportBatchStatus` | no | `ImportBatchStatus.PREVIEWED` | enum import_batch_status_enum · valores de ImportBatchStatus |  |
| `kind` | `kind` | varchar | `ImportKind` | no | `'students'` | length 20 | Padrón de estudiantes o de docentes (V3 §7.1). |
| `imported_by_user_id` | `importedByUserId` | uuid | `string` | no |  |  |  |
| `counts` | `counts` | jsonb | `Record<ImportRowStatus, number> \| Record<string, number>` | no | `() => "'{}'::jsonb"` |  | Conteo por estado de fila. Evita recontar el detalle para mostrar el resumen. |
| `total_rows` | `totalRows` | int | `number` | no | `0` |  |  |
| `applied_at` | `appliedAt` | timestamptz | `Date \| null` | sí |  |  |  |
| `failure_reason` | `failureReason` | varchar | `string \| null` | sí |  | length 300 | V3.2 §7.5: por qué no se pudo aplicar (sin datos personales). |
| `created_at` | `createdAt` | timestamptz | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `importedBy` | ManyToOne | `User` | `{ name: 'imported_by_user_id' }` | `{ nullable: false }` |  |
| `rows` | OneToMany | `ImportBatchRow` |  |  |  |

## internal_constancies

Entidad `InternalConstancy` · `api/src/entities/internal-constancy.entity.ts`

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `student_profile_id` | `studentProfileId` | uuid | `string` | no |  | @Index() |  |
| `activity_id` | `activityId` | uuid | `string \| null` | sí |  |  |  |
| `activity_registration_id` | `activityRegistrationId` | uuid | `string \| null` | sí |  |  |  |
| `description` | `description` | varchar | `string` | no |  | length 300 |  |
| `kind` | `kind` | varchar | `'internal_constancy' \| 'institution_certificate'` | no | `'internal_constancy'` | length 30 | V3.2 §28.2–§28.3: `internal_constancy` la emite Afinia al confirmar; `institution_certificate` lo emite la institución y lo entrega el responsable. Afinia no se atribuye su autoría. |
| `issuer_name` | `issuerName` | varchar | `string \| null` | sí |  | length 200 | Emisor real del certificado institucional. |
| `stored_file_id` | `storedFileId` | uuid | `string \| null` | sí |  |  | El certificado entregado (archivo subido por quien lo entrega). |
| `certificate_code` | `certificateCode` | varchar | `string \| null` | sí |  | length 80 | Código de verificación del emisor, si lo tiene. |
| `status` | `status` | enum | `ConstancyStatus` | no | `ConstancyStatus.AUTHORIZED` | valores de ConstancyStatus |  |
| `authorized_by` | `authorizedById` | uuid | `string \| null` | sí |  |  |  |
| `issued_by` | `issuedById` | uuid | `string \| null` | sí |  |  | Quien la emitió (V2 §30): Dirección o el responsable autorizado. |
| `version` | `version` | smallint | `number` | no | `1` |  | V7.1 §6.3: versión del documento entregado; sube solo con un reemplazo justificado. |
| `previous_versions` | `previousVersions` | jsonb | `{ version: number; storedFileId: string \| null; certificateCode: string \| null; deliveredAt: string \| null; replacedAt: string; replacedById: string; reason: string; }[]` | no | `() => "'[]'::jsonb"` |  | V7.1 §6.3: lo entregado antes de un reemplazo, con su motivo. Nada se pisa en silencio. |
| `delivered_at` | `deliveredAt` | timestamptz | `Date \| null` | sí |  |  | V7.1 §6.3: cuándo se entregó (lo ve el estudiante y el responsable). |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `studentProfile` | ManyToOne | `StudentProfile` | `{ name: 'student_profile_id' }` | `{ nullable: false, onDelete: 'CASCADE', }` |  |
| `activity` | ManyToOne | `Activity` | `{ name: 'activity_id' }` | `{ nullable: true, onDelete: 'SET NULL' }` |  |
| `activityRegistration` | ManyToOne | `ActivityRegistration` | `{ name: 'activity_registration_id' }` | `{ nullable: true, onDelete: 'SET NULL' }` |  |
| `authorizedBy` | ManyToOne | `User` | `{ name: 'authorized_by' }` | `{ nullable: true, onDelete: 'SET NULL' }` |  |

## learning_resource_areas

Entidad `LearningResourceArea` · `api/src/entities/learning-resource-library.entity.ts`

> V3.2 §35: un recurso puede tocar varias áreas; `academic_area_id` es la principal.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `learning_resource_id` | `learningResourceId` | uuid | `string` | no |  | PrimaryColumn |  |
| `academic_area_id` | `academicAreaId` | uuid | `string` | no |  | PrimaryColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `learningResource` | ManyToOne | `LearningResource` | `{ name: 'learning_resource_id' }` | `{ onDelete: 'CASCADE' }` |  |
| `academicArea` | ManyToOne | `AcademicArea` | `{ name: 'academic_area_id' }` | `{ onDelete: 'CASCADE' }` |  |

## learning_resource_favorites

Entidad `LearningResourceFavorite` · `api/src/entities/learning-resource-library.entity.ts`

> V3.2 §35.1–§35.3: un recurso guardado como favorito. Organización personal;
> a lo sumo, señal secundaria y explícita para recomendar. Nunca afinidad.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `student_profile_id` | `studentProfileId` | uuid | `string` | no |  | PrimaryColumn |  |
| `learning_resource_id` | `learningResourceId` | uuid | `string` | no |  | PrimaryColumn |  |
| `created_at` | `createdAt` | timestamptz | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `studentProfile` | ManyToOne | `StudentProfile` | `{ name: 'student_profile_id' }` | `{ onDelete: 'CASCADE' }` |  |
| `learningResource` | ManyToOne | `LearningResource` | `{ name: 'learning_resource_id' }` | `{ onDelete: 'CASCADE' }` |  |

## learning_resource_skills

Entidad `LearningResourceSkill` · `api/src/entities/learning-resource.entity.ts`

> Habilidad que trabaja un recurso del catalogo (§61, `skills[]`).
> 
> Va despues de `LearningResource` a proposito: con `emitDecoratorMetadata`,
> el tipo de una relacion se evalua al decorar, y una clase citada antes de
> existir rompe el arranque.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `learning_resource_id` | `learningResourceId` | uuid | `string` | no |  | @Index() |  |
| `skill_id` | `skillId` | uuid | `string` | no |  | @Index() |  |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `resource` | ManyToOne | `LearningResource` | `{ name: 'learning_resource_id' }` | `{ nullable: false, onDelete: 'CASCADE', }` |  |
| `skill` | ManyToOne | `Skill` | `{ name: 'skill_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |

**Índices y restricciones de tabla:** `@Unique('uq_learning_resource_skill', ['learningResourceId', 'skillId'])`

## learning_resources

Entidad `LearningResource` · `api/src/entities/learning-resource.entity.ts`

> Entrada del catalogo controlado de recursos y cursos externos (§61).
> 
> El campo que da sentido a todo lo demas es `createdBy`: un recurso esta aqui
> porque una persona concreta de la carrera decidio incluirlo, y queda
> registrado quien fue. Eso es lo que separa un catalogo controlado de una
> lista de enlaces recogidos automaticamente, que es lo que §61 prohibe.
> 
> `status` existe en vez de un borrado porque §61 pide conservar la historia:
> un recurso retirado deja de recomendarse, pero una recomendacion de hace
> meses tiene que seguir pudiendo explicar a que apuntaba.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `title` | `title` | varchar | `string` | no |  | length 200 |  |
| `provider` | `provider` | varchar | `string` | no |  | length 160 | Quien publica el material: la plataforma, la editorial o la institucion. |
| `url` | `url` | varchar | `string \| null` | sí |  | length 500 | V5-13: enlace del material; puede faltar si el recurso es un archivo. |
| `file_id` | `fileId` | uuid | `string \| null` | sí |  |  | V5-13: archivo del almacenamiento (PDF o imagen); los bytes no van a la base. |
| `description` | `description` | varchar | `string \| null` | sí |  | length 500 |  |
| `academic_area_id` | `academicAreaId` | uuid | `string` | no |  | @Index() |  |
| `resource_type` | `resourceType` | enum | `LearningResourceType` | no |  | enum learning_resource_type_enum · valores de LearningResourceType |  |
| `status` | `status` | enum | `LearningResourceStatus` | no | `LearningResourceStatus.ACTIVE` | enum learning_resource_status_enum · valores de LearningResourceStatus |  |
| `created_by` | `createdBy` | uuid | `string \| null` | sí |  |  | Quien lo incorporo al catalogo (§61). |
| `review_status` | `reviewStatus` | varchar | `'not_required' \| 'pending' \| 'observed' \| 'approved' \| 'rejected'` | no | `'not_required'` | length 16 | V4.1 A41-014 (§7): lo que crean Dirección o Administración no necesita revisión; lo que propone un docente pasa por Dirección. Solo `not_required` y `approved` llegan a la Biblioteca. |
| `policy_id` | `policyId` | uuid | `string \| null` | sí |  |  | V5 §9.2: la excepción de Dirección con la que un docente lo publicó sin revisión. Null si lo publicó Dirección o pasó por revisión. |
| `criterion_id` | `criterionId` | uuid | `string \| null` | sí |  |  | V5 §8.3: criterio opcional de «recurso completado». Solo habilita que un docente dé fe de que alguien lo completó; abrirlo no da puntos. |
| `semester_scope` | `semesterScope` | smallint | `number[]` | no | `() => "'{}'"` | arreglo | Semestres a los que va dirigido; vacío = toda la carrera. |
| `review_comment` | `reviewComment` | varchar | `string \| null` | sí |  | length 500 |  |
| `reviewed_by` | `reviewedBy` | uuid | `string \| null` | sí |  |  |  |
| `reviewed_at` | `reviewedAt` | timestamptz | `Date \| null` | sí |  |  |  |
| `image_file_id` | `imageFileId` | uuid | `string \| null` | sí |  |  | V3.2 §35: imagen opcional del recurso. |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |
| `updated_at` | `updatedAt` | fecha de actualización (automática) | `Date` | no |  | UpdateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `academicArea` | ManyToOne | `AcademicArea` | `{ name: 'academic_area_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |
| `creator` | ManyToOne | `User` | `{ name: 'created_by' }` | `{ nullable: true, onDelete: 'SET NULL' }` |  |
| `resourceSkills` | OneToMany | `LearningResourceSkill` |  |  |  |

**Índices y restricciones de tabla:** `@Index('idx_learning_resources_area_estado', ['academicAreaId', 'status'])`

## mail_jobs

Entidad `MailJob` · `api/src/entities/mail-job.entity.ts`

> Un correo de cuenta pendiente de enviar.
> 
> Guarda la **intención** —«mandarle la activación a esta persona»—, no el
> mensaje. El token se emite justo antes de enviar, de modo que en esta tabla
> nunca hay un enlace ni un código utilizables: si alguien la lee, no obtiene
> nada con lo que activar una cuenta ajena.
> 
> Existe por tres razones:
> 
> - **Importar un padrón no puede esperar al SMTP.** Trescientas altas son
>   trescientos correos; enviarlos dentro de la petición la dejaba colgada
>   varios minutos.
> - **Las solicitudes públicas no deben delatar qué cuentas existen.** Si la
>   respuesta esperara al envío, una cuenta real tardaría un segundo más que
>   una inexistente, y eso basta para enumerar correos.
> - **Un fallo del proveedor no puede perder el correo.** Se reintenta con
>   espera creciente, y el administrador ve en qué quedó cada envío.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `user_id` | `userId` | uuid | `string` | no |  |  |  |
| `kind` | `kind` | varchar | `MailJobKind` | no |  | length 30 |  |
| `status` | `status` | varchar | `MailJobStatus` | no | `'pending'` | length 20 |  |
| `attempts` | `attempts` | int | `number` | no | `0` |  |  |
| `last_error` | `lastError` | varchar | `string \| null` | sí |  | length 300 | Motivo del último fallo, legible para el administrador. Nunca un secreto. |
| `next_attempt_at` | `nextAttemptAt` | timestamptz | `Date` | no | `() => 'now()'` |  |  |
| `requested_by` | `requestedBy` | uuid | `string \| null` | sí |  |  | Quién lo pidió: el administrador, la importación o el propio titular. |
| `sent_at` | `sentAt` | timestamptz | `Date \| null` | sí |  |  |  |
| `created_at` | `createdAt` | timestamptz | `Date` | no |  | CreateDateColumn |  |
| `updated_at` | `updatedAt` | timestamptz | `Date` | no |  | UpdateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `user` | ManyToOne | `User` | `{ name: 'user_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |

**Índices y restricciones de tabla:** `@Index(['status', 'nextAttemptAt'])` · `@Index(['userId', 'kind', 'createdAt'])`

## messages

Entidad `Message` · `api/src/entities/collaboration.entity.ts`

> Mensaje (§42).
> 
> Se guarda el texto y quien lo escribio. Nada mas: §42 prohibe analizar el
> contenido para inferir competencia, asi que no hay etiquetas, ni conteos por
> persona, ni ningun campo derivado que invite a hacerlo mas adelante.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `conversation_id` | `conversationId` | uuid | `string` | no |  |  |  |
| `sender_profile_id` | `senderProfileId` | uuid | `string` | no |  | @Index() |  |
| `body` | `body` | varchar | `string` | no |  | length 2000 |  |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `conversation` | ManyToOne | `Conversation` | `{ name: 'conversation_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |
| `sender` | ManyToOne | `StudentProfile` | `{ name: 'sender_profile_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |

**Índices y restricciones de tabla:** `@Index('idx_messages_conversacion', ['conversationId', 'createdAt'])`

## notifications

Entidad `Notification` · `api/src/entities/notification.entity.ts`

> Notificación dentro de Afinia (V3 §33). No es un chat: avisa de un hecho y
> lleva a donde se resuelve.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `recipient_user_id` | `recipientUserId` | uuid | `string` | no |  |  |  |
| `type` | `type` | varchar | `string` | no |  | length 60 | Tipo estable (§33): PARTICIPATION_CONFIRMED, TEAM_INVITATION… |
| `entity_type` | `entityType` | varchar | `string \| null` | sí |  | length 60 |  |
| `entity_id` | `entityId` | uuid | `string \| null` | sí |  |  |  |
| `title` | `title` | varchar | `string` | no |  | length 160 |  |
| `body` | `body` | varchar | `string` | no |  | length 500 |  |
| `link` | `link` | varchar | `string \| null` | sí |  | length 300 |  |
| `dedupe_key` | `dedupeKey` | varchar | `string` | no |  | length 200 |  |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |
| `read_at` | `readAt` | timestamptz | `Date \| null` | sí |  |  |  |
| `delivered_at` | `deliveredAt` | timestamptz | `Date \| null` | sí |  |  |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `recipient` | ManyToOne | `User` | `{ name: 'recipient_user_id' }` | `{ onDelete: 'CASCADE' }` |  |

**Índices y restricciones de tabla:** `@Unique('uq_notification_dedupe', ['recipientUserId', 'dedupeKey'])` · `@Index('idx_notifications_inbox', ['recipientUserId', 'readAt', 'createdAt'])`

## onboarding_answers

Entidad `OnboardingAnswer` · `api/src/entities/onboarding-run.entity.ts`

> Una respuesta concreta dentro de una ejecucion.
> 
> Se guardan los codigos de opcion tal cual se eligieron, no las areas que
> salieron de ellos: si el cuestionario cambia de version, la respuesta
> original sigue siendo legible con el banco de preguntas de su version.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `run_id` | `runId` | uuid | `string` | no |  | @Index() |  |
| `question_code` | `questionCode` | varchar | `string` | no |  | length 60 |  |
| `option_codes` | `optionCodes` | varchar | `string[]` | no |  | length 60 · arreglo | Codigos de opcion elegidos. Una sola entrada si la pregunta es simple. |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `run` | ManyToOne | `OnboardingRun` | `{ name: 'run_id' }` | `{ nullable: false, onDelete: 'CASCADE', }` |  |

## onboarding_runs

Entidad `OnboardingRun` · `api/src/entities/onboarding-run.entity.ts`

> Una pasada completa del Cuestionario Inicial de Orientación Académica (§16).
> 
> El cuestionario puede repetirse, asi que puede haber varias ejecuciones por
> estudiante; solo una esta vigente y las anteriores quedan como
> `superseded`. Se conserva version, fecha, respuestas y resultado, que es
> exactamente lo que §16 exige guardar.
> 
> Su resultado **no alimenta la afinidad por si solo**: lo unico que produce
> son areas sugeridas, y hasta que el estudiante confirma cuales quiere, no
> existe ningun interes.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `student_profile_id` | `studentProfileId` | uuid | `string` | no |  | @Index() |  |
| `questionnaire_version` | `questionnaireVersion` | smallint | `number` | no |  |  | Version del banco de preguntas con la que se respondio. |
| `status` | `status` | enum | `OnboardingRunStatus` | no | `OnboardingRunStatus.COMPLETED` | valores de OnboardingRunStatus |  |
| `suggested_areas` | `suggestedAreas` | jsonb | `{ academicAreaId: string; name: string; score: number }[]` | no | `() => "'[]'::jsonb"` |  | Areas sugeridas y su puntaje, en orden descendente. |
| `confirmed_area_ids` | `confirmedAreaIds` | uuid | `string[] \| null` | sí |  | arreglo | Areas que el estudiante decidio incorporar al confirmar. |
| `confirmed_at` | `confirmedAt` | timestamptz | `Date \| null` | sí |  |  |  |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |
| `updated_at` | `updatedAt` | fecha de actualización (automática) | `Date` | no |  | UpdateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `studentProfile` | ManyToOne | `StudentProfile` | `{ name: 'student_profile_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |
| `answers` | OneToMany | `OnboardingAnswer` |  |  |  |

## project_areas

Entidad `ProjectArea` · `api/src/entities/project-area.entity.ts`

> Áreas de un proyecto (V3 §21.2). Un proyecto puede tocar varias áreas;
> `projects.academic_area_id` conserva la principal por compatibilidad.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `project_id` | `projectId` | uuid | `string` | no |  | PrimaryColumn |  |
| `academic_area_id` | `academicAreaId` | uuid | `string` | no |  | PrimaryColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `project` | ManyToOne | `Project` | `{ name: 'project_id' }` | `{ onDelete: 'CASCADE' }` |  |
| `academicArea` | ManyToOne | `AcademicArea` | `{ name: 'academic_area_id' }` | `{ onDelete: 'CASCADE' }` |  |

## project_events

Entidad `ProjectEvent` · `api/src/entities/project-check.entity.ts`

> Bitacora del proyecto (§41).
> 
> La auditoria funcional se hace con eventos estructurados, no analizando
> conversaciones. Es distinta de `audit_events`, que registra decisiones
> administrativas sobre personas: esta cuenta la vida de un proyecto y la ven
> sus integrantes.
> 
> El metadato es minimo y nunca lleva secretos.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `project_id` | `projectId` | uuid | `string` | no |  |  |  |
| `actor_user_id` | `actorUserId` | uuid | `string \| null` | sí |  |  | Nulo cuando lo produjo el sistema, no una persona. |
| `event_type` | `eventType` | enum | `ProjectEventType` | no |  | valores de ProjectEventType |  |
| `metadata` | `metadata` | jsonb | `Record<string, unknown>` | no | `() => "'{}'::jsonb"` |  |  |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `project` | ManyToOne | `Project` | `{ name: 'project_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |
| `actor` | ManyToOne | `User` | `{ name: 'actor_user_id' }` | `{ nullable: true, onDelete: 'SET NULL' }` |  |

**Índices y restricciones de tabla:** `@Index('IDX_project_events_proyecto', ['projectId', 'createdAt'])`

## project_evidences

Entidad `ProjectEvidence` · `api/src/entities/project-evidence.entity.ts`

> Evidencia academica del estudiante (RF11).
> 
> Siempre pertenece a un perfil, y opcionalmente se asocia a un proyecto, a una
> actividad o a un area academica, segun lo que la evidencia respalde. Conserva
> el nombre de tabla project_evidences para no romper el historial existente.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `student_profile_id` | `studentProfileId` | uuid | `string` | no |  | @Index() |  |
| `project_id` | `projectId` | uuid | `string \| null` | sí |  | @Index() |  |
| `activity_id` | `activityId` | uuid | `string \| null` | sí |  | @Index() |  |
| `academic_area_id` | `academicAreaId` | uuid | `string \| null` | sí |  | @Index() |  |
| `evidence_type` | `evidenceType` | enum | `EvidenceType` | no |  | valores de EvidenceType |  |
| `description` | `description` | varchar | `string \| null` | sí |  | length 300 |  |
| `file_url` | `fileUrl` | varchar | `string \| null` | sí |  | length 500 |  |
| `external_url` | `externalUrl` | varchar | `string \| null` | sí |  | length 500 |  |
| `file_name` | `fileName` | varchar | `string \| null` | sí |  | length 160 | Metadatos del archivo subido; nulos cuando la evidencia es un enlace. |
| `mime_type` | `mimeType` | varchar | `string \| null` | sí |  | length 120 |  |
| `file_size` | `fileSize` | int | `number \| null` | sí |  |  |  |
| `stored_file_id` | `storedFileId` | uuid | `string \| null` | sí |  | @Index() | Archivo adjunto como entidad con dueno (§27.2). |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `studentProfile` | ManyToOne | `StudentProfile` | `{ name: 'student_profile_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |
| `project` | ManyToOne | `Project` | `{ name: 'project_id' }` | `{ nullable: true, onDelete: 'CASCADE', }` |  |
| `activity` | ManyToOne | `Activity` | `{ name: 'activity_id' }` | `{ nullable: true, onDelete: 'SET NULL' }` |  |
| `academicArea` | ManyToOne | `AcademicArea` | `{ name: 'academic_area_id' }` | `{ nullable: true, onDelete: 'SET NULL' }` |  |
| `storedFile` | ManyToOne | `StoredFileRecord` | `{ name: 'stored_file_id' }` | `{ nullable: true, onDelete: 'SET NULL' }` |  |

## project_feedback

Entidad `ProjectFeedback` · `api/src/entities/project-feedback.entity.ts`

> Retroalimentacion academica basica de un docente sobre un proyecto (RF16).
> 
> ALCANCE (RN-13): es orientacion academica complementaria. NO es una nota, ni
> una evaluacion oficial, ni un juicio de aprobacion. Por eso la entidad no
> tiene puntaje, rubrica ni estado de aprobacion: solo un comentario.
> 
> El docente que la escribio se conserva con ON DELETE RESTRICT: la historia
> academica no debe quedar huerfana ni desaparecer en silencio.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `project_id` | `projectId` | uuid | `string` | no |  | @Index() |  |
| `teacher_user_id` | `teacherUserId` | uuid | `string` | no |  | @Index() |  |
| `comment` | `comment` | varchar | `string` | no |  | length 1000 |  |
| `edited_at` | `editedAt` | timestamptz | `Date \| null` | sí |  |  | Se completa solo si el docente edita su propio comentario. |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |
| `updated_at` | `updatedAt` | fecha de actualización (automática) | `Date` | no |  | UpdateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `project` | ManyToOne | `Project` | `{ name: 'project_id' }` | `{ nullable: false, onDelete: 'CASCADE', }` |  |
| `teacher` | ManyToOne | `User` | `{ name: 'teacher_user_id' }` | `{ nullable: false, onDelete: 'RESTRICT' }` |  |

## project_images

Entidad `ProjectImage` · `api/src/entities/project-image.entity.ts`

> Imagen de muestra de un proyecto (V5 §13.4): de 0 a 5, una de portada.
> 
> No es una evidencia. La evidencia respalda y es privada por defecto; la
> imagen de muestra la elige el estudiante para enseñar el proyecto y solo se
> ve donde el proyecto ya se ve.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `project_id` | `projectId` | uuid | `string` | no |  |  |  |
| `stored_file_id` | `storedFileId` | uuid | `string` | no |  |  |  |
| `position` | `position` | smallint | `number` | no |  |  |  |
| `is_cover` | `isCover` | boolean | `boolean` | no | `false` |  |  |
| `created_at` | `createdAt` | timestamptz | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `project` | ManyToOne | `Project` | `{ name: 'project_id' }` | `{ onDelete: 'CASCADE' }` |  |
| `storedFile` | ManyToOne | `StoredFileRecord` | `{ name: 'stored_file_id' }` | `{ onDelete: 'RESTRICT' }` |  |

## project_invitations

Entidad `ProjectInvitation` · `api/src/entities/project-invitation.entity.ts`

> Invitacion a integrar un proyecto del portafolio (RF14).
> 
> El documento es explicito: el estudiante responsable invita, y el invitado
> "puede aceptar o rechazar la invitacion ANTES de quedar asociado al proyecto"
> (Tabla 2.23). Por eso la pertenencia no se inserta directamente: se crea esta
> invitacion en estado PENDING y solo al aceptarla nace el ProjectMember.
> 
> El unico por (proyecto, invitado) mientras esta PENDING se define en la
> migracion como indice parcial: un mismo estudiante puede volver a ser
> invitado despues de rechazar, pero no acumular invitaciones pendientes.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `project_id` | `projectId` | uuid | `string` | no |  | @Index() |  |
| `invited_profile_id` | `invitedProfileId` | uuid | `string` | no |  | @Index() | Perfil del estudiante invitado. Solo los estudiantes tienen perfil. |
| `proposed_role` | `proposedRole` | varchar | `string` | no |  | length 80 | Rol propuesto dentro del proyecto: texto acotado, no un enum cerrado. |
| `status` | `status` | enum | `ProjectInvitationStatus` | no | `ProjectInvitationStatus.PENDING` | valores de ProjectInvitationStatus · @Index() |  |
| `invited_by` | `invitedById` | uuid | `string \| null` | sí |  |  | Quien envio la invitacion; siempre el estudiante responsable del proyecto. |
| `responded_at` | `respondedAt` | timestamptz | `Date \| null` | sí |  |  |  |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |
| `updated_at` | `updatedAt` | fecha de actualización (automática) | `Date` | no |  | UpdateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `project` | ManyToOne | `Project` | `{ name: 'project_id' }` | `{ nullable: false, onDelete: 'CASCADE', }` |  |
| `invitedProfile` | ManyToOne | `StudentProfile` | `{ name: 'invited_profile_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |
| `invitedBy` | ManyToOne | `User` | `{ name: 'invited_by' }` | `{ nullable: true, onDelete: 'SET NULL' }` |  |

## project_link_checks

Entidad `ProjectLinkCheck` · `api/src/entities/project-check.entity.ts`

> Comprobacion de una demo desplegada (§39, §73.4).
> 
> Solo se comprueba lo observable: que responda, si usa HTTPS, su titulo y su
> metadata publica. §39 es explicito en que no se infiere backend ni base de
> datos: React declarado puede dejar rastro publico; PostgreSQL declarado
> normalmente no, y se queda como declarado.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `project_id` | `projectId` | uuid | `string` | no |  | @Index() |  |
| `url` | `url` | varchar | `string` | no |  | length 500 |  |
| `status` | `status` | enum | `LinkCheckStatus` | no | `LinkCheckStatus.UNVERIFIED` | valores de LinkCheckStatus |  |
| `is_https` | `isHttps` | boolean | `boolean` | no | `false` |  |  |
| `title` | `title` | varchar | `string \| null` | sí |  | length 200 |  |
| `http_status` | `httpStatus` | smallint | `number \| null` | sí |  |  |  |
| `blocked_reason` | `blockedReason` | varchar | `string \| null` | sí |  | length 200 |  |
| `metadata` | `metadata` | jsonb | `{ description: string \| null; siteName: string \| null; finalUrl: string \| null } \| null` | sí |  |  | V3 §26: metadata pública mínima de la página (descripción, nombre del sitio, adónde llevó). Prueba que hay un despliegue accesible; nunca se deduce de aquí el backend ni la base de datos. |
| `checked_at` | `checkedAt` | timestamptz | `Date` | no | `() => 'now()'` |  |  |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `project` | ManyToOne | `Project` | `{ name: 'project_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |

## project_member_skills

Entidad `ProjectMemberSkill` · `api/src/entities/project-member-skill.entity.ts`

> Tecnologia que un integrante concreto uso en el proyecto
> (especificacion §34, §73.4).
> 
> Es distinta de `project.technologies`, que describe el proyecto entero. El
> ejemplo de §34 lo dice todo:
> 
>   Proyecto:     React, NestJS, PostgreSQL, Docker
>   Integrante A: React
>   Integrante B: NestJS, PostgreSQL
> 
> Sin esta distincion, entrar en un proyecto de cuatro tecnologias atribuia
> las cuatro a cada integrante. La afinidad individual usa principalmente
> estas, no las del proyecto.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `project_member_id` | `projectMemberId` | uuid | `string` | no |  | @Index() |  |
| `skill_id` | `skillId` | uuid | `string` | no |  | @Index() |  |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `projectMember` | ManyToOne | `ProjectMember` | `{ name: 'project_member_id' }` | `{ nullable: false, onDelete: 'CASCADE', }` |  |
| `skill` | ManyToOne | `Skill` | `{ name: 'skill_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |

**Índices y restricciones de tabla:** `@Unique('uq_project_member_skill', ['projectMemberId', 'skillId'])`

## project_members

Entidad `ProjectMember` · `api/src/entities/project-member.entity.ts`

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `project_id` | `projectId` | uuid | `string` | no |  | @Index() |  |
| `user_id` | `userId` | uuid | `string` | no |  | @Index() |  |
| `role` | `role` | varchar | `string \| null` | sí |  | length 80 | Rol principal (el primero de `roles`); se conserva para clientes anteriores. |
| `roles` | `roles` | varchar | `string[]` | no | `() => "'{}'"` | length 40 · arreglo | V5-29: 0..N roles del catálogo. Describen; no prueban tecnologías ni suman afinidad. |
| `is_owner` | `isOwner` | boolean | `boolean` | no | `false` |  | Fila del responsable del proyecto (V2 §34, §48): existe para que también él confirme las tecnologías que usó. No es un integrante «aceptado» y no eleva el respaldo del proyecto. |
| `show_in_gallery` | `showInGallery` | boolean | `boolean` | no | `false` |  | V6 §7.5: el integrante acepta que su nombre y sus roles se vean en «Proyectos de la carrera». Por omisión, no. |
| `contribution` | `contribution` | text | `string \| null` | sí |  |  |  |
| `contribution_confirmed_at` | `contributionConfirmedAt` | timestamptz | `Date \| null` | sí |  |  | Cuando el propio integrante confirmo su contribucion (§33). |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `project` | ManyToOne | `Project` | `{ name: 'project_id' }` | `{ nullable: false, onDelete: 'CASCADE', }` |  |
| `user` | ManyToOne | `User` | `{ name: 'user_id' }` | `{ nullable: false, onDelete: 'CASCADE', }` |  |
| `memberSkills` | OneToMany | `ProjectMemberSkill` |  |  | Tecnologias que uso este integrante en concreto (§34). |

**Índices y restricciones de tabla:** `@Unique('uq_project_member', ['projectId', 'userId'])`

## project_repository_checks

Entidad `ProjectRepositoryCheck` · `api/src/entities/project-check.entity.ts`

> Comprobacion de un repositorio publico (§37, §73.4).
> 
> GitHub es opcional: un proyecto no necesita repositorio para existir. Cuando
> lo hay, se consulta solo metadata publica y manifiestos, nunca el contenido
> completo — §37 lo prohibe explicitamente.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `project_id` | `projectId` | uuid | `string` | no |  | @Index() |  |
| `repository_url` | `repositoryUrl` | varchar | `string` | no |  | length 500 |  |
| `status` | `status` | enum | `LinkCheckStatus` | no | `LinkCheckStatus.UNVERIFIED` | valores de LinkCheckStatus |  |
| `metadata` | `metadata` | jsonb | `RepositoryMetadata \| null` | sí |  |  |  |
| `technology_signals` | `technologySignals` | jsonb | `TechnologySignal[]` | no | `() => "'[]'::jsonb"` |  | Cruce entre lo declarado y lo encontrado (§38). |
| `checked_at` | `checkedAt` | timestamptz | `Date` | no | `() => 'now()'` |  |  |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `project` | ManyToOne | `Project` | `{ name: 'project_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |

## project_skills

Entidad `ProjectSkill` · `api/src/entities/project-area.entity.ts`

> Tecnologías del catálogo que declara el proyecto (V3 §21.1, `skills[]`).
> 
> Declarar no es respaldar: lo que cada integrante usó lo confirma él
> (`project_member_skills`), y el respaldo técnico lo da el repositorio.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `project_id` | `projectId` | uuid | `string` | no |  | PrimaryColumn |  |
| `skill_id` | `skillId` | uuid | `string` | no |  | PrimaryColumn |  |
| `academic_area_id` | `academicAreaId` | uuid | `string \| null` | sí |  |  | V3.2 §11.4: área del proyecto en la que se usó esta tecnología. |
| `evidence_status` | `evidenceStatus` | enum | `ProjectSkillEvidenceStatus` | no | `ProjectSkillEvidenceStatus.DECLARED` | enum project_skill_evidence_enum · valores de ProjectSkillEvidenceStatus | V3 §24.4: cómo se corroboró. Sin rastro, DECLARED (§29). |
| `evidence_source` | `evidenceSource` | varchar | `string \| null` | sí |  | length 200 | De dónde: `languages`, `package.json (react)`… |
| `academic_reviewed_by` | `academicReviewedById` | uuid | `string \| null` | sí |  |  | V3 §29: confirmación de un docente autorizado. |
| `academic_reviewed_at` | `academicReviewedAt` | timestamptz | `Date \| null` | sí |  |  |  |
| `academic_review_comment` | `academicReviewComment` | varchar | `string \| null` | sí |  | length 500 |  |
| `provenance` | `provenance` | varchar | `string \| null` | sí |  | length 160 | V4.1 §11.3: de dónde salió la afirmación del estudiante: `declarada` o `sugerida: requirements.txt (fastapi)`. La señal no es la afirmación. |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `project` | ManyToOne | `Project` | `{ name: 'project_id' }` | `{ onDelete: 'CASCADE' }` |  |
| `skill` | ManyToOne | `Skill` | `{ name: 'skill_id' }` | `{ onDelete: 'CASCADE' }` |  |

## projects

Entidad `Project` · `api/src/entities/project.entity.ts`

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `title` | `title` | varchar | `string` | no |  | length 160 |  |
| `description` | `description` | text | `string \| null` | sí |  |  |  |
| `status` | `status` | enum | `ProjectStatus` | no | `ProjectStatus.DRAFT` | valores de ProjectStatus |  |
| `visibility` | `visibility` | enum | `ProjectVisibility` | no | `ProjectVisibility.PROFILE` | valores de ProjectVisibility · @Index() | Nivel de visibilidad del proyecto (RF13). Determina quien puede verlo mas alla del responsable y sus integrantes. |
| `technologies` | `technologies` | text | `string[] \| null` | sí |  | arreglo |  |
| `academic_area_id` | `academicAreaId` | uuid | `string \| null` | sí |  | @Index() |  |
| `created_by_profile_id` | `createdByProfileId` | uuid | `string` | no |  | @Index() |  |
| `repository_url` | `repositoryUrl` | varchar | `string \| null` | sí |  | length 500 |  |
| `demo_url` | `demoUrl` | varchar | `string \| null` | sí |  | length 500 |  |
| `public_link_token` | `publicLinkToken` | varchar | `string \| null` | sí |  | length 64 | V3 §40: secreto del enlace público. Solo existe mientras la visibilidad es PUBLIC_LINK; al cambiarla se borra y el enlace deja de funcionar. |
| `team_id` | `teamId` | uuid | `string \| null` | sí |  |  | V3 §21.1: equipo de colaboración con el que se trabaja el proyecto. |
| `backing_tier` | `backingTier` | enum | `ProjectBackingTier` | no | `ProjectBackingTier.DECLARED` | valores de ProjectBackingTier · @Index() | Nivel de respaldo derivado (§36). |
| `backing_reasons` | `backingReasons` | text | `string[] \| null` | sí |  | arreglo | Por que esta en ese nivel, en lenguaje legible. |
| `dismissed_suggestions` | `dismissedSuggestions` | jsonb | `string[]` | no | `() => "'[]'::jsonb"` |  | V4.1 §11.2: señales detectadas que el estudiante descartó como sugerencia. |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |
| `updated_at` | `updatedAt` | fecha de actualización (automática) | `Date` | no |  | UpdateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `academicArea` | ManyToOne | `AcademicArea` | `{ name: 'academic_area_id' }` | `{ nullable: true, onDelete: 'SET NULL', }` |  |
| `createdByProfile` | ManyToOne | `StudentProfile` | `{ name: 'created_by_profile_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |
| `team` | ManyToOne | `Team` | `{ name: 'team_id' }` | `{ nullable: true, onDelete: 'SET NULL' }` |  |
| `projectAreas` | OneToMany | `ProjectArea` |  |  | V3 §21.2: una o varias áreas. |
| `projectSkills` | OneToMany | `ProjectSkill` |  |  | V3 §21.1: tecnologías del catálogo. |
| `members` | OneToMany | `ProjectMember` |  |  |  |
| `evidences` | OneToMany | `ProjectEvidence` |  |  |  |
| `invitations` | OneToMany | `ProjectInvitation` |  |  |  |
| `feedback` | OneToMany | `ProjectFeedback` |  |  |  |

## recommendations

Entidad `Recommendation` · `api/src/entities/recommendation.entity.ts`

> Recomendacion academica dirigida a un estudiante (RF18, RN-16).
> 
> El diagrama de clases del documento modela Recommendation con tipo, titulo,
> descripcion, enlace y fecha, y con las operaciones generate() y
> markAsViewed(). Esta entidad es esa clase, con tres agregados que la hacen
> defendible:
> 
>  - `reasons`: por que se recomienda. RN-16 dice que las recomendaciones se
>    producen "a partir del perfil estudiantil y de las afinidades
>    identificadas"; guardar el motivo permite mostrarlo, igual que el desglose
>    del motor de afinidad.
> 
>  - `status`: la decision del estudiante. RN-16 dice que "el estudiante
>    conservara la decision sobre su utilizacion". Una recomendacion descartada
>    no vuelve a proponerse aunque el motor la genere otra vez.
> 
>  - `isCurrent`: si el ultimo calculo la sigue produciendo. Una actividad que
>    se cierra, o en la que el estudiante ya se inscribio, deja de ser
>    recomendable sin que se pierda lo que el estudiante decidio sobre ella.
> 
> `targetId` apunta a una actividad, un area academica o un perfil segun el
> tipo. No lleva clave foranea porque el destino cambia de tabla con el tipo;
> la vigencia la controla el propio motor en cada calculo.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `student_profile_id` | `studentProfileId` | uuid | `string` | no |  | @Index() |  |
| `type` | `type` | enum | `RecommendationType` | no |  | enum recommendation_type_enum · valores de RecommendationType |  |
| `status` | `status` | enum | `RecommendationStatus` | no | `RecommendationStatus.NEW` | enum recommendation_status_enum · valores de RecommendationStatus |  |
| `target_id` | `targetId` | uuid | `string` | no |  |  | Actividad, area academica o perfil de estudiante, segun el tipo. |
| `academic_area_id` | `academicAreaId` | uuid | `string \| null` | sí |  | @Index() |  |
| `title` | `title` | varchar | `string` | no |  | length 200 |  |
| `description` | `description` | varchar | `string \| null` | sí |  | length 500 |  |
| `target_link` | `targetLink` | varchar | `string \| null` | sí |  | length 500 | Enlace externo del elemento recomendado, si lo tiene (targetLink). |
| `score` | `score` | numeric | `number` | no | `0` | precision 6,2 | Relevancia para el estudiante. Ordena la lista; no es una nota. |
| `reasons` | `reasons` | jsonb | `RecommendationReason[]` | no | `() => "'[]'::jsonb"` |  |  |
| `is_current` | `isCurrent` | boolean | `boolean` | no | `true` |  |  |
| `rules_version` | `rulesVersion` | varchar | `string` | no |  | length 64 | Huella de las reglas con que se genero, como en el motor de afinidad. |
| `generated_at` | `generatedAt` | timestamptz | `Date` | no | `() => 'now()'` |  |  |
| `viewed_at` | `viewedAt` | timestamptz | `Date \| null` | sí |  |  |  |
| `decided_at` | `decidedAt` | timestamptz | `Date \| null` | sí |  |  | Momento en que el estudiante la guardo o la descarto. |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |
| `updated_at` | `updatedAt` | fecha de actualización (automática) | `Date` | no |  | UpdateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `studentProfile` | ManyToOne | `StudentProfile` | `{ name: 'student_profile_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |
| `academicArea` | ManyToOne | `AcademicArea` | `{ name: 'academic_area_id' }` | `{ nullable: true, onDelete: 'SET NULL' }` |  |

**Índices y restricciones de tabla:** `@Unique('uq_recommendation_target', ['studentProfileId', 'type', 'targetId'])` · `@Index('idx_recommendation_profile_status', ['studentProfileId', 'status'])`

## reward_redemptions

Entidad `RewardRedemption` · `api/src/entities/gamification-extra.entity.ts`

> Un canje. Los puntos quedan reservados desde que se pide; si se rechaza,
> vuelven. El costo se copia: si la recompensa cambia de precio, el canje ya
> pedido conserva el suyo.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `reward_id` | `rewardId` | uuid | `string` | no |  |  |  |
| `student_profile_id` | `studentProfileId` | uuid | `string` | no |  |  |  |
| `cost` | `cost` | int | `number` | no |  |  |  |
| `status` | `status` | varchar | `RedemptionStatus` | no | `'pending'` | length 20 |  |
| `note` | `note` | varchar | `string \| null` | sí |  | length 300 |  |
| `resolved_by_user_id` | `resolvedByUserId` | uuid | `string \| null` | sí |  |  |  |
| `resolved_at` | `resolvedAt` | timestamptz | `Date \| null` | sí |  |  |  |
| `created_at` | `createdAt` | timestamptz | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `reward` | ManyToOne | `GamificationReward` | `{ name: 'reward_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |
| `studentProfile` | ManyToOne | `StudentProfile` | `{ name: 'student_profile_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |

## roles

Entidad `Role` · `api/src/entities/role.entity.ts`

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `name` | `name` | enum | `RolNombre` | no |  | valores de RolNombre · @Index({ unique: true }) |  |
| `description` | `description` | varchar | `string \| null` | sí |  | length 200 |  |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |
| `updated_at` | `updatedAt` | fecha de actualización (automática) | `Date` | no |  | UpdateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `users` | OneToMany | `User` |  |  |  |

## skill_area_relations

Entidad `SkillAreaRelation` · `api/src/entities/skill-area-relation.entity.ts`

> V3.2 §11: área secundaria de una habilidad.
> 
> La principal sigue en `skills.academic_area_id`. Una secundaria permite
> ofrecer la habilidad en los formularios de otra área («Relacionadas con esta
> área»), pero no reparte puntaje: la afinidad usa el área explícita de cada
> experiencia (§11.5).

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `skill_id` | `skillId` | uuid | `string` | no |  | PrimaryColumn |  |
| `academic_area_id` | `academicAreaId` | uuid | `string` | no |  | PrimaryColumn |  |
| `relation_type` | `relationType` | varchar | `'SECONDARY'` | no | `'SECONDARY'` | length 20 |  |
| `created_at` | `createdAt` | timestamptz | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `skill` | ManyToOne | `Skill` | `{ name: 'skill_id' }` | `{ onDelete: 'CASCADE' }` |  |
| `academicArea` | ManyToOne | `AcademicArea` | `{ name: 'academic_area_id' }` | `{ onDelete: 'CASCADE' }` |  |

## skill_requests

Entidad `SkillRequest` · `api/src/entities/skill-request.entity.ts`

> «Tecnología no catalogada» que un estudiante pide evaluar (V4.1 A41-020, §11.2, §11.4).
> 
> Nada se agrega al catálogo por una dependencia detectada: Administración
> decide si la tecnología existe (con su área y alias) o la rechaza. Mientras
> tanto no puntúa ni bloquea un borrador.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `name` | `name` | varchar | `string` | no |  | length 80 |  |
| `source` | `source` | varchar | `string \| null` | sí |  | length 160 | Dónde se detectó («requirements.txt (fastapi)»), si vino de una sugerencia. |
| `project_id` | `projectId` | uuid | `string \| null` | sí |  |  |  |
| `requested_by` | `requestedBy` | uuid | `string` | no |  |  |  |
| `status` | `status` | varchar | `'pending' \| 'added' \| 'rejected'` | no | `'pending'` | length 12 |  |
| `skill_id` | `skillId` | uuid | `string \| null` | sí |  |  |  |
| `resolution` | `resolution` | varchar | `'alias' \| 'new_skill' \| null` | sí |  | length 12 | V5-25: cómo se agregó. `alias`: es otro nombre de una tecnología que ya existía. `new_skill`: es una tecnología distinta, creada con su área. |
| `decision_note` | `decisionNote` | varchar | `string \| null` | sí |  | length 300 |  |
| `decided_by` | `decidedBy` | uuid | `string \| null` | sí |  |  |  |
| `decided_at` | `decidedAt` | timestamptz | `Date \| null` | sí |  |  |  |
| `created_at` | `createdAt` | timestamptz | `Date` | no |  | CreateDateColumn |  |

## skills

Entidad `Skill` · `api/src/entities/skill.entity.ts`

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `name` | `name` | varchar | `string` | no |  | length 120 · @Index({ unique: true }) |  |
| `code` | `code` | varchar | `string` | no |  | length 60 · único | Identificador estable, único y legible (p. ej. «bases_de_datos»). |
| `aliases` | `aliases` | text | `string[]` | no | `() => "'{}'"` | arreglo · @Index() |  |
| `academic_area_id` | `academicAreaId` | uuid | `string \| null` | sí |  |  |  |
| `is_active` | `isActive` | boolean | `boolean` | no | `true` |  |  |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |
| `updated_at` | `updatedAt` | fecha de actualización (automática) | `Date` | no |  | UpdateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `academicArea` | ManyToOne | `AcademicArea` | `{ name: 'academic_area_id' }` | `{ nullable: true, onDelete: 'SET NULL', }` |  |
| `studentSkills` | OneToMany | `StudentSkill` |  |  |  |

## stored_files

Entidad `StoredFileRecord` · `api/src/entities/stored-file.entity.ts`

> Metadatos de un archivo subido (especificacion §27.2).
> 
> Antes estos datos vivian dispersos en cada evidencia y cada certificado como
> columnas sueltas —`file_url`, `file_name`, `mime_type`, `file_size`— y el
> cliente enviaba la URL al adjuntar. Eso permitia adjuntar la URL de otra
> persona y, como la autorizacion de descarga se resuelve mirando a quien
> pertenece la evidencia, ganar acceso a un archivo ajeno.
> 
> Ahora el archivo es una entidad con dueno. Adjuntarlo consiste en nombrar su
> identificador, y el servidor comprueba que quien lo nombra es quien lo subio.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `storage_key` | `storageKey` | varchar | `string` | no |  | length 200 · @Index({ unique: true }) | Nombre del archivo dentro del almacenamiento. Lo genera el sistema. |
| `original_filename` | `originalFilename` | varchar | `string` | no |  | length 160 | Nombre con el que lo subio la persona, ya saneado, solo para mostrarlo. |
| `mime_type_declared` | `mimeTypeDeclared` | varchar | `string` | no |  | length 120 | Lo que el cliente dijo que era. No se confia en esto para nada. |
| `mime_type_detected` | `mimeTypeDetected` | varchar | `string` | no |  | length 120 | Lo que el archivo es en realidad, leido de su firma. |
| `size_bytes` | `sizeBytes` | int | `number` | no |  |  |  |
| `sha256` | `sha256` | char | `string` | no |  | length 64 · @Index() | Huella del contenido (§28). |
| `uploaded_by_user_id` | `uploadedByUserId` | uuid | `string` | no |  | @Index() |  |
| `duplicate_of_id` | `duplicateOfId` | uuid | `string \| null` | sí |  |  | Archivo anterior con el mismo contenido del mismo dueno, si lo hay (§28). |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `uploadedBy` | ManyToOne | `User` | `{ name: 'uploaded_by_user_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |

## student_badges

Entidad `StudentBadge` · `api/src/entities/gamification.entity.ts`

> Insignia obtenida por un estudiante (§73.8).

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `student_profile_id` | `studentProfileId` | uuid | `string` | no |  | @Index() |  |
| `badge_id` | `badgeId` | uuid | `string` | no |  | @Index() |  |
| `awarded_at` | `awardedAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `studentProfile` | ManyToOne | `StudentProfile` | `{ name: 'student_profile_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |
| `badge` | ManyToOne | `Badge` | `{ name: 'badge_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |

**Índices y restricciones de tabla:** `@Unique('uq_student_badge', ['studentProfileId', 'badgeId'])`

## student_contact_channels

Entidad `StudentContactChannel` · `api/src/entities/contact-channel.entity.ts`

> Un canal de contacto que el estudiante decidió compartir (V2 §59).
> 
> Lo ven sus contactos aceptados. En el perfil público aparece solo si marcó
> `isPublic`: el correo institucional nunca se expone por omisión.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `student_profile_id` | `studentProfileId` | uuid | `string` | no |  | @Index() |  |
| `channel` | `channel` | varchar | `ContactChannelType` | no |  | length 20 |  |
| `value` | `value` | varchar | `string` | no |  | length 300 |  |
| `is_public` | `isPublic` | boolean | `boolean` | no | `false` |  |  |
| `created_at` | `createdAt` | timestamptz | `Date` | no |  | CreateDateColumn |  |
| `updated_at` | `updatedAt` | timestamptz | `Date` | no |  | UpdateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `studentProfile` | ManyToOne | `StudentProfile` | `{ name: 'student_profile_id' }` | `{ onDelete: 'CASCADE' }` |  |

**Índices y restricciones de tabla:** `@Unique('uq_contact_channel', ['studentProfileId', 'channel'])`

## student_free_interests

Entidad `StudentFreeInterest` · `api/src/entities/student-free-interest.entity.ts`

> Interes declarado en texto libre por el estudiante (RF5).
> 
> El documento distingue cuatro datos declarativos del perfil: intereses,
> habilidades, areas de preferencia y areas de mejora. Esta entidad cubre los
> *intereses* propiamente dichos: temas que el estudiante escribe con sus
> palabras y que no tienen por que existir en el catalogo de areas
> ("Desarrollo de videojuegos", "Automatizacion", "IA aplicada a salud").
> 
> Las *areas de preferencia* son otra cosa y viven en student_interests, que es
> la seleccion estructurada del catalogo de areas academicas con prioridad.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `student_profile_id` | `studentProfileId` | uuid | `string` | no |  | @Index() |  |
| `name` | `name` | varchar | `string` | no |  | length 120 |  |
| `description` | `description` | varchar | `string \| null` | sí |  | length 300 |  |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |
| `updated_at` | `updatedAt` | fecha de actualización (automática) | `Date` | no |  | UpdateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `studentProfile` | ManyToOne | `StudentProfile` | `{ name: 'student_profile_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |

## student_interests

Entidad `StudentInterest` · `api/src/entities/student-interest.entity.ts`

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `student_profile_id` | `studentProfileId` | uuid | `string` | no |  | @Index() |  |
| `academic_area_id` | `academicAreaId` | uuid | `string` | no |  | @Index() |  |
| `priority` | `priority` | smallint | `number` | no | `1` |  |  |
| `source` | `source` | enum | `InterestSource` | no | `InterestSource.MANUAL` | valores de InterestSource | De donde salio este interes (§18). |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |
| `updated_at` | `updatedAt` | fecha de actualización (automática) | `Date` | no |  | UpdateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `studentProfile` | ManyToOne | `StudentProfile` | `{ name: 'student_profile_id' }` | `{ nullable: false, onDelete: 'CASCADE', }` |  |
| `academicArea` | ManyToOne | `AcademicArea` | `{ name: 'academic_area_id' }` | `{ nullable: false, onDelete: 'CASCADE', }` |  |

**Índices y restricciones de tabla:** `@Unique('uq_student_interest', ['studentProfileId', 'academicAreaId'])` · `@Check('chk_student_interest_priority', 'priority >= 1 AND priority <= 5')`

## student_points

Entidad `StudentPoints` · `api/src/entities/gamification.entity.ts`

> Total acumulado de un estudiante (§73.8, `student_points`).
> 
> Es una caché: se recalcula sumando los eventos, nunca incrementando. Un
> contador que se incrementa acaba desviándose de lo que explica —basta un
> evento borrado o una transacción a medias— y entonces el número que ve el
> estudiante deja de corresponder a su propia lista.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `student_profile_id` | `studentProfileId` | uuid | `string` | no |  | @Index({ unique: true }) |  |
| `total_points` | `totalPoints` | int | `number` | no | `0` |  |  |
| `events_count` | `eventsCount` | int | `number` | no | `0` |  |  |
| `updated_at` | `updatedAt` | fecha de actualización (automática) | `Date` | no |  | UpdateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `studentProfile` | ManyToOne | `StudentProfile` | `{ name: 'student_profile_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |

## student_profiles

Entidad `StudentProfile` · `api/src/entities/student-profile.entity.ts`

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `user_id` | `userId` | uuid | `string` | no |  | @Index({ unique: true }) |  |
| `university_code` | `universityCode` | varchar | `string \| null` | sí |  | length 30 · @Index({ unique: true }) |  |
| `semester` | `semester` | smallint | `number \| null` | sí |  |  |  |
| `avatar_key` | `avatarKey` | varchar | `string \| null` | sí |  | length 40 | Avatar de catálogo elegido (V3 §11.2), una de `AVATAR_KEYS`. |
| `photo_file_id` | `photoFileId` | uuid | `string \| null` | sí |  |  | V6 §8.3: foto propia opcional (un archivo que subió el estudiante). Sin ella se usa el avatar. No es pública por defecto: el perfil compartido la muestra solo con la casilla «Mi foto» activa. |
| `academic_scope_semesters` | `academicScopeSemesters` | smallint | `number[]` | no | `() => "'{}'"` | arreglo | Copia de `users.academic_scope_semesters` (V3 §8.1), para el alcance docente. |
| `bio` | `bio` | text | `string \| null` | sí |  |  |  |
| `status` | `status` | enum | `ProfileStatus` | no | `ProfileStatus.INCOMPLETE` | valores de ProfileStatus |  |
| `completion_percentage` | `completionPercentage` | smallint | `number` | no | `0` |  |  |
| `improvement_area_ids` | `improvementAreaIds` | uuid | `string[] \| null` | sí |  | arreglo |  |
| `peer_discoverable` | `peerDiscoverable` | boolean | `boolean` | no | `true` |  | Si el estudiante acepta aparecer como posible companero de equipo en las recomendaciones de otros estudiantes (RF18, RN-16). |
| `availability` | `availability` | enum | `AvailabilityStatus` | no | `AvailabilityStatus.UNSPECIFIED` | valores de AvailabilityStatus | Disponibilidad declarada para colaborar (§17.2). |
| `collaboration_preferences` | `collaborationPreferences` | jsonb | `{ modes: CollaborationMode[]; interests: CollaborationInterest[]; hoursPerWeek: number \| null; notes: string \| null; } \| null` | sí |  |  | Como y en que le interesa colaborar (§17.2). |
| `public_profile_slug` | `publicProfileSlug` | varchar | `string` | no |  | length 24 · @Index({ unique: true }) | Identificador publico opaco del perfil compartible (§43). |
| `public_profile_enabled` | `publicProfileEnabled` | boolean | `boolean` | no | `false` |  |  |
| `public_visibility_config` | `publicVisibilityConfig` | jsonb | `Record<PublicProfileField, boolean>` | no | `() => ''${JSON.stringify(DEFAULT_PUBLIC_VISIBILITY)}'::jsonb'` |  | Que campos acepta mostrar, dentro de los limites del sistema (§44). |
| `claimed_at` | `claimedAt` | timestamptz | `Date \| null` | sí |  |  | Cuándo empezó el estudiante su perfil. |
| `onboarding_step` | `onboardingStep` | varchar | `string \| null` | sí |  | length 30 | Último paso alcanzado del asistente de bienvenida. |
| `onboarding_completed_at` | `onboardingCompletedAt` | timestamptz | `Date \| null` | sí |  |  | Cuándo terminó la bienvenida. Hasta entonces, el resto del sistema espera. |
| `institutional_confirmed_at` | `institutionalConfirmedAt` | timestamptz | `Date \| null` | sí |  |  | Paso 1 de la bienvenida V2 (§20.2): vio y confirmó sus datos institucionales. |
| `privacy_reviewed_at` | `privacyReviewedAt` | timestamptz | `Date \| null` | sí |  |  | Revisó su configuración básica de privacidad (§20.2). |
| `availability_decided_at` | `availabilityDecidedAt` | timestamptz | `Date \| null` | sí |  |  | Decidió su disponibilidad (§20.2), aunque sea «prefiero no decirlo». Sin esta marca no se distingue esa decisión del valor por omisión. |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |
| `updated_at` | `updatedAt` | fecha de actualización (automática) | `Date` | no |  | UpdateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `user` | OneToOne | `User` | `{ name: 'user_id' }` | `{ nullable: false }` |  |
| `skills` | OneToMany | `StudentSkill` |  |  |  |
| `interests` | OneToMany | `StudentInterest` |  |  |  |
| `registrations` | OneToMany | `ActivityRegistration` |  |  |  |
| `externalCertificates` | OneToMany | `ExternalCertificate` |  |  |  |
| `internalConstancies` | OneToMany | `InternalConstancy` |  |  |  |
| `affinityResults` | OneToMany | `AffinityResult` |  |  |  |

## student_skill_interests

Entidad `StudentSkillInterest` · `api/src/entities/student-skill-interest.entity.ts`

> Interés del estudiante por una tecnología del catálogo (V2 §21, §22).
> 
> Declarativo: sirve para recomendaciones, personalización y colaboración. El
> motor de afinidad no lo lee (§45.1). Sustituye a `student_skills`, que se
> conserva como histórico y ya no se escribe.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `student_profile_id` | `studentProfileId` | uuid | `string` | no |  | @Index() |  |
| `skill_id` | `skillId` | uuid | `string` | no |  | @Index() |  |
| `kind` | `kind` | enum | `SkillInterestKind` | no | `SkillInterestKind.INTEREST` | enum skill_interest_kind_enum · valores de SkillInterestKind |  |
| `source` | `source` | enum | `SkillInterestSource` | no | `SkillInterestSource.DECLARED` | enum skill_interest_source_enum · valores de SkillInterestSource |  |
| `created_at` | `createdAt` | timestamptz | `Date` | no |  | CreateDateColumn |  |
| `updated_at` | `updatedAt` | timestamptz | `Date` | no |  | UpdateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `studentProfile` | ManyToOne | `StudentProfile` | `{ name: 'student_profile_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |
| `skill` | ManyToOne | `Skill` | `{ name: 'skill_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |

**Índices y restricciones de tabla:** `@Unique('uq_student_skill_interest', ['studentProfileId', 'skillId'])`

## student_skills

Entidad `StudentSkill` · `api/src/entities/student-skill.entity.ts`

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `student_profile_id` | `studentProfileId` | uuid | `string` | no |  | @Index() |  |
| `skill_id` | `skillId` | uuid | `string` | no |  | @Index() |  |
| `level` | `level` | enum | `SkillLevel` | no | `SkillLevel.BASIC` | valores de SkillLevel | Autoevaluacion en tres niveles (§21.1). |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |
| `updated_at` | `updatedAt` | fecha de actualización (automática) | `Date` | no |  | UpdateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `studentProfile` | ManyToOne | `StudentProfile` | `{ name: 'student_profile_id' }` | `{ nullable: false, onDelete: 'CASCADE', }` |  |
| `skill` | ManyToOne | `Skill` | `{ name: 'skill_id' }` | `{ nullable: false, onDelete: 'CASCADE', }` |  |

**Índices y restricciones de tabla:** `@Unique('uq_student_skill', ['studentProfileId', 'skillId'])`

## student_verified_emails

Entidad `StudentVerifiedEmail` · `api/src/entities/verified-email.entity.ts`

> V9 · Correo personal comprobado de un estudiante.
> 
> Las insignias de Credly, Coursera o Accredible se emiten al correo con el
> que el estudiante se inscribió, casi nunca el institucional. Para que
> Afinia reconozca al destinatario de una insignia (su correo va como hash
> con sal), necesita saber qué correos son de verdad del estudiante: los que
> él demostró controlar con un código.
> 
> Un correo comprobado pertenece a un solo usuario: si dos cuentas pudieran
> comprobar el mismo, la de menos escrúpulos se apropiaría de las insignias
> de la otra.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `user_id` | `userId` | uuid | `string` | no |  |  |  |
| `email` | `email` | varchar | `string` | no |  | length 254 | En minúsculas. |
| `code_hash` | `codeHash` | char | `string \| null` | sí |  | length 64 | SHA-256 del código vigente; null cuando ya se comprobó o venció. |
| `code_expires_at` | `codeExpiresAt` | timestamptz | `Date \| null` | sí |  |  |  |
| `attempts` | `attempts` | smallint | `number` | no | `0` |  |  |
| `sent_count` | `sentCount` | smallint | `number` | no | `0` |  | Códigos enviados en la ventana actual (límite anti-abuso). |
| `last_sent_at` | `lastSentAt` | timestamptz | `Date \| null` | sí |  |  |  |
| `verified_at` | `verifiedAt` | timestamptz | `Date \| null` | sí |  |  |  |
| `created_at` | `createdAt` | timestamptz | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `user` | ManyToOne | `User` | `{ name: 'user_id' }` | `{ onDelete: 'CASCADE' }` |  |

**Índices y restricciones de tabla:** `@Index('UQ_student_verified_emails_usuario_correo', ['userId', 'email'], { unique: true })`

## teacher_semester_access

Entidad `TeacherSemesterAccess` · `api/src/entities/teacher-semester-access.entity.ts`

> Semestres habilitados para que un docente consulte perfiles de estudiantes.
> Relacion N:M normalizada entre usuario (docente) y semestre, administrada
> unicamente por el administrador (RF3).

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `teacher_id` | `teacherId` | uuid | `string` | no |  | @Index() |  |
| `semester` | `semester` | smallint | `number` | no |  |  |  |
| `granted_by` | `grantedById` | uuid | `string \| null` | sí |  |  |  |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `teacher` | ManyToOne | `User` | `{ name: 'teacher_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |
| `grantedBy` | ManyToOne | `User` | `{ name: 'granted_by' }` | `{ nullable: true, onDelete: 'SET NULL' }` |  |

**Índices y restricciones de tabla:** `@Unique('uq_teacher_semester', ['teacherId', 'semester'])` · `@Check('chk_teacher_semester_range', 'semester >= 1 AND semester <= 8')`

## team_applications

Entidad `TeamApplication` · `api/src/entities/collaboration.entity.ts`

> Postulación a una necesidad de equipo (V3 §31, §55).
> 
> Una fila por (necesidad, estudiante). El rechazo lleva un motivo
> predefinido y, si ayuda, un comentario breve: nada de texto libre largo.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `team_need_id` | `teamNeedId` | uuid | `string` | no |  |  |  |
| `applicant_profile_id` | `applicantProfileId` | uuid | `string` | no |  | @Index('idx_team_applications_postulante') |  |
| `message` | `message` | varchar | `string \| null` | sí |  | length 300 |  |
| `status` | `status` | enum | `TeamApplicationStatus` | no | `TeamApplicationStatus.PENDING` | enum team_application_status_enum · valores de TeamApplicationStatus |  |
| `rejection_reason` | `rejectionReason` | varchar | `string \| null` | sí |  | length 40 |  |
| `rejection_comment` | `rejectionComment` | varchar | `string \| null` | sí |  | length 200 |  |
| `decided_at` | `decidedAt` | timestamptz | `Date \| null` | sí |  |  |  |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |
| `updated_at` | `updatedAt` | fecha de actualización (automática) | `Date` | no |  | UpdateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `need` | ManyToOne | `TeamNeed` | `{ name: 'team_need_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |
| `applicant` | ManyToOne | `StudentProfile` | `{ name: 'applicant_profile_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |

**Índices y restricciones de tabla:** `@Unique('uq_team_application', ['teamNeedId', 'applicantProfileId'])` · `@Index('idx_team_applications_necesidad', ['teamNeedId', 'status'])`

## team_invitations

Entidad `TeamInvitation` · `api/src/entities/collaboration.entity.ts`

> Invitacion a un equipo (§47).
> 
> §47 termina con *«No enviar invitaciones automaticamente»*: el motor sugiere,
> una persona decide. `reason` guarda por que se sugirio, para que quien recibe
> sepa de donde sale y no le llegue como spam.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `team_id` | `teamId` | uuid | `string` | no |  | @Index() |  |
| `invited_profile_id` | `invitedProfileId` | uuid | `string` | no |  |  |  |
| `invited_by_profile_id` | `invitedByProfileId` | uuid | `string` | no |  |  |  |
| `status` | `status` | enum | `TeamInvitationStatus` | no | `TeamInvitationStatus.PENDING` | enum team_invitation_status_enum · valores de TeamInvitationStatus |  |
| `message` | `message` | varchar | `string \| null` | sí |  | length 300 |  |
| `decided_at` | `decidedAt` | timestamptz | `Date \| null` | sí |  |  |  |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `team` | ManyToOne | `Team` | `{ name: 'team_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |
| `invited` | ManyToOne | `StudentProfile` | `{ name: 'invited_profile_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |
| `invitedBy` | ManyToOne | `StudentProfile` | `{ name: 'invited_by_profile_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |

**Índices y restricciones de tabla:** `@Unique('uq_team_invitation', ['teamId', 'invitedProfileId'])` · `@Index('idx_team_invitations_invitado', ['invitedProfileId', 'status'])`

## team_members

Entidad `TeamMember` · `api/src/entities/collaboration.entity.ts`

> Integrante aceptado de un equipo (§46).

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `team_id` | `teamId` | uuid | `string` | no |  | @Index() |  |
| `student_profile_id` | `studentProfileId` | uuid | `string` | no |  | @Index() |  |
| `role` | `role` | varchar | `string \| null` | sí |  | length 80 |  |
| `joined_at` | `joinedAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `team` | ManyToOne | `Team` | `{ name: 'team_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |
| `studentProfile` | ManyToOne | `StudentProfile` | `{ name: 'student_profile_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |

**Índices y restricciones de tabla:** `@Unique('uq_team_member', ['teamId', 'studentProfileId'])`

## team_need_areas

Entidad `TeamNeedArea` · `api/src/entities/collaboration.entity.ts`

> Area preferida de una necesidad (§46, `preferred_areas[]`).

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `team_need_id` | `teamNeedId` | uuid | `string` | no |  | @Index() |  |
| `academic_area_id` | `academicAreaId` | uuid | `string` | no |  | @Index() |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `need` | ManyToOne | `TeamNeed` | `{ name: 'team_need_id' }` | `{ nullable: false, onDelete: 'CASCADE', }` |  |
| `academicArea` | ManyToOne | `AcademicArea` | `{ name: 'academic_area_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |

**Índices y restricciones de tabla:** `@Unique('uq_team_need_area', ['teamNeedId', 'academicAreaId'])`

## team_need_skills

Entidad `TeamNeedSkill` · `api/src/entities/collaboration.entity.ts`

> Habilidad que una necesidad pide (§46, `required_skills[]`).

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `team_need_id` | `teamNeedId` | uuid | `string` | no |  | @Index() |  |
| `skill_id` | `skillId` | uuid | `string` | no |  | @Index() |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `need` | ManyToOne | `TeamNeed` | `{ name: 'team_need_id' }` | `{ nullable: false, onDelete: 'CASCADE', }` |  |
| `skill` | ManyToOne | `Skill` | `{ name: 'skill_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |

**Índices y restricciones de tabla:** `@Unique('uq_team_need_skill', ['teamNeedId', 'skillId'])`

## team_needs

Entidad `TeamNeed` · `api/src/entities/collaboration.entity.ts`

> Necesidad de equipo (§46).
> 
> §46 abre con el objetivo: *«priorizar complementariedad»*. Por eso lo que se
> declara son las habilidades que **faltan**, no las que el grupo ya tiene.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `owner_profile_id` | `ownerProfileId` | uuid | `string` | no |  | @Index() |  |
| `purpose` | `purpose` | varchar | `string` | no |  | length 300 | Para que se busca gente. Es lo primero que lee un candidato. |
| `description` | `description` | varchar | `string \| null` | sí |  | length 1000 |  |
| `project_id` | `projectId` | uuid | `string \| null` | sí |  |  |  |
| `activity_id` | `activityId` | uuid | `string \| null` | sí |  |  |  |
| `max_members` | `maxMembers` | smallint | `number` | no | `5` |  |  |
| `target_semesters` | `targetSemesters` | smallint | `number[]` | no | `() => "'{}'"` | arreglo | V3 §55: semestres que pueden verla y postular. Vacío = cualquiera. |
| `availability_requirement` | `availabilityRequirement` | enum | `AvailabilityRequirement` | no | `AvailabilityRequirement.ANY` | enum availability_requirement_enum · valores de AvailabilityRequirement |  |
| `status` | `status` | enum | `TeamNeedStatus` | no | `TeamNeedStatus.OPEN` | enum team_need_status_enum · valores de TeamNeedStatus |  |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |
| `updated_at` | `updatedAt` | fecha de actualización (automática) | `Date` | no |  | UpdateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `owner` | ManyToOne | `StudentProfile` | `{ name: 'owner_profile_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |
| `project` | ManyToOne | `Project` | `{ name: 'project_id' }` | `{ nullable: true, onDelete: 'SET NULL' }` |  |
| `activity` | ManyToOne | `Activity` | `{ name: 'activity_id' }` | `{ nullable: true, onDelete: 'SET NULL' }` |  |
| `requiredSkills` | OneToMany | `TeamNeedSkill` |  |  |  |
| `preferredAreas` | OneToMany | `TeamNeedArea` |  |  |  |

**Índices y restricciones de tabla:** `@Index('idx_team_needs_estado', ['status'])`

## teams

Entidad `Team` · `api/src/entities/collaboration.entity.ts`

> Equipo formado a partir de una necesidad (§46).

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `name` | `name` | varchar | `string` | no |  | length 160 |  |
| `owner_profile_id` | `ownerProfileId` | uuid | `string` | no |  | @Index() |  |
| `team_need_id` | `teamNeedId` | uuid | `string \| null` | sí |  | @Index() |  |
| `status` | `status` | enum | `TeamStatus` | no | `TeamStatus.FORMING` | enum team_status_enum · valores de TeamStatus |  |
| `name_status` | `nameStatus` | varchar | `TeamNameStatus` | no | `TeamNameStatus.OK` | length 20 | V2 §44: un nombre marcado no se comparte hasta corregirlo. |
| `name_flag_reason` | `nameFlagReason` | varchar | `string \| null` | sí |  | length 300 |  |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |
| `updated_at` | `updatedAt` | fecha de actualización (automática) | `Date` | no |  | UpdateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `owner` | ManyToOne | `StudentProfile` | `{ name: 'owner_profile_id' }` | `{ nullable: false, onDelete: 'CASCADE' }` |  |
| `need` | ManyToOne | `TeamNeed` | `{ name: 'team_need_id' }` | `{ nullable: true, onDelete: 'SET NULL' }` |  |
| `members` | OneToMany | `TeamMember` |  |  |  |

## users

Entidad `User` · `api/src/entities/user.entity.ts`

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `email` | `email` | varchar | `string` | no |  | length 160 · @Index({ unique: true }) |  |
| `password_hash` | `passwordHash` | varchar | `string` | no |  | length 255 |  |
| `first_name` | `firstName` | varchar | `string` | no |  | length 100 |  |
| `last_name` | `lastName` | varchar | `string` | no |  | length 100 | Apellido completo, tal como se muestra. V5-04: se compone de los dos de abajo. |
| `first_surname` | `firstSurname` | varchar | `string \| null` | sí |  | length 50 | V5-04: primer apellido. Null en un apellido heredado que falta separar. |
| `second_surname` | `secondSurname` | varchar | `string \| null` | sí |  | length 50 | V5-04: segundo apellido (opcional). |
| `university_code` | `universityCode` | varchar | `string` | no |  | length 11 · @Index('uq_users_university_code', { unique: true }) | Código universitario, en toda cuenta: `PREFIJO-XXXXXXX` según el rol (ver `UNIVERSITY_CODE_PREFIX`). Único. En un estudiante, su perfil guarda una copia sincronizada. |
| `semester` | `semester` | smallint | `number \| null` | sí |  |  | Semestre que cursa, en los roles que lo indican (`SEMESTER_ROLES`). |
| `academic_scope_semesters` | `academicScopeSemesters` | smallint | `number[]` | no | `() => "'{}'"` | arreglo | Semestres adicionales que cursa un estudiante por arrastre o repetición (V3 §8.1). Los gestiona Administración; el estudiante no los edita. El alcance docente considera el semestre actual **y** estos. |
| `status` | `status` | enum | `UserStatus` | no | `UserStatus.ACTIVE` | valores de UserStatus |  |
| `role_id` | `roleId` | uuid | `string` | no |  | @Index() |  |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |
| `updated_at` | `updatedAt` | fecha de actualización (automática) | `Date` | no |  | UpdateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `role` | ManyToOne | `Role` | `{ name: 'role_id' }` | `{ nullable: false }` |  |
| `studentProfile` | OneToOne | `StudentProfile` |  |  |  |
| `projectMemberships` | OneToMany | `ProjectMember` |  |  |  |

## validation_records

Entidad `ValidationRecord` · `api/src/entities/validation-record.entity.ts`

> Trabajo y veredicto del Motor de Validación (§73.5, §76).
> 
> Una fila por recurso validable. Es a la vez la cola de trabajo y el
> resultado: persistir el trabajo es lo que permite que un reinicio de la API
> no pierda nada (§76).
> 
> El polimorfismo (`resource_type` + `resource_id`) impide una clave foranea
> real. §73.5 lo contempla y da la alternativa de separar en tablas; se
> mantiene unificada porque el ciclo de vida, los reintentos y el veredicto son
> identicos para los tres tipos, y separarlas triplicaria el worker. La
> integridad se cuida en el unico punto donde importa: al escribir el
> veredicto se comprueba que el recurso siga existiendo.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `resource_type` | `resourceType` | enum | `ValidationResourceType` | no |  | valores de ValidationResourceType |  |
| `resource_id` | `resourceId` | uuid | `string` | no |  |  |  |
| `status` | `status` | enum | `ValidationStatus` | no | `ValidationStatus.PENDING` | valores de ValidationStatus |  |
| `backing_tier` | `backingTier` | enum | `BackingTier` | no | `BackingTier.DECLARED` | valores de BackingTier |  |
| `extracted_data` | `extractedData` | jsonb | `ExtractedDocumentData \| null` | sí |  |  |  |
| `identity_match_status` | `identityMatchStatus` | enum | `IdentityMatchStatus` | no | `IdentityMatchStatus.UNKNOWN` | valores de IdentityMatchStatus |  |
| `link_check` | `linkCheck` | jsonb | `LinkCheckResult \| null` | sí |  |  |  |
| `duplicate_of_id` | `duplicateOfId` | uuid | `string \| null` | sí |  |  | Archivo del que este veredicto ya existe, si el contenido esta repetido (§28). Cuando apunta a algo, el respaldo no vuelve a contarse. |
| `credential_check` | `credentialCheck` | jsonb | `CredentialCheckResult \| null` | sí |  |  | V3 §18: verificación oficial de una credencial externa. |
| `manual_review_status` | `manualReviewStatus` | enum | `ManualReviewStatus \| null` | sí |  | enum validation_manual_review_enum · valores de ManualReviewStatus | V3 §16/§19: solo históricas sin verificador; la decide Dirección. |
| `manual_review_note` | `manualReviewNote` | varchar | `string \| null` | sí |  | length 300 | Lo que el estudiante cuenta a Dirección al pedirla. |
| `manual_review_requested_at` | `manualReviewRequestedAt` | timestamptz | `Date \| null` | sí |  |  |  |
| `manual_reviewer_id` | `manualReviewerId` | uuid | `string \| null` | sí |  |  |  |
| `manual_reviewed_at` | `manualReviewedAt` | timestamptz | `Date \| null` | sí |  |  |  |
| `manual_review_reason` | `manualReviewReason` | varchar | `string \| null` | sí |  | length 500 | Cómo lo comprobó quien revisó. Obligatorio al decidir. |
| `manual_review_method` | `manualReviewMethod` | varchar | `string \| null` | sí |  | length 40 | V4.1 A41-018: método de la revisión (`ManualReviewMethod`). |
| `manual_review_proof` | `manualReviewProof` | varchar | `string \| null` | sí |  | length 500 | V4.1 A41-018: prueba externa independiente (URL o referencia), si la hubo. |
| `validator_version` | `validatorVersion` | smallint | `number` | no | `1` |  | Version del validador que produjo el veredicto, para poder reprocesar. |
| `file_sha256` | `fileSha256` | char | `string \| null` | sí |  | length 64 | Hash del archivo evaluado o por evaluar. Un resultado solo se aplica si el archivo sigue siendo este: reemplazarlo invalida lo que estaba en curso (C19). |
| `skipped_reason` | `skippedReason` | varchar | `ProcessingSkipReason \| null` | sí |  | length 40 | Por qué no se ejecutaron las fases 1 y 2 (histórica, sin modelo). |
| `reference_version_id` | `referenceVersionId` | uuid | `string \| null` | sí |  |  | Versión del certificado modelo con la que se comparó (D03). |
| `previous_results` | `previousResults` | jsonb | `PreviousValidationResult[]` | no | `() => "'[]'::jsonb"` |  | Resultados y decisiones anteriores, archivados (ver `PreviousValidationResult`). |
| `attempts` | `attempts` | smallint | `number` | no | `0` |  |  |
| `next_attempt_at` | `nextAttemptAt` | timestamptz | `Date` | no | `() => 'now()'` |  | Cuando puede volver a intentarse. |
| `claimed_by` | `claimedBy` | varchar | `string \| null` | sí |  | length 80 | Quien tiene el trabajo reclamado. |
| `started_at` | `startedAt` | timestamptz | `Date \| null` | sí |  |  |  |
| `finished_at` | `finishedAt` | timestamptz | `Date \| null` | sí |  |  |  |
| `error_code` | `errorCode` | varchar | `string \| null` | sí |  | length 80 |  |
| `error_detail` | `errorDetail` | varchar | `string \| null` | sí |  | length 400 |  |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |
| `updated_at` | `updatedAt` | fecha de actualización (automática) | `Date` | no |  | UpdateDateColumn |  |

**Índices y restricciones de tabla:** `@Index('IDX_validation_records_recurso', ['resourceType', 'resourceId'], { unique: true })` · `@Index('IDX_validation_records_cola', ['status', 'nextAttemptAt'])`

## validation_reference_versions

Entidad `ValidationReferenceVersion` · `api/src/entities/validation-reference-version.entity.ts`

> V7.1 D03 · Una versión del certificado modelo de una oportunidad externa.
> 
> El modelo es privado: solo sirve para comparar y nunca se entrega al
> estudiante. Cada cambio deja una versión con su hash, autor, fecha y
> motivo. Las comprobaciones guardan qué versión usaron, así que reemplazar
> el modelo no borra la procedencia de lo ya comprobado.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `activity_id` | `activityId` | uuid | `string` | no |  |  |  |
| `version` | `version` | smallint | `number` | no |  |  |  |
| `stored_file_id` | `storedFileId` | uuid | `string \| null` | sí |  |  | `null` si la versión retira el modelo o si el archivo ya no existe. |
| `file_sha256` | `fileSha256` | char | `string \| null` | sí |  | length 64 |  |
| `file_name` | `fileName` | varchar | `string \| null` | sí |  | length 160 |  |
| `origin` | `origin` | varchar | `ReferenceVersionOrigin` | no |  | length 20 |  |
| `reason` | `reason` | varchar | `string \| null` | sí |  | length 500 |  |
| `created_by` | `createdById` | uuid | `string \| null` | sí |  |  |  |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `activity` | ManyToOne | `Activity` | `{ name: 'activity_id' }` | `{ onDelete: 'CASCADE' }` |  |
| `storedFile` | ManyToOne | `StoredFileRecord` | `{ name: 'stored_file_id' }` | `{ nullable: true, onDelete: 'SET NULL' }` |  |

## verifiable_credentials

Entidad `VerifiableCredential` · `api/src/entities/verifiable-credential.entity.ts`

> Registro verificable (V8 · credenciales verificables).
> 
> Es la versión firmada de un hecho que Afinia ya registra: una participación
> confirmada, un certificado que la institución entregó con su emisor real o
> una constancia histórica. No es un certificado académico (V5 §1.2, ND-01):
> dice lo que el sistema registró, con firma digital, para que un tercero
> pueda comprobarlo sin pedir acceso.
> 
> Lo firmado no cambia nunca. Un trigger de la base rechaza cualquier cambio
> en el código, el documento firmado o su huella; solo la suspensión y la
> revocación se escriben después, y la revocación no se puede deshacer.

| Columna | Propiedad | Tipo SQL | Tipo TS | Nulo | Por omisión | Detalles | Descripción |
|---|---|---|---|---|---|---|---|
| `id` | `id` | uuid | `string` | no |  | PrimaryGeneratedColumn |  |
| `public_code` | `publicCode` | varchar | `string` | no |  | length 20 · @Index('UQ_verifiable_credentials_code', { unique: true }) | Código público para verificar: AF-XXXX-XXXX-XXXX (60 bits aleatorios + control). |
| `source_type` | `sourceType` | varchar | `CredentialSourceType` | no |  | length 30 |  |
| `source_id` | `sourceId` | uuid | `string` | no |  |  |  |
| `student_profile_id` | `studentProfileId` | uuid | `string` | no |  | @Index() |  |
| `activity_id` | `activityId` | uuid | `string \| null` | sí |  |  |  |
| `achievement_name` | `achievementName` | varchar | `string` | no |  | length 300 |  |
| `holder_name` | `holderName` | varchar | `string` | no |  | length 200 |  |
| `issuer_name` | `issuerName` | varchar | `string` | no |  | length 200 | Quién firma: siempre Afinia. |
| `document_issuer` | `documentIssuer` | varchar | `string \| null` | sí |  | length 200 | Emisor real del documento entregado (certificado institucional). |
| `document_sha256` | `documentSha256` | char | `string \| null` | sí |  | length 64 | SHA-256 del archivo entregado, para reconocerlo byte a byte. |
| `occurred_at` | `occurredAt` | timestamptz | `Date \| null` | sí |  |  | Fecha del hecho (la actividad), si se conoce. |
| `issued_at` | `issuedAt` | timestamptz | `Date` | no |  |  |  |
| `credential_json` | `credentialJson` | jsonb | `Record<string, unknown>` | no |  |  | Open Badges 3.0 con prueba Data Integrity `eddsa-jcs-2022`. |
| `credential_jwt` | `credentialJwt` | text | `string` | no |  |  | La misma credencial como VC-JWT (EdDSA). |
| `payload_sha256` | `payloadSha256` | char | `string` | no |  | length 64 | SHA-256 del JSON canónico (JCS) firmado. Queda también en la bitácora. |
| `key_id` | `keyId` | varchar | `string` | no |  | length 40 |  |
| `status_index` | `statusIndex` | int | `number` | no |  | @Index('UQ_verifiable_credentials_status_index', { unique: true }) | Posición en las listas de estado (revocación y suspensión). |
| `recipient_salt` | `recipientSalt` | varchar | `string` | no |  | length 32 | Sal del correo con hash de Open Badges 2.0. |
| `recipient_hash` | `recipientHash` | varchar | `string` | no |  | length 80 |  |
| `suspended_at` | `suspendedAt` | timestamptz | `Date \| null` | sí |  |  |  |
| `suspended_by` | `suspendedBy` | uuid | `string \| null` | sí |  |  |  |
| `suspension_reason` | `suspensionReason` | varchar | `string \| null` | sí |  | length 500 |  |
| `revoked_at` | `revokedAt` | timestamptz | `Date \| null` | sí |  |  |  |
| `revoked_by` | `revokedBy` | uuid | `string \| null` | sí |  |  |  |
| `revocation_reason` | `revocationReason` | varchar | `string \| null` | sí |  | length 500 |  |
| `issued_by` | `issuedBy` | uuid | `string \| null` | sí |  |  |  |
| `created_at` | `createdAt` | fecha de creación (automática) | `Date` | no |  | CreateDateColumn |  |

**Relaciones**

| Propiedad | Tipo | Destino | Unión | Opciones | Descripción |
|---|---|---|---|---|---|
| `studentProfile` | ManyToOne | `StudentProfile` | `{ name: 'student_profile_id' }` | `{ onDelete: 'CASCADE' }` |  |

**Índices y restricciones de tabla:** `@Index('UQ_verifiable_credentials_source', ['sourceType', 'sourceId'], { unique: true })`

