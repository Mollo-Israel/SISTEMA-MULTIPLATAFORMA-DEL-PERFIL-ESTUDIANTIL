# Parte 2 · Contratos de entrada (DTO) y sus validaciones

**112** clases de entrada.

Toda petición pasa por el `ValidationPipe` global (`whitelist`, `forbidNonWhitelisted`, `transform`): una propiedad no declarada aquí se rechaza con 400, y los mensajes se traducen en `api/src/common/validation-messages.ts`. Las reglas son decoradores de `class-validator` y conversiones de `class-transformer`. Validadores propios: `api/src/common/validation.ts`.

## `api/src/access/approval-policies.controller.ts`

### GrantPolicyDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `teacherUserId` | `string` | sí | `@IsUUID('4', { message: 'Docente no válido.' })` |  |
| `module` | `string` | sí | `@IsIn(['RESOURCE', 'GAMIFICATION', 'ACTIVITY'], { message: 'Módulo no válido.' })` |  |
| `justification` | `string` | sí | `@IsString() @MaxLength(500)` |  |

### RevokePolicyDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `reason` | `string` | sí | `@IsString() @MaxLength(500)` |  |

## `api/src/activities/dto/confirm-participation.dto.ts`

### ConfirmParticipationDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `studentProfileId` | `string` | sí | `@IsUUID('4')` |  |
| `status` | `RegistrationStatus` | sí | `@IsEnum(RegistrationStatus) @IsIn([RegistrationStatus.ACCEPTED, RegistrationStatus.REJECTED, RegistrationStatus.CONFIRMED, RegistrationStatus.ABSENT])` | V5 §6: `accepted` admite la solicitud (en una externa: el proveedor lo aceptó); `rejected` no la admite, con motivo; `confirmed` / `absent` registran la asistencia de una interna cuando el evento ya empezó. |
| `reason` | `string` | no | `@ValidateIf((o: ConfirmParticipationDto) => o.status === RegistrationStatus.REJECTED \|\| o.reason !== undefined) @IsString({ message: 'Explica el motivo.' }) @MinLength(5, { message: 'Explica el motivo (al menos 5 caracteres).' }) @MaxLength(300, { message: 'El motivo no puede superar 300 caracteres.' })` | Obligatorio al rechazar: lo ve el estudiante. |

### CorrectParticipationDto

> V4.1 A41-011 (§5): corrección excepcional de Dirección o Administración.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `studentProfileId` | `string` | sí | `@IsUUID('4')` |  |
| `status` | `RegistrationStatus` | sí | `@IsEnum(RegistrationStatus) @IsIn([RegistrationStatus.CONFIRMED, RegistrationStatus.ABSENT, RegistrationStatus.REGISTERED])` |  |
| `reason` | `string` | sí | `@IsString() @MinLength(10, { message: 'Explica el motivo de la corrección (al menos 10 caracteres).' }) @MaxLength(400)` | Obligatorio: queda en la auditoría y lo ve el estudiante. |

## `api/src/activities/dto/create-activity.dto.ts`

### ResponsibleAssignmentDto

> V6 §3.2: semestres de la audiencia que cubre un responsable. Un docente,
> solo dentro de su alcance. Vacío en Dirección, Sociedad o Administración =
> cubre toda la audiencia.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `userId` | `string` | sí | `@IsUUID('4', { message: 'Responsable no válido.' })` |  |
| `semesters` | `number[]` | sí | `@IsArray() @ArrayMaxSize(12) @ArrayUnique({ message: 'No repitas semestres.' }) @Type(() => Number) @IsInt({ each: true, message: 'Semestre no válido.' }) @Min(1, { each: true }) @Max(12, { each: true })` |  |

### SkillContextDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `skillId` | `string` | sí | `@IsUUID('4', { message: 'Habilidad no válida.' })` |  |
| `areaId` | `string` | sí | `@IsUUID('4', { message: 'Área no válida.' })` |  |

### ActivityGamificationRuleDto

> Regla de puntos de la actividad (V2 §31.2): un hecho permitido y sus puntos.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `trigger` | `GamificationTrigger` | sí | `@IsEnum(GamificationTrigger, { message: 'El hecho de la regla no es válido.' })` |  |
| `criterionId` | `string` | no | `@IsOptional() @IsUUID('4', { message: 'El criterio de puntos no es válido.' })` | V4.1 A41-016 (§9.2, A.10): la actividad elige un criterio configurado por Dirección o Administración; los puntos salen del criterio. No hay puntos libres en el formulario. |
| `points` | `number` | no | `@IsOptional() @Type(() => Number) @IsInt({ message: 'Los puntos deben ser un número entero, sin letras ni decimales.' }) @Min(1, { message: 'Una regla da al menos 1 punto.' })` | Compatibilidad: si se envía, tiene que coincidir con los puntos del criterio. |
| `badgeId` | `string` | no | `@IsOptional() @IsUUID('4', { message: 'La insignia no es válida.' })` |  |
| `description` | `string` | no | `@IsOptional() @Transform(cleanText) @IsString() @MaxLength(300, { message: 'La descripción de la regla no puede superar 300 caracteres.' })` |  |

### ResourceLinkDto

> V3.2 §18.2: un enlace de apoyo (guía, material, sitio, patrocinador).

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `label` | `string` | sí | `@Transform(cleanLine) @IsString() @IsNotEmpty({ message: 'Ponle un nombre al enlace.' }) @MaxLength(80, { message: 'El nombre del enlace no puede superar 80 caracteres.' })` |  |
| `url` | `string` | sí | `@Transform(trim) @IsUrl({ protocols: ['https'], require_protocol: true }, { message: 'Cada enlace debe ser una URL https válida.' }) @MaxLength(500, { message: 'El enlace es demasiado largo.' })` |  |

### CreateActivityDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `title` | `string` | sí | `@Transform(cleanLine) @IsString() @IsNotEmpty({ message: 'El título es obligatorio.' }) @MinLength(3, { message: 'El título debe tener al menos 3 caracteres.' }) @MaxLength(160, { message: 'El título no puede superar 160 caracteres.' }) @Matches(/\p{L}/u, { message: 'El título no puede contener solo símbolos.' })` |  |
| `description` | `string` | no | `@IsOptional() @Transform(cleanText) @IsString() @MaxLength(2000, { message: 'La descripción no puede superar 2000 caracteres.' })` |  |
| `type` | `ActivityType` | sí | `@IsEnum(ActivityType)` |  |
| `categoryId` | `string` | sí | `@IsUUID('4', { message: 'Debe seleccionar una categoría del catálogo.' })` |  |
| `modality` | `ActivityModality` | no | `@IsOptional() @IsEnum(ActivityModality)` |  |
| `activityDate` | `string` | no | `@IsOptional() @IsISO8601()` |  |
| `location` | `string` | no | `@IsOptional() @Transform(cleanLine) @IsString() @MaxLength(200, { message: 'La ubicación no puede superar 200 caracteres.' }) @IsPlaceName()` |  |
| `capacity` | `number` | no | `@IsOptional() @IsInt({ message: 'El cupo debe ser un número entero.' }) @Min(1, { message: 'El cupo mínimo es 1.' }) @Max(1000, { message: 'El cupo máximo es 1000.' })` |  |
| `areaId` | `string` | no | `@IsOptional() @IsUUID('4')` |  |
| `areaIds` | `string[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(6, { message: 'Como máximo 6 áreas.' }) @ArrayUnique({ message: 'No repitas áreas.' }) @IsUUID('4', { each: true, message: 'Área no válida.' })` | V3 §12.1 `areas[]`: una oportunidad puede tocar varias áreas. La primera es la principal. |
| `originType` | `ActivityOrigin` | no | `@IsOptional() @IsEnum(ActivityOrigin, { message: 'El origen debe ser interno o externo.' })` | V3 §12: interna (la organiza la carrera) o externa (un proveedor). |
| `outcomePolicy` | `ActivityOutcomePolicy` | no | `@IsOptional() @IsEnum(ActivityOutcomePolicy, { message: 'Política de resultado no válida.' })` | V3 §14: qué genera al terminar. Sustituye a `internalConstancyEnabled` (que se sigue aceptando). |
| `provider` | `string` | no | `@IsOptional() @Transform(cleanLine) @IsString() @MaxLength(160, { message: 'El proveedor es demasiado largo.' })` | V3 §12.1 · Externa: proveedor (obligatorio si es externa). |
| `credentialExpected` | `boolean` | no | `@IsOptional() @IsBoolean()` | V3 §12.1 · Externa: si al terminar se espera una credencial del proveedor. |
| `expectedIssuerDomains` | `string[]` | no | `@IsOptional() @Transform(minusculas) @IsArray() @ArrayMaxSize(10, { message: 'Como máximo 10 dominios.' }) @Matches(DOMINIO_RE, { each: true, message: 'Cada dominio debe tener la forma «proveedor.com».' })` | V3 §12.1 · Dominios oficiales del emisor (para validar la credencial). |
| `expectedKeywords` | `string[]` | no | `@IsOptional() @Transform(trimUniqueArray) @IsArray() @ArrayMaxSize(15, { message: 'Como máximo 15 palabras clave.' }) @IsString({ each: true }) @MaxLength(60, { each: true, message: 'Cada palabra clave es demasiado larga.' })` | V3 §12.1 · Palabras que se esperan en la credencial (nombre del curso…). |
| `responsibleUserId` | `string` | no | `@IsOptional() @IsUUID('4', { message: 'El responsable no es válido.' })` | V3 §6.5, §12.2: responsable de la oportunidad. Obligatorio cuando la crea Administración —que no es emisor académico—; en los demás casos es quien la crea. |
| `responsibleUserIds` | `string[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(5, { message: 'Como máximo 5 responsables.' }) @ArrayUnique({ message: 'No repitas responsables.' }) @IsUUID('4', { each: true, message: 'Responsable no válido.' })` | V3.2 §16–§17: responsables académicos u operativos (1..N). El primero es el principal. Si no se indican, es quien crea (salvo Administración). |
| `responsibleAssignments` | `ResponsibleAssignmentDto[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(5, { message: 'Como máximo 5 responsables.' }) @ValidateNested({ each: true }) @Type(() => ResponsibleAssignmentDto)` | V6 §3.2: qué semestres cubre cada responsable. Opcional: sin ella, un docente queda con la intersección de su alcance y la audiencia. Si se envía, sus responsables son los de `responsibleUserIds` (o los indica ella misma, en ese orden). |
| `contactUserIds` | `string[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(5, { message: 'Como máximo 5 contactos.' }) @ArrayUnique({ message: 'No repitas contactos.' }) @IsUUID('4', { each: true, message: 'Contacto no válido.' })` | V3.2 §16: personas de contacto visibles para el estudiante (0..N). |
| `meetingUrl` | `string | null` | no | `@IsOptional() @Transform(({ value }) => (typeof value === 'string' ? value.trim() \|\| null : value)) @ValidateIf((o: CreateActivityDto) => o.meetingUrl !== null) @IsUrl({ protocols: ['https'], require_protocol: true }, { message: 'El enlace de la reunión debe ser una URL https válida.' }) @MaxLength(500, { message: 'El enlace de la reunión es demasiado largo.' })` | V3.2 §18.1–§18.2: enlace de la reunión (virtual o híbrida). `null` lo quita. |
| `resourceLinks` | `ResourceLinkDto[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(10, { message: 'Como máximo 10 enlaces.' }) @ValidateNested({ each: true }) @Type(() => ResourceLinkDto)` | V3.2 §18.2: enlaces de apoyo (0..N). |
| `imageFileId` | `string | null` | no | `@IsOptional() @ValidateIf((o: CreateActivityDto) => o.imageFileId !== null) @IsUUID('4', { message: 'La imagen no es válida.' })` | V3.2 §18.3: imagen ilustrativa (id de un archivo subido). `null` la quita. |
| `imageFileIds` | `string[]` | no | `@IsOptional() @IsArray({ message: 'Las imágenes deben ser una lista.' }) @ArrayMaxSize(5, { message: 'Puedes agregar hasta 5 imágenes.' }) @ArrayUnique({ message: 'Hay imágenes repetidas.' }) @IsUUID('4', { each: true, message: 'Una de las imágenes no es válida.' })` | V4.1 A41-006: hasta cinco imágenes, en orden; la primera es la portada (también queda en `imageFileId`). `[]` las quita todas. Si no se envía, se respeta `imageFileId` como hasta ahora. |
| `certificateIssuer` | `string` | no | `@IsOptional() @Transform(cleanLine) @IsString() @MaxLength(200, { message: 'El emisor no puede superar 200 caracteres.' })` | V3.2 §28.3: emisor real del certificado institucional. |
| `certificateMode` | `'general' | 'individual' | null` | no | `@IsOptional() @IsIn(['general', 'individual'], { message: 'El certificado es general o individual.' })` | V7.1 D05: GENERAL (un archivo real común, entrega automática al finalizar con la lista cerrada) o INDIVIDUAL (un archivo por estudiante). Solo con certificado institucional. |
| `cancellationReason` | `string` | no | `@IsOptional() @Transform(cleanText) @IsString() @MinLength(10, { message: 'Explica el motivo en al menos 10 caracteres.' }) @MaxLength(500, { message: 'El motivo no puede superar 500 caracteres.' })` | V3.2 §21.6: motivo de la cancelación (obligatorio al cancelar). |
| `tags` | `string[]` | no | `@IsOptional() @Transform(trimUniqueArray) @IsArray() @ArrayMaxSize(15, { message: 'Máximo 15 etiquetas.' }) @ArrayUnique({ message: 'No se permiten etiquetas duplicadas.' }) @IsString({ each: true }) @MaxLength(40, { each: true, message: 'Cada etiqueta es demasiado larga.' })` |  |
| `externalUrl` | `string` | no | `@IsOptional() @Transform(trim) @IsUrl({ protocols: ['http', 'https'], require_protocol: true }, { message: 'El enlace externo debe ser una URL http o https válida.' }) @MaxLength(500, { message: 'El enlace externo es demasiado largo.' })` |  |
| `evidenceRequired` | `boolean` | no | `@IsOptional() @IsBoolean()` |  |
| `status` | `ActivityStatus` | no | `@IsOptional() @IsEnum(ActivityStatus)` |  |
| `endAt` | `string` | no | `@IsOptional() @IsISO8601({}, { message: 'La fecha de fin no es válida.' })` | Fin de la actividad (§22, `end_at`). |
| `semesterScope` | `number[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(8, { message: 'La carrera tiene 8 semestres.' }) @ArrayUnique({ message: 'No repita semestres.' }) @IsInt({ each: true, message: 'Cada semestre debe ser un número.' }) @Min(1, { each: true, message: 'El semestre mínimo es 1.' }) @Max(8, { each: true, message: 'El semestre máximo es 8.' })` | Semestres a los que va dirigida (§22, `semester_scope`). |
| `skillIds` | `string[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(20, { message: 'Máximo 20 habilidades por actividad.' }) @ArrayUnique({ message: 'No repita habilidades.' }) @IsUUID('4', { each: true })` | Habilidades que la actividad trabaja (§22, §73.3). |
| `skillContexts` | `SkillContextDto[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(20) @ValidateNested({ each: true }) @Type(() => SkillContextDto)` |  |
| `registrationMode` | `RegistrationMode` | no | `@IsOptional() @IsEnum(RegistrationMode, { message: 'Modo de inscripción no válido.' })` |  |
| `requirements` | `string` | no | `@IsOptional() @Transform(cleanText) @IsString() @MaxLength(500, { message: 'Los requisitos no pueden superar 500 caracteres.' })` | Requisitos previos (§22, `requirements`). |
| `internalConstancyEnabled` | `boolean` | no | `@IsOptional() @IsBoolean()` | La actividad emite constancias internas (V2 §30). |
| `gamificationRules` | `ActivityGamificationRuleDto[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(3, { message: 'Como máximo 3 reglas por actividad.' }) @ValidateNested({ each: true }) @Type(() => ActivityGamificationRuleDto)` | Puntos propios de la actividad (V2 §31.2); para Docente/Sociedad los revisa Dirección. |

## `api/src/activities/dto/query-activities.dto.ts`

### QueryActivitiesDto

> Filtros de consulta de actividades (RF8).
> 
> El documento pide filtros opcionales por categoria, area, modalidad y fecha.
> Se conservan ademas los filtros por tipo y estado que ya existian y que la
> interfaz movil aprovecha.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `type` | `ActivityType` | no | `@IsOptional() @IsEnum(ActivityType, { message: 'El tipo de actividad no es válido.' })` |  |
| `categoryId` | `string` | no | `@IsOptional() @IsUUID('4', { message: 'La categoría indicada no es válida.' })` |  |
| `status` | `ActivityStatus` | no | `@IsOptional() @IsEnum(ActivityStatus, { message: 'El estado de actividad no es válido.' })` |  |
| `modality` | `ActivityModality` | no | `@IsOptional() @IsEnum(ActivityModality, { message: 'La modalidad no es válida.' })` |  |
| `areaId` | `string` | no | `@IsOptional() @IsUUID('4', { message: 'El área académica indicada no es válida.' })` |  |
| `originType` | `ActivityOrigin` | no | `@IsOptional() @IsEnum(ActivityOrigin, { message: 'El origen debe ser interno o externo.' })` |  |
| `fromDate` | `string` | no | `@IsOptional() @Transform(trim) @IsISO8601({}, { message: 'La fecha desde no es válida.' })` |  |
| `toDate` | `string` | no | `@IsOptional() @Transform(trim) @IsISO8601({}, { message: 'La fecha hasta no es válida.' }) @ValidateIf((o: QueryActivitiesDto) => !!o.fromDate) @IsNotBeforeField('fromDate', { message: 'La fecha hasta no puede ser anterior a la fecha desde.', })` |  |
| `limit` | `number` | no | `@IsOptional() @Type(() => Number) @IsInt({ message: 'El tamaño de página debe ser un número.' }) @Min(1, { message: 'El tamaño de página mínimo es 1.' }) @Max(100, { message: 'El tamaño de página máximo es 100.' })` |  |
| `offset` | `number` | no | `@IsOptional() @Type(() => Number) @IsInt({ message: 'La posición debe ser un número.' }) @Min(0, { message: 'La posición no puede ser negativa.' })` |  |
| `q` | `string` | no | `@IsOptional() @Transform(trim) @IsString() @MaxLength(100, { message: 'La búsqueda admite hasta 100 caracteres.' })` |  |
| `mine` | `'interested' | 'enrolled'` | no | `@IsOptional() @IsIn(['interested', 'enrolled'], { message: 'Filtro propio no válido.' })` |  |
| `responsibleId` | `string` | no | `@IsOptional() @IsUUID('4', { message: 'El responsable indicado no es válido.' })` | V5-02: solo las actividades de las que responde esta persona (con limit). |
| `favorites` | `'true'` | no | `@IsOptional() @IsIn(['true'], { message: 'El filtro de favoritas no es válido.' })` | V5-01: solo mis favoritas (con limit). Un favorito organiza: no recomienda ni suma. |

## `api/src/activities/dto/query-managed-activities.dto.ts`

### QueryManagedActivitiesDto

> Filtros de «Actividades que gestiona». El ciclo de vida (`status`) y la
> revisión (`review`) son dos ejes independientes y nunca se mezclan en un
> mismo selector. Sin filtros, la respuesta es la de siempre.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `type` | `ActivityType` | no | `@IsOptional() @IsEnum(ActivityType, { message: 'El tipo de actividad no es válido.' })` |  |
| `originType` | `ActivityOrigin` | no | `@IsOptional() @IsEnum(ActivityOrigin, { message: 'El origen debe ser interno o externo.' })` |  |
| `status` | `ActivityStatus` | no | `@IsOptional() @IsEnum(ActivityStatus, { message: 'El estado de actividad no es válido.' })` |  |
| `review` | `RevisionDeGestion` | no | `@IsOptional() @IsIn(REVISIONES_DE_GESTION, { message: 'El estado de revisión no es válido.' })` |  |

## `api/src/activities/dto/review-activity.dto.ts`

### ReviewActivityDto

> Decisión de Dirección sobre una actividad enviada (V2 §27.3).

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `decision` | `'approve' | 'observe' | 'reject'` | sí | `@IsIn(['approve', 'observe', 'reject'], { message: 'Elige aprobar, observar o rechazar.' })` |  |
| `comment` | `string` | no | `@ValidateIf((o: ReviewActivityDto) => o.decision !== 'approve' \|\| o.comment !== undefined) @Transform(cleanText) @IsString({ message: 'Escribe la observación para quien la propuso.' }) @MinLength(5, { message: 'Explica la observación en al menos 5 caracteres.' }) @MaxLength(1000, { message: 'La observación no puede superar 1000 caracteres.' })` |  |

### SubmitActivityDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `comment` | `string` | no | `@IsOptional() @Transform(cleanText) @IsString() @MaxLength(1000)` |  |

## `api/src/activities/dto/validation-reference.dto.ts`

### SaveValidationReferenceDto

> Referencia de validación de una oportunidad externa (V3 §17).
> 
> Todos los campos son opcionales y admiten `null` para borrarlos: la
> referencia ayuda, nunca es requisito.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `expectedCourseName` | `string | null` | no | `@IsOptional() @Transform(cleanLine) @IsString() @MaxLength(200, { message: 'El nombre del curso no puede superar 200 caracteres.' })` |  |
| `credentialIdPattern` | `string | null` | no | `@IsOptional() @Transform(cleanLine) @IsString() @MaxLength(80, { message: 'El patrón no puede superar 80 caracteres.' })` | `#` dígito · `@` letra · `*` varios caracteres; el resto, literal. |
| `sampleStoredFileId` | `string | null` | no | `@IsOptional() @IsUUID('4', { message: 'El ejemplo debe identificarse por el id que devolvió la subida.' })` |  |
| `notes` | `string | null` | no | `@IsOptional() @Transform(cleanText) @IsString() @MaxLength(300, { message: 'Las notas no pueden superar 300 caracteres.' })` |  |

### UpdateReferenceModelDto

> V7.1 D03 · «Adjuntar/actualizar certificado modelo» (solo Dirección).
> El archivo lo sube Dirección; el motivo queda en la versión y en la auditoría.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `storedFileId` | `string` | sí | `@IsUUID('4', { message: 'El modelo debe identificarse por el id que devolvió la subida.' })` |  |
| `reason` | `string` | sí | `@Transform(cleanText) @IsString() @MinLength(10, { message: 'Explica el motivo (al menos 10 caracteres).' }) @MaxLength(500, { message: 'El motivo no puede superar 500 caracteres.' })` |  |

## `api/src/ai/dto/ai-suggestion.dto.ts`

### AiSuggestionDto

> Pedido de una sugerencia (V2 §43.2). Cada tarea usa solo sus campos.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `task` | `AiTaskType` | sí | `@IsEnum(AiTaskType, { message: 'Tarea de IA no válida.' })` |  |
| `text` | `string` | no | `@IsOptional() @IsString() @MaxLength(20000)` | TAG_SUGGESTION: título y descripción de la actividad o nombre de la habilidad. CV_TEXT_ASSIST: el texto. |
| `target` | `'activity' | 'skill'` | no | `@IsOptional() @IsIn(['activity', 'skill'])` | TAG_SUGGESTION: sobre qué se sugiere. |
| `projectId` | `string` | no | `@IsOptional() @IsUUID('4', { message: 'Proyecto no válido.' })` | EVIDENCE_SUMMARY e INCONSISTENCY_EXPLANATION. |
| `mode` | `CvAssistMode` | no | `@IsOptional() @IsEnum(CvAssistMode)` |  |

## `api/src/auth/dto/login.dto.ts`

### LoginDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `email` | `string` | sí | `@Transform(trimLower) @IsEmail({}, { message: 'El correo no tiene un formato válido.' })` |  |
| `password` | `string` | sí | `@IsString() @MinLength(6, { message: 'La contraseña es obligatoria.' })` |  |

## `api/src/auth/dto/refresh.dto.ts`

### RefreshDto

> Canje o revocación de una sesión (especificación §14).

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `refreshToken` | `string` | no | `@IsOptional() @IsString() @MinLength(16, { message: 'El token de sesión no es válido.' }) @MaxLength(200)` |  |

## `api/src/catalogs/dto/activity-category.dto.ts`

### CreateActivityCategoryDto

> Alta de una categoria de actividad (RF4).
> El administrador la gestiona igual que las areas academicas y las habilidades.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `code` | `string` | sí | `@Transform(cleanLine) @IsString() @IsNotEmpty({ message: 'El código es obligatorio.' }) @MinLength(3, { message: 'El código debe tener al menos 3 caracteres.' }) @MaxLength(60, { message: 'El código no puede superar 60 caracteres.' }) @Matches(/^[a-z0-9_]+$/, { message: 'El código solo admite minúsculas, números y guion bajo.', })` |  |
| `name` | `string` | sí | `@Transform(cleanLine) @IsString() @IsNotEmpty({ message: 'El nombre es obligatorio.' }) @MinLength(3, { message: 'El nombre debe tener al menos 3 caracteres.' }) @MaxLength(120, { message: 'El nombre no puede superar 120 caracteres.' }) @IsCatalogName()` |  |
| `description` | `string` | no | `@IsOptional() @Transform(cleanText) @IsString() @MaxLength(255, { message: 'La descripción no puede superar 255 caracteres.' })` |  |
| `appliesTo` | `ActivityType` | no | `@IsOptional() @IsEnum(ActivityType, { message: 'El tipo de actividad no es válido.' })` |  |
| `isActive` | `boolean` | no | `@IsOptional() @IsBoolean()` |  |

## `api/src/catalogs/dto/create-academic-area.dto.ts`

### CreateAcademicAreaDto

> Alta de un área académica.
> 
> Obligatorios: el nombre y al menos una etiqueta. V3.2 §10: las etiquetas son
> metadata que describe el área y ayuda a sugerirla al clasificar habilidades
> nuevas; no suman puntaje ni afinidad (la afinidad sale del contexto
> explícito de cada experiencia, §11.5). La descripción es opcional.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `name` | `string` | sí | `@Transform(cleanLine) @IsString({ message: 'El nombre del área es obligatorio.' }) @IsNotEmpty({ message: 'El nombre del área es obligatorio.' }) @MinLength(3, { message: 'El nombre debe tener al menos 3 caracteres.' }) @MaxLength(120, { message: 'El nombre no puede superar 120 caracteres.' }) @IsCatalogName()` |  |
| `code` | `string` | no | `@IsOptional() @Transform(trimLower) @IsString() @Matches(CODE_RE, { message: CODE_MSG })` |  |
| `description` | `string` | no | `@IsOptional() @Transform(cleanText) @IsString() @MaxLength(255, { message: 'La descripción no puede superar 255 caracteres.' })` |  |
| `tags` | `string[]` | sí | `@Transform(lowerTags) @IsArray({ message: 'Añada al menos una etiqueta.' }) @ArrayMinSize(1, { message: 'Añada al menos una etiqueta: son las palabras que describen el área y ayudan a sugerirla.', }) @ArrayMaxSize(20, { message: 'Máximo 20 etiquetas.' }) @ArrayUnique({ message: 'No se permiten etiquetas duplicadas.' }) @IsTagList()` |  |

## `api/src/catalogs/dto/create-skill.dto.ts`

### CreateSkillDto

> Alta de una habilidad o tecnología.
> 
> El área es obligatoria: es la que recibe el puntaje de la habilidad en el
> motor (§21). Una habilidad sin área existe en el catálogo pero no cuenta
> para nada, y quien la declara no lo sabe.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `name` | `string` | sí | `@Transform(cleanLine) @IsString({ message: 'El nombre de la habilidad es obligatorio.' }) @IsNotEmpty({ message: 'El nombre de la habilidad es obligatorio.' }) @MaxLength(120, { message: 'El nombre no puede superar 120 caracteres.' }) @IsSkillName()` |  |
| `code` | `string` | no | `@IsOptional() @Transform(trimLower) @IsString() @Matches(CODE_RE, { message: CODE_MSG })` |  |
| `academicAreaId` | `string` | sí | `@IsUUID('4', { message: 'Elija el área académica de la habilidad.' })` |  |
| `aliases` | `string[]` | no | `@IsOptional() @IsArray({ message: 'Los alias deben ser una lista.' }) @ArrayMaxSize(10, { message: 'Como máximo 10 alias.' }) @Transform(({ value }) => (Array.isArray(value) ? value.map((v) => String(v).trim().replace(/\s+/g, ' ')).filter(Boolean) : value)) @Matches(SKILL_NAME_RE, { each: true, message: 'Cada alias debe ser un nombre de tecnología válido (p. ej. «ReactJS», «C#»).' }) @MaxLength(120, { each: true, message: 'Cada alias puede tener como máximo 120 caracteres.' })` |  |
| `secondaryAreaIds` | `string[]` | no | `@IsOptional() @IsArray({ message: 'Las áreas secundarias deben ser una lista.' }) @ArrayMaxSize(5, { message: 'Como máximo 5 áreas secundarias.' }) @IsUUID('4', { each: true, message: 'Cada área secundaria debe ser un área del catálogo.' })` |  |
| `overrideReason` | `string` | no | `@IsOptional() @Transform(cleanLine) @IsString() @MinLength(10, { message: 'Explica el motivo en al menos 10 caracteres.' }) @MaxLength(300, { message: 'El motivo no puede superar 300 caracteres.' })` |  |

## `api/src/catalogs/dto/gamification-criterion.dto.ts`

### CreateGamificationCriterionDto

> Alta de un criterio de gamificación (RF4).
> 
> El criterio decide cuántos puntos da un hecho: el motor de gamificación los
> lee al reconocer cada hecho. Los puntos nunca alimentan la afinidad (§66).

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `code` | `string` | sí | `@Transform(cleanLine) @IsString() @IsNotEmpty({ message: 'El código es obligatorio.' }) @MinLength(3, { message: 'El código debe tener al menos 3 caracteres.' }) @MaxLength(60, { message: 'El código no puede superar 60 caracteres.' }) @Matches(/^[a-z0-9_]+$/, { message: 'El código solo admite minúsculas, números y guion bajo.', })` |  |
| `name` | `string` | sí | `@Transform(cleanLine) @IsString() @IsNotEmpty({ message: 'El nombre es obligatorio.' }) @MinLength(3, { message: 'El nombre debe tener al menos 3 caracteres.' }) @MaxLength(120, { message: 'El nombre no puede superar 120 caracteres.' }) @IsCatalogName()` |  |
| `description` | `string` | no | `@IsOptional() @Transform(cleanText) @IsString() @MaxLength(300, { message: 'La descripción no puede superar 300 caracteres.' })` |  |
| `trigger` | `GamificationTrigger` | sí | `@IsEnum(GamificationTrigger, { message: 'El hecho que otorga el criterio no es válido.' })` |  |
| `points` | `number` | sí | `@IsInt({ message: 'Los puntos deben ser un número entero, sin letras ni decimales.' }) @Min(1, { message: 'Un criterio debe otorgar al menos 1 punto.' }) @Max(1000, { message: 'El máximo es 1000 puntos.' })` |  |
| `academicAreaId` | `string` | no | `@IsOptional() @IsUUID('4')` |  |
| `isActive` | `boolean` | no | `@IsOptional() @IsBoolean()` |  |
| `isBonus` | `boolean` | no | `@IsOptional() @IsBoolean()` | V4.1 A41-016: extra de temporada (suma además de los puntos del hecho). |
| `validFrom` | `string` | no | `@IsOptional() @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'La fecha de inicio debe tener el formato AAAA-MM-DD.' })` |  |
| `validUntil` | `string` | no | `@IsOptional() @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'La fecha de fin debe tener el formato AAAA-MM-DD.' })` |  |

## `api/src/catalogs/dto/learning-resource.dto.ts`

### CreateLearningResourceDto

> Alta de un recurso en el catalogo controlado (§61).
> 
> `url` solo admite http y https. Un catalogo que aceptara `javascript:` o
> `file:` seria una forma elegante de servir enlaces peligrosos desde una
> pantalla en la que el estudiante confia.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `title` | `string` | sí | `@Transform(limpiar) @IsString() @IsNotEmpty({ message: 'El título es obligatorio.' }) @MaxLength(200, { message: 'El título no puede superar 200 caracteres.' }) @IsMeaningfulText('El título')` |  |
| `provider` | `string` | sí | `@Transform(limpiar) @IsString() @IsNotEmpty({ message: 'Indique quién publica el recurso.' }) @MaxLength(160, { message: 'El proveedor no puede superar 160 caracteres.' }) @IsMeaningfulText('Quién publica')` |  |
| `url` | `string` | no | `@IsOptional() @IsUrl({ protocols: ['http', 'https'], require_protocol: true }, { message: 'El enlace debe ser una URL http o https válida.' }) @MaxLength(500, { message: 'El enlace no puede superar 500 caracteres.' })` | V5-13: enlace o archivo; al menos uno de los dos (lo exige el servicio). |
| `fileId` | `string | null` | no | `@IsOptional() @ValidateIf((o: { fileId?: string \| null }) => o.fileId !== null) @IsUUID('4', { message: 'El archivo no es válido.' })` | V5-13: archivo subido (PDF o imagen, hasta 10 MB). Para video, usa un enlace. |
| `description` | `string` | no | `@IsOptional() @Transform(limpiar) @IsString() @MaxLength(500, { message: 'La descripción no puede superar 500 caracteres.' })` |  |
| `academicAreaId` | `string` | sí | `@IsUUID('4', { message: 'Seleccione un área académica del catálogo.' })` |  |
| `resourceType` | `LearningResourceType` | sí | `@IsEnum(LearningResourceType, { message: 'Tipo de recurso no válido.' })` |  |
| `skillIds` | `string[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(20, { message: 'Máximo 20 habilidades por recurso.' }) @ArrayUnique({ message: 'No repita habilidades.' }) @IsUUID('4', { each: true })` | §61: `skills[]`. Es lo que permite recomendarlo por habilidad y no solo por área. |
| `areaIds` | `string[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(6, { message: 'Como máximo 6 áreas.' }) @IsUUID('4', { each: true, message: 'Área no válida.' })` | V3.2 §35: áreas del recurso (la primera es la principal). |
| `imageFileId` | `string | null` | no | `@IsOptional() @ValidateIf((o: { imageFileId?: string \| null }) => o.imageFileId !== null) @IsUUID('4', { message: 'La imagen no es válida.' })` | V3.2 §35: imagen opcional (id de un archivo subido). `null` la quita. |
| `criterionId` | `string | null` | no | `@IsOptional() @ValidateIf((o: { criterionId?: string \| null }) => o.criterionId !== null) @IsUUID('4', { message: 'El criterio no es válido.' })` | V5 §8.3: criterio opcional de «recurso completado». `null` lo quita. |
| `semesterScope` | `number[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(10) @IsInt({ each: true, message: 'Semestre no válido.' }) @Min(1, { each: true }) @Max(10, { each: true })` | V4.1 A41-014: semestres a los que va dirigido (vacío = toda la carrera; un docente, los suyos). |

### UpdateLearningResourceDto

> Edicion de un recurso.
> 
> Todo es opcional salvo que no hay borrado: retirar un recurso es ponerlo en
> `inactive`, porque §61 pide conservarlo historicamente.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `title` | `string` | no | `@IsOptional() @Transform(limpiar) @IsString() @IsNotEmpty({ message: 'El título no puede quedar vacío.' }) @MaxLength(200) @IsMeaningfulText('El título')` |  |
| `provider` | `string` | no | `@IsOptional() @Transform(limpiar) @IsString() @IsNotEmpty({ message: 'El proveedor no puede quedar vacío.' }) @MaxLength(160) @IsMeaningfulText('Quién publica')` |  |
| `url` | `string | null` | no | `@IsOptional() @ValidateIf((o: { url?: string \| null }) => o.url !== null) @IsUrl({ protocols: ['http', 'https'], require_protocol: true }, { message: 'El enlace debe ser una URL http o https válida.' }) @MaxLength(500)` | V5-13: null quita el enlace (si queda un archivo). |
| `fileId` | `string | null` | no | `@IsOptional() @ValidateIf((o: { fileId?: string \| null }) => o.fileId !== null) @IsUUID('4', { message: 'El archivo no es válido.' })` | V5-13: null quita el archivo (si queda un enlace). |
| `description` | `string` | no | `@IsOptional() @Transform(limpiar) @IsString() @MaxLength(500)` |  |
| `academicAreaId` | `string` | no | `@IsOptional() @IsUUID('4')` |  |
| `resourceType` | `LearningResourceType` | no | `@IsOptional() @IsEnum(LearningResourceType, { message: 'Tipo de recurso no válido.' })` |  |
| `status` | `LearningResourceStatus` | no | `@IsOptional() @IsEnum(LearningResourceStatus, { message: 'Estado no válido.' })` |  |
| `skillIds` | `string[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(20, { message: 'Máximo 20 habilidades por recurso.' }) @ArrayUnique({ message: 'No repita habilidades.' }) @IsUUID('4', { each: true })` |  |
| `areaIds` | `string[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(6, { message: 'Como máximo 6 áreas.' }) @IsUUID('4', { each: true, message: 'Área no válida.' })` | V3.2 §35: áreas del recurso (la primera es la principal). |
| `imageFileId` | `string | null` | no | `@IsOptional() @ValidateIf((o: { imageFileId?: string \| null }) => o.imageFileId !== null) @IsUUID('4', { message: 'La imagen no es válida.' })` | V3.2 §35: imagen opcional (id de un archivo subido). `null` la quita. |
| `criterionId` | `string | null` | no | `@IsOptional() @ValidateIf((o: { criterionId?: string \| null }) => o.criterionId !== null) @IsUUID('4', { message: 'El criterio no es válido.' })` | V5 §8.3: criterio opcional de «recurso completado». `null` lo quita. |
| `semesterScope` | `number[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(10) @IsInt({ each: true, message: 'Semestre no válido.' }) @Min(1, { each: true }) @Max(10, { each: true })` | V5-6 (§8.2): semestres a los que va dirigido; vacío = toda la carrera. |

### ReviewLearningResourceDto

> V4.1 A41-014 (§7, §9.4): decisión de Dirección sobre la propuesta de un docente.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `decision` | `'approve' | 'observe' | 'reject'` | sí | `@IsIn(['approve', 'observe', 'reject'], { message: 'Decisión no válida.' })` |  |
| `comment` | `string` | no | `@IsOptional() @Transform(limpiar) @IsString() @MaxLength(500)` |  |

## `api/src/catalogs/dto/update-academic-area.dto.ts`

### UpdateAcademicAreaDto extends PartialType(CreateAcademicAreaDto)

> Edición parcial de un área.
> 
> Si se envían etiquetas, siguen haciendo falta al menos una: vaciarlas
> dejaría el área invisible para el motor.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `isActive` | `boolean` | no | `@IsOptional() @IsBoolean()` |  |

## `api/src/catalogs/dto/update-skill.dto.ts`

### UpdateSkillDto

> Edición parcial de una habilidad.
> 
> Se declara a mano en lugar de derivarla del alta: con un `PartialType`, el
> área aceptaría `null` y una edición podría dejar la habilidad sin área, que
> es justo lo que el alta ya no permite.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `name` | `string` | no | `@IsOptional() @Transform(cleanLine) @IsString() @IsNotEmpty({ message: 'El nombre de la habilidad no puede quedar vacío.' }) @MaxLength(120, { message: 'El nombre no puede superar 120 caracteres.' }) @IsSkillName()` |  |
| `code` | `string` | no | `@IsOptional() @Transform(trimLower) @IsString() @Matches(CODE_RE, { message: CODE_MSG })` |  |
| `academicAreaId` | `string` | no | `@ValidateIf((o: UpdateSkillDto) => o.academicAreaId !== undefined) @IsUUID('4', { message: 'Elija el área académica de la habilidad.' })` |  |
| `isActive` | `boolean` | no | `@IsOptional() @IsBoolean()` |  |
| `aliases` | `string[]` | no | `@IsOptional() @IsArray({ message: 'Los alias deben ser una lista.' }) @ArrayMaxSize(10, { message: 'Como máximo 10 alias.' }) @Transform(({ value }) => (Array.isArray(value) ? value.map((v) => String(v).trim().replace(/\s+/g, ' ')).filter(Boolean) : value)) @Matches(SKILL_NAME_RE, { each: true, message: 'Cada alias debe ser un nombre de tecnología válido (p. ej. «ReactJS», «C#»).' }) @MaxLength(120, { each: true, message: 'Cada alias puede tener como máximo 120 caracteres.' })` |  |
| `secondaryAreaIds` | `string[]` | no | `@IsOptional() @IsArray({ message: 'Las áreas secundarias deben ser una lista.' }) @ArrayMaxSize(5, { message: 'Como máximo 5 áreas secundarias.' }) @IsUUID('4', { each: true, message: 'Cada área secundaria debe ser un área del catálogo.' })` |  |
| `overrideReason` | `string` | no | `@IsOptional() @Transform(cleanLine) @IsString() @MinLength(10, { message: 'Explica el motivo en al menos 10 caracteres.' }) @MaxLength(300, { message: 'El motivo no puede superar 300 caracteres.' })` |  |

## `api/src/certificates/dto/create-external-certificate.dto.ts`

### CreateExternalCertificateDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `certificateName` | `string` | no | `@ValidateIf((o: CreateExternalCertificateDto) => !o.activityId) @Transform(cleanLine) @IsString() @IsNotEmpty({ message: 'El nombre del certificado es obligatorio.' }) @MinLength(3, { message: 'El nombre debe tener al menos 3 caracteres.' }) @MaxLength(200, { message: 'El nombre no puede superar 200 caracteres.' })` | Obligatorio en una histórica. En una vinculada (V7.1 §5.2) el nombre lo pone el servidor a partir de la oportunidad, y lo que venga aquí se ignora. |
| `issuer` | `string` | no | `@ValidateIf((o: CreateExternalCertificateDto) => !o.activityId \|\| (o.issuer !== undefined && o.issuer !== null)) @Transform(cleanLine) @IsString() @IsNotEmpty({ message: 'La entidad emisora es obligatoria.' }) @MinLength(2, { message: 'La entidad emisora debe tener al menos 2 caracteres.' }) @MaxLength(160, { message: 'La entidad emisora no puede superar 160 caracteres.' })` | Obligatorio en una histórica. En una vinculada se usa el proveedor de la oportunidad; solo si la oportunidad no lo define, lo escribe el estudiante. |
| `certificateUrl` | `string` | no | `@IsOptional() @Transform(trim) @IsUrl({ protocols: ['http', 'https'], require_protocol: true }, { message: 'El enlace del certificado debe ser una URL http o https válida.' }) @MaxLength(500)` | Enlace de verificación del emisor (§30). |
| `credentialId` | `string` | no | `@IsOptional() @Transform(cleanLine) @IsString() @MaxLength(80, { message: 'El identificador de credencial es demasiado largo.' }) @Matches(/^[A-Za-z0-9._/-]+$/, { message: 'El identificador de credencial solo admite letras, números, punto, guion y barra.', })` | Identificador que el emisor imprime en el documento (§30). |
| `issueDate` | `string` | no | `@IsOptional() @IsDateString({}, { message: 'La fecha de emisión no es válida.' }) @IsNotFutureDate({ message: 'La fecha de emisión no puede ser futura.' })` |  |
| `description` | `string` | no | `@IsOptional() @Transform(cleanText) @IsString() @MaxLength(300, { message: 'La descripción no puede superar 300 caracteres.' })` |  |
| `academicAreaId` | `string` | no | `@IsOptional() @IsUUID('4')` |  |
| `storedFileId` | `string` | no | `@IsOptional() @IsUUID('4', { message: 'El archivo debe identificarse por el id que devolvió la subida.' })` | Archivo del certificado, por su identificador (§27). |
| `activityId` | `string` | no | `@IsOptional() @IsUUID('4', { message: 'Elige una oportunidad de la lista.' })` | V3 §15: oportunidad de la que viene la credencial. Solo una en la que el estudiante fue aceptado (externa) o confirmado (interna con credencial de un tercero) y que ya terminó. Sin ella, la credencial es histórica (§16). |
| `skillIds` | `string[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(15, { message: 'Como máximo 15 tecnologías por certificado.' }) @ArrayUnique({ message: 'No repitas tecnologías.' }) @IsUUID('4', { each: true, message: 'Elige tecnologías del catálogo.' })` | V2 §41: tecnologías del catálogo que el certificado acredita. |
| `areaIds` | `string[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(6, { message: 'Como máximo 6 áreas.' }) @ArrayUnique({ message: 'No repitas áreas.' }) @IsUUID('4', { each: true, message: 'Área no válida.' })` | V3.2 §33: áreas de la credencial (la primera es la principal). Cuando se envían, las tecnologías tienen que pertenecer a ellas. |
| `skillContexts` | `SkillContextDto[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(15) @ValidateNested({ each: true }) @Type(() => SkillContextDto)` | V3.2 §11.4: área en la que se acredita cada tecnología. |

## `api/src/collaboration/collaboration.controller.ts`

### SetPhotoDto

> V6 §8.3: la foto es un archivo que el estudiante ya subió (POST /uploads).

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `fileId` | `string` | sí | `@IsUUID('4', { message: 'Archivo no válido.' })` |  |

## `api/src/collaboration/dto/collaboration.dto.ts`

### CreateContactRequestDto

> Solicitud de contacto (§45). Se identifica al destinatario por su slug.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `slug` | `string` | sí | `@IsString() @Matches(/^[23456789bcdfghjkmnpqrstvwxyz]{6,24}$/, { message: 'El identificador del perfil no es válido.', })` |  |
| `message` | `string` | no | `@IsOptional() @Transform(limpiar) @IsString() @MaxLength(300, { message: 'La presentación no puede superar 300 caracteres.' })` |  |
| `source` | `ContactSource` | no | `@IsOptional() @IsEnum(ContactSource, { message: 'Origen de contacto no válido.' })` |  |

### DecideContactRequestDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `decision` | `'accept' | 'reject'` | sí | `@IsIn(['accept', 'reject'], { message: 'La decisión debe ser accept o reject.' })` |  |

### CreateTeamNeedDto

> Necesidad de equipo (§46).

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `purpose` | `string` | sí | `@Transform(limpiar) @IsString() @IsNotEmpty({ message: 'Indique para qué busca integrantes.' }) @MaxLength(300, { message: 'El objetivo no puede superar 300 caracteres.' })` |  |
| `description` | `string` | no | `@IsOptional() @Transform(limpiar) @IsString() @MaxLength(1000, { message: 'La descripción no puede superar 1000 caracteres.' })` |  |
| `projectId` | `string` | no | `@IsOptional() @IsUUID('4')` |  |
| `activityId` | `string` | no | `@IsOptional() @IsUUID('4')` |  |
| `maxMembers` | `number` | no | `@IsOptional() @IsInt({ message: 'El máximo de integrantes debe ser un número.' }) @Min(2, { message: 'Un equipo tiene al menos 2 integrantes.' }) @Max(20, { message: 'Un equipo no puede superar 20 integrantes.' })` |  |
| `availabilityRequirement` | `AvailabilityRequirement` | no | `@IsOptional() @IsEnum(AvailabilityRequirement, { message: 'Requisito de disponibilidad no válido.' })` |  |
| `requiredSkillIds` | `string[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(15, { message: 'Máximo 15 habilidades por necesidad.' }) @ArrayUnique({ message: 'No repita habilidades.' }) @IsUUID('4', { each: true })` | §46, `required_skills[]`. Es lo que falta, no lo que el equipo ya tiene. |
| `preferredAreaIds` | `string[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(8, { message: 'Máximo 8 áreas por necesidad.' }) @ArrayUnique({ message: 'No repita áreas.' }) @IsUUID('4', { each: true })` | §46, `preferred_areas[]`. |
| `targetSemesters` | `number[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(12) @ArrayUnique({ message: 'No repita semestres.' }) @IsInt({ each: true, message: 'Cada semestre debe ser un número.' }) @Min(1, { each: true, message: 'El semestre mínimo es 1.' }) @Max(12, { each: true, message: 'El semestre máximo es 12.' })` | V3 §55: semestres objetivo. Vacío = cualquiera. |

### UpdateTeamNeedDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `purpose` | `string` | no | `@IsOptional() @Transform(limpiar) @IsString() @IsNotEmpty({ message: 'El objetivo no puede quedar vacío.' }) @MaxLength(300)` |  |
| `description` | `string` | no | `@IsOptional() @Transform(limpiar) @IsString() @MaxLength(1000)` |  |
| `maxMembers` | `number` | no | `@IsOptional() @IsInt() @Min(2) @Max(20)` |  |
| `availabilityRequirement` | `AvailabilityRequirement` | no | `@IsOptional() @IsEnum(AvailabilityRequirement)` |  |
| `status` | `TeamNeedStatus` | no | `@IsOptional() @IsEnum(TeamNeedStatus, { message: 'Estado de necesidad no válido.' })` |  |
| `requiredSkillIds` | `string[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(15) @ArrayUnique() @IsUUID('4', { each: true })` |  |
| `preferredAreaIds` | `string[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(8) @ArrayUnique() @IsUUID('4', { each: true })` |  |
| `targetSemesters` | `number[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(12) @ArrayUnique({ message: 'No repita semestres.' }) @IsInt({ each: true, message: 'Cada semestre debe ser un número.' }) @Min(1, { each: true, message: 'El semestre mínimo es 1.' }) @Max(12, { each: true, message: 'El semestre máximo es 12.' })` | V3 §55: semestres objetivo. Vacío = cualquiera. |

### ApplyToTeamNeedDto

> V3 §55: postular a una necesidad, con una presentación breve opcional.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `message` | `string` | no | `@IsOptional() @Transform(limpiar) @IsString() @MaxLength(300, { message: 'La presentación no puede superar 300 caracteres.' })` |  |

### DecideTeamApplicationDto

> V3 §55: aceptar, o rechazar con un motivo predefinido y comentario breve.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `decision` | `'accept' | 'reject'` | sí | `@IsIn(['accept', 'reject'], { message: 'La decisión debe ser accept o reject.' })` |  |
| `reason` | `TeamApplicationRejectionReason` | no | `@IsOptional() @IsIn(TEAM_APPLICATION_REJECTION_REASONS.map((r) => r.code), { message: 'Motivo no válido.' })` |  |
| `comment` | `string` | no | `@IsOptional() @Transform(limpiar) @IsString() @MaxLength(200, { message: 'El comentario no puede superar 200 caracteres.' })` |  |

### CreateTeamDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `name` | `string` | sí | `@Transform(limpiar) @IsString() @IsNotEmpty({ message: 'El equipo necesita un nombre.' }) @MaxLength(160, { message: 'El nombre no puede superar 160 caracteres.' })` |  |

### InviteToTeamDto

> §47: invitar es un acto de una persona, nunca del motor.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `invitedProfileId` | `string` | sí | `@IsUUID('4', { message: 'Seleccione a un estudiante.' })` |  |
| `message` | `string` | no | `@IsOptional() @Transform(limpiar) @IsString() @MaxLength(300, { message: 'El mensaje no puede superar 300 caracteres.' })` |  |

### DecideTeamInvitationDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `decision` | `'accept' | 'decline'` | sí | `@IsIn(['accept', 'decline'], { message: 'La decisión debe ser accept o decline.' })` |  |

### ContactChannelDto

> Un canal de contacto (V2 §59). El formato lo valida el servicio por canal.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `channel` | `ContactChannelType` | sí | `@IsEnum(ContactChannelType, { message: 'Canal no válido.' })` |  |
| `value` | `string` | sí | `@IsString() @MaxLength(300)` |  |
| `isPublic` | `boolean` | no | `@IsOptional() @IsBoolean()` |  |

### SaveContactChannelsDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `channels` | `ContactChannelDto[]` | sí | `@IsArray() @ArrayMaxSize(5) @ValidateNested({ each: true }) @Type(() => ContactChannelDto)` |  |

### ContactNoteDto

> Nota personal sobre un contacto (V2 §56).

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `alias` | `string | null` | no | `@IsOptional() @Transform(limpiar) @IsString() @MaxLength(CONTACT_ALIAS_MAX, { message: 'El alias no puede superar ${CONTACT_ALIAS_MAX} caracteres.' })` |  |
| `context` | `string | null` | no | `@IsOptional() @Transform(limpiar) @IsString() @MaxLength(CONTACT_CONTEXT_MAX, { message: 'El contexto no puede superar ${CONTACT_CONTEXT_MAX} caracteres.' })` |  |
| `preferredChannel` | `ContactChannelType | null` | no | `@IsOptional() @IsEnum(ContactChannelType, { message: 'Canal no válido.' })` |  |

## `api/src/constancies/dto/create-internal-constancy.dto.ts`

### CreateInternalConstancyDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `profileId` | `string` | sí | `@IsUUID('4', { message: 'Estudiante inválido.' })` |  |
| `activityId` | `string` | sí | `@IsUUID('4', { message: 'Actividad inválida.' })` |  |
| `description` | `string` | sí | `@Transform(cleanText) @IsString() @IsNotEmpty({ message: 'La descripción es obligatoria.' }) @MinLength(5, { message: 'La descripción debe tener al menos 5 caracteres.' }) @MaxLength(300, { message: 'La descripción no puede superar 300 caracteres.' })` |  |
| `status` | `ConstancyStatus` | no | `@IsOptional() @IsEnum(ConstancyStatus)` |  |

### DeliverInstitutionCertificateDto

> V3.2 §28.3: entrega del certificado institucional a confirmados.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `profileIds` | `string[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(500) @IsUUID('4', { each: true })` | En el modo GENERAL no hace falta: se entrega a todos los confirmados (V7.1 D05). |
| `storedFileId` | `string | null` | no | `@IsOptional() @ValidateIf((o: DeliverInstitutionCertificateDto) => o.storedFileId !== null) @IsUUID('4', { message: 'El archivo no es válido.' })` |  |
| `certificateCode` | `string | null` | no | `@IsOptional() @ValidateIf((o: DeliverInstitutionCertificateDto) => o.certificateCode !== null) @IsString() @MaxLength(80, { message: 'El código no puede superar 80 caracteres.' })` |  |
| `replaceReason` | `string` | no | `@IsOptional() @IsString() @MinLength(10, { message: 'Explica el motivo del reemplazo (al menos 10 caracteres).' }) @MaxLength(300)` | V7.1 §6.3: reemplazar un certificado ya entregado es excepcional. Exige motivo; la versión anterior queda en el historial. |

### GeneralCertificateFileDto

> V7.1 D05: archivo real común del certificado GENERAL.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `storedFileId` | `string` | sí | `@IsUUID('4', { message: 'El archivo no es válido.' })` |  |

## `api/src/evidences/dto/create-evidence.dto.ts`

### CreateEvidenceDto

> Alta de una evidencia academica (RF11, §27).
> 
> Una evidencia es un enlace o un archivo previamente subido a POST /uploads.
> 
> El archivo se nombra por su identificador, no por su URL. Antes se
> enviaban `fileUrl`, `fileName`, `mimeType` y `fileSize` tal cual los
> devolvia la subida, y nada comprobaba su procedencia: bastaba con enviar
> la URL de otra persona para adjuntar su archivo a una evidencia propia y,
> como la autorizacion de descarga se resuelve mirando de quien es la
> evidencia, quedar autorizado a leerlo. §27 advierte exactamente de ese
> patron.
> 
> Ahora el servidor resuelve los metadatos a partir del identificador, que
> ademas tiene dueno.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `evidenceType` | `EvidenceType` | sí | `@IsEnum(EvidenceType, { message: 'Tipo de evidencia inválido.' })` |  |
| `description` | `string` | no | `@IsOptional() @Transform(cleanText) @IsString() @MaxLength(300, { message: 'La descripción no puede superar 300 caracteres.' })` |  |
| `externalUrl` | `string` | no | `@IsOptional() @Transform(trim) @IsUrl({ protocols: ['http', 'https'], require_protocol: true }, { message: 'El enlace debe ser una URL http o https válida.' }) @MaxLength(500, { message: 'El enlace es demasiado largo.' })` |  |
| `storedFileId` | `string` | no | `@IsOptional() @IsUUID('4', { message: 'El archivo debe identificarse por el id que devolvió la subida.' })` |  |
| `projectId` | `string` | no | `@IsOptional() @IsUUID('4')` |  |
| `activityId` | `string` | no | `@IsOptional() @IsUUID('4')` |  |
| `academicAreaId` | `string` | no | `@IsOptional() @IsUUID('4')` |  |

## `api/src/gamification/gamification-extras.controller.ts`

### ChallengeDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `title` | `string` | sí | `@Transform(cleanLine) @IsString({ message: 'Escriba el nombre del reto.' }) @MinLength(3, { message: 'El nombre debe tener al menos 3 caracteres.' }) @MaxLength(120, { message: 'El nombre no puede superar 120 caracteres.' }) @IsCatalogName()` |  |
| `description` | `string` | no | `@IsOptional() @Transform(cleanText) @IsString() @MaxLength(400, { message: 'La descripción no puede superar 400 caracteres.' })` |  |
| `points` | `number` | sí | `@Type(() => Number) @IsInt({ message: 'Los puntos deben ser un número entero, sin letras ni decimales.' }) @Min(1, { message: 'Un reto da al menos 1 punto.' }) @Max(100, { message: 'Un reto da como máximo 100 puntos.' })` |  |
| `academicAreaId` | `string` | no | `@IsOptional() @IsUUID('4', { message: 'Área no válida.' })` |  |
| `isActive` | `boolean` | no | `@IsOptional() @IsBoolean()` |  |

### AwardDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `studentProfileIds` | `string[]` | sí | `@IsArray() @ArrayMinSize(1, { message: 'Elija al menos un estudiante.' }) @ArrayMaxSize(100, { message: 'Como máximo 100 estudiantes a la vez.' }) @IsUUID('4', { each: true, message: 'Estudiante no válido.' })` |  |

### RewardDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `name` | `string` | sí | `@Transform(cleanLine) @IsString({ message: 'Escriba el nombre de la recompensa.' }) @MinLength(3, { message: 'El nombre debe tener al menos 3 caracteres.' }) @MaxLength(120, { message: 'El nombre no puede superar 120 caracteres.' }) @IsCatalogName()` |  |
| `description` | `string` | no | `@IsOptional() @Transform(cleanText) @IsString() @MaxLength(400, { message: 'La descripción no puede superar 400 caracteres.' })` |  |
| `cost` | `number` | sí | `@Type(() => Number) @IsInt({ message: 'El costo debe ser un número entero de puntos.' }) @Min(1, { message: 'El costo mínimo es 1 punto.' }) @Max(10000, { message: 'El costo máximo es 10 000 puntos.' })` |  |
| `stock` | `number | null` | no | `@IsOptional() @Type(() => Number) @IsInt({ message: 'Las unidades deben ser un número entero.' }) @Min(0, { message: 'Las unidades no pueden ser negativas.' }) @Max(100000, { message: 'Demasiadas unidades.' })` |  |
| `isActive` | `boolean` | no | `@IsOptional() @IsBoolean()` |  |

### ResolveDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `status` | `'delivered' | 'rejected'` | sí | `@IsIn(['delivered', 'rejected'], { message: 'Indique si se entregó o se rechaza.' })` |  |
| `note` | `string` | no | `@IsOptional() @Transform(cleanText) @IsString() @MaxLength(300)` |  |

### ProposeGamificationDto

> V4.1 A41-016: propuesta de un docente. V5 §10: sobre un proyecto o un recurso.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `projectId` | `string` | no | `@IsOptional() @IsUUID('4')` |  |
| `resourceId` | `string` | no | `@IsOptional() @IsUUID('4')` |  |
| `studentProfileId` | `string` | sí | `@IsUUID('4')` |  |
| `criterionId` | `string` | sí | `@IsUUID('4')` |  |
| `reason` | `string` | sí | `@IsString() @MinLength(10, { message: 'Explica por qué lo propones (al menos 10 caracteres).' }) @MaxLength(500)` |  |

### ReviewGamificationProposalDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `decision` | `'approve' | 'reject'` | sí | `@IsIn(['approve', 'reject'], { message: 'Decisión no válida.' })` |  |
| `comment` | `string` | no | `@IsOptional() @IsString() @MaxLength(500)` |  |

## `api/src/gamification/gamification.controller.ts`

### BuildTrajectorySummaryDto

> Secciones que el estudiante elige incluir (§67).

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `sections` | `TrajectorySection[]` | no | `@IsOptional() @IsArray() @ArrayUnique({ message: 'No repita secciones.' }) @IsEnum(TrajectorySection, { each: true, message: 'Sección no válida.' })` |  |
| `template` | `CvTemplate` | no | `@IsOptional() @IsEnum(CvTemplate, { message: 'Plantilla no válida.' })` | V2 §61.2. |
| `summaryText` | `string` | no | `@IsOptional() @IsString() @MaxLength(CV_SUMMARY_MAX, { message: 'La presentación no puede superar ${CV_SUMMARY_MAX} caracteres.' })` | V2 §61.3: presentación propia o una sugerencia ya aceptada. |
| `summaryAiRunId` | `string` | no | `@IsOptional() @IsUUID('4')` |  |
| `items` | `Partial<Record<TrajectorySection, string[]>>` | no | `@IsOptional() @IsObject({ message: 'La selección de ítems no es válida.' })` | V3 §43.2: ítems concretos por sección, en el orden en que deben salir (`{ "projects": ["<id>", …] }`). Una sección sin lista incluye todos sus ítems elegibles. Lo valida el servicio: solo ids elegibles y propios. |

## `api/src/identity/dto/activation.dto.ts`

### RequestByEmailDto

> Pedir activación o recuperación. Solo el correo: la respuesta es genérica,
> de modo que este endpoint no sirve para enumerar cuentas (§12).

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `email` | `string` | sí | `@Transform(trimLower) @IsEmail({}, { message: 'Escribe un correo válido.' }) @MaxLength(160, { message: 'El correo es demasiado largo.' })` |  |

### ConsumeTokenDto

> Canjear un enlace o un código por una contraseña.
> 
> Dos formas equivalentes: el `token` del enlace, o el `email` con el `code`
> de seis dígitos que trae el mismo correo. El servicio exige una de las dos.
> La política completa de contraseña (§13) se valida allí, donde se conocen
> el correo y el código universitario del titular.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `token` | `string` | no | `@IsOptional() @IsString() @MinLength(16, { message: 'El enlace no es válido.' }) @MaxLength(200, { message: 'El enlace no es válido.' })` |  |
| `email` | `string` | no | `@IsOptional() @Transform(trimLower) @IsEmail({}, { message: 'Escribe tu correo institucional.' }) @MaxLength(160, { message: 'El correo es demasiado largo.' })` |  |
| `code` | `string` | no | `@IsOptional() @Transform(({ value }) => (typeof value === 'string' ? value.replace(/\s+/g, '') : value)) @Matches(/^\d{6}$/, { message: 'El código tiene 6 dígitos.' })` |  |
| `password` | `string` | sí | `@IsString({ message: 'Escribe una contraseña.' }) @MinLength(PASSWORD_MIN, { message: 'La contraseña debe tener al menos ${PASSWORD_MIN} caracteres.', }) @MaxLength(PASSWORD_MAX, { message: 'La contraseña es demasiado larga.' })` |  |

### CheckTokenDto

> Preguntar por el estado de un enlace antes de pedir la contraseña.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `token` | `string` | sí | `@IsString() @MaxLength(200)` |  |
| `purpose` | `'activation' | 'reset'` | sí | `@IsIn(['activation', 'reset'], { message: 'Propósito no válido.' })` |  |

## `api/src/mail/mail.controller.ts`

### MailTestDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `to` | `string` | no | `@IsOptional() @Transform(trimLower) @IsEmail({}, { message: 'Escriba un correo válido.' }) @MaxLength(160)` | Si se omite, se envía al correo del administrador que lo pide. |

## `api/src/onboarding/dto/onboarding.dto.ts`

### OnboardingAnswerDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `questionCode` | `string` | sí | `@IsString() @MaxLength(60)` |  |
| `optionCodes` | `string[]` | sí | `@IsArray() @ArrayMinSize(1, { message: 'Cada pregunta necesita al menos una opción.' }) @ArrayMaxSize(10, { message: 'Demasiadas opciones para una sola pregunta.' }) @ArrayUnique({ message: 'No se permiten opciones repetidas.' }) @IsString({ each: true }) @MaxLength(60, { each: true })` |  |

### SubmitOnboardingDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `answers` | `OnboardingAnswerDto[]` | sí | `@IsArray() @ArrayMinSize(1, { message: 'El cuestionario no puede enviarse vacío.' }) @ArrayMaxSize(30, { message: 'Demasiadas respuestas.' }) @ValidateNested({ each: true }) @Type(() => OnboardingAnswerDto)` |  |

### ConfirmOnboardingDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `academicAreaIds` | `string[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(5, { message: 'El cuestionario sugiere como máximo 5 áreas.' }) @ArrayUnique({ message: 'No se permiten áreas repetidas.' }) @IsUUID('4', { each: true })` | Áreas que el estudiante decide incorporar. |

## `api/src/profiles/dto/create-profile.dto.ts`

### CreateProfileDto

> Alta del perfil por parte del estudiante.
> 
> No lleva `semester` ni `universityCode`: son datos institucionales y §17.1
> los declara no editables por el estudiante. Llegan por importación de padrón
> o los fija el administrador. Enviarlos aquí devuelve 400, porque el
> ValidationPipe global rechaza campos no declarados.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `bio` | `string` | no | `@IsOptional() @Transform(cleanText) @IsString() @MaxLength(1000, { message: 'La descripción no puede superar 1000 caracteres.' })` |  |
| `improvementAreaIds` | `string[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(20, { message: 'Máximo 20 áreas a mejorar.' }) @ArrayUnique({ message: 'No se permiten áreas duplicadas.' }) @IsUUID('4', { each: true })` |  |

## `api/src/profiles/dto/free-interest.dto.ts`

### CreateFreeInterestDto

> Interes declarado en texto libre (RF5).
> 
> Es distinto de un area de preferencia: aqui el estudiante escribe el tema con
> sus palabras y no tiene por que existir en el catalogo de areas academicas.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `name` | `string` | sí | `@Transform(cleanLine) @IsString() @IsNotEmpty({ message: 'El interés no puede estar vacío.' }) @MinLength(3, { message: 'El interés debe tener al menos 3 caracteres.' }) @MaxLength(120, { message: 'El interés no puede superar 120 caracteres.' })` |  |
| `description` | `string` | no | `@IsOptional() @Transform(cleanText) @IsString() @MaxLength(300, { message: 'La descripción no puede superar 300 caracteres.' })` |  |

## `api/src/profiles/dto/institutional-data.dto.ts`

### SetInstitutionalDataDto

> Datos institucionales de un estudiante (§17.1).
> 
> Solo el administrador los fija. Normalmente llegan por importación de
> padrón; este endpoint cubre el caso de la cuenta dada de alta a mano y el de
> la corrección puntual, sin obligar a reimportar el padrón entero.
> 
> El estudiante no puede tocarlos: de poder, bastaría declararse de otro
> semestre para entrar o salir del alcance académico de un docente.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `semester` | `number` | no | `@IsOptional() @IsInt({ message: 'El semestre debe ser un número.' }) @Min(1, { message: 'El semestre mínimo es 1.' }) @Max(8, { message: 'El semestre máximo es 8.' })` |  |
| `universityCode` | `string` | no | `@IsOptional() @Transform(({ value }) => (typeof value === 'string' ? normalizeUniversityCode(value) : value)) @IsString() @Matches(UNIVERSITY_CODE_PATTERN, { message: 'Formato del código: EST- y 7 letras o números (por ejemplo EST-38DJ1HA).', })` |  |

## `api/src/profiles/dto/onboarding-step.dto.ts`

### OnboardingStepDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `step` | `OnboardingStep` | sí | `@IsIn(ONBOARDING_STEPS as unknown as string[], { message: 'Paso de bienvenida no válido.' })` |  |

## `api/src/profiles/dto/search-peers.dto.ts`

### SearchPeersDto

> Busqueda de companeros por nombre (RF14, y base de RF18).
> 
> Exige un termino de al menos dos caracteres a proposito: sirve para encontrar
> a alguien que el estudiante ya conoce, no para recorrer el listado completo de
> estudiantes de la carrera.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `search` | `string` | sí | `@Transform(cleanLine) @IsString({ message: 'Indique un nombre para buscar.' }) @MinLength(2, { message: 'Escriba al menos 2 caracteres para buscar.' }) @MaxLength(60, { message: 'La búsqueda no puede superar 60 caracteres.' })` |  |

## `api/src/profiles/dto/set-interests.dto.ts`

### InterestItemDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `academicAreaId` | `string` | sí | `@IsUUID('4')` |  |
| `priority` | `number` | sí | `@IsInt({ message: 'La prioridad debe ser un número.' }) @Min(1, { message: 'La prioridad mínima es 1.' }) @Max(5, { message: 'La prioridad máxima es 5.' })` |  |

### SetInterestsDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `items` | `InterestItemDto[]` | sí | `@IsArray() @ArrayMinSize(1, { message: 'Debes indicar al menos un interés.' }) @ArrayMaxSize(30, { message: 'Máximo 30 intereses.' }) @ArrayUnique((i: InterestItemDto) => i.academicAreaId, { message: 'No se permiten áreas de interés duplicadas.' }) @ValidateNested({ each: true }) @Type(() => InterestItemDto)` |  |

### ReplaceInterestsDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `items` | `InterestItemDto[]` | sí | `@IsArray() @ArrayMaxSize(30, { message: 'Máximo 30 intereses.' }) @ArrayUnique((i: InterestItemDto) => i.academicAreaId, { message: 'No se permiten áreas de interés duplicadas.' }) @ValidateNested({ each: true }) @Type(() => InterestItemDto)` |  |

## `api/src/profiles/dto/skill-interests.dto.ts`

### SkillInterestItemDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `skillId` | `string` | sí | `@IsUUID('4', { message: 'La tecnología elegida no es válida.' })` |  |
| `kind` | `SkillInterestKind` | sí | `@IsEnum(SkillInterestKind, { message: 'Indica si te interesa o si quieres mejorarla.' })` |  |

### ReplaceSkillInterestsDto

> Reemplazo completo de las tecnologías de interés (V2 §21).

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `items` | `SkillInterestItemDto[]` | sí | `@IsArray() @ArrayMaxSize(60, { message: 'Puedes marcar como máximo 60 tecnologías.' }) @ValidateNested({ each: true }) @Type(() => SkillInterestItemDto)` |  |

### ConfirmInstitutionalDto

> Paso 1 de la bienvenida: confirmar datos institucionales (y bio opcional).

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `bio` | `string` | no | `@IsOptional() @Transform(cleanText) @IsString() @MaxLength(1000, { message: 'La descripción no puede superar 1000 caracteres.' })` |  |

### OnboardingPrivacyDto

> Paso 4 de la bienvenida: privacidad básica (§20.2).

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `peerDiscoverable` | `boolean` | sí | `@IsBoolean({ message: 'Indica si quieres aparecer en las sugerencias de compañeros.' })` |  |
| `publicProfileEnabled` | `boolean` | sí | `@IsBoolean({ message: 'Indica si quieres activar tu perfil compartible.' })` |  |

## `api/src/profiles/dto/update-profile.dto.ts`

### CollaborationPreferencesDto

> Preferencias de colaboración (§17.2).

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `modes` | `CollaborationMode[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(3) @ArrayUnique() @IsEnum(CollaborationMode, { each: true, message: 'Modo de colaboración no válido.' })` |  |
| `interests` | `CollaborationInterest[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(5) @ArrayUnique() @IsEnum(CollaborationInterest, { each: true, message: 'Tipo de colaboración no válido.' })` |  |
| `hoursPerWeek` | `number` | no | `@IsOptional() @IsInt({ message: 'Las horas por semana deben ser un número.' }) @Min(1, { message: 'Indica al menos 1 hora por semana.' }) @Max(40, { message: 'Como máximo 40 horas por semana.' })` |  |
| `notes` | `string` | no | `@IsOptional() @Transform(cleanText) @IsString() @MaxLength(300, { message: 'La nota no puede superar 300 caracteres.' })` |  |

### UpdateProfileDto

> Edición del perfil por su titular (§17.2).
> 
> `semester` y `universityCode` no aparecen: §17.1 los declara institucionales
> y no editables por el estudiante. Antes sí se podían cambiar aquí, lo que
> permitía a cualquiera declararse de otro semestre y con ello entrar o salir
> del alcance académico de un docente.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `bio` | `string` | no | `@IsOptional() @Transform(cleanText) @IsString() @MaxLength(1000, { message: 'La descripción no puede superar 1000 caracteres.' })` |  |
| `improvementAreaIds` | `string[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(20, { message: 'Máximo 20 áreas a mejorar.' }) @ArrayUnique({ message: 'No se permiten áreas duplicadas.' }) @IsUUID('4', { each: true })` |  |
| `peerDiscoverable` | `boolean` | no | `@IsOptional() @IsBoolean({ message: 'La preferencia de aparecer en sugerencias debe ser verdadero o falso.' })` |  |
| `avatarKey` | `string | null` | no | `@IsOptional() @ValidateIf((o: UpdateProfileDto) => o.avatarKey !== null) @IsIn(AVATAR_KEYS as unknown as string[], { message: 'Ese avatar no está en el catálogo.' })` | V3 §11.2: ilustración de catálogo, o null para quitarla. |
| `availability` | `AvailabilityStatus` | no | `@IsOptional() @IsEnum(AvailabilityStatus, { message: 'Disponibilidad no válida.' })` |  |
| `collaborationPreferences` | `CollaborationPreferencesDto` | no | `@IsOptional() @IsObject() @ValidateNested() @Type(() => CollaborationPreferencesDto)` |  |

## `api/src/profiles/dto/visibility.dto.ts`

### VisibilityFieldsDto

> Campos que el estudiante acepta mostrar en su perfil compartible (§44).
> 
> Cada campo es opcional: se envía solo lo que cambia. Y la lista es cerrada:
> el correo institucional, los archivos privados y los identificadores
> internos no tienen entrada aquí, de modo que ninguna combinación de valores
> puede llegar a exponerlos.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `[PublicProfileField.BIO]` | `boolean` | no | `@IsOptional() @IsBoolean()` |  |
| `[PublicProfileField.AREAS]` | `boolean` | no | `@IsOptional() @IsBoolean()` |  |
| `[PublicProfileField.AFFINITIES]` | `boolean` | no | `@IsOptional() @IsBoolean()` |  |
| `[PublicProfileField.SUPPORT_LEVEL]` | `boolean` | no | `@IsOptional() @IsBoolean()` |  |
| `[PublicProfileField.PROJECTS]` | `boolean` | no | `@IsOptional() @IsBoolean()` |  |
| `[PublicProfileField.SKILLS]` | `boolean` | no | `@IsOptional() @IsBoolean()` |  |
| `[PublicProfileField.AVAILABILITY]` | `boolean` | no | `@IsOptional() @IsBoolean()` |  |
| `[PublicProfileField.TRAJECTORY]` | `boolean` | no | `@IsOptional() @IsBoolean()` |  |
| `[PublicProfileField.PHOTO]` | `boolean` | no | `@IsOptional() @IsBoolean()` | V6 §8.3: la foto propia en el perfil compartido. |

### UpdateVisibilityDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `publicProfileEnabled` | `boolean` | no | `@IsOptional() @IsBoolean({ message: 'El perfil compartible se activa o se desactiva.' })` |  |
| `fields` | `VisibilityFieldsDto` | no | `@IsOptional() @IsObject() @ValidateNested() @Type(() => VisibilityFieldsDto)` |  |

## `api/src/project-feedback/dto/project-feedback.dto.ts`

### CreateProjectFeedbackDto

> Retroalimentacion academica basica sobre un proyecto (RF16).
> 
> ALCANCE (RN-13): es orientacion complementaria. El DTO no admite nota,
> puntaje ni estado de aprobacion, y eso es deliberado: el documento excluye
> expresamente que esto sea una evaluacion academica formal.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `comment` | `string` | sí | `@Transform(cleanText) @IsString() @IsNotEmpty({ message: 'El comentario es obligatorio.' }) @MinLength(10, { message: 'El comentario debe tener al menos 10 caracteres.' }) @MaxLength(1000, { message: 'El comentario no puede superar 1000 caracteres.' })` |  |

## `api/src/projects/dto/add-evidence.dto.ts`

### AddEvidenceDto

> Evidencia de un proyecto (§35, §27).
> 
> El archivo se nombra por su identificador, no por su URL. Esta ruta se había
> quedado con el patrón antiguo —`fileUrl` y sus metadatos sueltos— después de
> que la ruta general de evidencias lo abandonara: permitía adjuntar el
> archivo de otra persona, que es exactamente contra lo que advierte §27.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `evidenceType` | `EvidenceType` | sí | `@IsEnum(EvidenceType, { message: 'Tipo de evidencia inválido.' })` |  |
| `description` | `string` | no | `@IsOptional() @Transform(cleanText) @IsString() @MaxLength(300, { message: 'La descripción no puede superar 300 caracteres.' })` |  |
| `storedFileId` | `string` | no | `@IsOptional() @IsUUID('4', { message: 'El archivo debe identificarse por el id que devolvió la subida.' })` |  |
| `externalUrl` | `string` | no | `@IsOptional() @Transform(trim) @IsUrl({ protocols: ['http', 'https'], require_protocol: true }, { message: 'El enlace debe ser una URL http o https válida.' }) @MaxLength(500)` |  |

## `api/src/projects/dto/contribution.dto.ts`

### ConfirmContributionDto

> Contribución de un integrante, confirmada por él mismo (§33, §34).
> 
> Las tecnologías son las **suyas**, no las del proyecto. §34 lo ilustra: un
> proyecto de React, NestJS, PostgreSQL y Docker puede tener un integrante que
> solo tocó React. Atribuirle las cuatro sería inventarle experiencia.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `contribution` | `string` | no | `@IsOptional() @Transform(cleanText) @IsString() @MaxLength(1000, { message: 'La contribución no puede superar 1000 caracteres.' })` |  |
| `role` | `string` | no | `@IsOptional() @Transform(cleanLine) @IsIn([...PROJECT_ROLES], { message: 'El rol debe ser uno de: ${PROJECT_ROLES.join(', ')}.' })` |  |
| `roles` | `string[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(4, { message: 'Máximo 4 roles por integrante.' }) @ArrayUnique({ message: 'No repitas roles.' }) @IsIn([...PROJECT_ROLES], { each: true, message: 'Cada rol debe ser uno de: ${PROJECT_ROLES.join(', ')}.' })` | V5-29 (G04): varios roles; el primero es el principal. |
| `skillIds` | `string[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(20, { message: 'Máximo 20 tecnologías por integrante.' }) @ArrayUnique({ message: 'No repita tecnologías.' }) @IsUUID('4', { each: true })` |  |

### ProposeContributionDto

> Propuesta del responsable sobre un integrante (§33).
> 
> Propone; no atribuye. Guardarla retira la confirmación anterior para que el
> integrante vuelva a revisarla.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `contribution` | `string` | no | `@IsOptional() @Transform(cleanText) @IsString() @MaxLength(1000, { message: 'La contribución no puede superar 1000 caracteres.' })` |  |
| `role` | `string` | no | `@IsOptional() @Transform(cleanLine) @IsIn([...PROJECT_ROLES], { message: 'El rol debe ser uno de: ${PROJECT_ROLES.join(', ')}.' })` |  |
| `roles` | `string[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(4, { message: 'Máximo 4 roles por integrante.' }) @ArrayUnique({ message: 'No repitas roles.' }) @IsIn([...PROJECT_ROLES], { each: true, message: 'Cada rol debe ser uno de: ${PROJECT_ROLES.join(', ')}.' })` |  |

### RequestCorrectionDto

> V3 §30: el integrante pide corregir lo que le propusieron.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `note` | `string` | sí | `@Transform(cleanText) @IsString() @MinLength(10, { message: 'Explica qué hay que corregir (al menos 10 caracteres).' }) @MaxLength(500, { message: 'La nota no puede superar 500 caracteres.' })` |  |

## `api/src/projects/dto/create-project.dto.ts`

### SkillSourceDto

> V5 §11.1: la señal del análisis que sugirió una tecnología aceptada.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `skillId` | `string` | sí | `@IsUUID('4', { message: 'Tecnología no válida.' })` |  |
| `source` | `string` | sí | `@Transform(cleanLine) @IsString() @MaxLength(140)` |  |

### ExcludedTeamMemberDto

> V4.1 A41-023: integrante del equipo excluido de este proyecto, con motivo.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `profileId` | `string` | sí | `@IsUUID('4', { message: 'Integrante no válido.' })` |  |
| `reason` | `string` | sí | `@Transform(cleanText) @IsString() @MinLength(10, { message: 'Explica el motivo (al menos 10 caracteres). Queda en el historial, no se le envía como acusación.' }) @MaxLength(300)` |  |

### CreateProjectDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `title` | `string` | sí | `@Transform(cleanLine) @IsString() @IsNotEmpty({ message: 'El título es obligatorio.' }) @MinLength(3, { message: 'El título debe tener al menos 3 caracteres.' }) @MaxLength(160, { message: 'El título no puede superar 160 caracteres.' })` |  |
| `description` | `string` | no | `@IsOptional() @Transform(cleanText) @IsString() @MaxLength(2000, { message: 'La descripción no puede superar 2000 caracteres.' })` |  |
| `areaId` | `string` | no | `@IsOptional() @IsUUID('4')` |  |
| `areaIds` | `string[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(6, { message: 'Como máximo 6 áreas.' }) @ArrayUnique({ message: 'No repitas áreas.' }) @IsUUID('4', { each: true, message: 'Elige áreas del catálogo.' })` | V3 §21.2: una o varias áreas. `areaId` se mantiene por compatibilidad. |
| `skillIds` | `string[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(20, { message: 'Como máximo 20 tecnologías.' }) @ArrayUnique({ message: 'No repitas tecnologías.' }) @IsUUID('4', { each: true, message: 'Elige tecnologías del catálogo.' })` | V3 §21.1: tecnologías del catálogo, de las áreas elegidas (§4). |
| `skillContexts` | `SkillContextDto[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(30) @ValidateNested({ each: true }) @Type(() => SkillContextDto)` | V3.2 §11.4: área en la que se usó cada tecnología cuando pertenece a varias de las elegidas. Lo que no se indica se deduce. |
| `skillSources` | `SkillSourceDto[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(20) @ValidateNested({ each: true }) @Type(() => SkillSourceDto)` | V5 §11.1: tecnologías que el estudiante aceptó de «Analizar repositorio», con la señal que las sugirió (p. ej. «lenguaje del repositorio: Python»). Solo describe la procedencia: el respaldo lo deciden las señales reales. |
| `inviteTeamMembers` | `boolean` | no | `@IsOptional() @IsBoolean()` | V3 §31: «usar uno de mis equipos». Con `teamId`, invita a sus integrantes; cada uno acepta y confirma su propia contribución. |
| `excludedTeamMembers` | `ExcludedTeamMemberDto[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(30) @ValidateNested({ each: true }) @Type(() => ExcludedTeamMemberDto)` | V4.1 A41-023 (§13): integrantes del equipo que NO entran a este proyecto, cada uno con su motivo. No los saca del equipo. |
| `teamId` | `string | null` | no | `@IsOptional() @IsUUID('4', { message: 'Elige uno de tus equipos.' })` | V3 §21.1: equipo de colaboración del que forma parte quien registra. |
| `technologies` | `string[]` | no | `@IsOptional() @Transform(trimUniqueArray) @IsArray() @ArrayMaxSize(20, { message: 'Máximo 20 tecnologías.' }) @ArrayUnique({ message: 'No se permiten tecnologías duplicadas.' }) @IsString({ each: true }) @MaxLength(40, { each: true, message: 'Cada tecnología es demasiado larga.' })` |  |
| `status` | `ProjectStatus` | no | `@IsOptional() @IsEnum(ProjectStatus)` |  |
| `repositoryUrl` | `string` | no | `@IsOptional() @Transform(trim) @IsUrl({ protocols: ['http', 'https'], require_protocol: true }, { message: 'El repositorio debe ser una URL http o https válida.' }) @MaxLength(500)` |  |
| `demoUrl` | `string` | no | `@IsOptional() @Transform(trim) @IsUrl({ protocols: ['http', 'https'], require_protocol: true }, { message: 'La demo debe ser una URL http o https válida.' }) @MaxLength(500)` |  |
| `visibility` | `ProjectVisibility` | no | `@IsOptional() @IsEnum(ProjectVisibility, { message: 'El nivel de visibilidad no es válido.' })` |  |

## `api/src/projects/dto/gallery-consent.dto.ts`

### GalleryConsentDto

> V6 §7.5: si mi nombre y mis roles se muestran en «Proyectos de la carrera».

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `showInGallery` | `boolean` | sí | `@IsBoolean({ message: 'Indica sí o no.' })` |  |

## `api/src/projects/dto/invite-member.dto.ts`

### InviteMemberDto

> Invitacion a integrar un proyecto (RF14).
> 
> V3 §30.1: el rol propuesto sale de un catálogo controlado. Describe qué
> hará; nunca es fuente de afinidad.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `invitedProfileId` | `string` | sí | `@IsUUID('4', { message: 'El estudiante invitado no es válido.' })` |  |
| `proposedRole` | `string` | sí | `@IsIn([...PROJECT_ROLES], { message: 'El rol debe ser uno de: ${PROJECT_ROLES.join(', ')}.' })` | V3 §30.1: del catálogo controlado de roles de proyecto. |

### RespondInvitationDto

> Respuesta del estudiante invitado: aceptar o rechazar (RF14).

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `decision` | `'accept' | 'reject'` | sí | `@IsIn(['accept', 'reject'], { message: 'La decisión debe ser aceptar o rechazar.' })` |  |

## `api/src/projects/dto/query-projects.dto.ts`

### QueryProjectsDto

> Filtros del portafolio institucional que consulta el docente (RF15).
> Solo los que el requerimiento respalda: estado, area, tecnologia, semestre y
> busqueda por estudiante o titulo. No es un buscador avanzado.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `status` | `ProjectStatus` | no | `@IsOptional() @IsEnum(ProjectStatus, { message: 'El estado de proyecto no es válido.' })` |  |
| `areaId` | `string` | no | `@IsOptional() @IsUUID('4', { message: 'El área académica indicada no es válida.' })` |  |
| `technology` | `string` | no | `@IsOptional() @Transform(cleanLine) @IsString() @MaxLength(40)` |  |
| `semester` | `number` | no | `@IsOptional() @Transform(({ value }) => (value === undefined \|\| value === '' ? undefined : Number(value))) @IsInt({ message: 'El semestre debe ser un número entero.' }) @Min(1, { message: 'El semestre mínimo es 1.' }) @Max(8, { message: 'El semestre máximo es 8.' })` |  |
| `search` | `string` | no | `@IsOptional() @Transform(cleanLine) @IsString() @MaxLength(120)` |  |

## `api/src/projects/project-gallery.controller.ts`

### AddProjectImageDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `fileId` | `string` | sí | `@IsUUID('4', { message: 'La imagen no es válida.' })` |  |

### UpdateProjectImageDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `isCover` | `boolean` | no | `@IsOptional() @IsBoolean()` |  |
| `position` | `number` | no | `@IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(MAX_PROJECT_IMAGES - 1)` |  |

## `api/src/projects/projects-admin.controller.ts`

### NewSkillFromRequestDto

> V5-25: la tecnología nueva que se crea a partir de un pedido.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `name` | `string` | no | `@IsOptional() @IsString() @MinLength(1) @MaxLength(80)` |  |
| `academicAreaId` | `string` | sí | `@IsUUID('4', { message: 'Elige el área principal.' })` |  |
| `secondaryAreaIds` | `string[]` | no | `@IsOptional() @IsArray() @ArrayMaxSize(10) @IsUUID('4', { each: true })` |  |
| `overrideReason` | `string` | no | `@IsOptional() @IsString() @MaxLength(300)` |  |

### DecideSkillRequestDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `decision` | `'alias' | 'new_skill' | 'added' | 'rejected'` | sí | `@IsIn(['alias', 'new_skill', 'added', 'rejected'], { message: 'La decisión es alias, tecnología nueva o rechazo.' })` | V5-25: `alias` (otro nombre de una tecnología existente), `new_skill` (tecnología distinta, con su área) o `rejected`. `added` se acepta por compatibilidad y equivale al alias de antes. |
| `skillId` | `string` | no | `@IsOptional() @IsUUID('4')` |  |
| `sameTechnology` | `boolean` | no | `@IsOptional() @IsBoolean()` | Confirmación explícita de que el nombre detectado es la MISMA tecnología. |
| `newSkill` | `NewSkillFromRequestDto` | no | `@IsOptional() @ValidateNested() @Type(() => NewSkillFromRequestDto)` |  |
| `note` | `string` | no | `@IsOptional() @IsString() @MaxLength(300)` |  |

### RecalculateBackingDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `apply` | `boolean` | no | `@IsOptional() @IsBoolean()` |  |

## `api/src/projects/projects.controller.ts`

### AcceptSuggestionDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `skillId` | `string` | sí | `@IsUUID('4')` |  |
| `areaId` | `string` | sí | `@IsUUID('4')` |  |
| `signal` | `string` | no | `@IsOptional() @IsString() @MaxLength(80)` |  |
| `source` | `string` | no | `@IsOptional() @IsString() @MaxLength(160)` |  |

### ExclusionReasonDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `reason` | `string` | no | `@IsOptional() @IsString() @MaxLength(300)` |  |

### AnalyzeRepositoryDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `repositoryUrl` | `string` | sí | `@IsString() @MinLength(8, { message: 'Escribe el enlace del repositorio.' }) @MaxLength(300)` |  |

### SignalDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `signal` | `string` | sí | `@IsString() @MinLength(1) @MaxLength(80)` |  |

### RequestSkillDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `name` | `string` | sí | `@IsString() @MinLength(2, { message: 'Indica el nombre de la tecnología.' }) @MaxLength(80)` |  |
| `source` | `string` | no | `@IsOptional() @IsString() @MaxLength(160)` |  |

## `api/src/recommendations/dto/query-recommendation-history.dto.ts`

### QueryRecommendationHistoryDto

> Consulta de las recomendaciones que el estudiante guardo o descarto.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `status` | `RecommendationStatus` | sí | `@IsIn(HISTORY_STATUSES, { message: 'Indique si quiere ver las guardadas o las descartadas.' })` |  |

## `api/src/recommendations/dto/update-recommendation.dto.ts`

### UpdateRecommendationDto

> Decision del estudiante sobre una recomendacion (RN-16).
> 
>  - saved:     la guarda para tenerla en cuenta.
>  - dismissed: no le interesa; no vuelve a proponerse.
>  - viewed:    deshace una decision anterior y la devuelve a la lista.
> 
> "new" no se admite: una recomendacion solo es nueva mientras nadie la abrio.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `status` | `RecommendationStatus` | sí | `@IsIn(DECIDABLE_STATUSES, { message: 'Solo puede marcar la recomendación como vista, guardada o descartada.', })` |  |

## `api/src/users/dto/create-user.dto.ts`

### CreateUserDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `firstName` | `string` | sí | `@Transform(cleanLine) @IsString() @MinLength(2, { message: 'El nombre debe tener al menos 2 caracteres.' }) @MaxLength(50, { message: 'El nombre no puede superar 50 caracteres.' }) @Matches(NAME_RE, { message: 'El nombre. ${NAME_MSG}' })` |  |
| `lastName` | `string` | no | `@IsOptional() @Transform(cleanLine) @IsString() @MinLength(2, { message: 'El apellido debe tener al menos 2 caracteres.' }) @MaxLength(100, { message: 'El apellido no puede superar 100 caracteres.' }) @Matches(NAME_RE, { message: 'El apellido. ${NAME_MSG}' })` | Apellido completo, por compatibilidad con clientes y plantillas anteriores. V5-04: lo nuevo es `firstSurname` (obligatorio) y `secondSurname` (opcional); con ellos, `lastName` se compone en el servidor. |
| `firstSurname` | `string` | no | `@IsOptional() @Transform(cleanLine) @IsString() @MinLength(2, { message: 'El primer apellido debe tener al menos 2 caracteres.' }) @MaxLength(50, { message: 'El primer apellido no puede superar 50 caracteres.' }) @Matches(NAME_RE, { message: 'El primer apellido. ${NAME_MSG}' })` | V5-04: primer apellido (obligatorio si no se envía `lastName`). |
| `secondSurname` | `string | null` | no | `@IsOptional() @Transform(cleanLine) @ValidateIf((o: CreateUserDto) => !!o.secondSurname) @IsString() @MinLength(2, { message: 'El segundo apellido debe tener al menos 2 caracteres.' }) @MaxLength(50, { message: 'El segundo apellido no puede superar 50 caracteres.' }) @Matches(NAME_RE, { message: 'El segundo apellido. ${NAME_MSG}' })` | V5-04: segundo apellido, opcional. Vacío o null lo quita. |
| `email` | `string` | sí | `@Transform(trimLower) @IsEmail({}, { message: 'El correo no tiene un formato válido.' }) @MaxLength(160, { message: 'El correo es demasiado largo.' }) @Matches(UNIVALLE_RE, { message: EMAIL_MSG })` |  |
| `password` | `string` | no | `@IsOptional() @IsString() @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres.' }) @MaxLength(72, { message: 'La contraseña es demasiado larga.' }) @Matches(PASSWORD_RE, { message: PASSWORD_MSG })` | Opcional a propósito (§12). |
| `role` | `RolNombre` | sí | `@IsEnum(RolNombre) @IsIn(PROVISIONABLE_ROLES as unknown as RolNombre[], { message: 'Rol no permitido. Puede provisionar estudiantes, docentes, dirección de carrera ' + 'o sociedad científica.', })` |  |
| `status` | `UserStatus` | no | `@IsOptional() @IsEnum(UserStatus)` |  |
| `semester` | `number` | no | `@ValidateIf((o: CreateUserDto) => SEMESTER_ROLES.includes(o.role) \|\| o.semester !== undefined) @Type(() => Number) @IsIn([1, 2, 3, 4, 5, 6, 7, 8], { message: 'Indique el semestre que cursa (1 a 8).' })` | Semestre que cursa (§17.1), obligatorio en los roles que lo indican (`SEMESTER_ROLES`). Es un dato que la persona no puede fijar: si no lo pone quien crea la cuenta, nadie lo pone. |
| `academicScopeSemesters` | `number[]` | no | `@IsOptional() @IsArray({ message: 'Los semestres adicionales deben ser una lista.' }) @ArrayMaxSize(12) @ArrayUnique({ message: 'No se permiten semestres repetidos.' }) @Type(() => Number) @IsInt({ each: true, message: 'Cada semestre debe ser un número entero.' }) @Min(1, { each: true, message: 'El semestre mínimo es 1.' }) @Max(12, { each: true, message: 'El semestre máximo es 12.' })` | Semestres adicionales por arrastre o repetición (V3 §8.1). Solo para estudiantes; el semestre actual no hace falta repetirlo. |
| `teacherSemesters` | `number[]` | no | `@IsOptional() @IsArray({ message: 'Los semestres que dicta deben ser una lista.' }) @ArrayMaxSize(8) @ArrayUnique({ message: 'No se permiten semestres repetidos.' }) @Type(() => Number) @IsInt({ each: true, message: 'Cada semestre debe ser un número entero.' }) @Min(1, { each: true, message: 'El semestre mínimo es 1.' }) @Max(8, { each: true, message: 'El semestre máximo es 8.' })` | V6 §5.3: semestres que dicta un docente, ya al crear su cuenta. Opcional: un docente sin carga queda pendiente de configuración y no gestiona ningún semestre. Solo para docentes (lo comprueba el servicio). |
| `universityCode` | `string` | sí | `@Transform(({ value }) => (typeof value === 'string' ? normalizeUniversityCode(value) : value)) @IsString({ message: 'El código universitario es obligatorio.' }) @IsNotEmpty({ message: 'El código universitario es obligatorio.' }) @Matches(UNIVERSITY_CODE_PATTERN, { message: 'Formato del código: tres letras, guion y 7 letras o números (por ejemplo EST-38DJ1HA).', })` |  |

## `api/src/users/dto/query-users.dto.ts`

### QueryUsersDto

> Filtros del listado de cuentas (V7.1 §4.1).
> 
> Sin `limit` la respuesta es la lista completa, como siempre: la usan los
> selectores de responsables y las suites anteriores. Con `limit` es una
> página `{ items, total, limit, offset, surnamesPending }`, filtrada en SQL
> antes de paginar, así que `total` es el del filtro.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `search` | `string` | no | `@IsOptional() @Transform(trim) @IsString() @MaxLength(100, { message: 'La búsqueda admite hasta 100 caracteres.' })` |  |
| `role` | `RolNombre` | no | `@IsOptional() @IsEnum(RolNombre, { message: 'El rol indicado no es válido.' })` |  |
| `status` | `EstadoDeCuenta` | no | `@IsOptional() @IsIn(ESTADOS_DE_CUENTA, { message: 'El estado debe ser pending_activation, active, suspended, inactive o all.' })` |  |
| `surnames` | `'pending'` | no | `@IsOptional() @IsIn(['pending'], { message: 'El filtro de apellidos solo admite «pending».' })` |  |
| `sort` | `OrdenDeUsuarios` | no | `@IsOptional() @IsIn(ORDENES_DE_USUARIOS, { message: 'La columna de orden no es válida.' })` |  |
| `dir` | `'asc' | 'desc'` | no | `@IsOptional() @IsIn(['asc', 'desc'], { message: 'El sentido del orden debe ser asc o desc.' })` |  |
| `limit` | `number` | no | `@IsOptional() @Type(() => Number) @IsInt({ message: 'El tamaño de página debe ser un número.' }) @Min(1, { message: 'El tamaño de página mínimo es 1.' }) @Max(100, { message: 'El tamaño de página máximo es 100.' })` |  |
| `offset` | `number` | no | `@IsOptional() @Type(() => Number) @IsInt({ message: 'La posición debe ser un número.' }) @Min(0, { message: 'La posición no puede ser negativa.' })` |  |

## `api/src/users/dto/set-semesters.dto.ts`

### SetTeacherSemestersDto

> Semestres que el administrador habilita a un docente para consultar perfiles
> de estudiantes (RF3). Reemplaza el conjunto completo; un arreglo vacio deja
> al docente sin semestres habilitados.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `semesters` | `number[]` | sí | `@IsArray() @ArrayMaxSize(8, { message: 'Como máximo se pueden habilitar 8 semestres.' }) @ArrayUnique({ message: 'No se permiten semestres duplicados.' }) @IsInt({ each: true, message: 'Cada semestre debe ser un número entero.' }) @Min(1, { each: true, message: 'El semestre mínimo es 1.' }) @Max(8, { each: true, message: 'El semestre máximo es 8.' })` |  |

## `api/src/users/dto/set-status.dto.ts`

### SetStatusDto

> Cambio de estado de una cuenta (especificacion §9.3).
> 
> Sustituye al booleano `active`, que no podia expresar los cuatro estados.
> No se permite fijar PENDING_ACTIVATION a mano: ese estado lo produce el
> provisionamiento, y volver a el implicaria invalidar una contrasena ya
> fijada por su titular.

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `status` | `UserStatus` | sí | `@IsEnum(UserStatus, { message: 'Estado no válido.' })` |  |

## `api/src/validation/dto/manual-review.dto.ts`

### RequestManualReviewDto

> El estudiante pide la revisión excepcional (V3 §16).

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `note` | `string` | no | `@IsOptional() @Transform(cleanText) @IsString() @MaxLength(300, { message: 'La nota no puede superar 300 caracteres.' })` |  |

### DecideManualReviewDto

> Dirección decide la revisión excepcional (V3 §16, §19; V4.1 A41-018).
> 
> Verificar exige un método con prueba externa independiente del propio
> archivo (B32); si solo se miró el documento, la decisión es «inconclusa».

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `decision` | `ManualDecision` | sí | `@IsIn(MANUAL_DECISIONS as unknown as string[], { message: 'La decisión es aprobar (con prueba externa o revisando el documento), observar o rechazar.', })` |  |
| `method` | `ManualReviewMethod` | no | `@IsOptional() @IsIn(Object.values(ManualReviewMethod), { message: 'Indica cómo se comprobó.' })` |  |
| `proof` | `string` | no | `@IsOptional() @Transform(cleanText) @IsString() @MaxLength(500, { message: 'La prueba no puede superar 500 caracteres.' })` | URL o referencia de la prueba externa (correo del emisor, registro oficial…). |
| `reason` | `string` | sí | `@Transform(cleanText) @IsString() @MinLength(20, { message: 'Explica cómo lo comprobaste (al menos 20 caracteres).' }) @MaxLength(500, { message: 'El motivo no puede superar 500 caracteres.' })` | Obligatorio: cómo se comprobó. Queda en la auditoría. |

## `api/src/validation/verified-emails.controller.ts`

### AddVerifiedEmailDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `email` | `string` | sí | `@IsEmail({}, { message: 'Escribe un correo válido.' }) @MaxLength(254)` |  |

### ConfirmVerifiedEmailDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `code` | `string` | sí | `@IsString() @Length(6, 9) @Matches(/^[\d\s-]+$/, { message: 'El código son seis dígitos.' })` |  |

## `api/src/verifiable-credentials/dto/credentials.dto.ts`

### SetCredentialPolicyDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `enabled` | `boolean` | sí | `@IsBoolean()` |  |
| `justification` | `string` | sí | `@IsString() @MaxLength(500)` |  |

### CredentialReasonDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `reason` | `string` | sí | `@IsString() @MaxLength(500)` |  |

### IssuePendingDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `activityId` | `string` | no | `@IsOptional() @IsUUID()` |  |

### VerifyPresentedDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `credential` | `unknown` | sí | `@IsDefined()` |  |

### VerifyBatchDto

| Campo | Tipo | Obligatorio | Reglas | Nota |
|---|---|---|---|---|
| `codes` | `string[]` | sí | `@IsArray() @ArrayMinSize(1) @ArrayMaxSize(25) @IsString({ each: true }) @MaxLength(40, { each: true })` |  |

