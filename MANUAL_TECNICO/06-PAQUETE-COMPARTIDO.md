# Parte 6 · Paquete `@perfil/shared`: enumeraciones, reglas y constantes comunes

Compilado a `shared/dist` y consumido por la API, la web y el móvil. Es la **fuente única** de estados, etiquetas, máquinas de estado y constantes de los motores: la interfaz muestra exactamente las cifras con que la API calcula.

## `shared/src/enums/activity.enum.ts`

### enum `ActivityOrigin`

Origen de una oportunidad (V3 §12): una interna la organiza la carrera; una
externa la ofrece un proveedor (Cisco, IBM, Coursera…). Para el estudiante
es un único universo de oportunidades.

| Miembro | Valor | Significado |
|---|---|---|
| `INTERNAL` | `'internal'` |  |
| `EXTERNAL` | `'external'` |  |

### enum `ActivityOutcomePolicy`

Qué puede generarse al terminar una oportunidad (V3 §14). Lo decide el
responsable al crearla y Dirección lo aprueba con la oportunidad.

| Miembro | Valor | Significado |
|---|---|---|
| `NONE` | `'none'` |  |
| `PARTICIPATION_ONLY` | `'participation_only'` | V3.2 §28.1: la participación CONFIRMED queda como trayectoria, sin documento. |
| `INTERNAL_CONSTANCY` | `'internal_constancy'` | Constancia interna automática al confirmar la participación (§14.1). |
| `INSTITUTION_ISSUED_CERTIFICATE` | `'institution_issued_certificate'` | V3.2 §28.3: la institución (Univalle u otro actor institucional) emite un certificado. Afinia no se atribuye la autoría: guarda el emisor real. |
| `EXTERNAL_CREDENTIAL_EXPECTED` | `'external_credential_expected'` | Un tercero emite una credencial que el estudiante adjunta después (§14.2). |
| `OTHER_AUTHORIZED_RESOURCE` | `'other_authorized_resource'` | Histórico (V3): ya no se ofrece (V3.2 §28 enumera cinco opciones). Se conserva para no romper datos anteriores; no hay actividades con él. |

### constante `INTERNAL_OUTCOME_POLICIES`

V3.2 §28: lo que una actividad interna puede ofrecer al terminar, en orden.

```ts
[
  ActivityOutcomePolicy.NONE,
  ActivityOutcomePolicy.PARTICIPATION_ONLY,
  ActivityOutcomePolicy.INTERNAL_CONSTANCY,
  ActivityOutcomePolicy.INSTITUTION_ISSUED_CERTIFICATE,
  ActivityOutcomePolicy.EXTERNAL_CREDENTIAL_EXPECTED,
]
```

### función `cuentaComoTrayectoria`

V7.1 D04: qué participación confirmada cuenta como experiencia de la
trayectoria.

Con «Sin resultado» la asistencia es solo operativa: se registra y se
conserva, pero no suma afinidad ni respaldo, no respalda tecnologías y no
entra al resumen exportable. «Solo participación» y el certificado
institucional cuentan una única experiencia. La constancia interna
histórica se lee como «Solo participación», que es lo que ya decía la
interfaz («la asistencia registrada queda en tu trayectoria»).

Firma: `(policy: ActivityOutcomePolicy | string | null | undefined) → boolean`

```ts
export function cuentaComoTrayectoria(policy: ActivityOutcomePolicy | string | null | undefined): boolean {
  return policy !== ActivityOutcomePolicy.NONE;
}
```

### constante `OUTCOME_POLICY_LABEL`

```ts
{
  [ActivityOutcomePolicy.NONE]: 'Sin resultado',
  [ActivityOutcomePolicy.PARTICIPATION_ONLY]: 'Solo participación',
  [ActivityOutcomePolicy.INTERNAL_CONSTANCY]: 'Constancia interna',
  [ActivityOutcomePolicy.INSTITUTION_ISSUED_CERTIFICATE]: 'Certificado emitido por la institución',
  [ActivityOutcomePolicy.EXTERNAL_CREDENTIAL_EXPECTED]: 'Credencial externa esperada',
  [ActivityOutcomePolicy.OTHER_AUTHORIZED_RESOURCE]: 'Otro recurso (histórico)',
}
```

### enum `ExternalCredentialSource`

De dónde viene una credencial externa (V3 §15, §16).

  OPPORTUNITY         — de una oportunidad de Afinia en la que el estudiante
                        fue aceptado (externa) o confirmado (interna que
                        conduce a una credencial de un tercero).
  HISTORICAL_EXTERNAL — obtenida antes de Afinia o fuera de ella. No exige
                        recrear ninguna oportunidad.

| Miembro | Valor | Significado |
|---|---|---|
| `OPPORTUNITY` | `'opportunity'` |  |
| `HISTORICAL_EXTERNAL` | `'historical_external'` |  |

### enum `ActivityType`

| Miembro | Valor | Significado |
|---|---|---|
| `ACADEMICA` | `'academica'` |  |
| `EXTRACURRICULAR` | `'extracurricular'` |  |

### enum `ActivityCategory`

| Miembro | Valor | Significado |
|---|---|---|
| `TALLER_ACADEMICO` | `'taller_academico'` |  |
| `CLASE_ESPEJO` | `'clase_espejo'` |  |
| `SEMINARIO` | `'seminario'` |  |
| `CHARLA` | `'charla'` |  |
| `CURSO_EXTERNO_RECOMENDADO` | `'curso_externo_recomendado'` |  |
| `RETO` | `'reto'` |  |
| `HACKATHON` | `'hackathon'` |  |
| `CONVOCATORIA` | `'convocatoria'` |  |
| `ACTIVIDAD_SOCIEDAD_CIENTIFICA` | `'actividad_sociedad_cientifica'` |  |
| `CLUB_ESTUDIO` | `'club_estudio'` |  |
| `TUTORIA` | `'tutoria'` |  |
| `INVESTIGACION` | `'investigacion'` |  |
| `RESPONSABILIDAD_SOCIAL` | `'responsabilidad_social'` |  |
| `INTEGRACION` | `'integracion'` |  |
| `RECURSO_DE_APOYO` | `'recurso_de_apoyo'` | Guia, documentacion o material de consulta (Objetivo 7, RN-16). |

### enum `ActivityModality`

| Miembro | Valor | Significado |
|---|---|---|
| `PRESENCIAL` | `'presencial'` |  |
| `VIRTUAL` | `'virtual'` |  |
| `HIBRIDA` | `'hibrida'` |  |

### enum `ActivityStatus`

Ciclo de vida de una actividad (especificacion §22).

  DRAFT     — se está redactando; solo la ve quien la gestiona.
  PUBLISHED — visible, pero todavía sin inscripciones.
  OPEN      — admite inscripciones.
  CLOSED    — cerrada a nuevas inscripciones; aún no ocurrió o no terminó.
  FINISHED  — terminó; es cuando se confirma la participación.
  CANCELLED — no se realizará. Estado final.

| Miembro | Valor | Significado |
|---|---|---|
| `DRAFT` | `'draft'` |  |
| `PUBLISHED` | `'published'` |  |
| `OPEN` | `'open'` |  |
| `CLOSED` | `'closed'` |  |
| `FINISHED` | `'finished'` |  |
| `CANCELLED` | `'cancelled'` |  |

### constante `ACTIVITY_TRANSITIONS`

Máquina de estados explícita (§22).

Se declara como tabla en vez de repartir condiciones por el servicio: así el
ciclo de vida completo se lee de un vistazo y añadir un camino nuevo es
cambiar una línea, no recordar en qué tres sitios había un `if`.

Las ausencias son tan deliberadas como las presencias:

  - de `FINISHED` no se sale. Una actividad que ya ocurrió no deja de haber
    ocurrido, y su participación confirmada ya alimentó perfiles;
  - de `CANCELLED` tampoco: recuperarla sería reabrir algo que se comunicó
    como cancelado. Se crea otra;
  - `CLOSED → OPEN` sí existe, porque cerrar y reabrir inscripciones es una
    decisión ordinaria de quien organiza;
  - volver a `DRAFT` se permite solo desde `PUBLISHED`, y el servicio añade
    una condición que esta tabla no puede expresar: que nadie tenga aún
    participación confirmada.

```ts
{
  // `DRAFT → OPEN` existe porque publicar y abrir inscripciones a la vez es lo
  // que de verdad hace quien termina de redactar una actividad. No salta
  // ningún control: `OPEN` es estrictamente más visible que `PUBLISHED`, así
  // que obligar a dos llamadas añadiría fricción sin ganar nada.
  [ActivityStatus.DRAFT]: [
    ActivityStatus.PUBLISHED,
    ActivityStatus.OPEN,
    ActivityStatus.CANCELLED,
  ],
  [ActivityStatus.PUBLISHED]: [
    ActivityStatus.DRAFT,
    ActivityStatus.OPEN,
    ActivityStatus.CLOSED,
    ActivityStatus.FINISHED,
    ActivityStatus.CANCELLED,
  ],
  [ActivityStatus.OPEN]: [
    ActivityStatus.CLOSED,
    ActivityStatus.FINISHED,
    ActivityStatus.CANCELLED,
  ],
  [ActivityStatus.CLOSED]: [
    ActivityStatus.OPEN,
    ActivityStatus.FINISHED,
    ActivityStatus.CANCELLED,
  ],
  [ActivityStatus.FINISHED]: [],
  [ActivityStatus.CANCELLED]: [],
}
```

### constante `TERMINAL_ACTIVITY_STATUSES`

Estados finales: ya no admiten ningún cambio.

```ts
[
  ActivityStatus.FINISHED,
  ActivityStatus.CANCELLED,
]
```

### constante `REGISTRABLE_ACTIVITY_STATUSES`

Estados en los que un estudiante puede manifestar interés o inscribirse.

```ts
[
  ActivityStatus.PUBLISHED,
  ActivityStatus.OPEN,
]
```

### función `canTransition`

Firma: `(from: ActivityStatus, to: ActivityStatus) → boolean`

```ts
export function canTransition(from: ActivityStatus, to: ActivityStatus): boolean {
  if (from === to) return true;
  return (ACTIVITY_TRANSITIONS[from] ?? []).includes(to);
}
```

### constante `ACTIVITY_STATUS_LABEL`

Etiquetas para la interfaz, en un solo sitio para web y móvil.

```ts
{
  [ActivityStatus.DRAFT]: 'Borrador',
  [ActivityStatus.PUBLISHED]: 'Publicada',
  [ActivityStatus.OPEN]: 'Inscripciones abiertas',
  [ActivityStatus.CLOSED]: 'Inscripciones cerradas',
  [ActivityStatus.FINISHED]: 'Finalizada',
  [ActivityStatus.CANCELLED]: 'Cancelada',
}
```

### enum `ActivityReviewStatus`

Revisión institucional de una actividad (V2 §27.2).

Va aparte del ciclo de vida: aprobar no es publicar, y publicar exige haber
sido aprobada (o no necesitarlo). `null` en la base significa que la
actividad requiere revisión y todavía no se envió.

| Miembro | Valor | Significado |
|---|---|---|
| `NOT_REQUIRED` | `'not_required'` | La crea Dirección: no necesita una segunda autoridad (§27.5). |
| `PENDING` | `'pending'` | Enviada; espera la decisión de Dirección. |
| `OBSERVED` | `'observed'` | Dirección pidió cambios: se edita y se reenvía. |
| `APPROVED` | `'approved'` |  |
| `REJECTED` | `'rejected'` | No se publica. Queda en la historia; no se reaprovecha como aprobada. |

### constante `ACTIVITY_REVIEW_LABEL`

```ts
{
  unsubmitted: 'Sin enviar a revisión',
  [ActivityReviewStatus.NOT_REQUIRED]: 'No requiere revisión',
  [ActivityReviewStatus.PENDING]: 'En revisión por Dirección',
  [ActivityReviewStatus.OBSERVED]: 'Con observaciones',
  [ActivityReviewStatus.APPROVED]: 'Aprobada por Dirección',
  [ActivityReviewStatus.REJECTED]: 'Rechazada',
}
```

### constante `PUBLISHABLE_REVIEW_STATUSES`

Estados de revisión que permiten publicar o abrir (§27.6).

```ts
[
  ActivityReviewStatus.NOT_REQUIRED,
  ActivityReviewStatus.APPROVED,
]
```

### tipo `ActivityReviewAction`

`cancelled`: V3.2 §23.1, quien propuso retiró el envío antes de la decisión.

```ts
export type ActivityReviewAction = 'submitted' | 'approved' | 'observed' | 'rejected' | 'cancelled';
```

## `shared/src/enums/affinity-engine.ts`

### constante `AFFINITY_ENGINE_VERSION`

V3.2 BATCH 15 · versión 5: el área de cada experiencia sale de su contexto
explícito (área + habilidad) y nunca de etiquetas ni de texto (§12.3, §50).

V7.1 D04 · versión 6: la participación confirmada en una actividad «Sin
resultado» queda como asistencia operativa. No suma afinidad ni respaldo.
Pesos, topes y rendimientos no cambian.

V7.1 D01 · versión 7: una credencial externa pendiente de Dirección,
observada o rechazada no suma afinidad ni respaldo; cuenta al aprobarla.
Las anteriores a la revisión obligatoria conservan su comportamiento (C23).
Pesos, topes y rendimientos no cambian.

```ts
7
```

### constante `AFFINITY_BOOT_BACKFILL_BELOW_VERSION`

V7.1 §6.2: el recálculo automático al arrancar la API solo migra
estructura (resultados de versiones anteriores a esta). Un cambio de
reglas —como D04— no se aplica en silencio a todo el padrón. Se recalcula
a pedido, con autorización y después de revisar su impacto. Mientras
tanto, cada estudiante pasa a la versión nueva cuando su propia
trayectoria cambia.

```ts
5
```

> Motor de Afinidad V3 — reglas de cálculo (Especificación Maestra V2, §45 a §52).
> 
> V3 cambia la pregunta: ya no es «hacia dónde se inclina el estudiante» sino
> «qué tan relacionada está su trayectoria RESPALDADA con esta área» (§45.1).
> Por eso lo declarado —intereses, orientación, áreas de mejora,
> disponibilidad, tecnologías de interés— ya **no** suma afinidad: alimenta
> recomendaciones. Solo puntúan participaciones confirmadas, proyectos con
> respaldo y certificados con respaldo (§46). Las cifras de V2 se conservan en
> las instantáneas con `engine_version = 2`.
> 
> Este archivo es la **regla**, no el resultado. Vive en `shared` a propósito:
> el estudiante tiene derecho a ver con qué se le calculó, y la pantalla de
> afinidad (§91) muestra exactamente estas cifras sin volver a escribirlas.
> 
> ## Por qué una parte en la base y otra aquí
> 
> §51 admite dos caminos: almacenar/versionar los pesos o centralizarlos en la
> configuración del motor. Se hacen los dos, cada uno donde sirve:
> 
> - Los **puntos base** de cada señal viven en `affinity_weights`. Son lo único
>   que un director podría querer ajustar, y ahí quedan registrados y
>   auditables sin volver a desplegar.
> - La **estructura** —topes, rendimientos decrecientes, normalización,
>   umbrales— vive aquí. No es un parámetro: cambiarla cambia el significado
>   del número, y eso debe pasar por una versión del motor, no por un UPDATE.
> 
> El motor no usa aprendizaje automático (§48): es determinista, versionado y
> explicable. Dos ejecuciones con los mismos datos dan el mismo resultado.

### enum `AffinitySignalFamily`

Familia de señal para el respaldo y la regla de diversidad (§53, §54).

No es lo mismo que `AffinitySignalType`: aquella dice *qué tipo de registro*
originó la señal; esta dice *de qué clase de prueba* se trata, que es lo que
§54 mira para decidir si un respaldo alto está sostenido por más de una cosa.

| Miembro | Valor | Significado |
|---|---|---|
| `PREFERENCE` | `'preference'` | Lo que el estudiante declara de sí mismo: intereses y habilidades. |
| `ACTIVITY` | `'activity'` | Participación confirmada en actividades institucionales. |
| `PROJECT` | `'project'` | Proyectos del portafolio, propios o como integrante confirmado. |
| `EXTERNAL_CERTIFICATE` | `'external_certificate'` | Certificados emitidos por terceros ajenos a la universidad. |
| `ACADEMIC_REVIEW` | `'academic_review'` | Un actor académico —docente o dirección— dejó constancia del trabajo. |
| `OTHER` | `'other'` | Trazabilidad que no encaja en las anteriores y no está ya contada. |

### constante `INDEPENDENT_SUPPORT_FAMILIES`

Familias que §54 considera independientes entre sí.

`PREFERENCE` y `OTHER` quedan fuera: lo que uno declara de sí mismo no
respalda nada, y «otros» es por definición un cajón heterogéneo.

```ts
[
  AffinitySignalFamily.ACTIVITY,
  AffinitySignalFamily.PROJECT,
  AffinitySignalFamily.EXTERNAL_CERTIFICATE,
  AffinitySignalFamily.ACADEMIC_REVIEW,
]
```

### enum `AffinitySourceEntityType`

Registro concreto del que salió una contribución (§56).

| Miembro | Valor | Significado |
|---|---|---|
| `STUDENT_INTEREST` | `'student_interest'` |  |
| `STUDENT_SKILL` | `'student_skill'` |  |
| `IMPROVEMENT_AREA` | `'improvement_area'` |  |
| `ACTIVITY_REGISTRATION` | `'activity_registration'` |  |
| `PROJECT` | `'project'` |  |
| `EXTERNAL_CERTIFICATE` | `'external_certificate'` |  |
| `PROJECT_EVIDENCE` | `'project_evidence'` |  |
| `ACTIVITY_EVIDENCE` | `'activity_evidence'` |  |
| `INTERNAL_CONSTANCY` | `'internal_constancy'` |  |
| `PROJECT_FEEDBACK` | `'project_feedback'` |  |

### constante `DIMINISHING`

Rendimientos decrecientes (§51.2, §51.3, §51.4).

La segunda actividad confirmada de un área enseña menos que la primera. No
es una penalización: es que la información nueva que aporta una repetición
es menor. El último valor se aplica a todo lo que venga después.

El orden importa y es deterministo: las señales se ordenan de mayor a menor
puntaje base antes de aplicar la escala, de modo que el multiplicador del
100 % le toca siempre a la señal más fuerte. Si dependiera del orden de
inserción, dos estudiantes con los mismos datos podrían obtener números
distintos.

```ts
{
  /** §51.2 — actividades. */
  ACTIVITY: [1, 0.7, 0.5, 0.3] as const,
  /** §51.3 y §51.4 — proyectos y certificados. */
  PROJECT: [1, 0.75, 0.5, 0.25] as const,
} as const
```

### función `diminishingFactor`

Multiplicador que corresponde a la enésima señal (0 indexado).

Firma: `(scale: readonly number[], index: number) → number`

```ts
export function diminishingFactor(scale: readonly number[], index: number): number {
  return scale[Math.min(index, scale.length - 1)];
}
```

### constante `AFFINITY_CAPS`

Topes por familia y área (§51).

Existen para que ninguna familia pueda dominar un área por acumulación. Un
estudiante con quince certificados de un curso de fin de semana no tiene más
afinidad que uno con tres: tiene más certificados.

```ts
{
  /** V3 §45.1: lo declarado ya no suma afinidad. */
  PREFERENCE: 0,
  INTEREST: 0,
  SKILL: 0,
  /** V3 §47.1 */
  ACTIVITY: 25,
  /** V3 §47.2 */
  PROJECT: 50,
  /** V3 §47.3 */
  CERTIFICATE: 25,
} as const
```

### constante `AFFINITY_POINTS_V3`

Puntos base de afinidad V3 (§47). Son la escala del motor: viven aquí y en
`affinity_weights`, que una migración alinea con estos valores.

```ts
{
  ACTIVITY_CONFIRMED: 10,
  PROJECT_DECLARED: 0,
  PROJECT_SUPPORTED: 10,
  PROJECT_CORROBORATED: 18,
  PROJECT_REVIEWED: 22,
  PROJECT_FLAGGED: 0,
  CERTIFICATE_DECLARED: 0,
  CERTIFICATE_SUPPORTED: 8,
  CERTIFICATE_CORROBORATED: 15,
} as const
```

### constante `AFFINITY_POINTS_V4`

Puntos base de afinidad V4 (V3.1 §35). Lo SUPPORTED ya no suma afinidad:
puede sumar respaldo (§37), pero la afinidad mide trayectoria corroborada.

```ts
{
  ...AFFINITY_POINTS_V3,
  PROJECT_SUPPORTED: 0,
  CERTIFICATE_SUPPORTED: 0,
} as const
```

### constante `AFFINITY_MAX_RAW`

Máximo directo de afinidad por área (V3 §47): 25 + 50 + 25 = 100.

`AFFINITY_SCORE = round(min(100, actividades + proyectos + certificados))`.
No se compara contra el área más fuerte del propio estudiante (§47.4).

```ts
100
```

### constante `SUPPORT_CAPS`

Topes de respaldo por familia (§53). Suman exactamente 100.

```ts
{
  /** §53.1 */
  ACTIVITY: 20,
  /** §53.2 */
  PROJECT: 45,
  /** §53.3 */
  CERTIFICATE: 25,
  /** §53.4 */
  OTHER: 10,
} as const
```

### constante `SUPPORT_POINTS`

Puntos de respaldo (§53). No son configurables en base: son la escala.

```ts
{
  /** §53.1 — cada participación confirmada. */
  ACTIVITY_CONFIRMED: 8,
  /**
   * §53.1 — una constancia interna refuerza el **mismo** evento.
   *
   * No crea un segundo evento de afinidad (§55): la participación ya se contó
   * una vez. Lo que la constancia añade es trazabilidad, no experiencia.
   */
  CONSTANCY: 4,
  /** §53.2 — por proyecto, según su nivel de respaldo. */
  PROJECT_DECLARED: 0,
  PROJECT_SUPPORTED: 8,
  PROJECT_CORROBORATED: 15,
  PROJECT_REVIEWED: 20,
  PROJECT_FLAGGED: 0,
  /** §53.3 — por certificado, según su nivel de respaldo. */
  CERTIFICATE_DECLARED: 0,
  CERTIFICATE_SUPPORTED: 8,
  CERTIFICATE_CORROBORATED: 15,
  /** §53.4 — señales de trazabilidad todavía no contadas. */
  ACADEMIC_REVIEW: 5,
  ACTIVITY_EVIDENCE: 3,
  STANDALONE_CONSTANCY: 4,
} as const
```

### constante `LEVEL_THRESHOLDS`

Umbrales de nivel (§54).

§54 los define para el respaldo. Se usan también para la afinidad porque
ahora ambos puntajes viven en la misma escala de 0 a 100 y tener dos tablas
de cortes distintas solo confundiría a quien lee la pantalla.

```ts
{
  /** 0–24 */
  LOW_MAX: 24,
  /** 25–59 */
  MEDIUM_MAX: 59,
  /** 60–100 */
} as const
```

### constante `AFFINITY_EXCLUDED_REASON`

Señales que §50 excluye del cálculo de afinidad.

Se listan para poder explicarlas: la pantalla (§91) no solo dice qué suma,
también dice qué se tuvo en cuenta y **no** sumó, que es la mitad de la
explicación y la que suele faltar.

```ts
{
  interest:
    'Interés declarado: orienta tus recomendaciones, pero no suma afinidad (V2 §45.1).',
  improvement_area:
    'Área en la que quieres mejorar: orienta tus recomendaciones, pero no suma afinidad (V2 §45.1).',
  project_without_skills:
    'Confirma en el proyecto las tecnologías que usaste: así sabemos a qué áreas pertenece tu experiencia (V2 §48).',
  activity_interested:
    'Interés en una actividad: marcar interés es una intención, no una experiencia (§23).',
  activity_registered:
    'Inscripción sin participación confirmada: inscribirse tampoco es haber participado (§23).',
  constancy:
    'Constancia interna: respalda la participación que ya se contó, no la vuelve a contar (§55).',
  evidence:
    'Evidencia de proyecto: mejora el respaldo del proyecto, no crea un proyecto más (§55).',
}
```

## `shared/src/enums/affinity.enum.ts`

### enum `AffinityLevel`

Nivel de afinidad de un estudiante con un area academica (RF17).

Es una lectura cualitativa del puntaje calculado por el motor. RN-15 obliga
a leerlo como orientacion: no es una nota, no mide rendimiento y no sirve
para decisiones academicas formales.

| Miembro | Valor | Significado |
|---|---|---|
| `LOW` | `'low'` |  |
| `MEDIUM` | `'medium'` |  |
| `HIGH` | `'high'` |  |

### enum `AffinitySignalType`

Familia de senal que alimenta el motor de afinidad (RN-14).

RN-14 enumera las fuentes que el calculo debe considerar: intereses
declarados, participacion en actividades, proyectos, evidencias,
certificados externos y areas academicas relacionadas. Cada contribucion
al puntaje se clasifica en una de estas familias para que el estudiante
pueda ver de donde sale su afinidad.

| Miembro | Valor | Significado |
|---|---|---|
| `INTEREST` | `'interest'` | Interes declarado por el propio estudiante en su perfil. |
| `SKILL` | `'skill'` | Habilidad declarada; pondera segun el nivel indicado. |
| `IMPROVEMENT_AREA` | `'improvement_area'` | Area en la que el estudiante declaro querer mejorar. |
| `ACTIVITY` | `'activity'` | Interes, inscripcion o participacion confirmada en una actividad. |
| `PROJECT` | `'project'` | Proyecto del portafolio, propio o como integrante aceptado. |
| `EVIDENCE` | `'evidence'` | Evidencia academica cargada por el estudiante. |
| `CERTIFICATE` | `'certificate'` | Certificado externo adjuntado al perfil. |
| `CONSTANCY` | `'constancy'` | Constancia interna emitida por el director de carrera. |

### enum `AffinityWeightCode`

Codigo de ponderacion configurable del motor (RN-14).

RN-14 exige que el calculo use "mecanismos de ponderacion definidos para el
sistema". Cada codigo es una fila de `affinity_weights`: el motor lee sus
puntos desde la base, no desde el codigo fuente, de modo que la regla
aplicada queda registrada y es auditable.

Una familia de senal puede tener varios codigos cuando el peso depende del
detalle: una habilidad pondera segun su nivel y una actividad segun si el
estudiante solo mostro interes, se inscribio o participo de forma
confirmada.

| Miembro | Valor | Significado |
|---|---|---|
| `INTEREST` | `'interest'` |  |
| `INTEREST_PRIORITY_1` | `'interest_priority_1'` | Interes segun la prioridad que le dio el estudiante (§51.1). Sustituyen a `INTEREST`, que valia lo mismo para todas. Que alguien ponga un area en primer lugar y otra en quinto es informacion, y tratarlas igual era desperdiciarla. |
| `INTEREST_PRIORITY_2` | `'interest_priority_2'` |  |
| `INTEREST_PRIORITY_3` | `'interest_priority_3'` |  |
| `INTEREST_PRIORITY_4` | `'interest_priority_4'` |  |
| `INTEREST_PRIORITY_5` | `'interest_priority_5'` |  |
| `IMPROVEMENT_AREA` | `'improvement_area'` |  |
| `SKILL_BASIC` | `'skill_basic'` |  |
| `SKILL_INTERMEDIATE` | `'skill_intermediate'` |  |
| `SKILL_ADVANCED` | `'skill_advanced'` |  |
| `ACTIVITY_INTERESTED` | `'activity_interested'` |  |
| `ACTIVITY_REGISTERED` | `'activity_registered'` |  |
| `ACTIVITY_CONFIRMED` | `'activity_confirmed'` |  |
| `PROJECT_OWNED` | `'project_owned'` |  |
| `PROJECT_MEMBER` | `'project_member'` |  |
| `PROJECT_DECLARED` | `'project_declared'` | Proyecto segun su nivel de respaldo (§51.3). Sustituyen a `PROJECT_OWNED`/`PROJECT_MEMBER`, que puntuaban igual un proyecto con repositorio publico y revision docente que uno del que solo existe su descripcion. Ser el autor ya no vale mas que ser integrante: lo que vale es lo que se puede comprobar. |
| `PROJECT_SUPPORTED` | `'project_supported'` |  |
| `PROJECT_CORROBORATED` | `'project_corroborated'` |  |
| `PROJECT_REVIEWED` | `'project_reviewed'` |  |
| `PROJECT_FLAGGED` | `'project_flagged'` |  |
| `EVIDENCE` | `'evidence'` |  |
| `CERTIFICATE` | `'certificate'` |  |
| `CERTIFICATE_DECLARED` | `'certificate_declared'` | Certificado externo segun lo que el validador pudo corroborar (§51.4). |
| `CERTIFICATE_SUPPORTED` | `'certificate_supported'` |  |
| `CERTIFICATE_CORROBORATED` | `'certificate_corroborated'` |  |
| `CONSTANCY` | `'constancy'` |  |

### enum `AffinityMatchType`

Como se determino que una senal corresponde a un area academica (RN-14).

RN-14 habla de "reglas, etiquetas, puntuaciones y coincidencias". Este campo
distingue cuando el area vino declarada de cuando el sistema la dedujo, para
que la explicacion que ve el estudiante sea honesta sobre su procedencia.

| Miembro | Valor | Significado |
|---|---|---|
| `DECLARED` | `'declared'` | El area estaba declarada de forma explicita en el registro de origen. |
| `TAG` | `'tag'` | Coincidencia entre las tecnologias del proyecto y las etiquetas del area. |
| `TEXT` | `'text'` | Coincidencia de texto con el nombre o las etiquetas del area. |
| `INHERITED` | `'inherited'` | Heredada del proyecto o de la actividad que respalda el registro. |

### enum `AffinityCalculationStatus`

Resultado de una ejecucion del motor de afinidad (RF17).

RF17 define un camino de fallo explicito: "informar que todavia no existe
informacion suficiente o que no fue posible realizar el calculo". Por eso el
calculo distingue entre haber producido afinidades y no tener todavia datos
con que trabajar; no son lo mismo y la interfaz debe decirlo distinto.

| Miembro | Valor | Significado |
|---|---|---|
| `CALCULATED` | `'calculated'` | Se produjeron afinidades a partir de la informacion disponible. |
| `INSUFFICIENT_DATA` | `'insufficient_data'` | El perfil aun no reune senales suficientes para orientar. |

## `shared/src/enums/ai.enum.ts`

### enum `AiProvider`

Asistente de IA (especificación V2 §43).

La IA interpreta y sugiere; las reglas deterministas de Afinia deciden
(§5.3). Nada de lo que devuelve cambia afinidad, respaldo, aprobaciones,
participación ni constancias: una sugerencia solo tiene efecto cuando una
persona autorizada la acepta y la guarda por el camino normal.

| Miembro | Valor | Significado |
|---|---|---|
| `NONE` | `'none'` |  |
| `OPENAI_COMPATIBLE` | `'openai_compatible'` |  |

### enum `AiTaskType`

Tareas permitidas (§43.2). Fuera de esta lista la IA no se usa.

| Miembro | Valor | Significado |
|---|---|---|
| `TAG_SUGGESTION` | `'TAG_SUGGESTION'` |  |
| `EVIDENCE_SUMMARY` | `'EVIDENCE_SUMMARY'` |  |
| `INCONSISTENCY_EXPLANATION` | `'INCONSISTENCY_EXPLANATION'` |  |
| `CV_TEXT_ASSIST` | `'CV_TEXT_ASSIST'` |  |
| `ANALYTICS_NARRATIVE` | `'ANALYTICS_NARRATIVE'` |  |
| `CONTENT_MODERATION_FLAG` | `'CONTENT_MODERATION_FLAG'` |  |

### enum `AiRunStatus`

| Miembro | Valor | Significado |
|---|---|---|
| `COMPLETED` | `'completed'` |  |
| `FAILED` | `'failed'` | El proveedor no respondió, tardó demasiado o devolvió algo inservible. |

### constante `AI_TASK_LABEL`

```ts
{
  [AiTaskType.TAG_SUGGESTION]: 'Sugerencia de etiquetas',
  [AiTaskType.EVIDENCE_SUMMARY]: 'Resumen de evidencias',
  [AiTaskType.INCONSISTENCY_EXPLANATION]: 'Explicación de inconsistencias',
  [AiTaskType.CV_TEXT_ASSIST]: 'Ayuda de redacción del CV',
  [AiTaskType.ANALYTICS_NARRATIVE]: 'Narrativa de tendencias',
  [AiTaskType.CONTENT_MODERATION_FLAG]: 'Moderación de contenido',
}
```

### enum `CvAssistMode`

Modos de la ayuda de redacción del CV (§61.3).

| Miembro | Valor | Significado |
|---|---|---|
| `IMPROVE` | `'improve'` |  |
| `SUMMARIZE` | `'summarize'` |  |
| `REORGANIZE` | `'reorganize'` |  |
| `ALTERNATIVES` | `'alternatives'` |  |

### enum `TeamNameStatus`

Estado del nombre de un equipo (§44).

| Miembro | Valor | Significado |
|---|---|---|
| `OK` | `'ok'` |  |
| `FLAGGED` | `'flagged'` | La IA lo marcó como ambiguo: no se comparte hasta corregirlo. |

## `shared/src/enums/avatar.ts`

### constante `AVATAR_KEYS`

Avatares de catálogo (V3 §11.2).

El estudiante elige una ilustración predeterminada en lugar de subir una
foto: no hay imágenes que moderar ni datos biométricos que proteger. La API
solo acepta estas claves; la web y el móvil las dibujan.

```ts
[
  'code', 'cpu', 'database', 'globe', 'shield', 'smartphone',
  'terminal', 'layers', 'zap', 'book', 'compass', 'star',
] as const
```

### tipo `AvatarKey`

```ts
export type AvatarKey = (typeof AVATAR_KEYS)[number];
```

## `shared/src/enums/collaboration.enum.ts`

> Colaboración entre estudiantes (especificación §42 a §47, §73.6).
> 
> Todo lo de aquí comparte una regla: **nada ocurre sin consentimiento**. Un QR
> no crea un contacto (§45), una sugerencia no envía una invitación (§47) y una
> conversación solo existe entre quienes ya aceptaron tratarse (§42).

### enum `ContactRequestStatus`

Estado de una solicitud de contacto (§45).

| Miembro | Valor | Significado |
|---|---|---|
| `PENDING` | `'pending'` |  |
| `ACCEPTED` | `'accepted'` |  |
| `REJECTED` | `'rejected'` |  |
| `CANCELLED` | `'cancelled'` | Quien la envió se arrepintió antes de que la respondieran. |

### enum `ContactSource`

Cómo se conocieron.

Sirve para explicar de dónde salió un contacto, no para puntuar a nadie.

| Miembro | Valor | Significado |
|---|---|---|
| `QR` | `'qr'` | Escaneó su QR (§43, §45). |
| `SUGGESTION` | `'suggestion'` | Lo encontró entre las sugerencias de compañeros (§62). |
| `DIRECTORY` | `'directory'` | Lo buscó por su cuenta. |

### enum `TeamNeedStatus`

Situación de una necesidad de equipo (§46).

| Miembro | Valor | Significado |
|---|---|---|
| `OPEN` | `'open'` | Busca integrantes. |
| `CLOSED` | `'closed'` | Ya no busca: se cubrió o se abandonó. |

### enum `AvailabilityRequirement`

Disponibilidad que una necesidad pide de sus integrantes (§46).

| Miembro | Valor | Significado |
|---|---|---|
| `ANY` | `'any'` | Cualquiera sirve. |
| `OPEN_OR_LOOKING` | `'open_or_looking'` | Quien escuche propuestas o esté buscando. |
| `LOOKING` | `'looking'` | Solo quien declaró estar buscando activamente. |

### enum `TeamStatus`

Situación de un equipo (§46).

| Miembro | Valor | Significado |
|---|---|---|
| `FORMING` | `'forming'` |  |
| `ACTIVE` | `'active'` |  |
| `CLOSED` | `'closed'` |  |

### enum `TeamApplicationStatus`

Estado de una postulación a una necesidad de equipo (V3 §31, §55).

| Miembro | Valor | Significado |
|---|---|---|
| `PENDING` | `'pending'` |  |
| `ACCEPTED` | `'accepted'` |  |
| `REJECTED` | `'rejected'` |  |
| `WITHDRAWN` | `'withdrawn'` | El propio estudiante la retiró; puede volver a postular. |

### constante `TEAM_APPLICATION_REJECTION_REASONS`

Motivos de rechazo predefinidos (V3 §55): sin texto libre innecesario.
«Otro motivo» exige un comentario breve; en los demás es opcional.

```ts
[
  { code: 'skills_not_matching', label: 'Buscamos otras habilidades' },
  { code: 'team_full', label: 'El equipo ya está completo' },
  { code: 'schedule', label: 'La disponibilidad no coincide' },
  { code: 'chose_other_profile', label: 'Elegimos otro perfil para este cupo' },
  { code: 'other', label: 'Otro motivo' },
] as const
```

### tipo `TeamApplicationRejectionReason`

```ts
export type TeamApplicationRejectionReason = (typeof TEAM_APPLICATION_REJECTION_REASONS)[number]['code'];
```

### enum `TeamInvitationStatus`

Estado de una invitación a un equipo (§47).

| Miembro | Valor | Significado |
|---|---|---|
| `PENDING` | `'pending'` |  |
| `ACCEPTED` | `'accepted'` |  |
| `DECLINED` | `'declined'` |  |
| `CANCELLED` | `'cancelled'` |  |

### enum `ConversationKind`

Clase de conversación del chat **retirado** (V2 §57).

Solo la usa la entidad de las conversaciones históricas, que se conservan
sin acceso funcional. No se crean conversaciones nuevas.

| Miembro | Valor | Significado |
|---|---|---|
| `DIRECT` | `'direct'` |  |
| `TEAM` | `'team'` |  |

### constante `TEAM_SUGGESTION_WEIGHTS`

Factores de la sugerencia de integrantes (§47).

La ponderación es la que fija la especificación. Se expone junto a cada
sugerencia porque §47 cierra con «la recomendación debe explicar razones».

```ts
{
  /** Cuánto de lo que falta cubre esta persona. */
  SKILL_COVERAGE: 50,
  /** Afinidad con el área o el proyecto del que trata la necesidad. */
  CONTEXT_AFFINITY: 20,
  /** Disponibilidad declarada. */
  AVAILABILITY: 15,
  /** Respaldo de trayectoria relacionado. */
  SUPPORT: 15,
} as const
```

### enum `TeamSuggestionReason`

Por qué se sugiere a alguien para un equipo (§47, §93).

| Miembro | Valor | Significado |
|---|---|---|
| `SKILL_COVERAGE` | `'skill_coverage'` |  |
| `CONTEXT_AFFINITY` | `'context_affinity'` |  |
| `AVAILABILITY` | `'availability'` |  |
| `SUPPORT_BACKED` | `'support_backed'` |  |
| `ALREADY_COVERED` | `'already_covered'` | Ya está en el equipo o cubre algo que el equipo ya tiene. |

### constante `TEAM_SUGGESTION_REASON_LABEL`

```ts
{
  [TeamSuggestionReason.SKILL_COVERAGE]: 'Cubre habilidades que faltan',
  [TeamSuggestionReason.CONTEXT_AFFINITY]: 'Tiene afinidad con el área del equipo',
  [TeamSuggestionReason.AVAILABILITY]: 'Declaró disponibilidad',
  [TeamSuggestionReason.SUPPORT_BACKED]: 'Su trayectoria en el área está respaldada',
  [TeamSuggestionReason.ALREADY_COVERED]: 'El equipo ya cubre lo que aporta',
}
```

### constante `PUBLIC_SLUG_LENGTH`

Longitud del identificador público opaco (§43).

```ts
12
```

### constante `PUBLIC_SLUG_ALPHABET`

Alfabeto del slug público (§43).

Sin vocales ni caracteres que se confundan al leerlos en voz alta o al
teclearlos desde un papel: nada de `0`, `O`, `1`, `l`, `I`. Sin vocales
tampoco sale por azar ninguna palabra que a nadie le apetezca llevar como
identificador.

```ts
'23456789bcdfghjkmnpqrstvwxyz'
```

### enum `ContactChannelType`

Canales de contacto externos (V2 §59). Afinia no tiene chat (§57): enlaza al
canal que el estudiante decidió compartir.

| Miembro | Valor | Significado |
|---|---|---|
| `TEAMS` | `'teams'` |  |
| `WHATSAPP` | `'whatsapp'` |  |
| `LINKEDIN` | `'linkedin'` |  |
| `EMAIL` | `'email'` |  |
| `LINK` | `'link'` |  |

### constante `CONTACT_CHANNEL_LABEL`

```ts
{
  [ContactChannelType.TEAMS]: 'Microsoft Teams',
  [ContactChannelType.WHATSAPP]: 'WhatsApp',
  [ContactChannelType.LINKEDIN]: 'LinkedIn',
  [ContactChannelType.EMAIL]: 'Correo de contacto',
  [ContactChannelType.LINK]: 'Otro enlace',
}
```

### constante `CONTACT_ALIAS_MAX`

Límites de la nota personal sobre un contacto (V2 §56).

```ts
60
```

### constante `CONTACT_CONTEXT_MAX`

```ts
300
```

## `shared/src/enums/constancy.enum.ts`

### enum `ConstancyStatus`

| Miembro | Valor | Significado |
|---|---|---|
| `PENDING` | `'pending'` |  |
| `AUTHORIZED` | `'authorized'` |  |
| `REJECTED` | `'rejected'` |  |

## `shared/src/enums/evidence.enum.ts`

### enum `EvidenceType`

| Miembro | Valor | Significado |
|---|---|---|
| `LINK` | `'link'` |  |
| `FILE` | `'file'` |  |

## `shared/src/enums/gamification.enum.ts`

> Gamificación (especificación §66).
> 
> §66 abre con la frase que lo gobierna todo: **es independiente de la
> afinidad**, y nunca `puntos → afinidad`. Son dos sistemas que miran cosas
> distintas. La afinidad dice hacia dónde se inclina alguien y cuánto lo
> sostiene; los puntos reconocen que hizo algo. Un estudiante con muchos puntos
> no tiene por eso más afinidad con nada, y el motor de afinidad no lee esta
> tabla por ningún camino.

### enum `GamificationTrigger`

Hechos que §66 admite premiar.

La lista es cerrada y es literalmente la de §66. Lo que **no** está aquí lo
dice la misma sección sin ambigüedad: nada de intereses, autodeclaraciones,
mensajes, archivos repetidos ni proyectos vacíos. Todos esos son cosas que
uno declara o acumula; ninguno es algo que haya hecho.

| Miembro | Valor | Significado |
|---|---|---|
| `PARTICIPACION_CONFIRMADA` | `'participacion_confirmada'` | Participación confirmada por el responsable de la actividad (§23). |
| `PRIMER_PROYECTO_RESPALDADO` | `'primer_proyecto_respaldado'` | El primer proyecto que alcanza respaldo: deja de ser solo una declaración. |
| `PROYECTO_CORROBORADO` | `'proyecto_corroborado'` | Un proyecto llega a corroborado o revisado (§36). |
| `COLABORACION_ACEPTADA` | `'colaboracion_aceptada'` | Una colaboración aceptada: contacto, equipo o contribución confirmada. |
| `HITO_TRAYECTORIA` | `'hito_trayectoria'` | Un hito de trayectoria: el respaldo de un área cruza un umbral (§54). |
| `RECONOCIMIENTO_DOCENTE` | `'reconocimiento_docente'` | Un reto que un docente definió y reconoció a un estudiante de su alcance. Lo verifica una persona responsable: no es una autodeclaración. Sus puntos los fija el propio reto. |
| `RECURSO_COMPLETADO_ATESTIGUADO` | `'recurso_completado_atestiguado'` | V5 §10: un docente da fe, con sustento, de que el estudiante completó un recurso. Abrirlo, descargarlo o guardarlo en favoritos no lo dispara. |
| `PROYECTO_REGISTRADO` | `'proyecto_registrado'` | @deprecated §66: un proyecto recién registrado es un proyecto vacío. |
| `EVIDENCIA_ADJUNTA` | `'evidencia_adjunta'` | @deprecated §66: los archivos repetidos no son mérito. |
| `CERTIFICADO_EXTERNO` | `'certificado_externo'` | @deprecated §66: adjuntar un certificado es una autodeclaración. |
| `CONSTANCIA_INTERNA` | `'constancia_interna'` | @deprecated El evento premiado es la participación, no la constancia (§55). |
| `PERFIL_COMPLETO` | `'perfil_completo'` | @deprecated §66: completar el perfil es autodeclararse. |

### constante `V5_GAMIFICATION_FAMILY`

V5 §10: las tres familias que se premian. Son los únicos disparadores que
generan eventos nuevos y los únicos que un criterio nuevo puede usar:

- ACTIVITY_PARTICIPATION_CONFIRMED → `participacion_confirmada`, al confirmar
  la asistencia (nunca por interés, solicitud ni admisión).
- PROJECT_TEACHER_RECOGNITION → `proyecto_corroborado`, que desde V4.1 solo
  llega por un reconocimiento docente motivado (no por el respaldo solo).
- RESOURCE_COMPLETION_ATTESTED → `recurso_completado_atestiguado`.

Los demás quedan retirados: sus eventos pasados se conservan.

```ts
{
  participacion_confirmada: 'ACTIVITY_PARTICIPATION_CONFIRMED',
  proyecto_corroborado: 'PROJECT_TEACHER_RECOGNITION',
  recurso_completado_atestiguado: 'RESOURCE_COMPLETION_ATTESTED',
}
```

### constante `ACTIVE_GAMIFICATION_TRIGGERS`

Disparadores vigentes, los únicos que generan eventos nuevos (V5 §10).

```ts
[
  GamificationTrigger.PARTICIPACION_CONFIRMADA,
  GamificationTrigger.PROYECTO_CORROBORADO,
  GamificationTrigger.RECURSO_COMPLETADO_ATESTIGUADO,
]
```

### constante `SYSTEM_GAMIFICATION_TRIGGERS`

Hechos que un criterio puede premiar (V5 §10: solo las tres familias).

```ts
ACTIVE_GAMIFICATION_TRIGGERS
```

### constante `GAMIFICATION_POINTS`

Puntos de cada acción. Son el reconocimiento, no una medida de nadie.

```ts
{
  [GamificationTrigger.PARTICIPACION_CONFIRMADA]: 10,
  [GamificationTrigger.PRIMER_PROYECTO_RESPALDADO]: 25,
  [GamificationTrigger.PROYECTO_CORROBORADO]: 20,
  [GamificationTrigger.COLABORACION_ACEPTADA]: 8,
  [GamificationTrigger.HITO_TRAYECTORIA]: 15,
  [GamificationTrigger.RECURSO_COMPLETADO_ATESTIGUADO]: 10,
}
```

### constante `GAMIFICATION_TRIGGER_LABEL`

```ts
{
  [GamificationTrigger.PARTICIPACION_CONFIRMADA]: 'Participación confirmada',
  [GamificationTrigger.PRIMER_PROYECTO_RESPALDADO]: 'Primer proyecto respaldado',
  [GamificationTrigger.PROYECTO_CORROBORADO]: 'Proyecto reconocido por un docente',
  [GamificationTrigger.COLABORACION_ACEPTADA]: 'Colaboración aceptada',
  [GamificationTrigger.HITO_TRAYECTORIA]: 'Hito de trayectoria',
  [GamificationTrigger.RECONOCIMIENTO_DOCENTE]: 'Reto reconocido por un docente',
  [GamificationTrigger.RECURSO_COMPLETADO_ATESTIGUADO]: 'Recurso completado (atestiguado por un docente)',
}
```

### enum `BadgeCode`

Insignias del sistema (§66, §73.8).

Cada una reconoce una cantidad de un hecho concreto. Ninguna depende del
puntaje total: una insignia por acumular puntos premiaría acumular, y lo que
§66 quiere reconocer son cosas hechas.

| Miembro | Valor | Significado |
|---|---|---|
| `PRIMERA_PARTICIPACION` | `'primera_participacion'` |  |
| `CINCO_PARTICIPACIONES` | `'cinco_participaciones'` |  |
| `PRIMER_RESPALDO` | `'primer_respaldo'` |  |
| `TRES_PROYECTOS_CORROBORADOS` | `'tres_proyectos_corroborados'` |  |
| `PRIMERA_COLABORACION` | `'primera_colaboracion'` |  |
| `EQUIPO_FORMADO` | `'equipo_formado'` |  |
| `TRAYECTORIA_RESPALDADA` | `'trayectoria_respaldada'` |  |

### enum `TrajectorySection`

Secciones que el estudiante puede incluir en su resumen (§67).

| Miembro | Valor | Significado |
|---|---|---|
| `BASIC` | `'basic'` |  |
| `BIO` | `'bio'` |  |
| `AREAS` | `'areas'` |  |
| `PROJECTS` | `'projects'` |  |
| `CONTRIBUTIONS` | `'contributions'` |  |
| `TECHNOLOGIES` | `'technologies'` |  |
| `ACTIVITIES` | `'activities'` |  |
| `CERTIFICATES` | `'certificates'` |  |
| `CONSTANCIES` | `'constancies'` |  |
| `EVIDENCES` | `'evidences'` |  |
| `AFFINITY` | `'affinity'` |  |
| `SUPPORT` | `'support'` |  |
| `BADGES` | `'badges'` | V2 §61.1: insignias obtenidas. |
| `ACADEMIC_ACTIVITIES` | `'academic_activities'` | V3 §43.1: actividades internas, separadas por tipo. |
| `EXTRACURRICULAR_ACTIVITIES` | `'extracurricular_activities'` |  |
| `CONTACT` | `'contact'` | V2 §61.1: «contacto autorizado», los canales que el estudiante comparte. |

### constante `TRAJECTORY_SECTIONS`

```ts
[
  TrajectorySection.BASIC,
  TrajectorySection.BIO,
  TrajectorySection.AREAS,
  TrajectorySection.PROJECTS,
  TrajectorySection.CONTRIBUTIONS,
  TrajectorySection.TECHNOLOGIES,
  TrajectorySection.ACTIVITIES,
  TrajectorySection.CERTIFICATES,
  TrajectorySection.CONSTANCIES,
  TrajectorySection.EVIDENCES,
  TrajectorySection.AFFINITY,
  TrajectorySection.SUPPORT,
  TrajectorySection.BADGES,
  TrajectorySection.CONTACT,
  TrajectorySection.ACADEMIC_ACTIVITIES,
  TrajectorySection.EXTRACURRICULAR_ACTIVITIES,
]
```

### constante `TRAJECTORY_SECTION_LABEL`

```ts
{
  [TrajectorySection.BASIC]: 'Datos básicos',
  [TrajectorySection.BIO]: 'Presentación',
  [TrajectorySection.AREAS]: 'Áreas principales',
  [TrajectorySection.PROJECTS]: 'Proyectos',
  [TrajectorySection.CONTRIBUTIONS]: 'Rol y contribución',
  [TrajectorySection.TECHNOLOGIES]: 'Tecnologías',
  [TrajectorySection.ACTIVITIES]: 'Actividades confirmadas',
  [TrajectorySection.CERTIFICATES]: 'Certificados externos',
  [TrajectorySection.CONSTANCIES]: 'Constancias internas',
  [TrajectorySection.EVIDENCES]: 'Evidencias',
  [TrajectorySection.AFFINITY]: 'Afinidad',
  [TrajectorySection.SUPPORT]: 'Nivel de respaldo',
  [TrajectorySection.BADGES]: 'Insignias',
  [TrajectorySection.CONTACT]: 'Contacto',
  [TrajectorySection.ACADEMIC_ACTIVITIES]: 'Actividades académicas internas',
  [TrajectorySection.EXTRACURRICULAR_ACTIVITIES]: 'Actividades extracurriculares internas',
}
```

### constante `CV_SECTIONS`

V3 §43.1: paso 1 del currículo, en este orden. El paso 2 elige ítems
concretos dentro de las secciones de `CV_ITEM_SECTIONS`.

```ts
[
  { key: TrajectorySection.BIO, label: 'Perfil / resumen' },
  // V6 §10.4: cada sección dice qué es; participar no es tener un documento.
  { key: TrajectorySection.PROJECTS, label: 'Proyectos y aportes individuales (con nivel de respaldo)' },
  { key: TrajectorySection.ACADEMIC_ACTIVITIES, label: 'Participaciones académicas registradas (sin documento emitido)' },
  { key: TrajectorySection.EXTRACURRICULAR_ACTIVITIES, label: 'Participaciones extracurriculares registradas (sin documento emitido)' },
  { key: TrajectorySection.CERTIFICATES, label: 'Credenciales externas (emisor y consulta oficial)' },
  { key: TrajectorySection.CONSTANCIES, label: 'Certificados institucionales recibidos (emisor oficial)' },
  { key: TrajectorySection.TECHNOLOGIES, label: 'Habilidades respaldadas' },
  { key: TrajectorySection.BADGES, label: 'Insignias' },
  { key: TrajectorySection.CONTACT, label: 'Contacto' },
]
```

### constante `CV_ITEM_SECTIONS`

```ts
[
  TrajectorySection.PROJECTS,
  TrajectorySection.ACTIVITIES,
  TrajectorySection.ACADEMIC_ACTIVITIES,
  TrajectorySection.EXTRACURRICULAR_ACTIVITIES,
  TrajectorySection.CERTIFICATES,
  TrajectorySection.CONSTANCIES,
  TrajectorySection.TECHNOLOGIES,
  TrajectorySection.BADGES,
]
```

### enum `TrajectoryLevel`

V3 §42: nivel de cada cosa de la trayectoria, en lenguaje natural.

| Miembro | Valor | Significado |
|---|---|---|
| `DECLARED` | `'declared'` |  |
| `SUPPORTED` | `'supported'` |  |
| `CORROBORATED` | `'corroborated'` |  |
| `REVIEWED` | `'reviewed'` |  |
| `INCOMPLETE` | `'incomplete'` |  |

### constante `TRAJECTORY_LEVEL_LABEL`

```ts
{
  [TrajectoryLevel.DECLARED]: { label: 'Declarado', explain: 'Lo registraste tú; todavía nada lo respalda.' },
  [TrajectoryLevel.SUPPORTED]: { label: 'Con respaldo', explain: 'Tiene al menos una fuente que lo apoya.' },
  [TrajectoryLevel.CORROBORATED]: { label: 'Corroborado', explain: 'Una fuente independiente lo confirma.' },
  [TrajectoryLevel.REVIEWED]: { label: 'Revisado', explain: 'Un docente o la Dirección lo revisó.' },
  [TrajectoryLevel.INCOMPLETE]: { label: 'Inconcluso', explain: 'Le falta un paso para contar.' },
}
```

### enum `CvTemplate`

Plantillas del CV (V2 §61.2): pocas, estáticas y mantenibles. No es un
diseñador libre: cambian tipografía, color de acento y densidad, no qué se
afirma.

| Miembro | Valor | Significado |
|---|---|---|
| `CLASSIC` | `'classic'` |  |
| `MODERN` | `'modern'` |  |
| `COMPACT` | `'compact'` |  |

### constante `CV_TEMPLATES`

```ts
[
  { key: CvTemplate.CLASSIC, label: 'Clásica', description: 'Sobria, en blanco y negro, con secciones amplias.' },
  { key: CvTemplate.MODERN, label: 'Moderna', description: 'Títulos en el color de la carrera y líneas de separación.' },
  { key: CvTemplate.COMPACT, label: 'Compacta', description: 'Tipografía con serifa y menos espacio: más contenido por página.' },
]
```

### constante `CV_SUMMARY_MAX`

Largo máximo de la presentación escrita o asistida para el CV.

```ts
1200
```

### constante `TRAJECTORY_SOURCES_NOTICE`

V5 ND-02 y §15.2: cómo leer lo que el resumen incluye. Va aparte del
descargo, que es el texto exacto de la especificación (§61.4).

```ts
'Las participaciones figuran como asistencia registrada por el responsable de cada actividad; '
  + 'no son constancias emitidas por Afinia y se incluyen solo en este resumen informativo. '
  + 'En las credenciales externas, Afinia informa el resultado de la consulta al proveedor en la fecha indicada; no las certifica.'
```

### constante `TRAJECTORY_DISCLAIMER`

V6 §10.4: el texto del resumen, tal cual.

```ts
'Resumen de trayectoria estudiantil — selección de experiencias registradas en Afinia. '
  + 'La fuente y nivel de respaldo de cada entrada se muestran de forma individual. '
  + 'No constituye certificación institucional ni acreditación profesional.'
```

### constante `BACKING_STATES_EXPLAINED`

V6 §10.2: qué significa cada estado de respaldo, en una sola lista que usan
la trayectoria, los proyectos y las credenciales. Ninguno es un certificado.

```ts
[
  { state: 'declared', label: 'Declarado', meaning: 'Lo registraste; no tenemos una señal comprobable suficiente.' },
  { state: 'supported', label: 'Con respaldo', meaning: 'Hay una fuente consultable, un documento o una señal parcial (por ejemplo, el documento se leyó y coincide, o el repositorio muestra la tecnología), sin una verificación individual concluyente. No es tener un certificado.' },
  { state: 'corroborated', label: 'Corroborado', meaning: 'Se contrastó una señal concreta con una fuente según las reglas: el emisor oficial identificó la credencial, o el repositorio y la demo respondieron.' },
  { state: 'reviewed', label: 'Revisado', meaning: 'Una persona identificada (un docente) lo revisó; se indica qué revisó. No es una certificación profesional.' },
  { state: 'inconclusive', label: 'Inconcluso', meaning: 'No se pudo determinar más por falta o indisponibilidad de la prueba (por ejemplo, el emisor no respondió). No es una sospecha de fraude.' },
  { state: 'flagged', label: 'Observado', meaning: 'Algo no coincide; tiene un motivo y se puede corregir para volver a comprobarlo.' },
]
```

## `shared/src/enums/identity.enum.ts`

> Identidad, provisionamiento y activacion de cuentas.
> 
> Afinia no tiene registro publico: una cuenta nace provisionada por el
> administrador y solo la activa quien demuestra control del correo
> institucional (especificacion §9 y §12).

### enum `AccountTokenPurpose`

Proposito de un token de un solo uso (§12).

| Miembro | Valor | Significado |
|---|---|---|
| `ACCOUNT_ACTIVATION` | `'account_activation'` |  |
| `PASSWORD_RESET` | `'password_reset'` |  |

### enum `ImportRowStatus`

Resultado de evaluar una fila del padron antes de aplicarla (§10).
La previsualizacion muestra estos estados; aplicar no produce sorpresas.

| Miembro | Valor | Significado |
|---|---|---|
| `NEW` | `'new'` | La cuenta no existe: se creara. |
| `UPDATE` | `'update'` | La cuenta existe y algun dato seguro cambia. |
| `UNCHANGED` | `'unchanged'` | La cuenta existe y no cambia nada. |
| `CONFLICT` | `'conflict'` | Identidad ambigua: mismo correo con otro codigo, o al reves. No se resuelve solo. |
| `INVALID` | `'invalid'` | La fila no cumple el formato minimo. |

### enum `ImportBatchStatus`

Estado de un lote de importacion (§10.4).

| Miembro | Valor | Significado |
|---|---|---|
| `PREVIEWED` | `'previewed'` | Analizado, pendiente de confirmacion. |
| `APPLIED` | `'applied'` | Cambios escritos en la base. |
| `DISCARDED` | `'discarded'` | Previsualizado y descartado sin aplicar. |
| `FAILED` | `'failed'` | V3.2 §7.5: se intentó aplicar y no se pudo; queda con su motivo. |

## `shared/src/enums/learning-resource.enum.ts`

> Catálogo controlado de recursos y cursos externos (especificación §61).
> 
> §61 es tajante: *«No recomendar URLs arbitrarias obtenidas automáticamente de
> Internet. Usar catálogo controlado»*. Un recurso entra porque alguien de la
> carrera lo revisó y decidió incluirlo, no porque un buscador lo devolviera.
> 
> Hasta aquí, los recursos y los cursos externos se modelaban como
> *actividades* con una categoría especial. Nunca encajaron: un recurso no
> tiene fecha, ni cupo, ni inscripción, ni participación que confirmar. Los 71
> que existían en la base no tenían una sola inscripción, que es la prueba de
> que nadie los trataba como actividades.

### enum `LearningResourceType`

Qué clase de material es.

`EXTERNAL_COURSE` es el único que la recomendación presenta como curso
externo; el resto son recursos de apoyo. La distinción existe porque §61 y
RN-16 los nombran por separado, y porque un curso pide una dedicación que
una guía de consulta no pide.

| Miembro | Valor | Significado |
|---|---|---|
| `EXTERNAL_COURSE` | `'external_course'` | Curso de una plataforma o institución externa. |
| `DOCUMENTATION` | `'documentation'` | Documentación oficial de una tecnología. |
| `GUIDE` | `'guide'` | Guía, tutorial o artículo explicativo. |
| `VIDEO` | `'video'` | Video o serie de videos. |
| `BOOK` | `'book'` | Libro o capítulo. |
| `TOOL` | `'tool'` | Herramienta o entorno para practicar. |
| `PRACTICE` | `'practice'` | Ejercicios, retos o laboratorios para construir experiencia. |

### enum `LearningResourceStatus`

Situación del recurso en el catálogo (§61).

*«Un recurso inactivo no se recomienda, pero se conserva históricamente»*.
Por eso hay un estado y no un borrado: una recomendación de hace seis meses
debe seguir pudiendo explicar a qué apuntaba.

| Miembro | Valor | Significado |
|---|---|---|
| `ACTIVE` | `'active'` |  |
| `INACTIVE` | `'inactive'` |  |

### constante `LEARNING_RESOURCE_TYPE_LABEL`

```ts
{
  // V5 §8: un curso libre es material, no una credencial. El curso externo con
  // credencial es una oportunidad externa, no un recurso de la Biblioteca.
  [LearningResourceType.EXTERNAL_COURSE]: 'Curso de autoaprendizaje (sin acreditación automática)',
  [LearningResourceType.DOCUMENTATION]: 'Documentación',
  [LearningResourceType.GUIDE]: 'Guía o tutorial',
  [LearningResourceType.VIDEO]: 'Video',
  [LearningResourceType.BOOK]: 'Libro',
  [LearningResourceType.TOOL]: 'Herramienta',
  [LearningResourceType.PRACTICE]: 'Práctica o reto',
}
```

### constante `HANDS_ON_RESOURCE_TYPES`

Tipos que sirven para **construir experiencia** (§59).

§59 pide que, ante afinidad alta con respaldo bajo, se recomiende «actividades
prácticas, proyectos y recursos para construir experiencia». Leer
documentación no construye experiencia demostrable; hacer un laboratorio sí.

```ts
[
  LearningResourceType.PRACTICE,
  LearningResourceType.TOOL,
  LearningResourceType.EXTERNAL_COURSE,
]
```

## `shared/src/enums/onboarding.enum.ts`

### enum `OnboardingRunStatus`

Cuestionario Inicial de Orientación Académica (especificacion §16).

Orienta preferencias; no evalua conocimiento. Por eso sus resultados son
*sugerencias* que el estudiante confirma, y nunca alimentan la afinidad por
si solos: lo que alimenta afinidad son los intereses que el estudiante
decide incorporar, no lo que el cuestionario dedujo.

| Miembro | Valor | Significado |
|---|---|---|
| `COMPLETED` | `'completed'` | Respondido; sus areas sugeridas esperan confirmacion. |
| `CONFIRMED` | `'confirmed'` | El estudiante ya eligio que areas incorporar. Cerrado. |
| `SUPERSEDED` | `'superseded'` | Sustituido por una ejecucion posterior. El cuestionario puede repetirse. |

### enum `OnboardingQuestionType`

Forma de respuesta de cada pregunta (§16).

| Miembro | Valor | Significado |
|---|---|---|
| `SINGLE` | `'single'` |  |
| `MULTIPLE` | `'multiple'` |  |

### enum `InterestSource`

De donde salio un interes (§18).

Distinguirlos permite responder algo que el estudiante preguntara tarde o
temprano: por que aparece esta area en mi perfil.

| Miembro | Valor | Significado |
|---|---|---|
| `ONBOARDING` | `'onboarding'` | Sugerido por el cuestionario y confirmado por el estudiante. |
| `MANUAL` | `'manual'` | Elegido directamente del catalogo. |

## `shared/src/enums/portfolio.enum.ts`

### enum `ProjectVisibility`

Nivel de visibilidad de un proyecto del portafolio (RF13, V3 §40).

De más cerrado a más abierto:

 - PRIVATE      Solo el responsable y los integrantes del proyecto.
 - TEAM         Además, los integrantes del equipo de colaboración con el
                que se creó el proyecto (`team_id`, §21.1).
 - TEACHERS     Además, el docente de su alcance académico abre el detalle y
                registra retroalimentación (RF16).
 - PROFILE      Aparece en el perfil dinámico del estudiante.
 - PUBLIC_LINK  Cualquiera con el enlace ve un resumen público: nunca la
                bitácora, la auditoría ni datos privados (§40).

| Miembro | Valor | Significado |
|---|---|---|
| `PRIVATE` | `'private'` |  |
| `TEAM` | `'team'` |  |
| `PROFILE` | `'profile'` |  |
| `TEACHERS` | `'teachers'` |  |
| `PUBLIC_LINK` | `'public_link'` |  |

### enum `ProjectInvitationStatus`

Estado de una invitacion a integrar un proyecto (RF14).

El estudiante invitado solo pasa a ser integrante cuando ACEPTA. Una
invitacion rechazada o cancelada no genera participacion alguna.

| Miembro | Valor | Significado |
|---|---|---|
| `PENDING` | `'pending'` |  |
| `ACCEPTED` | `'accepted'` |  |
| `REJECTED` | `'rejected'` |  |
| `CANCELLED` | `'cancelled'` |  |

## `shared/src/enums/profile.enum.ts`

### enum `ProfileStatus`

| Miembro | Valor | Significado |
|---|---|---|
| `INCOMPLETE` | `'incomplete'` |  |
| `ACTIVE` | `'active'` |  |
| `UPDATED` | `'updated'` |  |

### enum `SkillLevel`

Autoevaluacion de una habilidad (especificacion §21.1).

Tres niveles, no una escala numerica: pedir "del 1 al 5" invita a una
precision que una autoevaluacion no tiene. Y sea cual sea el valor, esto
sigue siendo *autodeclarado*; la experiencia respaldada por proyectos,
actividades o certificados se muestra aparte (§21.2).

| Miembro | Valor | Significado |
|---|---|---|
| `BASIC` | `'basic'` |  |
| `INTERMEDIATE` | `'intermediate'` |  |
| `ADVANCED` | `'advanced'` |  |

### constante `SKILL_LEVELS`

```ts
[
  SkillLevel.BASIC,
  SkillLevel.INTERMEDIATE,
  SkillLevel.ADVANCED,
]
```

### enum `AvailabilityStatus`

Disponibilidad declarada para colaborar (§17.2).

Es una senal para la formacion de equipos, no un compromiso contractual.

| Miembro | Valor | Significado |
|---|---|---|
| `LOOKING` | `'looking'` | Busca activamente sumarse a algo. |
| `OPEN` | `'open'` | Escucha propuestas, sin buscar. |
| `BUSY` | `'busy'` | Sin margen por ahora. |
| `UNSPECIFIED` | `'unspecified'` | Prefiere no declararlo. Es el valor por defecto. |

### enum `CollaborationMode`

Modo de trabajo preferido, parte de `collaboration_preferences` (§17.2).

| Miembro | Valor | Significado |
|---|---|---|
| `REMOTE` | `'remote'` |  |
| `IN_PERSON` | `'in_person'` |  |
| `HYBRID` | `'hybrid'` |  |

### enum `CollaborationInterest`

Tipo de colaboracion que le interesa.

| Miembro | Valor | Significado |
|---|---|---|
| `PROJECTS` | `'projects'` |  |
| `RESEARCH` | `'research'` |  |
| `COMPETITIONS` | `'competitions'` |  |
| `STUDY_GROUPS` | `'study_groups'` |  |
| `VOLUNTEERING` | `'volunteering'` |  |

### enum `PublicProfileField`

Campos que el estudiante puede decidir mostrar en su perfil compartible
(§44).

La lista es cerrada a proposito: el estudiante elige dentro de los limites
del sistema, no fija los limites. Lo que nunca es publicable —correo
institucional, archivos privados, identificadores internos— simplemente no
tiene clave aqui, de modo que no hay configuracion capaz de exponerlo.

| Miembro | Valor | Significado |
|---|---|---|
| `BIO` | `'bio'` |  |
| `AREAS` | `'areas'` |  |
| `AFFINITIES` | `'affinities'` |  |
| `SUPPORT_LEVEL` | `'support_level'` |  |
| `PROJECTS` | `'projects'` |  |
| `SKILLS` | `'skills'` |  |
| `AVAILABILITY` | `'availability'` |  |
| `TRAJECTORY` | `'trajectory'` |  |
| `PHOTO` | `'photo'` | V6 §8.3: la foto propia (si la subió). |

### constante `PUBLIC_PROFILE_FIELDS`

```ts
[
  PublicProfileField.BIO,
  PublicProfileField.AREAS,
  PublicProfileField.AFFINITIES,
  PublicProfileField.SUPPORT_LEVEL,
  PublicProfileField.PROJECTS,
  PublicProfileField.SKILLS,
  PublicProfileField.AVAILABILITY,
  PublicProfileField.TRAJECTORY,
  PublicProfileField.PHOTO,
]
```

### constante `DEFAULT_PUBLIC_VISIBILITY`

Configuracion de visibilidad por defecto.

Todo en `false`: compartir es una decision explicita del estudiante, no algo
que ocurra por no haber mirado la pantalla de privacidad. El nombre no
aparece aqui porque un perfil sin nombre no identifica a nadie; es lo unico
que se muestra siempre cuando el perfil compartible esta activo.

```ts
{
  [PublicProfileField.BIO]: false,
  [PublicProfileField.AREAS]: false,
  [PublicProfileField.AFFINITIES]: false,
  [PublicProfileField.SUPPORT_LEVEL]: false,
  [PublicProfileField.PROJECTS]: false,
  [PublicProfileField.SKILLS]: false,
  [PublicProfileField.AVAILABILITY]: false,
  [PublicProfileField.TRAJECTORY]: false,
  [PublicProfileField.PHOTO]: false,
}
```

## `shared/src/enums/project-backing.enum.ts`

### enum `ProjectBackingTier`

Nivel de respaldo de un proyecto (especificacion §36).

Es una escala de corroboracion tecnica, no de calidad academica. Un proyecto
`DECLARED` puede ser excelente: solo significa que, hasta ahora, lo unico que
existe es lo que su autor escribio.

Se deriva de senales observables, nunca se fija a mano.

| Miembro | Valor | Significado |
|---|---|---|
| `DECLARED` | `'declared'` | Solo informacion declarada. Es donde nace todo proyecto (§32). |
| `SUPPORTED` | `'supported'` | Hay al menos una fuente adicional: integrante, evidencia, repo o demo. |
| `CORROBORATED` | `'corroborated'` | Dos senales independientes y una corroboracion tecnica relevante. |
| `REVIEWED` | `'reviewed'` | Al menos SUPPORTED y con retroalimentacion docente. **No significa «aprobado academicamente»** (§36). Significa que alguien con criterio lo miro y dejo constancia. |
| `FLAGGED` | `'flagged'` | Hay una inconsistencia grave: enlace bloqueado, recurso eliminado, duplicacion sospechosa o metadata incompatible. El proyecto **no se elimina** (§36). Se marca para que quien lo mire sepa que algo no cuadra. |

### constante `PROJECT_BACKING_ORDER`

Orden de menor a mayor respaldo.

`FLAGGED` queda fuera a proposito: no es un escalon mas alto ni mas bajo,
es una advertencia que convive con cualquier nivel.

```ts
[
  ProjectBackingTier.DECLARED,
  ProjectBackingTier.SUPPORTED,
  ProjectBackingTier.CORROBORATED,
  ProjectBackingTier.REVIEWED,
]
```

### enum `TechnologyStatus`

Situacion de una tecnologia declarada en un proyecto (§38).

`DETECTED` significa que se encontraron indicios compatibles en fuentes
publicas —un manifiesto, los lenguajes que reporta GitHub—, **no** que el
estudiante domine esa tecnologia.

| Miembro | Valor | Significado |
|---|---|---|
| `DECLARED` | `'declared'` | El estudiante la declaro y no se encontro rastro publico. |
| `DETECTED` | `'detected'` | Se encontro en el repositorio pero el estudiante no la declaro. |
| `BOTH` | `'both'` | Declarada y encontrada. Es la unica que corrobora algo. |

### enum `ProjectEventType`

Bitacora de proyecto (§41).

La auditoria funcional se hace con eventos estructurados, no leyendo
conversaciones. Cada evento guarda su actor y un metadato minimo; nunca
secretos.

| Miembro | Valor | Significado |
|---|---|---|
| `PROJECT_CREATED` | `'project_created'` |  |
| `MEMBER_INVITED` | `'member_invited'` |  |
| `MEMBER_ACCEPTED` | `'member_accepted'` |  |
| `MEMBER_DECLINED` | `'member_declined'` |  |
| `MEMBER_REMOVED` | `'member_removed'` |  |
| `CONTRIBUTION_UPDATED` | `'contribution_updated'` |  |
| `CONTRIBUTION_CONFIRMED` | `'contribution_confirmed'` |  |
| `EVIDENCE_ADDED` | `'evidence_added'` |  |
| `EVIDENCE_REMOVED` | `'evidence_removed'` |  |
| `REPOSITORY_CHECKED` | `'repository_checked'` |  |
| `DEMO_CHECKED` | `'demo_checked'` |  |
| `FEEDBACK_ADDED` | `'feedback_added'` |  |
| `PROJECT_VISIBILITY_CHANGED` | `'project_visibility_changed'` |  |
| `PROJECT_ARCHIVED` | `'project_archived'` |  |
| `PROJECT_ACTIVATED` | `'project_activated'` | V3 §22: pasó a ACTIVE cumpliendo los requisitos. |
| `CONTRIBUTION_CORRECTION_REQUESTED` | `'contribution_correction_requested'` | V3 §30: el integrante pide corregir lo que le propusieron. |
| `BACKING_TIER_CHANGED` | `'backing_tier_changed'` |  |

### constante `PROJECT_EVENT_LABEL`

```ts
{
  [ProjectEventType.PROJECT_CREATED]: 'Proyecto creado',
  [ProjectEventType.MEMBER_INVITED]: 'Integrante invitado',
  [ProjectEventType.MEMBER_ACCEPTED]: 'Invitación aceptada',
  [ProjectEventType.MEMBER_DECLINED]: 'Invitación rechazada',
  [ProjectEventType.MEMBER_REMOVED]: 'Integrante retirado',
  [ProjectEventType.CONTRIBUTION_UPDATED]: 'Contribución actualizada',
  [ProjectEventType.CONTRIBUTION_CONFIRMED]: 'Contribución confirmada',
  [ProjectEventType.EVIDENCE_ADDED]: 'Evidencia añadida',
  [ProjectEventType.EVIDENCE_REMOVED]: 'Evidencia retirada',
  [ProjectEventType.REPOSITORY_CHECKED]: 'Repositorio comprobado',
  [ProjectEventType.DEMO_CHECKED]: 'Demo comprobada',
  [ProjectEventType.FEEDBACK_ADDED]: 'Retroalimentación docente',
  [ProjectEventType.PROJECT_VISIBILITY_CHANGED]: 'Visibilidad cambiada',
  [ProjectEventType.PROJECT_ARCHIVED]: 'Proyecto archivado',
  [ProjectEventType.PROJECT_ACTIVATED]: 'Proyecto activado',
  [ProjectEventType.CONTRIBUTION_CORRECTION_REQUESTED]: 'Corrección de contribución pedida',
  [ProjectEventType.BACKING_TIER_CHANGED]: 'Nivel de respaldo recalculado',
}
```

### constante `PROJECT_ROLES`

Roles de proyecto (V3 §30.1): catálogo controlado y amigable. El rol
describe; nunca es fuente de afinidad (lo son las skills corroboradas).

```ts
[
  'Responsable',
  'Frontend',
  'Backend',
  'Base de Datos',
  'Mobile',
  'QA',
  'UX/UI',
  'DevOps',
  'Datos/IA',
  'Documentación',
  'Otro',
] as const
```

### tipo `ProjectRole`

```ts
export type ProjectRole = (typeof PROJECT_ROLES)[number];
```

### función `rolDelCatalogo`

V6 §6.1 (V6-PROJ-01): un rol anterior al catálogo («Desarrollador Backend»,
«Tester», «Analista de datos»…) traducido al catálogo, o `null` si no
corresponde a ninguno. Antes, el formulario reenviaba ese texto libre y la
API respondía 400. No reescribe datos: se traduce al leer y al aceptar.

Firma: `(texto: string | null | undefined) → ProjectRole | null`

### función `rolesDelCatalogo`

Los roles en el catálogo, sin repetir; lo que no se puede traducir se deja fuera.

Firma: `(textos: (string | null | undefined)[]) → ProjectRole[]`

```ts
export function rolesDelCatalogo(textos: (string | null | undefined)[]): ProjectRole[] {
  return [...new Set(textos.map(rolDelCatalogo).filter((r): r is ProjectRole => r !== null))];
}
```

### enum `ProjectSkillEvidenceStatus`

Respaldo de cada tecnología de un proyecto (V3 §24.4, §29).

Lo que no se detecta queda DECLARED: no es falso ni resta. El repositorio
puede no dejar rastro de Redis y aun así haberse usado.

| Miembro | Valor | Significado |
|---|---|---|
| `DECLARED` | `'declared'` |  |
| `CORROBORATED_BY_GITHUB_LANGUAGE` | `'corroborated_by_github_language'` |  |
| `CORROBORATED_BY_MANIFEST` | `'corroborated_by_manifest'` |  |
| `CORROBORATED_BY_ACADEMIC_REVIEW` | `'corroborated_by_academic_review'` | Un docente autorizado la confirmó con retroalimentación específica (§29). |

## `shared/src/enums/project-readiness.ts`

### constante `PROJECT_READINESS_ROWS`

V7.1 §8.1 (PROY-01) · Requisitos para activar un proyecto, compartidos.

La API decide (`project-readiness.rules.ts`) y devuelve códigos. La web y
el móvil muestran estas mismas filas, en este orden, y marcan en rojo la que
tenga algún código faltante. Así no puede quedar «todo en verde» con el
botón deshabilitado: cada código que la API pueda devolver pertenece a una
fila.

```ts
[
  { row: 'title', label: 'Título', codes: ['title'] },
  { row: 'area', label: 'Al menos un área', codes: ['area'] },
  { row: 'skill', label: 'Al menos una tecnología del catálogo', codes: ['skill'] },
  { row: 'skill_per_area', label: 'Cada área con al menos una tecnología usada en ella', codes: ['skill_per_area'] },
  { row: 'repository', label: 'Repositorio público y válido', codes: ['repository', 'repository_invalid', 'repository_not_public'] },
  { row: 'members_pending', label: 'Invitaciones respondidas', codes: ['members_pending'] },
  { row: 'members_unconfirmed', label: 'Integrantes con su contribución confirmada', codes: ['members_unconfirmed'] },
  { row: 'own_contribution', label: 'Tu contribución confirmada', codes: ['own_contribution'] },
  { row: 'evidence', label: 'Evidencia del funcionamiento o demo accesible', codes: ['evidence'] },
]
```

### función `filaDeRequisito`

La fila a la que pertenece un código; `null` si es uno nuevo que la interfaz aún no conoce.

Firma: `(code: string) → string | null`

```ts
export function filaDeRequisito(code: string): string | null {
  return PROJECT_READINESS_ROWS.find((r) => r.codes.includes(code))?.row ?? null;
}
```

## `shared/src/enums/project.enum.ts`

### enum `ProjectStatus`

| Miembro | Valor | Significado |
|---|---|---|
| `DRAFT` | `'draft'` |  |
| `ACTIVE` | `'active'` |  |
| `ARCHIVED` | `'archived'` |  |

## `shared/src/enums/recommendation.enum.ts`

### enum `RecommendationType`

Tipo de recomendacion academica (RF18, RN-16).

RN-16 enumera lo que una recomendacion puede incluir: "actividades,
oportunidades o enlaces a cursos externos, recursos, areas de fortalecimiento
y posibles companeros de equipo". Cada valor corresponde exactamente a uno de
esos elementos; no se agrega ningun tipo que el documento no nombre.

| Miembro | Valor | Significado |
|---|---|---|
| `ACTIVITY` | `'activity'` | Actividad academica o extracurricular abierta en la plataforma. |
| `OPPORTUNITY` | `'opportunity'` | Convocatoria, reto o hackathon: una oportunidad, normalmente con plazo. |
| `EXTERNAL_COURSE` | `'external_course'` | Curso de una plataforma o institucion externa, con su enlace. |
| `RESOURCE` | `'resource'` | Recurso de apoyo: guia, documentacion o material de consulta. |
| `STRENGTHENING_AREA` | `'strengthening_area'` | Area academica en la que conviene fortalecerse. |
| `TEAMMATE` | `'teammate'` | Otro estudiante con quien podria formar equipo. |

### enum `RecommendationStatus`

Estado de una recomendacion desde el punto de vista del estudiante (RN-16).

RN-16: "las recomendaciones no seran obligatorias y el estudiante conservara
la decision sobre su utilizacion". El estado es donde esa decision queda
registrada. El diagrama de clases del documento ya modela la operacion
markAsViewed() sobre Recommendation.

| Miembro | Valor | Significado |
|---|---|---|
| `NEW` | `'new'` | Generada y todavia no abierta. |
| `VIEWED` | `'viewed'` | El estudiante abrio su detalle. |
| `SAVED` | `'saved'` | El estudiante la guardo para tenerla en cuenta. |
| `DISMISSED` | `'dismissed'` | El estudiante indico que no le interesa: no vuelve a proponerse. |

### enum `RecommendationReasonCode`

Motivo por el que se genero una recomendacion.

Se guarda junto a la recomendacion para poder responder "por que me
recomiendan esto", del mismo modo que el motor de afinidad explica cada
puntaje con su desglose. Una recomendacion sin motivo no se muestra.

| Miembro | Valor | Significado |
|---|---|---|
| `AFFINITY_AREA` | `'affinity_area'` | El elemento pertenece a un area en la que el estudiante tiene afinidad. |
| `PREFERRED_AREA` | `'preferred_area'` | El elemento pertenece a un area de preferencia declarada. |
| `IMPROVEMENT_AREA` | `'improvement_area'` | El elemento pertenece a un area en la que el estudiante quiere mejorar. |
| `FREE_INTEREST_MATCH` | `'free_interest_match'` | Coincidencia de texto con un interes declarado en texto libre. |
| `SKILL_MATCH` | `'skill_match'` | Coincidencia con una habilidad declarada. |
| `IMPROVE_SKILL_MATCH` | `'improve_skill_match'` | Trabaja una tecnología que el estudiante quiere mejorar (V2 §54). |
| `ORIENTATION_CONFIRMED` | `'orientation_confirmed'` | El área salió de su orientación académica y él la confirmó (V2 §54). |
| `ACTIVITY_INTERESTED` | `'activity_interested'` | V4.1 A41-015 (§8, A.9): marcó «Me interesa» en actividades de esa área o con esa tecnología. Señal explícita, idempotente y reversible (se deriva del estado actual de sus inscripciones). «Guardar» y los favoritos no lo son. |
| `SHARED_AFFINITY` | `'shared_affinity'` | Companero con afinidad en las mismas areas. |
| `COMPLEMENTARY_PROFILE` | `'complementary_profile'` | Companero fuerte justo donde el estudiante tiene poca trayectoria. |
| `UPCOMING_DATE` | `'upcoming_date'` | Actividad u oportunidad con fecha proxima. |
| `LOW_TRAJECTORY` | `'low_trajectory'` | Area de interes o mejora con poca trayectoria registrada todavia. |
| `BUILD_EXPERIENCE` | `'build_experience'` | §59, primer regimen: hay afinidad pero poco respaldo. Es la situacion de quien sabe hacia donde va y todavia no puede demostrarlo. Lo que necesita es practica, no mas teoria. |
| `ADVANCE_LEVEL` | `'advance_level'` | §59, segundo regimen: afinidad con respaldo ya construido. Recomendarle una introduccion a quien ya tiene tres proyectos corroborados en el area es hacerle perder el tiempo. |
| `LOW_SUPPORT` | `'low_support'` | El respaldo del area es bajo: la senal que dispara el primer regimen. |
| `MISSING_SKILL` | `'missing_skill'` | Companero que cubre una habilidad que el estudiante no declara (§62). |
| `SUPPORT_BACKED` | `'support_backed'` | Companero con respaldo trazable en el area compartida (§62). |
| `AVAILABILITY` | `'availability'` | Disponibilidad declarada para colaborar (§58, §62). |
| `CONTEXT_MATCH` | `'context_match'` | El elemento encaja con el contexto del estudiante: modalidad, semestre. |
| `SIMILAR_SAVED` | `'similar_saved'` | V3 §34: guardó algo parecido (feedback positivo, 5 %). |
| `RESOURCE_FAVORITE_AREA` | `'resource_favorite_area'` | V3.2 §35.2: guardó recursos de esa área en su Biblioteca. Señal secundaria y explícita (comparte el 5 % de feedback); por sí sola no recomienda nada. |
| `DISMISSED_SIMILAR` | `'dismissed_similar'` | V3 §34.1: descartó algo parecido; baja la prioridad, no toca su perfil. |

### enum `RecommendationOutcome`

Resultado de pedir recomendaciones (RF18, Tabla 2.27).

La Tabla 2.27 separa dos fallos que no son lo mismo y que la interfaz debe
decir distinto:
 - 2a. el perfil no tiene informacion suficiente para generar recomendaciones:
       al estudiante se le puede pedir que complete su perfil;
 - 3a. hay informacion, pero ningun elemento disponible se relaciona con el
       perfil: no hay nada que pedirle, simplemente no hay oferta relacionada
       en este momento.

| Miembro | Valor | Significado |
|---|---|---|
| `AVAILABLE` | `'available'` |  |
| `INSUFFICIENT_PROFILE` | `'insufficient_profile'` |  |
| `NO_MATCHES` | `'no_matches'` |  |

## `shared/src/enums/registration.enum.ts`

### enum `RegistrationStatus`

Participación de un estudiante en una actividad (especificacion §23).

La distinción entre los tres primeros estados no es de matiz: es lo que
separa una intención de una experiencia.

  INTERESTED → intención, **no** experiencia.
  REGISTERED → inscripción, **no** experiencia.
  CONFIRMED  → experiencia registrada.

Por eso solo `CONFIRMED` alimenta la trayectoria y la afinidad (§51.2). Decir
«me interesa» no es haber estado.

V5 §6: inscripción, admisión y asistencia son tres cosas distintas.

  REGISTERED → solicitó inscripción (pendiente de admisión).
  ACCEPTED   → admitido: tiene plaza. **No** es haber asistido.
  REJECTED   → la solicitud no se admitió (con motivo). No es una ausencia.
  CONFIRMED / ABSENT → asistencia, registrada cuando el evento ya empezó.

| Miembro | Valor | Significado |
|---|---|---|
| `INTERESTED` | `'interested'` |  |
| `REGISTERED` | `'registered'` |  |
| `ACCEPTED` | `'accepted'` | Admisión aceptada: el estudiante tiene plaza. En una interna la decide el responsable (o es automática si la actividad es abierta y sin cupo). En una externa (V3 §15) es que el proveedor lo aceptó; ahí habilita adjuntar la credencial al terminar. En ningún caso alimenta la trayectoria. |
| `REJECTED` | `'rejected'` | V5 §6: el responsable no admitió la solicitud, con un motivo. |
| `CONFIRMED` | `'confirmed'` |  |
| `ABSENT` | `'absent'` | Se inscribió y no asistió. Lo marca el responsable. |
| `CANCELLED` | `'cancelled'` | Se dio de baja antes de la actividad. Lo decide el propio estudiante. |

### constante `EXPERIENCE_STATUSES`

Estados que suponen experiencia real y por tanto alimentan el perfil (§23).

```ts
[
  RegistrationStatus.CONFIRMED,
]
```

### constante `OCCUPYING_STATUSES`

Estados que ocupan un lugar del cupo.

```ts
[
  RegistrationStatus.CONFIRMED,
  RegistrationStatus.ACCEPTED,
]
```

### constante `ATTENDANCE_STATUSES`

V5 §6: estados de asistencia (solo los registra el responsable, con el evento empezado).

```ts
[
  RegistrationStatus.CONFIRMED,
  RegistrationStatus.ABSENT,
]
```

### enum `RegistrationMode`

Cómo se entra a una actividad (§22, `registration_mode`).

No cambia quién registra la asistencia —eso siempre es el responsable
(§23)—, sino si hace falta que alguien admita la inscripción de antemano.
V5 §6.1: una interna abierta y sin cupo admite sola; con cupo, o en modo
por aprobación, admite el responsable. Admitir nunca es asistir.

| Miembro | Valor | Significado |
|---|---|---|
| `OPEN` | `'open'` | Admisión automática si no hay cupo; con cupo, la decide el responsable. |
| `APPROVAL` | `'approval'` | Toda solicitud la admite o rechaza el responsable. |

### constante `ATTENDANCE_WINDOW_DAYS_DEFAULT`

V5 ND-06: días después del fin del evento para regularizar la asistencia.

```ts
7
```

### constante `ACTIVITY_START_TOLERANCE_MINUTES_DEFAULT`

V5 §5.5: tolerancia al comparar «ahora» con el inicio, en minutos.

```ts
2
```

## `shared/src/enums/role.enum.ts`

### enum `RolNombre`

| Miembro | Valor | Significado |
|---|---|---|
| `STUDENT` | `'STUDENT'` |  |
| `TEACHER` | `'TEACHER'` |  |
| `CAREER_DIRECTOR` | `'CAREER_DIRECTOR'` |  |
| `SCIENTIFIC_SOCIETY` | `'SCIENTIFIC_SOCIETY'` |  |
| `ADMIN` | `'ADMIN'` |  |

## `shared/src/enums/skill-interest.enum.ts`

### enum `SkillInterestKind`

Interés por una tecnología concreta (V2 §21, §22).

Sustituye al nivel autodeclarado (BÁSICO/INTERMEDIO/AVANZADO). El
estudiante ya no dice «soy avanzado en React»; dice «me interesa React» o
«quiero mejorar PostgreSQL». Es un dato declarativo: alimenta
recomendaciones y colaboración, **nunca** la afinidad (§21, §45.1).

| Miembro | Valor | Significado |
|---|---|---|
| `INTEREST` | `'interest'` | «Me interesa». |
| `IMPROVE` | `'improve'` | «Quiero mejorar». |

### enum `SkillInterestSource`

De dónde salió el interés (procedencia, V2 §5.4).

| Miembro | Valor | Significado |
|---|---|---|
| `DECLARED` | `'declared'` | Declarado por el estudiante. |
| `ORIENTATION` | `'orientation'` | Sugerido por la orientación y confirmado por el estudiante. |
| `HISTORICAL_SELF_ASSESSMENT` | `'historical_self_assessment'` | Migrado de la antigua autoevaluación de nivel (V2 §22, §82). Se conserva como interés para no perder la preferencia, pero ya no dice nada de competencia. |

### constante `SKILL_INTEREST_KIND_LABEL`

```ts
{
  [SkillInterestKind.INTEREST]: 'Me interesa',
  [SkillInterestKind.IMPROVE]: 'Quiero mejorar',
}
```

### constante `ONBOARDING_STEPS_V2`

Pasos de la bienvenida V2 (§20.1), en orden.

  profile      — Paso 1: perfil base y confirmación de datos institucionales.
  interests    — Paso 2: áreas y tecnologías que le interesan.
  improvement  — Paso 3: áreas y tecnologías que quiere mejorar.
  availability — Paso 4: disponibilidad, colaboración y privacidad básica.
  questionnaire— Paso 5: orientación académica, opcional.

```ts
[
  'welcome',
  'profile',
  'interests',
  'improvement',
  'availability',
  'questionnaire',
  'done',
] as const
```

### tipo `OnboardingStepV2`

```ts
export type OnboardingStepV2 = (typeof ONBOARDING_STEPS_V2)[number];
```

## `shared/src/enums/university-code.ts`

### constante `UNIVERSITY_CODE_PREFIX`

Código universitario de una cuenta.

Toda cuenta lo tiene, con el formato `PREFIJO-XXXXXXX`: un prefijo de tres
letras según el rol y siete letras o números en mayúscula. El prefijo hace
que el código diga, de un vistazo, a qué tipo de cuenta pertenece.

Vive en `shared` para que la API, la web y el móvil validen exactamente lo
mismo.

```ts
{
  [RolNombre.STUDENT]: 'EST',
  [RolNombre.SCIENTIFIC_SOCIETY]: 'EST',
  [RolNombre.TEACHER]: 'DOC',
  [RolNombre.CAREER_DIRECTOR]: 'DIR',
  [RolNombre.ADMIN]: 'ADM',
}
```

### constante `UNIVERSITY_CODE_BODY_LENGTH`

Caracteres después del guion.

```ts
7
```

### constante `UNIVERSITY_CODE_PATTERN`

Forma general: tres letras, guion y siete letras o números en mayúscula.

```ts
/^[A-Z]{3}-[A-Z0-9]{7}$/
```

### constante `SEMESTER_ROLES`

Roles que cursan un semestre y lo indican al crear la cuenta.

```ts
[RolNombre.STUDENT, RolNombre.SCIENTIFIC_SOCIETY]
```

### función `normalizeUniversityCode`

Mayúsculas y sin espacios: «est-38dj1ha » se guarda como «EST-38DJ1HA».

Firma: `(value: string | null | undefined) → string`

```ts
export function normalizeUniversityCode(value: string | null | undefined): string {
  return String(value ?? '').trim().toUpperCase().replace(/\s+/g, '');
}
```

### función `universityCodeExample`

Ejemplo del formato para un rol, para pistas y marcadores de posición.

Firma: `(role: RolNombre) → string`

```ts
export function universityCodeExample(role: RolNombre): string {
  return `${UNIVERSITY_CODE_PREFIX[role]}-38DJ1HA`;
}
```

### función `universityCodeProblem`

Motivo por el que un código no sirve para ese rol, o `null` si sirve.
El texto está pensado para mostrarse debajo del campo.

Firma: `(value: string | null | undefined, role: RolNombre) → string | null`

```ts
export function universityCodeProblem(value: string | null | undefined, role: RolNombre): string | null {
  const code = normalizeUniversityCode(value);
  const prefijo = UNIVERSITY_CODE_PREFIX[role];
  if (!code) return 'El código universitario es obligatorio.';
  if (!UNIVERSITY_CODE_PATTERN.test(code)) {
    return `Formato: ${prefijo}- y 7 letras o números (por ejemplo ${universityCodeExample(role)}).`;
  }
  if (!code.startsWith(`${prefijo}-`)) {
    return `Para este rol el código empieza con ${prefijo}- (por ejemplo ${universityCodeExample(role)}).`;
  }
  return null;
}
```

## `shared/src/enums/user.enum.ts`

### enum `UserStatus`

Estados de una cuenta (especificacion §9.3).

Una cuenta nace provisionada y sin contraseña utilizable: hasta que su
titular demuestra control del correo institucional queda en
PENDING_ACTIVATION. Solo ACTIVE permite iniciar sesion.

Una cuenta con historial no se elimina fisicamente (§9.3, §85): se lleva a
INACTIVE, que conserva proyectos, evidencias y trayectoria.

| Miembro | Valor | Significado |
|---|---|---|
| `PENDING_ACTIVATION` | `'pending_activation'` | Provisionada por importacion o alta administrativa. Aun no puede entrar. |
| `ACTIVE` | `'active'` | Activada por su titular. Unico estado que permite iniciar sesion. |
| `SUSPENDED` | `'suspended'` | Acceso retirado temporalmente por decision administrativa. Reversible. |
| `INACTIVE` | `'inactive'` | Baja definitiva conservando el historial. |

### constante `OPERABLE_USER_STATUSES`

Estados que permiten operar en el sistema.

```ts
[UserStatus.ACTIVE]
```

## `shared/src/enums/validation.enum.ts`

> Motor de Validación y Respaldo (especificacion §26).
> 
> Es independiente del Motor de Afinidad. Su responsabilidad es determinar qué
> informacion **puede corroborarse tecnicamente** y cuanto respaldo posee una
> senal. No determina notas ni competencia profesional, y Afinia nunca afirma
> autenticidad legal absoluta (§30).

### enum `ValidationResourceType`

Tipos de evidencia del sistema (§25). Toda evidencia requiere contexto.

| Miembro | Valor | Significado |
|---|---|---|
| `PROJECT_EVIDENCE` | `'project_evidence'` |  |
| `EXTERNAL_CERTIFICATE` | `'external_certificate'` |  |
| `ACTIVITY_EVIDENCE` | `'activity_evidence'` |  |

### enum `ValidationStatus`

Estado del trabajo de validacion (§76).

`INCONCLUSIVE` no es un fallo: es el resultado honesto cuando el documento
no pudo leerse. §29 es explicito en que el recurso se conserva.

| Miembro | Valor | Significado |
|---|---|---|
| `PENDING` | `'pending'` | En cola. Nadie lo ha tomado todavia. |
| `PROCESSING` | `'processing'` | Un worker lo reclamo y lo esta procesando. |
| `COMPLETED` | `'completed'` | Terminado con un veredicto. |
| `INCONCLUSIVE` | `'inconclusive'` | Se proceso pero no se pudo concluir nada. El recurso NO se elimina. |
| `FAILED` | `'failed'` | Error tecnico tras agotar los reintentos. |
| `NOT_APPLICABLE` | `'not_applicable'` | V7.1 §5.2–§5.3: no corresponde procesarla. Es el caso de una histórica o de una vinculada sin certificado modelo: van directo a la revisión de Dirección. Es una omisión, no un fallo ni un resultado favorable. |

### enum `ProcessingSkipReason`

V7.1 §5.3: por qué las fases técnicas 1 y 2 no se ejecutaron.

| Miembro | Valor | Significado |
|---|---|---|
| `HISTORICAL` | `'historical'` | Obtenida antes o fuera de Afinia: no hay con qué compararla. |
| `NO_REFERENCE_MODEL` | `'no_reference_model'` | La oportunidad no tiene certificado modelo. |

### enum `BackingTier`

Cuanto respalda un documento a la senal que acompana (§30).

Es una escala de corroboracion tecnica, no de calidad ni de veracidad. Un
certificado `DECLARED` puede ser perfectamente autentico: solo significa que
el sistema no pudo comprobar nada por si mismo.

| Miembro | Valor | Significado |
|---|---|---|
| `DECLARED` | `'declared'` | Archivo aportado, sin corroboracion suficiente. |
| `SUPPORTED` | `'supported'` | Documento legible y metadata consistente. |
| `CORROBORATED` | `'corroborated'` | Señal verificable fuerte (V3 §19): fuente oficial que identifica la credencial y coincide, insignia verificable, o la revisión manual excepcional de Dirección para una histórica sin verificador. |
| `FLAGGED` | `'flagged'` | V3 §19: contradicción significativa (nombre, curso, emisor, código o dominio). No se borra: queda señalada y no suma mientras siga así. |

### constante `BACKING_TIER_ORDER`

Orden de menor a mayor respaldo, para comparar niveles. FLAGGED queda por debajo de todo.

```ts
[
  BackingTier.FLAGGED,
  BackingTier.DECLARED,
  BackingTier.SUPPORTED,
  BackingTier.CORROBORATED,
]
```

### enum `CredentialCheckStatus`

Resultado de la verificación oficial de una credencial externa (V3 §18.2).

Una página que no responde o que necesita JavaScript no convierte la
credencial en falsa: queda inconclusa o sin prueba legible.

| Miembro | Valor | Significado |
|---|---|---|
| `VERIFIED_MATCH` | `'verified_match'` | Una fuente oficial identifica la credencial y coincide con el estudiante. |
| `REACHABLE_NO_STRUCTURED_PROOF` | `'reachable_no_structured_proof'` | Responde, pero no expone una prueba que pueda leerse. |
| `MISMATCH` | `'mismatch'` | Contradice: dominio no permitido, destinatario de otro, revocada. |
| `INCONCLUSIVE` | `'inconclusive'` | No se pudo comprobar (verificador apagado o sin salida a internet). |
| `UNREACHABLE` | `'unreachable'` | El proveedor no respondió. |
| `NO_VERIFIER` | `'no_verifier'` | La credencial no trae URL, QR ni insignia verificable. |

### enum `QrPresence`

V3 §18.1: el QR no es obligatorio; se registra si estaba o no.

| Miembro | Valor | Significado |
|---|---|---|
| `QR_PRESENT` | `'qr_present'` |  |
| `QR_ABSENT` | `'qr_absent'` |  |

### enum `ManualReviewStatus`

Revisión manual excepcional (V3 §16, §19): solo para credenciales
históricas sin verificador digital, y solo Dirección puede decidirla.

| Miembro | Valor | Significado |
|---|---|---|
| `REQUESTED` | `'requested'` |  |
| `CORROBORATED` | `'corroborated'` | V4.1 A41-018: verificada por una persona con prueba externa independiente. |
| `NOT_CORROBORATED` | `'not_corroborated'` | Anterior a V4.1; se lee como «inconclusa». |
| `INCONCLUSIVE` | `'inconclusive'` | V4.1 A41-018 (B32): revisada, pero sin fuente externa que verifique emisor o titular. |
| `REJECTED` | `'rejected'` | V4.1 A41-018: contradicción fuerte documentada (p. ej., credencial de otra persona). |
| `OBSERVED` | `'observed'` | V7.1 §5.3 fase 3: Dirección pide una corrección con su motivo. El estudiante corrige y la reenvía; mientras tanto no cuenta. |
| `APPROVED` | `'approved'` | V7.1 §5.3 fase 3 (C22): Dirección la acepta tras revisar el documento y las fuentes disponibles, sin una prueba externa independiente. Cuenta con respaldo parcial; no es una corroboración fuerte ni una certificación. |

### función `credencialCuenta`

V7.1 §5.1: ¿la credencial cuenta para afinidad, tecnologías respaldadas y
trayectoria? No mientras espera a Dirección, ni observada, ni rechazada.
Las que no pasaron por la revisión (anteriores a V7.1) conservan su
comportamiento: C23 prohíbe revocarlas en silencio.

Firma: `(revision: ManualReviewStatus | null | undefined) → boolean`

```ts
export function credencialCuenta(revision: ManualReviewStatus | null | undefined): boolean {
  return revision !== ManualReviewStatus.REQUESTED
    && revision !== ManualReviewStatus.OBSERVED
    && revision !== ManualReviewStatus.REJECTED;
}
```

### enum `ManualReviewMethod`

V4.1 A41-018 (§6.2, A.8): cómo se comprobó en una revisión manual. Solo las
tres primeras son una prueba externa independiente del propio archivo.

| Miembro | Valor | Significado |
|---|---|---|
| `ISSUER_OFFICIAL_LOOKUP` | `'issuer_official_lookup'` | Se consultó la página o registro individual del emisor. |
| `ISSUER_CONFIRMATION` | `'issuer_confirmation'` | El emisor confirmó por un canal propio (correo, nota oficial). |
| `INSTITUTIONAL_REGISTRY` | `'institutional_registry'` | Registro institucional que lo respalda (acta, libro, sistema académico). |
| `DOCUMENT_ONLY` | `'document_only'` | Solo se miró el documento aportado: no verifica (B32). |

### constante `INDEPENDENT_REVIEW_METHODS`

```ts
[
  ManualReviewMethod.ISSUER_OFFICIAL_LOOKUP,
  ManualReviewMethod.ISSUER_CONFIRMATION,
  ManualReviewMethod.INSTITUTIONAL_REGISTRY,
]
```

### enum `CredentialValidationStatus`

V4.1 A41-018 (§6.2, A.8): estado de validación de una credencial externa.

Es un eje distinto del respaldo (`BackingTier`) y del trabajo del worker
(`ValidationStatus`). Se deriva de lo ya registrado; no reemplaza nada.

| Miembro | Valor | Significado |
|---|---|---|
| `PENDING` | `'PENDING'` |  |
| `AUTO_VERIFIED` | `'AUTO_VERIFIED'` |  |
| `MANUAL_REVIEW_REQUIRED` | `'MANUAL_REVIEW_REQUIRED'` |  |
| `MANUALLY_VERIFIED` | `'MANUALLY_VERIFIED'` |  |
| `INCONCLUSIVE` | `'INCONCLUSIVE'` |  |
| `REJECTED` | `'REJECTED'` |  |
| `OBSERVED` | `'OBSERVED'` | V7.1: Dirección pidió una corrección. |
| `APPROVED` | `'APPROVED'` | V7.1 (C22): aceptada por Dirección revisando el documento, sin prueba externa. |

### constante `CREDENTIAL_VALIDATION_LABEL`

V7.1 §5.1, §5.3: la plataforma no declara autenticidad. «Aprobada» es una
decisión de Dirección con su alcance, no una certificación de Afinia.

```ts
{
  [CredentialValidationStatus.PENDING]: 'En comprobación',
  [CredentialValidationStatus.AUTO_VERIFIED]: 'Comprobada por la fuente oficial (anterior a la revisión obligatoria)',
  [CredentialValidationStatus.MANUAL_REVIEW_REQUIRED]: 'Pendiente de revisión de Dirección',
  [CredentialValidationStatus.MANUALLY_VERIFIED]: 'Aprobada por Dirección con una prueba externa',
  [CredentialValidationStatus.INCONCLUSIVE]: 'Revisada sin poder contrastarla con una fuente externa',
  [CredentialValidationStatus.REJECTED]: 'Rechazada por Dirección',
  [CredentialValidationStatus.OBSERVED]: 'Observada: corrígela y vuelve a enviarla',
  [CredentialValidationStatus.APPROVED]: 'Aprobada por Dirección (revisión del documento, respaldo parcial)',
}
```

### enum `IdentityMatchStatus`

Coincidencia entre el nombre del titular y el que aparece en el documento
(§30).

`UNKNOWN` cuando no se pudo leer un nombre; `MISMATCH` solo cuando se leyo
uno y no corresponde.

| Miembro | Valor | Significado |
|---|---|---|
| `MATCH` | `'match'` |  |
| `PARTIAL_MATCH` | `'partial_match'` |  |
| `MISMATCH` | `'mismatch'` |  |
| `UNKNOWN` | `'unknown'` |  |

### enum `LinkCheckStatus`

Resultado de comprobar un enlace externo (§31).

`BLOCKED` distingue lo que el sistema se **niega** a consultar —direcciones
internas, rangos privados, metadata de nube— de lo que simplemente no
respondio. Confundirlos convertiria al verificador en un escaner de la red
interna a disposicion de cualquiera.

| Miembro | Valor | Significado |
|---|---|---|
| `UNVERIFIED` | `'unverified'` |  |
| `AVAILABLE` | `'available'` |  |
| `UNAVAILABLE` | `'unavailable'` |  |
| `BLOCKED` | `'blocked'` |  |

## `shared/src/index.ts`

