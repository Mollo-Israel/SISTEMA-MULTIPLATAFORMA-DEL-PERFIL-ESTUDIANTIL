# Parte 5d · Servicios: colaboración, gamificación, biblioteca, catálogos, reportes, notificaciones e IA

Generado de los archivos de cada módulo de `api/src` (excepto controladores, DTO y entidades, que están en las Partes 1 a 3). Por cada archivo: su propósito, y por cada clase o función, **su documentación tal como está en el código**, la firma y la visibilidad. Las dependencias que recibe cada servicio salen de su constructor (inyección de NestJS).

## Módulo `collaboration`

Módulo Nest `api/src/collaboration/collaboration.module.ts`:

| | |
|---|---|
| Importa | `StorageModule, TypeOrmModule.forFeature([ StoredFileRecord, StudentProfile, StudentSkillInterest, AcademicArea, AffinityResult, AffinitySnapshot, Project, Contact, ContactRequest, TeamNeed, TeamNeedSkill, TeamNeedArea, Team, TeamMember, TeamInvitation, TeamApplication, StudentContactChannel, ContactNote, ]), AiModule,` |
| Controladores | `CollaborationController` |
| Proveedores | `PublicProfileService, ContactsService, TeamsService, TeamApplicationsService` |
| Exporta | `ContactsService, TeamsService` |

### `api/src/collaboration/contact-channel.rules.ts`

#### tipo `ChannelCheck`

Canales de contacto externos (especificación V2 §59). Afinia no tiene chat
(§57): enlaza al canal que el estudiante eligió compartir.

Cada canal se valida y se normaliza, y de cada valor se deriva un único
enlace seguro (`https:` o `mailto:`). Funciones puras.

#### función `urlSegura` (interna)

Firma: `(raw: string) → URL | null`

#### función `revisarTeams` (interna)

La cuenta de Teams es un correo (UPN) o un enlace de teams.microsoft.com.

Firma: `(v: string) → ChannelCheck`

#### función `revisarWhatsapp` (interna)

Número con código de país.

Firma: `(v: string) → ChannelCheck`

#### función `revisarLinkedin` (interna)

Enlace a un perfil linkedin.com/in/…

Firma: `(v: string) → ChannelCheck`

#### función `revisarCorreo` (interna)

Correo electrónico.

Firma: `(v: string) → ChannelCheck`

#### función `revisarEnlace` (interna)

Cualquier enlace https.

Firma: `(v: string) → ChannelCheck`

#### función `checkContactChannel`

Firma: `(channel: ContactChannelType, raw: string) → ChannelCheck`

#### función `channelHref`

El enlace de un valor ya guardado (guardado = ya validado).

Firma: `(channel: ContactChannelType, value: string) → string | null`

### `api/src/collaboration/contacts.service.ts`

#### interfaz `ChannelView`

Un canal tal como lo ve otra persona: etiqueta y enlace seguro.

#### función `channelView`

Firma: `(c: StudentContactChannel) → ChannelView`

#### clase @Injectable `ContactsService`

Contactos entre estudiantes (§45).

§45 describe el flujo y lo cierra con la frase que manda sobre todo lo demás:
*«El QR no establece contacto automáticamente»*. Escanear lleva al perfil
compartible; el contacto nace de una solicitud que la otra persona responde.

El contacto se guarda en **una** fila por pareja, con los identificadores
ordenados. Guardar dos filas simétricas obligaría a mantenerlas de acuerdo, y
basta con que una se borre a medias para que A vea a B entre sus contactos y
B no vea a A.

- **constructor** `inyecta: dataSource: DataSource, requests ← @InjectRepository(ContactRequest), contacts ← @InjectRepository(Contact), profiles ← @InjectRepository(StudentProfile), channels ← @InjectRepository(StudentContactChannel), notes ← @InjectRepository(ContactNote), notifications ← @Inject(NOTIFICATION_EMITTER), audit: AuditService`
- **avisar** _(private async)_ `(evento: Parameters<NotificationEmitter['emit']>[0]) → Promise<void>`
  > Las notificaciones nunca deshacen una operación (V3 §33).
  - **Usa:** `notifications.emit`
- **myChannels** _(async)_ `(studentProfileId: string) → Promise<ChannelView[]>`
  - **Entidades:** StudentContactChannel (find)
- **saveChannels** _(async)_ `(studentProfileId: string, entrada: ContactChannelDto[]) → Promise<ChannelView[]>`
  > Reemplaza los canales del estudiante. Cada valor se valida y normaliza
  > según su canal; un canal que no viene, se quita.
  - **Errores:** 400
  - **Entidades:** StudentContactChannel (delete)
  - **Concurrencia:** transacción
  - **Usa:** `dataSource.transaction`
  - **Llama internamente a:** `myChannels`
- **publicChannels** _(async)_ `(studentProfileId: string) → Promise<ChannelView[]>`
  > Canales que el estudiante marcó para su perfil público (§58).
  - **Entidades:** StudentContactChannel (find)
- **saveNote** _(async)_ `(ownerProfileId: string, otherProfileId: string, dto: ContactNoteDto)`
  - **Errores:** 404 «No existe ese contacto.» · 400
  - **Entidades:** Contact (findOne) · StudentContactChannel (exists) · ContactNote (findOne, save)
  - **Llama internamente a:** `pareja`
- **pareja** _(private)_ `(a: string, b: string) → [string, string]`
  > Los dos identificadores en el orden canónico de la tabla.
- **areContacts** _(async)_ `(a: string, b: string) → Promise<boolean>`
  - **Entidades:** Contact (exists)
  - **Llama internamente a:** `pareja`
- **request** _(async)_ `(requesterProfileId: string, slug: string, datos: { message?: string; source?: ContactSource })`
  > Envía una solicitud (§45).
  >
  > Se identifica al destinatario por su **slug público**, no por su id
  > interno: es el único identificador que quien escanea un QR llega a tener, y
  > §43 pide que sea el único que circule.
  - **Errores:** 404 «No existe un perfil compartible con ese enlace.» · 400 «No puedes enviarte una solicitud a ti mismo.» · 409 «Ya son contactos.» · 409 «Ya hay una solicitud pendiente entre ustedes.»
  - **Entidades:** StudentProfile (findOne) · ContactRequest (find, save)
  - **Notificaciones:** `CONTACT_REQUEST`
  - **Llama internamente a:** `areContacts`, `namesOf`, `avisar`
- **received** _(async)_ `(studentProfileId: string)`
  > Solicitudes que le llegaron, pendientes de responder.
  - **Entidades:** ContactRequest (find)
  - **Llama internamente a:** `vistaSolicitud`
- **sent** _(async)_ `(studentProfileId: string)`
  > Solicitudes que envió y siguen sin respuesta.
  - **Entidades:** ContactRequest (find)
  - **Llama internamente a:** `vistaSolicitud`
- **decide** _(async)_ `(studentProfileId: string, requestId: string, decision: 'accept' | 'reject')`
  > Acepta o rechaza. Solo el destinatario decide.
  >
  > Aceptar crea el contacto en la misma transacción: si la solicitud quedara
  > aceptada sin contacto, las dos personas verían un estado que no existe.
  - **Errores:** 404 «Solicitud no encontrada.» · 409 «Esa solicitud ya fue respondida.»
  - **Entidades:** ContactRequest (findOne, save) · StudentProfile (findOne)
  - **Concurrencia:** transacción, ON CONFLICT (idempotente)
  - **Auditoría:** `CONTACT_ACCEPTED`
  - **Usa:** `dataSource.transaction`, `audit.record`
  - **Llama internamente a:** `pareja`
- **cancel** _(async)_ `(studentProfileId: string, requestId: string)`
  > Quien envió una solicitud puede retirarla mientras nadie la respondió.
  - **Errores:** 404 «Solicitud no encontrada.» · 409 «Esa solicitud ya fue respondida.»
  - **Entidades:** ContactRequest (findOne, save)
- **search** _(async)_ `(studentProfileId: string, q: string)`
  > V6 §8.4 y V7.1 §12.1: buscar a alguien por nombre y apellidos, solo entre
  > quienes aceptaron ser encontrados (peerDiscoverable) y tienen su perfil
  > compartido activo (sin él no se le puede solicitar contacto). Las palabras
  > se comparan sin tildes ni mayúsculas, en cualquier orden y sin importar la
  > coma («Quispe, Ana» = «Ana Quispe»). Mínimo 3 letras y como mucho 10
  > resultados: no sirve para listar la carrera. Nunca devuelve correos. El
  > identificador del perfil ya no se busca aquí: viaja en el enlace o el QR.
  > Encontrar no agrega: se solicita por el perfil elegido y el otro acepta.
  - **Errores:** 400 «SEARCH_TOO_SHORT»
  - **Entidades:** StudentProfile (createQueryBuilder) · Contact (find) · ContactRequest (find)
- **list** _(async)_ `(studentProfileId: string)`
  > Los contactos del estudiante, mirando los dos extremos de la pareja.
  - **Entidades:** Contact (find) · StudentContactChannel (find) · ContactNote (find)
- **contactIdsOf** _(async)_ `(studentProfileId: string) → Promise<Set<string>>`
  > Perfiles con los que ya hay contacto.
  - **Entidades:** Contact (find)
- **remove** _(async)_ `(studentProfileId: string, otherProfileId: string)`
  > Deshacer un contacto es cosa de cualquiera de los dos.
  - **Errores:** 404 «No existe ese contacto.»
  - **Entidades:** Contact (findOne, delete)
  - **Llama internamente a:** `pareja`
- **namesOf** _(async)_ `(profileIds: string[]) → Promise<Map<string, string>>`
  > Nombres de varios perfiles, para listar sin exponer el correo (§44).
  - **Entidades:** StudentProfile (find)
- **vistaSolicitud** _(private)_ `(r: ContactRequest, lado: 'requester' | 'target')`

### `api/src/collaboration/public-profile.service.ts`

#### constante `FOTO_TIPOS` (interna)

V6 §8.3: tipos y tamaño de la foto opcional.

Valor: `new Set(['image/png', 'image/jpeg', 'image/webp'])`

#### constante `MAX_INTENTOS_SLUG` (interna)

Intentos antes de rendirse al sortear un identificador libre.

Valor: `20`

#### clase @Injectable `PublicProfileService`

Perfil compartible y su identificador público (§43, §44).

Dos reglas gobiernan todo lo de aquí:

1. §43 — el identificador es **opaco**. Ni correo, ni código universitario,
   ni el UUID interno. Se puede rotar, y rotarlo invalida los QR impresos
   antes, que es exactamente para lo que sirve.
2. §44 — **nada se expone por omisión**. El perfil compartible nace apagado y
   cada campo nace oculto; lo que se publica es lo que el estudiante activó,
   uno por uno.

Lo que §44 prohíbe exponer —correo, archivos, certificados completos, chats,
tokens, identificadores internos— no aparece en este servicio en absoluto. No
hay una bandera que pudiera encenderse por error: sencillamente no se lee.

- **constructor** `inyecta: config: ConfigService, profiles ← @InjectRepository(StudentProfile), affinities ← @InjectRepository(AffinityResult), snapshots ← @InjectRepository(AffinitySnapshot), projects ← @InjectRepository(Project), backedSkills: BackedSkillsService, channels ← @InjectRepository(StudentContactChannel), archivos ← @InjectRepository(StoredFileRecord), storage ← @Inject(STORAGE_PORT)`
- **setPhoto** _(async)_ `(userId: string, profileId: string, fileId: string) → Promise<{ hasPhoto: true }>`
  > Pone como foto un archivo que subió el propio estudiante (PNG, JPG o WEBP, hasta 5 MiB).
  - **Entidades:** StoredFileRecord (findOne) · StudentProfile (update)
- **removePhoto** _(async)_ `(profileId: string) → Promise<{ hasPhoto: false }>`
  - **Entidades:** StudentProfile (update)
- **ownPhoto** _(async)_ `(profileId: string) → Promise<{ contenido: Readable; tipo: string }>`
  > Archivo de la foto propia, para quien es su dueño.
  - **Entidades:** StudentProfile (findOne)
  - **Llama internamente a:** `archivoDeFoto`
- **publicPhoto** _(async)_ `(slug: string) → Promise<{ contenido: Readable; tipo: string }>`
  > Foto del perfil compartido: solo si el perfil está publicado y su dueño
  > activó «Mi foto». En cualquier otro caso, 404 (no se revela si existe).
  - **Errores:** 404 «No hay foto que mostrar.»
  - **Entidades:** StudentProfile (findOne)
  - **Llama internamente a:** `archivoDeFoto`
- **archivoDeFoto** _(private async)_ `(fileId: string | null) → Promise<{ contenido: Readable; tipo: string }>`
  - **Errores:** 404 «No hay foto que mostrar.»
  - **Entidades:** StoredFileRecord (findOne)
  - **Usa:** `storage.stream`
- **baseUrl** _(private)_ `() → string`
  > Base pública desde la que se sirve la web, para componer el enlace.
- **enlaceDe** _(private)_ `(slug: string) → string`
  - **Llama internamente a:** `baseUrl`
- **myLink** _(async)_ `(studentProfileId: string)`
  > El enlace y el QR del propio estudiante (§43).
  >
  > El QR lleva **solo** la URL. Nada de nombre, correo ni identificadores: si
  > llevara más, cualquiera que fotografiase el código obtendría datos que el
  > estudiante no decidió publicar.
  - **Llama internamente a:** `findOwn`, `enlaceDe`
- **rotateSlug** _(async)_ `(studentProfileId: string)`
  > Cambia el identificador por otro (§43, «El slug puede rotarse»).
  >
  > Es la única defensa del estudiante cuando un QR suyo acabó donde no debía:
  > el papel impreso deja de llevar a ninguna parte.
  - **Entidades:** StudentProfile (save)
  - **Llama internamente a:** `findOwn`, `nuevoSlug`, `myLink`
- **findBySlug** _(async)_ `(slug: string)`
  > El perfil compartible de alguien, por su identificador público.
  >
  > Responde 404 cuando el perfil no está publicado, no 403: decir «existe pero
  > está cerrado» ya es contar algo de una persona que decidió no contarlo.
  - **Errores:** 404 «No existe un perfil compartible con ese enlace.»
  - **Entidades:** StudentProfile (findOne) · AffinityResult (find) · Project (find) · AffinitySnapshot (findOne) · StudentContactChannel (find)
  - **Usa:** `backedSkills.forProfile`
- **findOwn** _(private async)_ `(studentProfileId: string) → Promise<StudentProfile>`
  > El perfil estudiantil del propio usuario, o 404.
  - **Errores:** 404 «Perfil no encontrado.»
  - **Entidades:** StudentProfile (findOne)
- **nuevoSlug** _(private async)_ `() → Promise<string>`
  > Sortea un identificador libre.
  >
  > `randomInt` y no `Math.random`: el identificador es lo único que protege un
  > perfil compartible de ser encontrado por quien no recibió el enlace, y un
  > generador predecible lo convertiría en un número de serie.
  - **Entidades:** StudentProfile (exists)

### `api/src/collaboration/qr-encoder.ts`

> Codificador de códigos QR (especificación §43).
> 
> §43 pide que el QR contenga **únicamente** una URL al perfil compartible. Esa
> es una propiedad del contenido, no del dibujo, así que el código se genera
> aquí y no en el navegador: en un solo sitio, comprobable, y sin que la web y
> el móvil tengan que ponerse de acuerdo sobre qué meten dentro.
> 
> ## Por qué escrito y no una dependencia
> 
> La API ya trae `jsqr` —un **decodificador**, del lector de certificados del
> BATCH 3—, así que este codificador se puede verificar de verdad: la suite
> genera un QR, lo dibuja y lo vuelve a leer. Un codificador que no se puede
> releer produce códigos que nadie escanea y que ninguna prueba detecta; con el
> decodificador ya disponible, ese riesgo desaparece y la dependencia deja de
> pagarse sola.
> 
> ## Alcance
> 
> Modo byte, nivel de corrección M, versiones 1 a 10. Da para 213 bytes: la
> versión 10 tiene 216 codewords de datos, y tres se van en el indicador de
> modo y la longitud. Una URL de perfil ronda los 60 caracteres, así que
> sobra. Pasado ese límite se lanza un error en vez de generar algo que no se
> pueda leer.

#### constante `ECC_LEVEL_BITS` (interna)

Nivel de corrección M: equilibrio entre tamaño y tolerancia a suciedad.

Valor: `0b00`

#### constante `VERSIONS` (interna)

Por versión: [codewords de datos, ECC por bloque, bloques del grupo 1,
datos por bloque del grupo 1, bloques del grupo 2, datos por bloque del
grupo 2]. Son las tablas del estándar para el nivel M.

#### constante `ALIGNMENT` (interna)

Centros de los patrones de alineación, por versión.

Valor: `{ 1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34], 7: [6, 22, 38], 8: [6, 24, 42], 9: [6, 26, 46], 10: [6, 28, 50], }`

#### función `generador` (interna)

Polinomio generador de grado `grado`.

Firma: `(grado: number) → Uint8Array`

#### función `ecc` (interna)

Codewords de corrección de un bloque de datos.

Firma: `(datos: Uint8Array, cantidad: number) → Uint8Array`

#### clase `BitStream` (interna)

- **escribir** `(valor: number, longitud: number) → void`
  - **Usa:** `bits.push`
- **length** `() → number`
- **toCodewords** `(codewords: number) → Uint8Array`
  > Completa hasta `codewords` bytes con el relleno que fija el estándar.
  - **Usa:** `bits.push`

#### interfaz `Lienzo` (interna)

-1 sin asignar, 0 claro, 1 oscuro. `reservado` marca lo que no es dato.

#### función `set` (interna)

Firma: `(l: Lienzo, y: number, x: number, valor: number, reserva = true) → void`

#### función `dibujarPatronesFijos` (interna)

Firma: `(l: Lienzo, version: number) → void`

#### función `dibujarBuscador` (interna)

Un buscador de 7×7 con su separador, con la esquina superior izquierda en (fila, col).

Firma: `(l: Lienzo, fila: number, col: number) → void`

#### función `dibujarTemporizadores` (interna)

Temporizadores: la fila y la columna 6 alternan claro y oscuro.

Firma: `(l: Lienzo) → void`

#### función `dibujarAlineacion` (interna)

Patrones de alineación, salvo donde chocarían con un buscador.

Firma: `(l: Lienzo, version: number) → void`

#### función `dibujarPatronDeAlineacion` (interna)

Firma: `(l: Lienzo, fila: number, col: number) → void`

#### función `reservarFormato` (interna)

Zonas reservadas para el formato.

Firma: `(l: Lienzo) → void`

#### función `reservarVersion` (interna)

Zonas reservadas para la versión, a partir de la 7.

Firma: `(l: Lienzo) → void`

#### función `colocarDatos` (interna)

Recorrido en zigzag de dos columnas, de abajo a la derecha hacia arriba.

Firma: `(l: Lienzo, datos: Uint8Array) → void`

#### función `colocarParDeColumnas` (interna)

Llena el par de columnas `col` y `col - 1` en una dirección; devuelve el siguiente bit.

Firma: `(l: Lienzo, datos: Uint8Array, col: number, haciaArriba: boolean, desde: number) → number`

#### función `penalizacion` (interna)

Penalización de una máscara, con las cuatro reglas del estándar.

Existe para que el código no acabe con zonas grandes de un solo color ni con
dibujos que se parezcan a un buscador: un lector se confundiría.

Firma: `(l: Lienzo) → number`

#### constante `puntosDeRacha` (interna)

Puntos por una racha de `racha` módulos iguales: 3 desde cinco, uno más por cada extra.

#### función `penalizarRachas` (interna)

1. Cinco o más módulos iguales seguidos, en filas y columnas.

Firma: `(l: Lienzo) → number`

#### función `rachasEnLinea` (interna)

Puntos por rachas en la fila `f` (o en la columna `f` si `porFila` es falso).

Firma: `(l: Lienzo, f: number, porFila: boolean) → number`

#### función `penalizarBloques` (interna)

2. Bloques de 2x2 del mismo color.

Firma: `(l: Lienzo) → number`

#### función `penalizarFalsosBuscadores` (interna)

3. El dibujo 1:1:3:1:1 con cuatro claros a un lado, que imita un buscador.

Firma: `(l: Lienzo) → number`

#### función `penalizarDesequilibrio` (interna)

4. Desequilibrio entre claros y oscuros.

Firma: `(l: Lienzo) → number`

#### función `bitsDeFormato` (interna)

15 bits de formato: nivel de corrección, máscara y su BCH.

Firma: `(mascara: number) → number`

#### función `bitsDeVersion` (interna)

18 bits de versión, a partir de la 7.

Firma: `(version: number) → number`

#### función `escribirFormato` (interna)

Escribe las dos copias de los 15 bits de formato.

Las posiciones van explícitas, en el orden del estándar y empezando por el
bit más significativo. Escribirlas con bucles aritméticos es donde se cuela
el error: hay dos convenciones de numeración dando vueltas y con la
equivocada el código sale perfecto a la vista y no lo lee nadie.

La segunda copia son **siete** módulos en la columna 8 y ocho en la fila 8,
no ocho y siete: el que falta es el módulo oscuro fijo, que no forma parte
del formato.

Firma: `(l: Lienzo, mascara: number) → void`

#### función `escribirVersion` (interna)

Firma: `(l: Lienzo, version: number) → void`

#### función `versionParaBytes` (interna)

La versión más chica (1 a 10) donde caben los datos; 0 si no cabe en ninguna.

Firma: `(bytes: number) → number`

#### función `dividirEnBloques` (interna)

Corta los codewords en bloques (dos grupos) y calcula la corrección de cada uno.

Firma: `(codewords: Uint8Array, version: number) → { datos: Uint8Array[]; ecc: Uint8Array[] }`

#### función `entrelazar` (interna)

Entrelaza: primero los datos de todos los bloques, columna por columna; después la corrección.

Firma: `(datos: Uint8Array[], correccion: Uint8Array[], version: number) → number[]`

#### función `conMascara` (interna)

Copia del lienzo con la máscara `m` aplicada fuera de las zonas reservadas y su formato escrito.

Firma: `(base: Lienzo, m: number) → Lienzo`

#### función `mejorMascara` (interna)

Se prueban las ocho máscaras y gana la de menor penalización (la primera, si empatan).

Firma: `(base: Lienzo) → Lienzo`

#### función `encodeQr`

Firma: `(texto: string) → QrCode`

#### función `qrToSvg`

Dibuja la matriz como SVG.

El margen de cuatro módulos no es decorativo: sin él, muchos lectores no
encuentran el código.

Firma: `(qr: QrCode, modulo = 4, margen = 4) → string`

### `api/src/collaboration/team-applications.service.ts`

#### clase @Injectable `TeamApplicationsService`

Postulaciones a necesidades de equipo (V3 §31, §55).

  estudiante ve una necesidad abierta para su semestre → postula
  → el responsable acepta (entra al equipo) o rechaza con un motivo
  predefinido y, si ayuda, un comentario breve.

Postular no es insistir: hay una fila por (necesidad, estudiante); retirarse
permite volver a postular, un rechazo no. Al llenarse los cupos la necesidad
se cierra y las postulaciones pendientes se rechazan con «equipo completo»,
para que nadie quede esperando una respuesta que no llegará.

- **constructor** `inyecta: dataSource: DataSource, applications ← @InjectRepository(TeamApplication), needs ← @InjectRepository(TeamNeed), teams ← @InjectRepository(Team), members ← @InjectRepository(TeamMember), invitations ← @InjectRepository(TeamInvitation), profiles ← @InjectRepository(StudentProfile), backedSkills: BackedSkillsService, notifications ← @Inject(NOTIFICATION_EMITTER), audit: AuditService`
- **apply** _(async)_ `(applicantProfileId: string, needId: string, message?: string)`
  - **Errores:** 404 «Necesidad no encontrada.» · 400 «TEAM_APPLICATION_OWN_NEED: Es tu propia necesidad.» · 409 «TEAM_NEED_CLOSED: Esa necesidad ya no recibe postulaciones.» · 409 «TEAM_ALREADY_MEMBER: Ya formas parte de ese equipo.» · 409 «TEAM_APPLICATION_PENDING: Ya postulaste; espera la respuesta.» · 409 «TEAM_ALREADY_MEMBER: Ya te aceptaron en ese equipo.» · 409 «TEAM_APPLICATION_REJECTED: El responsable ya respondió a tu postulación. Puedes buscar otras necesidades abiertas.»
  - **Entidades:** TeamNeed (findOne) · StudentProfile (findOne) · Team (findOne) · TeamMember (exists) · TeamApplication (findOne, save)
  - **Auditoría:** `TEAM_APPLICATION_CREATED`
  - **Notificaciones:** `TEAM_APPLICATION`
  - **Usa:** `audit.record`
  - **Llama internamente a:** `assertHaySitio`, `avisar`, `vista`
- **withdraw** _(async)_ `(applicantProfileId: string, applicationId: string)`
  - **Errores:** 404 «Postulación no encontrada.» · 409 «TEAM_APPLICATION_DECIDED: Esa postulación ya tiene respuesta.»
  - **Entidades:** TeamApplication (findOne, save)
- **mine** _(async)_ `(applicantProfileId: string)`
  - **Entidades:** TeamApplication (find)
  - **Llama internamente a:** `vista`
- **forNeed** _(async)_ `(ownerProfileId: string, needId: string)`
  > Lo que el responsable necesita para decidir: quién, su semestre, su
  > disponibilidad y cuáles de las habilidades que faltan tiene respaldadas.
  > Nada de puntajes ni de rankings entre postulantes.
  - **Errores:** 404 «Necesidad no encontrada.» · 403 «Esa necesidad es de otro estudiante.»
  - **Entidades:** TeamNeed (findOne) · TeamApplication (find)
  - **Usa:** `backedSkills.forProfiles`
  - **Llama internamente a:** `vista`
- **decide** _(async)_ `(ownerProfileId: string, applicationId: string, dto: { decision: 'accept' | 'reject'; reason?: TeamApplicationRejectionReason; comment?: string })`
  - **Errores:** 404 «Postulación no encontrada.» · 409 «TEAM_APPLICATION_DECIDED: Esa postulación ya tiene respuesta.» · 400 «TEAM_APPLICATION_REASON_REQUIRED: Elige un motivo.» · 400 «TEAM_APPLICATION_COMMENT_REQUIRED: Con «Otro motivo», explícalo en una línea.»
  - **Entidades:** TeamApplication (findOne, find) · TeamMember (count) · TeamNeed (update)
  - **Concurrencia:** transacción
  - **Auditoría:** `TEAM_MEMBER_ACCEPTED`
  - **Notificaciones:** `TEAM_APPLICATION_ACCEPTED`
  - **Usa:** `dataSource.transaction`, `audit.record`
  - **Llama internamente a:** `rechazar`, `equipoDe`, `assertHaySitio`, `avisar`
- **rechazar** _(private async)_ `(a: TeamApplication, reason: TeamApplicationRejectionReason, comment: string | null)`
  - **Entidades:** TeamApplication (save)
  - **Notificaciones:** `TEAM_APPLICATION_REJECTED`
  - **Llama internamente a:** `avisar`
- **equipoDe** _(private async)_ `(need: TeamNeed) → Promise<Team>`
  > El equipo de la necesidad; si no existe, se crea con el responsable dentro.
  - **Entidades:** Team (findOne)
  - **Concurrencia:** transacción
  - **Usa:** `dataSource.transaction`
- **assertHaySitio** _(private async)_ `(need: TeamNeed, teamId: string)`
  - **Errores:** 409 «TEAM_FULL: El equipo ya alcanzó su máximo de ${need.maxMembers} integrantes.»
  - **Entidades:** TeamMember (count)
- **vista** _(private)_ `(a: TeamApplication, need: TeamNeed | null)`
- **avisar** _(private async)_ `(evento: Parameters<NotificationEmitter['emit']>[0]) → Promise<void>`
  - **Usa:** `notifications.emit`

### `api/src/collaboration/team-name.rules.ts`

#### constante `TEAM_NAME_MIN`

Primera barrera de moderación de nombres de equipo (especificación V2 §44).

Reglas deterministas: longitud, caracteres, nada de enlaces, correos ni
teléfonos, y una lista de términos prohibidos (la base más la configurable
en `TEAM_NAME_FORBIDDEN_TERMS`). La IA, si está configurada, solo se consulta
después y solo para lo ambiguo: §44 dice «no depender exclusivamente de IA».

Funciones puras: se prueban sin base de datos ni servidor.

Valor: `3`

#### constante `TEAM_NAME_MAX`

Valor: `60`

#### constante `BASE_FORBIDDEN_TERMS`

Base mínima. Se compara por palabra completa, no por subcadena: «puta» no
puede bloquear «Computación».

#### función `normalizeWord`

Una palabra reducida a lo que se lee: sin tildes, sin «leet», sin letras repetidas.

Firma: `(word: string) → string`

#### función `forbiddenTerms`

Lista de términos prohibidos: la base más la del entorno, normalizadas.

Firma: `(extra: string | undefined | null) → string[]`

#### función `palabras` (interna)

Palabras del nombre ya normalizadas, uniendo letras sueltas («p u t a»).

Firma: `(name: string) → string[]`

#### función `checkTeamName`

Firma: `(raw: string, terms: string[]) → TeamNameCheck`

### `api/src/collaboration/team-need.rules.ts`

#### función `semestreElegible`

Elegibilidad por semestre de una necesidad de equipo (V3 §55, §56).

Sin semestres objetivo, cualquiera puede verla. Con semestres, solo quien
cursa uno de ellos; un perfil sin semestre registrado no entra, porque no
hay forma de saber si cumple.

Firma: `(targetSemesters: number[] | null | undefined, semester: number | null | undefined) → boolean`

### `api/src/collaboration/teams.service.ts`

#### constante `MAX_SUGERENCIAS` (interna)

Cuántos candidatos se devuelven como máximo.

Valor: `10`

#### interfaz `MotivoSugerencia`

Un motivo de sugerencia, con lo que aporta sobre 100 (§47).

#### clase @Injectable `TeamsService`

Equipos, necesidades y sugerencia de integrantes (§46, §47, §93).

§46 abre con el objetivo —*«priorizar complementariedad»*— y §47 lo convierte
en una ponderación concreta: la mitad del puntaje es cuánto cubre el
candidato de lo que **falta**. Un equipo no se forma juntando a los cinco
mejores; se forma cubriendo huecos.

§47 cierra con *«No enviar invitaciones automáticamente»*. Por eso aquí se
sugiere y nada más: invitar es una llamada aparte que hace una persona.

- **constructor** `inyecta: dataSource: DataSource, needs ← @InjectRepository(TeamNeed), needSkills ← @InjectRepository(TeamNeedSkill), needAreas ← @InjectRepository(TeamNeedArea), teams ← @InjectRepository(Team), members ← @InjectRepository(TeamMember), invitations ← @InjectRepository(TeamInvitation), applications ← @InjectRepository(TeamApplication), profiles ← @InjectRepository(StudentProfile), affinities ← @InjectRepository(AffinityResult), backedSkills: BackedSkillsService, ai: AiService, audit: AuditService, config: ConfigService, notifications ← @Inject(NOTIFICATION_EMITTER)`
- **moderarNombre** _(private async)_ `(raw: string, actorUserId: string, teamId: string | null)`
  > §44: reglas primero —longitud, caracteres, contacto, términos prohibidos—
  > y, si pasan, la IA opcional busca ambigüedad. Lo que las reglas rechazan
  > no se guarda; lo que la IA marca se guarda pero no se comparte.
  - **Errores:** 400 «regla.code»
  - **Auditoría:** `TEAM_NAME_MODERATED`
  - **Usa:** `audit.record`, `ai.moderateTeamName`
- **assertNombreCompartible** _(private)_ `(equipo: Team)`
  - **Errores:** 409 «TEAM_NAME_FLAGGED: Corrige el nombre del equipo antes de invitar: quedó marcado para revisión.»
- **createNeed** _(async)_ `(ownerProfileId: string, dto: { purpose: string; description?: string; projectId?: string; activityId?: string; maxMembers?: number; availabilityRequirement?:…)`
  - **Entidades:** TeamNeed (save)
  - **Llama internamente a:** `replaceNeedSkills`, `replaceNeedAreas`, `findNeed`
- **updateNeed** _(async)_ `(ownerProfileId: string, needId: string, dto: { purpose?: string; description?: string; maxMembers?: number; availabilityRequirement?: AvailabilityRequirement…)`
  - **Entidades:** TeamNeedArea (find) · TeamNeedSkill (find) · TeamNeed (save)
  - **Llama internamente a:** `ownNeed`, `replaceNeedSkills`, `replaceNeedAreas`, `findNeed`
- **openNeeds** _(async)_ `(studentProfileId: string)`
  > Las necesidades abiertas para el semestre del estudiante (V3 §55), con su
  > postulación si ya tiene una y los cupos que quedan.
  - **Entidades:** StudentProfile (findOne) · TeamNeed (find) · TeamApplication (find) · Team (find)
  - **Llama internamente a:** `vistaNecesidad`
- **forMe** _(async)_ `(studentProfileId: string)`
  > V6 §8.5: «Equipos → Para ti». Necesidades abiertas a las que el
  > estudiante puede sumarse (su semestre, con lugar, que no son suyas ni
  > de un equipo donde ya está), ordenadas solo por lo que él declaró:
  > intereses, áreas y tecnologías que quiere mejorar. Nunca usa datos
  > privados de otros (sus metas de mejora no se miran). Cada una dice por
  > qué, en palabras. Sugerir no inscribe: se postula y deciden.
  - **Entidades:** StudentProfile (findOne)
  - **SQL sobre:** `student_interests`, `student_skill_interests`
  - **Usa:** `dataSource.query`
  - **Llama internamente a:** `openNeeds`
- **myNeeds** _(async)_ `(ownerProfileId: string)`
  - **Entidades:** TeamNeed (find)
  - **Llama internamente a:** `vistaNecesidad`
- **findNeed** _(async)_ `(needId: string, studentProfileId: string)`
  - **Errores:** 404 «Necesidad no encontrada.»
  - **Entidades:** TeamNeed (findOne)
  - **Llama internamente a:** `vistaNecesidad`
- **suggestions** _(async)_ `(ownerProfileId: string, needId: string)`
  > Candidatos para cubrir una necesidad, con su motivo (§47).
  >
  > La ponderación es la de §47 y está en `TEAM_SUGGESTION_WEIGHTS`, en
  > `shared`, para que la pantalla muestre exactamente los mismos números que
  > el cálculo usa.
  >
  > Nadie recibe nada por aparecer aquí: §47 prohíbe invitar automáticamente.
  - **Entidades:** Team (findOne) · TeamMember (find) · TeamInvitation (find) · AffinityResult (find)
  - **Usa:** `backedSkills.forProfiles`, `backedSkills.forProfile`
  - **Llama internamente a:** `ownNeed`, `vistaNecesidad`, `redondear`, `cumpleDisponibilidad`
- **cumpleDisponibilidad** _(private)_ `(estado: AvailabilityStatus, requisito: AvailabilityRequirement) → boolean`
- **createTeam** _(async)_ `(ownerProfileId: string, needId: string, rawName: string, actorUserId: string)`
  > Crea el equipo de una necesidad.
  >
  > El responsable entra como primer integrante y se abre la conversación del
  > equipo (§42.2). Todo junto: un equipo sin su responsable dentro, o con una
  > conversación a la que él no pertenece, es un estado que no debería existir.
  - **Errores:** 409 «Esa necesidad ya tiene un equipo.»
  - **Entidades:** Team (findOne)
  - **Concurrencia:** transacción
  - **Usa:** `dataSource.transaction`
  - **Llama internamente a:** `ownNeed`, `moderarNombre`
- **renameTeam** _(async)_ `(ownerProfileId: string, teamId: string, rawName: string, actorUserId: string)`
  > §44: corregir el nombre vuelve a pasar por la moderación completa.
  - **Entidades:** Team (save)
  - **Llama internamente a:** `ownTeam`, `moderarNombre`
- **invite** _(async)_ `(ownerProfileId: string, teamId: string, invitedProfileId: string, message?: string)`
  > §47: invitar es un acto de una persona, nunca del motor.
  - **Errores:** 400 «Ya formas parte del equipo.» · 409 «Esa persona ya está en el equipo.» · 409 «Ya tiene una invitación pendiente.»
  - **Entidades:** TeamMember (exists) · TeamInvitation (findOne, save) · StudentProfile (findOne)
  - **Notificaciones:** `TEAM_INVITATION`
  - **Llama internamente a:** `ownTeam`, `assertNombreCompartible`, `assertHaySitio`, `avisar`
- **avisar** _(private async)_ `(evento: Parameters<NotificationEmitter['emit']>[0]) → Promise<void>`
  > Las notificaciones nunca deshacen una operación (V3 §33).
  - **Usa:** `notifications.emit`
- **myInvitations** _(async)_ `(studentProfileId: string)`
  - **Entidades:** TeamInvitation (find)
- **decideInvitation** _(async)_ `(studentProfileId: string, invitationId: string, decision: 'accept' | 'decline')`
  > El invitado decide. Aceptar lo suma al equipo y a su conversación.
  >
  > El cupo se comprueba **al aceptar** y no solo al invitar: entre una cosa y
  > la otra pueden haber entrado otros, y un equipo que se pasa de su máximo
  > declarado deja de responder a lo que su responsable pidió.
  - **Errores:** 404 «Invitación no encontrada.» · 409 «Esa invitación ya fue respondida.» · 404 «El equipo ya no existe.»
  - **Entidades:** TeamInvitation (findOne, save) · StudentProfile (findOne)
  - **Concurrencia:** transacción
  - **Auditoría:** `TEAM_MEMBER_ACCEPTED`
  - **Usa:** `dataSource.transaction`, `audit.record`
  - **Llama internamente a:** `assertHaySitio`
- **myTeams** _(async)_ `(studentProfileId: string)`
  > Los equipos del estudiante, con lo que §93 pide mostrar.
  - **Entidades:** TeamMember (find) · Team (find)
  - **Usa:** `backedSkills.forProfiles`
- **isMember** _(async)_ `(teamId: string, studentProfileId: string) → Promise<boolean>`
  > Pertenencia aceptada a un equipo. Lo usa la mensajería (§42.2).
  - **Entidades:** TeamMember (exists)
- **assertHaySitio** _(private async)_ `(equipo: Team) → Promise<void>`
  - **Errores:** 409 «El equipo ya alcanzó su máximo de … integrantes.»
  - **Entidades:** TeamNeed (findOne) · TeamMember (count)
- **ownNeed** _(private async)_ `(ownerProfileId: string, needId: string, relations?: Record<string, unknown>) → Promise<TeamNeed>`
  - **Errores:** 404 «Necesidad no encontrada.» · 403 «Esa necesidad es de otro estudiante.»
  - **Entidades:** TeamNeed (findOne)
- **ownTeam** _(private async)_ `(ownerProfileId: string, teamId: string) → Promise<Team>`
  - **Errores:** 404 «Equipo no encontrado.» · 403 «Solo el responsable del equipo puede hacer eso.»
  - **Entidades:** Team (findOne)
- **replaceNeedSkills** _(private async)_ `(teamNeedId: string, skillIds: string[]) → Promise<void>`
  - **Entidades:** TeamNeedSkill (delete, insert)
- **replaceNeedAreas** _(private async)_ `(teamNeedId: string, areaIds: string[]) → Promise<void>`
  - **Entidades:** TeamNeedArea (delete, insert)
- **vistaNecesidad** _(private)_ `(need: TeamNeed, esPropia: boolean)`
- **redondear** _(private)_ `(n: number) → number`

## Módulo `gamification`

Módulo Nest `api/src/gamification/gamification.module.ts`:

| | |
|---|---|
| Importa | `TypeOrmModule.forFeature([ StudentProfile, StudentSkill, AffinityResult, ActivityRegistration, Project, ProjectMember, ProjectEvidence, ExternalCertificate, InternalConstancy, Contact, TeamMember, GamificationEvent, StudentPoints, Badge, StudentBadge, GamificationCriterion, GamificationChallenge, GamificationReward, RewardRedemption, ActivityGamificationRule, StudentContactChannel, AiAssistanceRun, ValidationRecord, ProjectFeedback, ]), AccessModule,` |
| Controladores | `GamificationController, GamificationExtrasController` |
| Proveedores | `GamificationProposalsService, GamificationService, GamificationExtrasService, TrajectorySummaryService` |
| Exporta | `GamificationService` |

### `api/src/gamification/gamification-extras.service.ts`

#### función `inicioDe` (interna)

Inicio del periodo en la zona de la universidad (semana desde el lunes).

Firma: `(periodo: Periodo, ahora = new Date()) → Date`

#### clase @Injectable `GamificationExtrasService`

Lo que el documento de correcciones pidió sumar a la gamificación (§66):

- **Retos docentes**: el docente define qué premiar en su curso y lo
  reconoce a sus estudiantes. Solo a los de su alcance (§68): proteger la
  ruta por rol no basta, un docente no reconoce a alumnos que no acompaña.
- **Recompensas**: los puntos se pueden canjear. Se reservan al pedir y
  vuelven si quien ofrece la recompensa la rechaza.
- **Periodos**: puntos de la semana, del mes y del año.

Y lo que se mantiene: nada de esto alimenta la afinidad, y no hay ranking
público. El docente ve los puntos de *sus* estudiantes para reconocerlos;
ningún estudiante ve los de otro.

- **constructor** `inyecta: dataSource: DataSource, gamification: GamificationService, scope: TeacherScopeService, retos ← @InjectRepository(GamificationChallenge), recompensas ← @InjectRepository(GamificationReward), canjes ← @InjectRepository(RewardRedemption), eventos ← @InjectRepository(GamificationEvent), totales ← @InjectRepository(StudentPoints), perfiles ← @InjectRepository(StudentProfile)`
- **listChallenges** `(user: AuthenticatedUser)`
  - **Entidades:** GamificationChallenge (find)
- **createChallenge** `(user: AuthenticatedUser, dto: ChallengeInput)`
  - **Entidades:** GamificationChallenge (save)
- **updateChallenge** _(async)_ `(user: AuthenticatedUser, id: string, dto: Partial<ChallengeInput>)`
  - **Entidades:** GamificationChallenge (save)
  - **Llama internamente a:** `retoPropio`
- **awardChallenge** _(async)_ `(user: AuthenticatedUser, id: string, studentProfileIds: string[])`
  > Reconoce un reto a varios estudiantes.
  >
  > Cada uno se comprueba contra el alcance de quien reconoce. Un estudiante
  > que ya lo tenía no suma de nuevo: la clave del evento es reto + perfil.
  - **Errores:** 400 «Este reto está desactivado: actívelo para reconocerlo.»
  - **Usa:** `scope.assertCanAccessProfile`, `gamification.award`
  - **Llama internamente a:** `retoPropio`
- **retoPropio** _(private async)_ `(user: AuthenticatedUser, id: string)`
  - **Errores:** 404 «Reto no encontrado.» · 403 «Solo quien creó el reto puede modificarlo o reconocerlo.»
  - **Entidades:** GamificationChallenge (findOne)
- **listRewards** _(async)_ `(user: AuthenticatedUser)`
  - **Entidades:** GamificationReward (find)
- **createReward** `(user: AuthenticatedUser, dto: RewardInput)`
  - **Entidades:** GamificationReward (save)
- **updateReward** _(async)_ `(user: AuthenticatedUser, id: string, dto: Partial<RewardInput>)`
  - **Errores:** 404 «Recompensa no encontrada.» · 403 «Solo quien ofrece la recompensa puede modificarla.»
  - **Entidades:** GamificationReward (findOne, save)
- **balance** _(async)_ `(studentProfileId: string)`
  > Puntos ganados menos los reservados o gastados en canjes.
  - **Entidades:** StudentPoints (findOne)
- **redeem** _(async)_ `(studentProfileId: string, rewardId: string)`
  > Canjear: con bloqueo por estudiante, para que dos pulsaciones seguidas no
  > gasten dos veces el mismo saldo.
  - **Errores:** 404 «Esa recompensa ya no está disponible.» · 409 «Esa recompensa se agotó.» · 400 «Te faltan … puntos para esta recompensa (tienes …).»
  - **Entidades:** GamificationReward (findOne, update)
  - **Concurrencia:** transacción, pg_advisory_xact_lock
  - **Usa:** `dataSource.transaction`
  - **Llama internamente a:** `balance`
- **myRedemptions** `(studentProfileId: string)`
  - **Entidades:** RewardRedemption (find)
- **pendingRedemptions** _(async)_ `(user: AuthenticatedUser)`
  > Canjes de las recompensas que ofrece este usuario (todas, si es admin).
  - **Entidades:** RewardRedemption (find)
- **resolveRedemption** _(async)_ `(user: AuthenticatedUser, id: string, status: RedemptionStatus, note?: string)`
  - **Errores:** 400 «Indique si se entregó o se rechaza.» · 404 «Canje no encontrado.» · 403 «Solo quien ofrece la recompensa resuelve sus canjes.» · 409 «Este canje ya se resolvió.»
  - **Entidades:** RewardRedemption (findOne)
  - **Concurrencia:** transacción
  - **Usa:** `dataSource.transaction`
- **periods** _(async)_ `(studentProfileId: string)`
- **scopePoints** _(async)_ `(user: AuthenticatedUser, periodo: Periodo, q?: string)`
  > Puntos del periodo de los estudiantes del alcance del docente.
  >
  > No es un ranking público: lo ve solo quien acompaña a esos estudiantes,
  > para decidir a quién reconocer.
  - **SQL sobre:** `gamification_events`
  - **Usa:** `scope.scopeFor`
- **ensureProfiles** _(async)_ `(ids: string[])`
  - **Errores:** 400 «Algún estudiante no existe.»
  - **Entidades:** StudentProfile (count)

### `api/src/gamification/gamification-proposals.service.ts`

#### constante `TRIGGERS_DE_PROYECTO` (interna)

Criterios que admiten una propuesta docente sobre un proyecto (§9.3).

Valor: `[GamificationTrigger.PROYECTO_CORROBORADO]`

#### constante `RESPALDOS` (interna)

Respaldo mínimo: el proyecto tiene que poder sostener lo que se premia.

Valor: `new Set<ProjectBackingTier>([ ProjectBackingTier.SUPPORTED, ProjectBackingTier.CORROBORATED, ProjectBackingTier.REVIEWED, ])`

#### constante `VISIBLES` (interna)

Visibilidades que un docente puede ver (no «privado» ni «equipo»).

Valor: `new Set<ProjectVisibility>([ProjectVisibility.TEACHERS, ProjectVisibility.PROFILE, ProjectVisibility.PUBLIC_LINK])`

#### constante `ORIGEN_EN_HISTORIAL` (interna)

Tipo del origen en el historial de puntos (`gamification_events.source_entity_type`).

Valor: `{ project: 'project', resource: 'learning_resource' } as const`

#### tipo `PropuestaDePuntos` (interna)

Propuesta de puntos de un docente: sobre un proyecto o sobre un recurso completado.

#### clase @Injectable `GamificationProposalsService`

V4.1 A41-016 (§9.3, §9.4, A.10) y V5 §10: el docente propone y Dirección decide.

- El estudiante nunca se premia a sí mismo.
- Proyecto (PROJECT_TEACHER_RECOGNITION): visible a docentes, con respaldo
  suficiente, de un estudiante (dueño o integrante que confirmó su
  contribución) del alcance del docente. Reconocer no cambia el respaldo.
- Recurso (RESOURCE_COMPLETION_ATTESTED, V5 §8.3): publicado y con su
  criterio de «completado»; el docente da fe con sustento. Abrirlo,
  descargarlo o guardarlo nunca lo dispara.
- Con autonomía de Dirección (V5 §9.2) se otorga sin revisión y queda en el
  historial de acciones directas.
- Los puntos entran una vez (clave estudiante + criterio + origen), con quién
  los otorgó y quién los aprobó (V5 §10.3).

- **constructor** `inyecta: dataSource: DataSource, scope: TeacherScopeService, gamification: GamificationService, audit: AuditService, approvals: ApprovalPoliciesService`
- **repo** _(private)_ `()`
  - **Usa:** `dataSource.getRepository`
- **propose** _(async)_ `(user: AuthenticatedUser, dto: PropuestaDePuntos)`
  - **Errores:** 404
  - **Auditoría:** `GAMIFICATION_AWARDED_DIRECT`, `GAMIFICATION_PROPOSED`
  - **Usa:** `scope.assertCanAccessProfile`, `approvals.vigente`, `repo.save`, `repo.create`, `gamification.award`, `audit.record`
  - **Llama internamente a:** `validarPropuesta`, `origenProyecto`, `origenRecurso`, `assertNoPremiado`, `vista`
- **validarPropuesta** _(private async)_ `(user: AuthenticatedUser, dto: PropuestaDePuntos)`
  > Quién propone, con qué sustento y con qué criterio. Devuelve el motivo limpio y el criterio.
  - **Errores:** 403 «Las propuestas de puntos las hacen los docentes.» · 400
  - **Entidades:** GamificationCriterion (findOne)
  - **Usa:** `dataSource.getRepository`
- **assertNoPremiado** _(private async)_ `(criterio: GamificationCriterion, sourceType: Origen['tipo'], sourceId: string, studentProfileId: string) → Promise<void>`
  > Una propuesta por hecho. §9.6: antes de V4.1 el proyecto corroborado daba
  > puntos solo; si ya los dio, no se vuelve a premiar el mismo hecho.
  - **Errores:** 409 «Ya hay una propuesta igual pendiente o aprobada.» · 409 «… ya dio puntos a este estudiante por este hecho.»
  - **Entidades:** GamificationEvent (findOne)
  - **Usa:** `repo.findOne`, `dataSource.getRepository`
- **origenProyecto** _(private async)_ `(projectId: string, perfil: StudentProfile | null) → Promise<Origen>`
  - **Errores:** 404 «Proyecto no encontrado.» · 400 · 400 «PROJECT_BACKING_INSUFFICIENT»
  - **Entidades:** Project (findOne) · ProjectMember (findOne)
  - **Usa:** `dataSource.getRepository`
- **origenRecurso** _(private async)_ `(resourceId: string, criterio: GamificationCriterion, perfil: StudentProfile | null) → Promise<Origen>`
  > V5 §8.3: solo un recurso publicado y con su criterio de «completado».
  - **Errores:** 404 «Recurso no encontrado.» · 400 «RESOURCE_WITHOUT_CRITERION» · 400
  - **Entidades:** LearningResource (findOne)
  - **Usa:** `dataSource.getRepository`
- **list** _(async)_ `(user: AuthenticatedUser, status?: string)`
  > Docente: las suyas. Dirección y Administración: todas (por estado).
  - **Errores:** 403 «Su rol no consulta propuestas de puntos.»
  - **Usa:** `repo.find`
  - **Llama internamente a:** `vista`
- **review** _(async)_ `(user: AuthenticatedUser, id: string, decision: 'approve' | 'reject', comment?: string)`
  - **Errores:** 403 «Las propuestas de puntos las decide Dirección.» · 404 «Propuesta no encontrada.» · 409 «Esa propuesta ya fue decidida.» · 400 · 409 «El criterio ya no está vigente.»
  - **Entidades:** GamificationCriterion (findOne) · LearningResource (findOne) · Project (findOne)
  - **Auditoría:** `GAMIFICATION_PROPOSAL_REVIEWED`
  - **Usa:** `repo.findOne`, `dataSource.getRepository`, `gamification.award`, `repo.save`, `audit.record`
  - **Llama internamente a:** `vista`
- **historial** _(async)_ `(user: AuthenticatedUser, studentProfileId: string)`
  > V5 §10.3: historial de puntos de un estudiante, para «Puntos de
  > estudiantes». Fecha, ±puntos, criterio, origen, quién otorgó y quién
  > aprobó, motivo y estado (aplicado, revertido o pendiente). El docente, solo
  > de los estudiantes de su alcance. No hay ranking.
  - **SQL sobre:** `gamification_events`, `gamification_criteria`, `users`, `activity_registrations`, `activities`, `projects`, `learning_resources`
  - **Auditoría:** `GAMIFICATION_SCOPE_VIEWED`
  - **Usa:** `scope.assertCanAccessProfile`, `repo.find`, `audit.record`
  - **Llama internamente a:** `vista`
- **vista** _(private async)_ `(filas: GamificationProposal[])`
  > Lo que Dirección necesita para decidir: origen, estudiante, criterio, motivo y respaldo.
  - **Entidades:** GamificationCriterion (find) · Project (find) · LearningResource (find) · StudentProfile (find) · User (find)
  - **Usa:** `dataSource.getRepository`

### `api/src/gamification/gamification.service.ts`

#### interfaz `Hecho` (interna)

Un hecho a reconocer, ya identificado.

#### clase @Injectable `GamificationService`

Gamificación (§66).

§66 abre con la frase que lo gobierna todo: **es independiente de la
afinidad**, y nunca `puntos → afinidad`. Este servicio *lee* la trayectoria
del estudiante para reconocer lo que hizo; el motor de afinidad no lee nada
de aquí, y no hay ninguna llamada en esa dirección.

## Cómo se garantiza la idempotencia

§66 la exige. El sistema no lleva la cuenta de lo que ya procesó: **deriva**
los hechos del estado actual y los inserta con `ON CONFLICT DO NOTHING` sobre
`(perfil, clave)`. Correr esto una vez o cien da lo mismo, y eso vale también
cuando dos recálculos se solapan o cuando un despliegue repite una operación.

La alternativa habitual —un contador que se incrementa al ocurrir el hecho—
es idempotente solo mientras nadie repita la llamada, que es justo lo que
§66 quiere descartar.

- **constructor** `inyecta: dataSource: DataSource, events ← @InjectRepository(GamificationEvent), points ← @InjectRepository(StudentPoints), badges ← @InjectRepository(Badge), studentBadges ← @InjectRepository(StudentBadge), activityRules ← @InjectRepository(ActivityGamificationRule), profiles ← @InjectRepository(StudentProfile), registrations ← @InjectRepository(ActivityRegistration), projects ← @InjectRepository(Project), members ← @InjectRepository(ProjectMember), affinities ← @InjectRepository(AffinityResult), contacts ← @InjectRepository(Contact), teamMembers ← @InjectRepository(TeamMember), criteria ← @InjectRepository(GamificationCriterion)`
- **puntosPorHecho** _(async)_ `() → Promise<(trigger: GamificationTrigger, areaId?: string | null) => number>`
  > Puntos de un hecho según los criterios que administra el administrador.
  >
  > Primero el criterio limitado al área del hecho, si hay uno activo; si no,
  > el criterio general del hecho (el de código igual al hecho). Sin ninguno
  > activo, el hecho no da puntos: desactivar un criterio es la forma de
  > dejar de premiar algo. Lo ya otorgado no cambia: los puntos se copian al
  > evento en el momento en que se reconoce.
  - **Llama internamente a:** `criterioPorHecho`
- **criterioPorHecho** _(private async)_ `() → Promise<(trigger: GamificationTrigger, areaId?: string | null) => { points: number; criterionId: string | null }>`
  > Lo mismo, con el criterio que fija los puntos (V5 §10.3: el historial lo guarda).
  - **Entidades:** GamificationCriterion (find)
- **award** _(async)_ `(studentProfileId: string, hecho: { trigger: GamificationTrigger; dedupeKey: string; reason: string; points: number; sourceEntityType: string | null; sourceEn…) → Promise<boolean>`
  > Registra un hecho reconocido por una persona (un reto docente) y pone al
  > día el total y las insignias. Idempotente por su clave.
  - **Concurrencia:** transacción, ON CONFLICT (idempotente)
  - **Usa:** `dataSource.transaction`
  - **Llama internamente a:** `recalcularTotal`, `otorgarInsignias`
- **sync** _(async)_ `(studentProfileId: string) → Promise<{ nuevos: number; total: number }>`
  > Pone al día los puntos de un estudiante.
  >
  > Lo llama el coordinador de §109 cada vez que cambia una señal relevante. No
  > recibe qué cambió porque no le hace falta: mira el estado y reconoce lo que
  > encuentre sin reconocer, que es lo que lo hace idempotente.
  - **Entidades:** StudentProfile (findOne) · GamificationCriterion (find)
  - **Concurrencia:** transacción, ON CONFLICT (idempotente)
  - **Usa:** `dataSource.transaction`
  - **Llama internamente a:** `participacionesConfirmadas`, `criterioPorHecho`, `totalDe`, `recalcularTotal`, `otorgarInsignias`
- **participacionesConfirmadas** _(private async)_ `(studentProfileId: string) → Promise<Hecho[]>`
  > Participación confirmada por el responsable de la actividad (§23).
  - **Entidades:** ActivityRegistration (find) · ActivityGamificationRule (find)
- **recalcularTotal** _(private async)_ `(manager: DataSource['manager'], studentProfileId: string) → Promise<void>`
  > Recalcula el total sumando los eventos.
  >
  > Sumar y no incrementar. Un contador que se incrementa acaba desviándose de
  > lo que explica —basta un evento borrado o una transacción a medias— y
  > entonces el número que ve el estudiante deja de corresponder a su lista.
  - **Concurrencia:** ON CONFLICT (idempotente)
- **otorgarInsignias** _(private async)_ `(studentProfileId: string) → Promise<void>`
  > Otorga las insignias cuyo umbral el estudiante ya alcanzó.
  - **Entidades:** Badge (find)
  - **Concurrencia:** ON CONFLICT (idempotente)
  - **Llama internamente a:** `conteoPorDisparador`
- **conteoPorDisparador** _(private async)_ `(studentProfileId: string) → Promise<Map<GamificationTrigger, number>>`
- **totalDe** _(private async)_ `(studentProfileId: string) → Promise<StudentPoints>`
  - **Entidades:** StudentPoints (findOne)
- **summary** _(async)_ `(studentProfileId: string)`
  > Lo que el estudiante ve de su propio progreso (§134).
  >
  > Se sincroniza antes de responder: así el progreso refleja lo que hizo
  > aunque ninguna señal haya disparado el coordinador desde la última vez.
  >
  > **No hay tabla de posiciones.** §66 dice que el ranking público no es
  > obligatorio, y publicar uno convertiría un reconocimiento en una
  > comparación entre compañeros, que es lo contrario de lo que RN-15 permite
  > hacer con estos datos.
  - **Entidades:** GamificationEvent (find) · Badge (find) · StudentBadge (find)
  - **Llama internamente a:** `sync`, `puntosPorHecho`, `totalDe`, `conteoPorDisparador`

## Módulo `library`

Módulo Nest `api/src/library/library.module.ts`:

| | |
|---|---|
| Importa | `TypeOrmModule.forFeature([LearningResource, LearningResourceFavorite, StudentProfile])` |
| Controladores | `LibraryController` |
| Proveedores | `LibraryService` |
| Exporta | `LibraryService` |

### `api/src/library/library.service.ts`

#### clase @Injectable `LibraryService`

Biblioteca de recursos (V3.2 §35).

Un recurso es material permanente: libro, documentación, guía, video,
herramienta… No tiene fechas, inscripción, asistencia ni certificado, y
consultarlo no aporta afinidad (§35.3). El estudiante busca, filtra por
área o habilidad, abre y guarda como favorito.

- **constructor** `inyecta: recursos ← @InjectRepository(LearningResource), favoritos ← @InjectRepository(LearningResourceFavorite), perfiles ← @InjectRepository(StudentProfile)`
- **perfilDe** _(private async)_ `(user: AuthenticatedUser) → Promise<string | null>`
  - **Entidades:** StudentProfile (findOne)
- **visibles** _(private)_ `(perfil: StudentProfile | null)`
  > Los recursos que esta persona puede ver: vigentes, aprobados y de su semestre.
  - **Entidades:** LearningResource (createQueryBuilder)
- **listar** _(async)_ `(user: AuthenticatedUser, filtros: LibraryQuery)`
  - **Entidades:** StudentProfile (findOne)
  - **SQL sobre:** `learning_resource_areas`, `learning_resource_skills`, `learning_resource_favorites`
  - **Llama internamente a:** `perfilDe`, `visibles`, `preferencias`, `vista`, `facetas`
- **publicadores** _(async)_ `(user: AuthenticatedUser, texto?: string) → Promise<{ id: string; name: string }[]>`
  > V7.1 §11 (B01): personas que publicaron recursos que quien consulta puede
  > ver, para elegir una en el filtro «Publicado por». Solo nombre e
  > identificador, hasta 10, y con al menos 2 letras: no sirve para listar
  > usuarios ni expone correos. Quien solo propuso un recurso aún no aprobado
  > no aparece.
  - **Entidades:** StudentProfile (findOne)
  - **Llama internamente a:** `perfilDe`, `visibles`
- **preferencias** _(private async)_ `(perfilId: string | null, mejoraAreas: string[]) → Promise<{ ids: string[]; motivos: Map<string, string[]> }>`
  > V4.1 A41-014 (§7, §8, B23): recursos que coinciden con lo que el
  > estudiante declaró que le interesa o quiere mejorar (áreas y habilidades),
  > con el motivo en palabras. No usa favoritos, clics ni afinidad.
  - **SQL sobre:** `student_interests`, `academic_areas`, `student_skill_interests`, `skills`, `learning_resources`, `learning_resource_areas`, `learning_resource_skills`
- **facetas** _(private async)_ `()`
  > V3.2 §6.3: para filtrar no se despliegan cientos de opciones: solo las
  > áreas y habilidades que tienen recursos vigentes, las más usadas primero.
  - **SQL sobre:** `learning_resource_areas`, `learning_resources`, `academic_areas`, `learning_resource_skills`, `skills`
- **vista** _(private async)_ `(filas: LearningResource[], perfilId: string | null)`
  > Lo que muestra la tarjeta: áreas y habilidades con nombre, imagen y si es favorito.
  - **SQL sobre:** `learning_resource_areas`, `learning_resources`, `academic_areas`, `learning_resource_skills`, `skills`, `learning_resource_favorites`, `stored_files`, `users`
- **favorito** _(async)_ `(user: AuthenticatedUser, recursoId: string, guardar: boolean)`
  > Guardar como favorito: idempotente. Solo para estudiantes con perfil.
  - **Errores:** 404 «Crea tu perfil estudiantil para guardar recursos.» · 404 «Recurso no encontrado.»
  - **Entidades:** LearningResource (findOne) · LearningResourceFavorite (createQueryBuilder, delete)
  - **Concurrencia:** ON CONFLICT (idempotente)
  - **Llama internamente a:** `perfilDe`

## Módulo `catalogs`

Módulo Nest `api/src/catalogs/catalogs.module.ts`:

| | |
|---|---|
| Importa | `AccessModule,TypeOrmModule.forFeature([ AcademicArea, Skill, SkillAreaRelation, LearningResourceArea, GamificationCriterion, ActivityCategory, Activity, LearningResource, LearningResourceSkill, ])` |
| Controladores | `CatalogsController` |
| Proveedores | `CatalogsService` |
| Exporta | `CatalogsService` |

### `api/src/catalogs/area-skill.guard.ts`

#### función `assertSkillsBelongToAreas`

Coherencia área → habilidades (V3 §4, §9.5, §67).

Cuando un formulario declara áreas y habilidades a la vez, cada habilidad
tiene que pertenecer a una de esas áreas: la UI ya solo ofrece las de las
áreas elegidas, y el servidor lo exige igual, porque ocultar una opción en
pantalla no es una validación. Sin áreas declaradas no se restringe nada.

V3.2 §11: vale el área principal de la habilidad o una de sus secundarias.

Firma: `(manager: EntityManager, skillIds: string[] | undefined, areaIds: string[] | undefined, campo = 'skillIds') → Promise<void>`

- **Errores:** 404 «Una o más áreas académicas no existen.» · 400
- **Entidades:** AcademicArea (count) · Skill (find) · SkillAreaRelation (find)

#### función `resolveSkillContexts`

V3.2 §11.4: el área en que se usa cada habilidad de una experiencia.

- Lo que el formulario indica explícitamente se valida: el área tiene que
  estar entre las elegidas y la habilidad tiene que pertenecer a ella
  (principal o secundaria).
- Lo que no se indica se deduce: su área principal si está elegida; si no,
  la primera secundaria elegida. Si no hay áreas, queda sin contexto.

Llamar después de `assertSkillsBelongToAreas`.

Firma: `(manager: EntityManager, skillIds: string[], areaIds: string[], explicitos: { skillId: string; areaId: string }[] = [], campo = 'skillContexts') → Promise<SkillContext[]>`

- **Errores:** 400
- **Entidades:** Skill (find) · SkillAreaRelation (find)

### `api/src/catalogs/catalogs.service.ts`

#### función `conflicto` (interna)

Conflicto que señala el campo culpable, para que el formulario ponga el
mensaje debajo de esa casilla y no en un aviso general.

Firma: `(campo: string, mensaje: string) → ConflictException`

#### clase @Injectable `CatalogsService`

- **constructor** `inyecta: areas ← @InjectRepository(AcademicArea), skills ← @InjectRepository(Skill), skillAreas ← @InjectRepository(SkillAreaRelation), resourceAreas ← @InjectRepository(LearningResourceArea), audit: AuditService, teacherScope: TeacherScopeService, criteria ← @InjectRepository(GamificationCriterion), activityCategories ← @InjectRepository(ActivityCategory), activities ← @InjectRepository(Activity), learningResources ← @InjectRepository(LearningResource), resourceSkills ← @InjectRepository(LearningResourceSkill), approvals: ApprovalPoliciesService`
- **findActivityCategories** `(estado: EstadoDeCatalogo = 'active') → Promise<ActivityCategory[]>`
  > V7.1 §4.1: vigentes, dadas de baja o todas; el controlador decide qué puede pedir cada rol.
  - **Entidades:** ActivityCategory (find)
- **createActivityCategory** _(async)_ `(dto: CreateActivityCategoryDto) → Promise<ActivityCategory>`
  - **Entidades:** ActivityCategory (save)
  - **Llama internamente a:** `assertCategoryCodeFree`, `assertCategoryNameFree`
- **updateActivityCategory** _(async)_ `(id: string, dto: UpdateActivityCategoryDto) → Promise<ActivityCategory>`
  - **Errores:** 404 «Categoría de actividad no encontrada.»
  - **Entidades:** ActivityCategory (findOne, save)
  - **Llama internamente a:** `assertCategoryCodeFree`, `assertCategoryNameFree`
- **countActivitiesByCategory** _(async)_ `(id: string) → Promise<number>`
  > Cuantas actividades usan la categoria: la interfaz lo muestra al dar de baja.
  - **Entidades:** Activity (count)
- **assertCategoryCodeFree** _(private async)_ `(code: string, exceptId?: string) → Promise<void>`
  - **Errores:** 409 «Ya existe una categoría con ese código.»
  - **Entidades:** ActivityCategory (findOne)
- **assertCategoryNameFree** _(private async)_ `(name: string, exceptId?: string) → Promise<void>`
  - **Errores:** 409 «Ya existe una categoría con ese nombre.»
  - **Entidades:** ActivityCategory (findOne)
- **findAreas** `(estado: EstadoDeCatalogo = 'active') → Promise<AcademicArea[]>`
  > V7.1 §4.1: vigentes, dadas de baja o todas; el controlador decide qué puede pedir cada rol.
  - **Entidades:** AcademicArea (find)
- **analyzeTags** _(async)_ `(tags: string[], exceptId?: string) → Promise<AreaTagAnalysis>`
  > Riesgos de unas etiquetas antes de guardarlas (V3 §9.4).
  - **Entidades:** AcademicArea (find) · Skill (find)
- **createArea** _(async)_ `(dto: CreateAcademicAreaDto) → Promise<AcademicArea>`
  - **Entidades:** AcademicArea (findOne, save)
  - **Llama internamente a:** `assertCodeFree`, `freeCode`
- **updateArea** _(async)_ `(id: string, dto: UpdateAcademicAreaDto) → Promise<AcademicArea>`
  - **Errores:** 404 «Área académica no encontrada.»
  - **Entidades:** AcademicArea (findOne, save)
  - **Llama internamente a:** `assertCodeFree`
- **assertCodeFree** _(private async)_ `(repo: Repository<T>, code: string, que: string, exceptId?: string) → Promise<string>`
  > Comprueba que un código esté libre; devuelve el código para encadenar.
- **freeCode** _(private async)_ `(repo: Repository<T>, base: string) → Promise<string>`
  > El código sugerido, o el primero libre con sufijo: «redes», «redes_2»…
- **findSkills** _(async)_ `(estado: EstadoDeCatalogo = 'active') → Promise<Skill[]>`
  > V7.1 §4.1: vigentes, dadas de baja o todas; el controlador decide qué puede pedir cada rol.
  - **Entidades:** Skill (find)
  - **Llama internamente a:** `withSecondaryAreas`
- **withSecondaryAreas** _(async)_ `(lista: Skill[]) → Promise<Skill[]>`
  > V3.2 §11: completa las áreas secundarias de cada habilidad (una consulta).
  - **Entidades:** SkillAreaRelation (find)
- **limpiarSecundarias** _(private async)_ `(ids: string[] | undefined, principal: string | null) → Promise<string[] | undefined>`
  > V3.2 §11: valida y deja las áreas secundarias de una habilidad. Ninguna
  > repite la principal ni se repite; todas existen.
  - **Entidades:** AcademicArea (count)
- **guardarSecundarias** _(private async)_ `(skillId: string, ids: string[] | undefined) → Promise<void>`
  - **Entidades:** SkillAreaRelation (delete, insert)
- **classify** _(async)_ `(name: string, aliases: string[], exceptSkillId?: string) → Promise<Classification>`
  > Clasificación sugerida para una tecnología (V2 §23.3), sin guardar nada.
  - **Entidades:** AcademicArea (find) · Skill (find)
  - **Llama internamente a:** `withSecondaryAreas`
- **assertClassification** _(private async)_ `(name: string, aliases: string[], areaIds: string[], overrideReason: string | undefined, actorUserId: string | null, skillId: string | null) → Promise<void>`
  > Aplica la validación semántica (V3.2 §10.5, §10.6) antes de guardar.
  >
  > No hay reglas duras en el código: el catálogo es el conocimiento y el
  > administrador decide. Una sugerencia de confianza alta o media que no
  > incluya ninguna de las áreas elegidas (principal o secundarias) pide un
  > motivo, que se audita. Una sugerencia débil solo orienta.
  - **Errores:** 409 «CLASSIFICATION_CONFIRMATION_REQUIRED: ${c.reason} Si de verdad pertenece al área elegida, indica el motivo.»
  - **Auditoría:** `SKILL_CLASSIFICATION_OVERRIDE`
  - **Usa:** `audit.record`
  - **Llama internamente a:** `classify`
- **assertAliasesFree** _(private async)_ `(aliases: string[], exceptId?: string) → Promise<string[]>`
  > Un alias no puede ser el nombre (o alias) de otra habilidad.
  - **Entidades:** Skill (find)
- **assertNameNotAlias** _(private async)_ `(name: string, exceptId?: string) → Promise<void>`
  > V3.2 §10.4: un nombre que ya es alias de otra habilidad es la misma habilidad.
  - **Entidades:** Skill (find)
- **createSkill** _(async)_ `(dto: CreateSkillDto, actorUserId: string | null = null) → Promise<Skill>`
  - **Entidades:** Skill (findOne, save)
  - **Llama internamente a:** `assertNameNotAlias`, `assertAreaExists`, `assertAliasesFree`, `limpiarSecundarias`, `assertClassification`, `assertCodeFree`, `freeCode`, `guardarSecundarias`
- **updateSkill** _(async)_ `(id: string, dto: UpdateSkillDto, actorUserId: string | null = null) → Promise<Skill>`
  - **Errores:** 404 «Habilidad no encontrada.»
  - **Entidades:** Skill (findOne, save) · SkillAreaRelation (find)
  - **Llama internamente a:** `assertNameNotAlias`, `assertCodeFree`, `assertAliasesFree`, `assertAreaExists`, `limpiarSecundarias`, `assertClassification`, `guardarSecundarias`
- **findCriteria** `(includeInactive = false) → Promise<GamificationCriterion[]>`
  - **Entidades:** GamificationCriterion (find)
- **assertCriterionRules** _(private)_ `(trigger: GamificationTrigger, code: string, areaId: string | null | undefined, activo: boolean, bono = false, desde?: string | null, hasta?: string | null)`
  > Reglas de un criterio de gamificación (§66).
  >
  > - Los hechos que §66 excluye (intereses, autodeclaraciones, proyectos
  >   vacíos) no se pueden premiar: un criterio con ellos no se activa.
  > - Los retos docentes no van por criterios: cada reto lleva sus puntos.
  > - Cada hecho tiene un criterio general (código = hecho). Uno adicional
  >   solo tiene sentido limitado a un área: dos generales competirían.
- **availableParticipationCriteria** _(async)_ `(trigger?: string)`
  > V4.1 A41-016: criterios que una actividad puede elegir (participación, vigentes, no bonos).
  - **Entidades:** GamificationCriterion (find)
- **createCriterion** _(async)_ `(dto: CreateGamificationCriterionDto) → Promise<GamificationCriterion>`
  - **Entidades:** GamificationCriterion (findOne, save)
  - **Llama internamente a:** `assertCriterionRules`, `assertAreaExists`
- **updateCriterion** _(async)_ `(id: string, dto: UpdateGamificationCriterionDto) → Promise<GamificationCriterion>`
  - **Errores:** 404 «Criterio no encontrado.» · 409 «Ya existe otro criterio con ese código.»
  - **Entidades:** GamificationCriterion (findOne, save)
  - **Llama internamente a:** `assertAreaExists`, `assertCriterionRules`
- **findLearningResources** _(async)_ `(opciones: { /** V7.1 §4.1: vigentes (por omisión), retirados o todos. */ estado?: EstadoDeCatalogo; academicAreaId?: string; viewer?: AuthenticatedUser; } = {}) → Promise<LearningResource[]>`
  > Recursos del catalogo.
  >
  > Por omision devuelve solo los vigentes: un recurso retirado no se
  > recomienda (§61). Quien administra el catalogo puede pedir tambien los
  > retirados, porque conservarlos es justamente el punto.
  - **Entidades:** LearningResource (find)
  - **Llama internamente a:** `conAreasEImagen`
- **pendingLearningResources** _(async)_ `() → Promise<LearningResource[]>`
  > V4.1 A41-014 (§9.4): bandeja de Dirección para recursos propuestos.
  - **Entidades:** LearningResource (find)
  - **Llama internamente a:** `conAreasEImagen`
- **reviewLearningResource** _(async)_ `(user: AuthenticatedUser, id: string, decision: 'approve' | 'observe' | 'reject', comment?: string) → Promise<LearningResource>`
  - **Errores:** 404 «Recurso no encontrado.» · 409 «Solo se revisa un recurso propuesto que está pendiente.» · 400
  - **Entidades:** LearningResource (findOne, save)
  - **Auditoría:** `RESOURCE_REVIEWED`
  - **Usa:** `audit.record`
  - **Llama internamente a:** `findLearningResourceOrFail`
- **semestresDelRecurso** _(private async)_ `(user: AuthenticatedUser | undefined, pedidos: number[] | undefined) → Promise<number[]>`
  > V4.1 A41-014: semestres de un recurso. Un docente solo dentro de los suyos
  > (vacío = todos los suyos); Dirección y Administración, cualquiera.
  - **Errores:** 403
  - **Usa:** `teacherScope.allowedSemesters`
- **conAreasEImagen** _(private async)_ `(lista: LearningResource[]) → Promise<LearningResource[]>`
  > V3.2 §35: áreas del recurso (la principal primero) y su imagen.
  - **Entidades:** LearningResourceArea (find)
  - **SQL sobre:** `learning_resources`, `stored_files`
- **createLearningResource** _(async)_ `(dto: CreateLearningResourceDto, createdBy: string, user?: AuthenticatedUser) → Promise<LearningResource>`
  - **Errores:** 400 · 409 «Ese enlace ya está en el catálogo.»
  - **Entidades:** LearningResource (findOne, save)
  - **Auditoría:** `RESOURCE_PUBLISHED_DIRECT`, `RESOURCE_PROPOSED`
  - **Usa:** `approvals.vigente`, `audit.record`
  - **Llama internamente a:** `semestresDelRecurso`, `assertAreaExists`, `assertSkillsExist`, `areasDelRecurso`, `assertResourceImage`, `assertResourceFile`, `assertResourceCriterion`, `replaceResourceSkills`, `replaceResourceAreas`, `findLearningResourceOrFail`
- **updateLearningResource** _(async)_ `(id: string, dto: UpdateLearningResourceDto, user?: AuthenticatedUser) → Promise<LearningResource>`
  - **Errores:** 404 «Recurso no encontrado.»
  - **Entidades:** LearningResource (findOne, save)
  - **Llama internamente a:** `prepararEdicionDocente`, `aplicarEnlaceYArchivo`, `aplicarCamposDeRecurso`, `actualizarRelacionesDeRecurso`, `findLearningResourceOrFail`
- **prepararEdicionDocente** _(private async)_ `(recurso: LearningResource, dto: UpdateLearningResourceDto, user: AuthenticatedUser) → Promise<void>`
  > V4.1 A41-014: un docente edita solo su propuesta mientras está pendiente u
  > observada; corregir una observada la vuelve a enviar a Dirección.
  - **Errores:** 404 «Recurso no encontrado.» · 409 «Ya fue revisado por Dirección: los ajustes los hace Dirección.» · 403 «Retirar o reponer recursos lo decide Dirección.»
  - **Usa:** `approvals.vigente`
- **aplicarEnlaceYArchivo** _(private async)_ `(id: string, recurso: LearningResource, dto: UpdateLearningResourceDto, user?: AuthenticatedUser) → Promise<void>`
  > El enlace y el archivo del recurso; tras el cambio sigue habiendo al menos uno.
  - **Errores:** 409 «Ese enlace ya está en el catálogo.» · 400
  - **Entidades:** LearningResource (findOne)
  - **Llama internamente a:** `assertResourceFile`
- **aplicarCamposDeRecurso** _(private async)_ `(recurso: LearningResource, dto: UpdateLearningResourceDto, user?: AuthenticatedUser) → Promise<void>`
  > Los demás campos del recurso, validando los que apuntan a otras tablas.
  - **Llama internamente a:** `assertAreaExists`, `assertResourceCriterion`, `assertResourceImage`, `semestresDelRecurso`
- **actualizarRelacionesDeRecurso** _(private async)_ `(id: string, recurso: LearningResource, dto: UpdateLearningResourceDto) → Promise<void>`
  > Habilidades y áreas del recurso, ya guardado.
  - **Entidades:** LearningResourceArea (find)
  - **Llama internamente a:** `assertSkillsExist`, `replaceResourceSkills`, `replaceResourceAreas`, `areasDelRecurso`
- **areasDelRecurso** _(private async)_ `(principal: string, otras: string[] | undefined) → Promise<string[]>`
  > V3.2 §35: la principal primero, sin repetir; todas existen.
  - **Llama internamente a:** `assertAreaExists`
- **replaceResourceAreas** _(private async)_ `(learningResourceId: string, areaIds: string[]) → Promise<void>`
  - **Entidades:** LearningResourceArea (delete, insert)
- **assertResourceImage** _(private async)_ `(imageFileId: string | null | undefined, uploader: string | null) → Promise<void>`
  > V3.2 §35: la imagen de un recurso es un PNG, JPG o WEBP subido por quien lo carga.
  - **Errores:** 400 «La imagen tiene que ser un PNG, JPG o WEBP subido por ti.»
  - **Entidades:** StoredFileRecord (findOne)
- **assertResourceFile** _(private async)_ `(fileId: string | null | undefined, uploader: string | null) → Promise<void>`
  > V5-13 (§8.1, D02, D04): el archivo de un recurso es un PDF o una imagen
  > (el tipo se detecta por su contenido, no por su nombre) subido por quien
  > crea el recurso. El almacenamiento ya limita el tamaño y no acepta video:
  > un video se comparte por enlace.
  - **Errores:** 400
  - **Entidades:** StoredFileRecord (findOne)
- **assertResourceCriterion** _(private async)_ `(criterionId: string | null | undefined) → Promise<void>`
  > V5 §8.3: el criterio de un recurso es de «recurso completado», vigente y no un extra.
  - **Errores:** 400
  - **Entidades:** GamificationCriterion (findOne)
- **findLearningResourceOrFail** _(private async)_ `(id: string) → Promise<LearningResource>`
  - **Errores:** 404 «Recurso no encontrado.»
  - **Entidades:** LearningResource (findOne)
  - **Llama internamente a:** `conAreasEImagen`
- **replaceResourceSkills** _(private async)_ `(learningResourceId: string, skillIds: string[] | undefined) → Promise<void>`
  > Reemplaza, no acumula: editar las habilidades es decir cuales son ahora.
  - **Entidades:** LearningResourceSkill (delete, insert)
- **assertSkillsExist** _(private async)_ `(skillIds?: string[]) → Promise<void>`
  - **Errores:** 400 «Alguna de las habilidades indicadas no existe.»
  - **Entidades:** Skill (count)
- **assertAreaExists** _(private async)_ `(areaId?: string | null, campo?: string) → Promise<void>`
  - **Errores:** 400
  - **Entidades:** AcademicArea (exists)

### `api/src/catalogs/skill-classification.ts`

#### interfaz `AreaLike`

Sugeridor de área para una habilidad nueva (V3.2 §10.5).

Analiza el catálogo vigente —no una tabla fija en el código— con una
prioridad estricta:

1. Coincidencia **exacta** con el nombre o un alias de una habilidad ya
   clasificada («aws» → la habilidad AWS → su área).
2. Coincidencia **exacta** con una etiqueta de área («machine learning»).
3. Relación con habilidades ya clasificadas: el nombre nuevo contiene, como
   palabras completas, el de una existente («React Router» ⊃ «React»).
4. Coincidencia semántica débil: comparte una palabra significativa con las
   etiquetas o el nombre de un área («Cloud Functions» ~ «cloud»).
5. Sin confianza: no se sugiere nada.

Nunca hay coincidencia por subcadena bruta: «aws» no está «dentro» de nada,
y un término corto («C», «R», «JS», «AS») solo coincide completo. Las
etiquetas solo ayudan a clasificar: no puntúan ni alimentan la afinidad
(§10.3, §12.1). La IA puede sugerir, pero esto es determinista y el
administrador decide (§10.6).

#### interfaz `SkillLike`

Una habilidad ya clasificada del catálogo.

#### función `normalizeTerm`

Firma: `(value: string) → string`

#### constante `MIN_PARCIAL` (interna)

Por debajo de esto, un término solo coincide completo (§10.5: «C», «R», «JS», «AS»).

Valor: `3`

#### constante `VACIAS` (interna)

Palabras que no distinguen un área: no cuentan para la coincidencia débil.

Valor: `new Set([ 'de', 'del', 'la', 'las', 'el', 'los', 'y', 'e', 'o', 'u', 'en', 'para', 'con', 'por', 'a', 'al', 'the', 'and', 'of', 'for', 'to', 'in', 'on', 'with', ])`

#### constante `GENERIC_AREA_TAGS`

Etiquetas demasiado genéricas para distinguir un área (V3 §9.4): aparecen en
casi cualquier tema de la carrera, así que harían coincidir todo con todo.

#### función `palabras` (interna)

Palabras de un término (sin tildes, en minúsculas).

Firma: `(texto: string) → string[]`

#### función `contiene` (interna)

¿La secuencia `aguja` aparece completa y contigua dentro de `pajar`?

Firma: `(pajar: string[], aguja: string[]) → boolean`

#### función `areasDe` (interna)

Áreas de una habilidad: la principal y, si hay, las secundarias.

Firma: `(skill: SkillLike) → string[]`

#### función `analyzeAreaTags`

Riesgos de un conjunto de etiquetas frente al catálogo (V3 §9.4, V3.2
§10.6). No prohíbe nada: lo que se exige es que el riesgo sea visible y que
el administrador decida.

Firma: `(tags: string[], areas: AreaLike[], exceptId?: string, skills: SkillLike[] = []) → AreaTagAnalysis`

#### función `classifySkill`

Clasifica una tecnología contra el catálogo vigente (V3.2 §10.5).

Firma: `(name: string, aliases: string[], areas: AreaLike[], catalogo: SkillLike[] = []) → Classification`

## Módulo `reports`

Módulo Nest `api/src/reports/reports.module.ts`:

| | |
|---|---|
| Importa | `TypeOrmModule.forFeature([ StudentProfile, StudentInterest, StudentSkillInterest, Project, Activity, ActivityRegistration, AffinityResult, AffinitySnapshot, AffinitySnapshotItem, ]), AffinityRecalcModule, AccessModule,` |
| Controladores | `ReportsController` |
| Proveedores | `ReportsService, AnalyticsService, AnalyticsPrivacyService, HomeOverviewService, AdminHomeService, DirectorHomeService` |
| Exporta | `AnalyticsService` |

### `api/src/reports/admin-home.service.ts`

#### constante `IMPORTACION` (interna)

V7.1 §3 · Inicio de Administración: tarjetas con «Detalles».

Cada tarjeta tiene un resumen (sus totales reales) y uno o más conjuntos
(«segmentos») que el modal de solo lectura lista: los últimos 10 de ese
conjunto, ordenados por la fecha que le corresponde y con desempate por ID,
más el total real del mismo conjunto. Las consultas cuentan filas de la
tabla principal (`COUNT(*)` o `COUNT(DISTINCT …)`), nunca filas de un join.

Aquí no hay ninguna mutación: aprobar, reenviar o dar de baja se hace en el
módulo correspondiente, al que la web lleva con el filtro aplicado. Tampoco
salen correos completos de terceros fuera de la tarjeta de cuentas, ni
tokens, ni metadatos de auditoría, ni archivos.

Valor: `{ applied: { texto: 'Aplicada', tono: 'green' }, failed: { texto: 'Falló', tono: 'red' }, discarded: { texto: 'Descartada', tono: 'gray' }, previewed: { texto: 'Analizada, sin aplicar', tono: 'gray' }, }`

#### constante `VISIBLE_PARA_ADMIN` (interna)

Las actividades que Administración puede ver: un borrador ajeno solo desde que se envió a revisión (V3.2 §24).

Valor: `'(a.status <> 'draft' OR a.creator_id = $1 OR (a.requires_review AND a.review_status IS NOT NULL))'`

#### constante `SEGMENTOS`

El conjunto de cada tarjeta, para validar la ruta antes de consultar.

#### clase @Injectable `AdminHomeService`

- **constructor** `inyecta: dataSource: DataSource`
- **resumen** _(async)_ `(adminId: string)`
  > §3.1 (H13): cada tarjeta por separado; una que falla no apaga a las demás.
  - **SQL sobre:** `users`, `roles`, `import_batches`, `audit_events`, `academic_areas`, `skills`, `skill_requests`, `activity_categories`, `activities`, `external_certificates`, `validation_records`, `learning_resources`, `gamification_events`, `gamification_proposals`, `gamification_criteria`, `projects`
  - **Llama internamente a:** `q`, `resumenInterna`, `calcularTarjetas`
- **resumenInterna** _(private async)_ `(tipo: string, adminId: string)`
  - **SQL sobre:** `activities`
  - **Llama internamente a:** `q`
- **detalle** _(async)_ `(adminId: string, tarjeta: string, segmento: string, estado?: string) → Promise<DetalleTarjeta>`
  > El modal: total real del conjunto y sus últimos 10.
  - **Llama internamente a:** `detalleDe`, `consultar`
- **consultar** _(private async)_ `(adminId: string, tarjeta: string, segmento: string, estado?: string) → Promise<Resultado>`
  - **Errores:** 404 «Ese resumen no existe.»
  - **Llama internamente a:** `cuentas`, `padron`, `auditoria`, `areas`, `tecnologias`, `pedidos`, `categorias`, `act`, `entrega`, `cobertura`, `credencialesExternas`, `revisiones`, `recursos`, `propuestasDePuntos`, `concesiones`, `criterios`, `proyectos`
- **cuentas** _(private async)_ `(donde: string, params: unknown[])`
  > A01 / A02: nombre, rol, correo institucional, alta y estado. Sin tokens ni códigos.
  - **SQL sobre:** `users`, `roles`
  - **Llama internamente a:** `q`
- **padron** _(private async)_ `()`
  > A03 (D07): solo el resumen guardado; el archivo original no se conserva.
  - **SQL sobre:** `import_batches`, `users`
  - **Llama internamente a:** `q`
- **auditoria** _(private async)_ `()`
  > A04: fecha, actor, acción y objetivo, sin metadatos (pueden traer datos sensibles).
  - **SQL sobre:** `audit_events`, `users`, `roles`
  - **Llama internamente a:** `q`
- **areas** _(private async)_ `()`
  - **SQL sobre:** `academic_areas`
  - **Llama internamente a:** `q`
- **tecnologias** _(private async)_ `()`
  - **SQL sobre:** `skills`, `academic_areas`
  - **Llama internamente a:** `q`
- **pedidos** _(private async)_ `()`
  > A06: solo los pedidos sin decidir.
  - **SQL sobre:** `skill_requests`, `users`, `roles`
  - **Llama internamente a:** `q`
- **categorias** _(private async)_ `()`
  - **SQL sobre:** `activity_categories`
  - **Llama internamente a:** `q`
- **act** _(private)_ `(adminId: string, donde: string, params: unknown[], orden: string) → Promise<Resultado>`
  > Las actividades que ve Administración (V3.2 §24), con el mismo formato de fila que Dirección.
  - **Llama internamente a:** `actividades`
- **entrega** _(private async)_ `(adminId: string, tipo: string)`
  > A08/A09, tercera vista (§3.2, H06): entrega del documento institucional.
  > Destinatarios y archivos se cuentan aparte: un archivo común entregado a 8
  > son 8 destinatarios y 1 archivo. Los pendientes son asistentes
  > confirmados sin entrega registrada (D07), no una obligación del emisor.
  - **SQL sobre:** `activities`, `activity_registrations`, `internal_constancies`
  - **Llama internamente a:** `q`
- **cobertura** _(private async)_ `(adminId: string)`
  > A10 (H07): cobertura de credenciales por oportunidad externa. Pendiente
  > no es aprobada; nada se rotula «verificado» antes de la decisión de Dirección.
  - **SQL sobre:** `activities`, `activity_registrations`, `external_certificates`, `validation_records`
  - **Llama internamente a:** `q`
- **credencialesExternas** _(private async)_ `(segmento: 'vinculadas' | 'historicas')`
  > A10: últimas credenciales vinculadas o históricas, con su estado humano.
  - **SQL sobre:** `external_certificates`, `student_profiles`, `users`, `activities`, `validation_records`
  - **Llama internamente a:** `q`
- **criterios** _(private async)_ `(extras: boolean)`
  > A14 (H09): criterios vigentes y extras de temporada vigentes hoy (Bolivia).
  - **SQL sobre:** `gamification_criteria`
  - **Llama internamente a:** `q`

#### constante `EXTRA_VIGENTE` (interna)

Extra de temporada vigente hoy en Bolivia (mismo criterio que `GamificationService`).

Valor: `'(valid_from IS NULL OR valid_from <= (now() AT TIME ZONE 'America/La_Paz')::date) AND (valid_until IS NULL OR valid_until >= (now() AT TIME ZONE 'America/La_Paz')::date)'`

### `api/src/reports/analytics-privacy.service.ts`

#### constante `POR_DEFECTO` (interna)

Lo que §65 sugiere si nadie configura otra cosa.

Valor: `5`

#### interfaz `FilaProtegida`

Una fila cuyo grupo era demasiado pequeño para describirlo.

#### clase @Injectable `AnalyticsPrivacyService`

Umbral de privacidad en analítica (§65).

§65 pide un umbral configurable para grupos pequeños. La razón no es
burocrática: una analítica agregada deja de ser agregada cuando el grupo es
diminuto. «El 100 % de los estudiantes de octavo semestre tiene afinidad baja
con Redes» es una estadística si son cuarenta y es una ficha personal si son
dos, y quien la lee sabe perfectamente de quién habla.

Por eso lo que se suprime es la **distribución**, no la existencia del grupo:
la dirección necesita saber que octavo semestre tiene dos estudiantes —eso es
gestión—, pero no cómo se reparten sus afinidades.

El umbral no protege de quien ya tiene acceso individual legítimo: un docente
puede ver el perfil de sus estudiantes uno por uno, y eso lo gobierna el
alcance académico (§68), no esto. Protege de deducir a una persona a partir
de un número que se presentó como colectivo.

- **constructor** `inyecta: config: ConfigService`
- **minGroupSize** `() → number`
  > Tamaño mínimo de grupo para publicar su desglose (§65).
- **isSmall** `(tamano: number) → boolean`
  > ¿Este grupo es demasiado pequeño para describirlo?
- **protect** `(filas: T[], tamanoDe: (fila: T) => number, conservar: (keyof T)[]) → (T | (Partial<T> & FilaProtegida))[]`
  > Suprime el desglose de los grupos pequeños, conservando lo que los
  > identifica como grupo.
  >
  > `conservar` son las claves que sobreviven —normalmente la etiqueta y el
  > tamaño—. Todo lo demás desaparece y la fila queda marcada, para que la
  > pantalla pueda decir por qué falta en vez de mostrar un hueco.
  - **Llama internamente a:** `isSmall`
- **notice** `()`
  > Nota que acompaña a todo reporte agregado.
  >
  > Va en la respuesta y no solo en la documentación porque quien lee un
  > número necesita saber en el mismo sitio qué no significa. §63 y §64
  > prohíben el lenguaje predictivo: esto es la mitad visible de esa regla.

### `api/src/reports/analytics.service.ts`

#### constante `PERIODOS` (interna)

Cuántos periodos se muestran en una evolución.

Valor: `12`

#### clase @Injectable `AnalyticsService`

Analítica descriptiva (§63, §64, §65, §69).

Todo lo de aquí describe lo que ocurrió. §63 y §64 lo prohíben en los mismos
términos: *«No utilizar lenguaje predictivo»*, *«No predecir notas, abandono,
aprobación, éxito profesional ni rendimiento»*. Eso no es solo una regla de
redacción: condiciona qué se calcula. Aquí no hay proyecciones, ni
tendencias extrapoladas, ni ningún número que responda «qué va a pasar».

El umbral de §65 se aplica en cada desglose por grupo, y la nota que lo
explica viaja en la respuesta.

- **constructor** `inyecta: snapshots ← @InjectRepository(AffinitySnapshot), snapshotItems ← @InjectRepository(AffinitySnapshotItem), affinities ← @InjectRepository(AffinityResult), activities ← @InjectRepository(Activity), registrations ← @InjectRepository(ActivityRegistration), projects ← @InjectRepository(Project), interests ← @InjectRepository(StudentInterest), profiles ← @InjectRepository(StudentProfile), teacherScope: TeacherScopeService, privacy: AnalyticsPrivacyService`
- **studentEvolution** _(async)_ `(studentProfileId: string)`
  > Evolución de un estudiante a partir de sus instantáneas (§63).
  >
  > §63 enumera exactamente qué sale: periodo, área, `affinity_score`,
  > `support_score` y `support_level`. Se devuelve eso y nada más — ni
  > proyecciones, ni «va camino de», ni comparación con una media que
  > invitaría a leerlo como una nota.
  >
  > Las instantáneas del motor V1 se marcan aparte: guardaban puntos crudos sin
  > techo y las de V2 un porcentaje sobre 100. Ponerlas en la misma línea
  > mostraría una caída enorme donde solo hubo un cambio de escala.
  - **Errores:** 404 «Perfil no encontrado.»
  - **Entidades:** StudentProfile (findOne) · AffinitySnapshot (find) · AffinitySnapshotItem (find)
  - **Llama internamente a:** `vistaEstudiante`
- **studentEvolutionForStaff** _(async)_ `(user: AuthenticatedUser, studentProfileId: string)`
  > La evolución de un estudiante, comprobando el alcance docente (§68).
  - **Usa:** `teacherScope.assertCanAccessProfile`
  - **Llama internamente a:** `studentEvolution`
- **directorTrends** _(async)_ `()`
  > Las cinco tendencias que §64 enumera, todas descriptivas.
  >
  > «Evolución» aquí significa comparar dos momentos de lo registrado, no
  > proyectar el tercero. La diferencia importa: un delta dice qué cambió, una
  > proyección afirma qué va a pasar, y §64 admite lo primero y prohíbe lo
  > segundo.
  - **Llama internamente a:** `evolucionInteresPorArea`, `evolucionParticipacion`, `areasPredominantesPorSemestre`, `tecnologiasEnProyectos`, `actividadesConMasParticipacion`, `recursosMasConsultados`, `evolucionAfinidadPorArea`
- **evolucionAfinidadPorArea** _(private async)_ `()`
  > V3 §52 · Evolución: cómo cambió la afinidad y el respaldo promedio por
  > área, mes a mes. Se toma la última instantánea de cada estudiante en cada
  > mes y solo las del motor vigente: mezclar escalas mostraría saltos que no
  > ocurrieron. Cada fila respeta el umbral de §65.
  - **Entidades:** AffinitySnapshot (query)
  - **SQL sobre:** `affinity_snapshots`, `ultima`, `affinity_snapshot_items`, `academic_areas`
  - **Usa:** `privacy.protect`
- **evolucionInteresPorArea** _(private async)_ `()`
  > Cuántos estudiantes declaran cada área, y desde cuándo.
  - **Usa:** `privacy.protect`
- **evolucionParticipacion** _(private async)_ `()`
  > Participación registrada y confirmada, por mes.
  - **Usa:** `privacy.protect`
- **areasPredominantesPorSemestre** _(private async)_ `()`
  > Qué áreas predominan en cada semestre.
  >
  > Es el desglose que más pide el umbral de §65: con dos estudiantes en un
  > semestre, decir cuál es su área predominante es decir a qué se dedica cada
  > uno.
  - **Usa:** `privacy.protect`
- **tecnologiasEnProyectos** _(private async)_ `()`
  > Tecnologías más presentes en los proyectos (§64).
  >
  > En SQL directo: `unnest` sobre un arreglo dentro de una subconsulta se
  > expresa con claridad así, y el constructor de consultas obligaba a dos
  > alias que terminaban chocando entre sí.
  - **Entidades:** Project (query)
  - **SQL sobre:** `projects`
- **recursosMasConsultados** _(private async)_ `()`
  > Recursos más consultados (V2 §63): recursos y cursos externos
  > recomendados que los estudiantes abrieron o guardaron. Cuenta personas,
  > no clics: abrir dos veces el mismo recurso es una consulta.
  - **Entidades:** Project (query)
  - **SQL sobre:** `recommendations`
- **actividadesConMasParticipacion** _(private async)_ `()`
  > Actividades con mayor participación confirmada (§64).
- **societyMetrics** _(async)_ `(user: AuthenticatedUser)`
  > Métricas de las actividades que gestiona la sociedad científica (§65).
  >
  > *«Sociedad: métricas de sus actividades»*, y nada más. No ve perfiles, ni
  > afinidades, ni proyectos: solo lo que ocurrió en lo que organizó. Por eso
  > el filtro es por responsable y no por rol — proteger el endpoint por rol
  > dejaría ver las actividades de toda la carrera a quien solo organizó dos.
  - **Entidades:** Activity (find) · ActivityRegistration (query)
  - **SQL sobre:** `activity_registrations`
  - **Usa:** `privacy.protect`
- **directorAffinityMap** _(async)_ `(semesters?: number[])`
  > Mapa de áreas de la carrera (§69), ahora con el respaldo de V2.
  >
  > La afinidad sola describe hacia dónde dice inclinarse la carrera; con el
  > respaldo al lado se ve además cuánto de eso está demostrado, que es una
  > pregunta distinta y más útil para decidir dónde hace falta apoyo.
  - **Usa:** `privacy.protect`
- **teacherSupportSummary** _(async)_ `(user: AuthenticatedUser)`
  > Respaldo del grupo del docente (§68).
  >
  > El alcance se resuelve antes de consultar: sin semestres habilitados no se
  > devuelve nada, y no «todo lo de la carrera». Es lo que §68 quiere decir con
  > que no basta con proteger el endpoint por rol.
  - **Usa:** `teacherScope.scopeFor`, `privacy.protect`
- **vistaEstudiante** _(private)_ `(perfil: StudentProfile)`
- **ownProfileId** _(async)_ `(user: AuthenticatedUser) → Promise<string>`
  > Perfil del usuario autenticado, para su propia evolución.
  - **Errores:** 404 «Solo el estudiante tiene evolución propia.» · 404 «Aún no has creado tu perfil estudiantil.»
  - **Entidades:** StudentProfile (findOne)

### `api/src/reports/director-home.service.ts`

> V7.1 §13 · Inicio de Dirección: el mismo patrón de «Detalles» de solo
> lectura que Administración (§3.1), con las consultas del alcance de
> Dirección.
> 
> Nada de aquí sale de los módulos de Administración ni les da acceso: este
> servicio solo lo usan las rutas `reports/director/home…`, que son de
> Dirección. Cada conjunto lee lo mismo que muestra el módulo al que lleva
> «Ir a…»: las actividades con la visibilidad de su gestión, los proyectos con
> la de su galería, las credenciales y propuestas con la de sus bandejas.
> 
> No hay estudiantes con datos de contacto ni documentos: la tarjeta de
> estudiantes es un resumen por semestre y las altas recientes con nombre y
> semestre; la de analítica, cifras agregadas.

#### constante `VISIBLE_PARA_DIRECCION` (interna)

Las actividades que Dirección gestiona (`ActivitiesService.filtrarGestionables`):
las suyas; las que tiene asignadas, salvo el borrador de otra autoridad; las
que no pasan por revisión una vez publicadas y las que ya aprobó. Lo que otro
envió y espera decisión está en Aprobaciones, no aquí.

#### constante `TODA_LA_BANDEJA` (interna)

La bandeja de Aprobaciones lista todo lo pendiente (`ActivitiesService.pendingReviews`). `$1` se usa solo para fijar su tipo.

Valor: `'($1::uuid IS NOT NULL)'`

#### constante `SEGMENTOS_DIRECCION`

El conjunto de cada tarjeta, para validar la ruta antes de consultar.

#### constante `vista` (interna)

Una vista de Gestión de actividades: interna por tipo o externa de cualquier tipo.

#### constante `YA_EMPEZO` (interna)

La actividad ya empezó (o terminó): es cuando se registra la asistencia.

Valor: `'a.event_date IS NOT NULL AND a.event_date <= now()'`

#### clase @Injectable `DirectorHomeService`

- **constructor** `inyecta: dataSource: DataSource`
- **resumen** _(async)_ `(directorId: string)`
  > §13 (H12, H13): un resumen por tarjeta; una que falla llega con su error y las demás siguen.
  - **SQL sobre:** `activities`, `validation_records`, `external_certificates`, `student_profiles`, `users`, `projects`, `activity_registrations`, `learning_resources`, `approval_policies`, `gamification_events`, `gamification_proposals`, `affinity_results`
  - **Llama internamente a:** `calcularTarjetas`, `q`
- **detalle** _(async)_ `(directorId: string, tarjeta: string, segmento: string) → Promise<DetalleTarjeta>`
  > El modal: total real del conjunto y sus últimos 10.
  - **Llama internamente a:** `detalleDe`, `consultar`
- **consultar** _(private)_ `(directorId: string, tarjeta: string, segmento: string) → Promise<Resultado>`
  - **Llama internamente a:** `actividades`, `revisiones`, `semestres`, `altasRecientes`, `proyectos`, `asistencia`, `participacionesRecientes`, `recursos`, `autonomia`, `propuestasDePuntos`, `concesiones`, `indicadores`
- **semestres** _(private async)_ `() → Promise<Resultado>`
  > Totales por semestre: sin nombres ni datos de contacto.
  - **SQL sobre:** `activity_registrations`, `activities`, `student_profiles`, `users`
  - **Llama internamente a:** `q`
- **altasRecientes** _(private async)_ `() → Promise<Resultado>`
  > Las últimas altas: nombre, semestre y estado de la cuenta; sin correo ni código.
  - **SQL sobre:** `student_profiles`, `users`
  - **Llama internamente a:** `q`
- **participacionesRecientes** _(private async)_ `() → Promise<Resultado>`
  > Los últimos hechos confirmados en actividades internas: quién y en qué.
  - **SQL sobre:** `activity_registrations`, `activities`, `student_profiles`, `users`
  - **Llama internamente a:** `q`
- **asistencia** _(private async)_ `(directorId: string) → Promise<Resultado>`
  > Actividades internas que ya empezaron: cuántos asistieron y si la asistencia sigue abierta.
  - **SQL sobre:** `activities`, `activity_registrations`
  - **Llama internamente a:** `q`
- **autonomia** _(private async)_ `(revocadas: boolean) → Promise<Resultado>`
  - **SQL sobre:** `approval_policies`, `users`
  - **Llama internamente a:** `q`
- **indicadores** _(private async)_ `() → Promise<Resultado>`
  > Una fila por pestaña de Analítica con cifras que ya existen en la base;
  > nada estimado ni proyectado. Cada fila lleva a su pestaña.
  - **SQL sobre:** `student_profiles`, `projects`, `activities`, `affinity_results`, `activity_registrations`
  - **Llama internamente a:** `q`

### `api/src/reports/home-overview.service.ts`

#### clase @Injectable `HomeOverviewService`

Resúmenes breves para el «Inicio» de Administración y Dirección (V3 §52, §54).

Solo conteos operativos: qué hay que atender y cuánto hay de cada cosa. No
hay datos de estudiantes individuales ni indicadores de rendimiento; la
analítica está en su propia pantalla.

- **constructor** `inyecta: dataSource: DataSource, config: ConfigService`
- **admin** _(async)_ `()`
  > V3 §54: Inicio de Administración.
  - **SQL sobre:** `users`, `roles`, `activities`, `import_batches`, `audit_events`, `validation_records`
  - **Usa:** `dataSource.query`
- **directorPending** _(async)_ `()`
  > V3 §52: lo que Dirección tiene pendiente, para su Inicio.
  - **SQL sobre:** `activities`, `validation_records`, `external_certificates`, `internal_constancies`
  - **Usa:** `dataSource.query`

### `api/src/reports/inicio-consultas.ts`

#### tipo `Tono`

V7.1 §3.1 / §13 · Lo común a los Inicios con «Detalles» (Administración y
Dirección).

Cada rol tiene su propio servicio, sus rutas y su lista cerrada de
conjuntos; aquí solo viven la forma de una fila, las etiquetas en palabras y
las consultas que los dos leen igual. Lo que depende del rol (qué
actividades o proyectos ve) entra como un predicado SQL que fija cada
servicio: reutilizar una consulta nunca hereda la visibilidad del otro rol.

No hay ninguna mutación: todo es lectura con un máximo de 10 filas, el total
real del mismo conjunto y orden estable por fecha con desempate por ID.

#### constante `MAX_FILAS`

Valor: `10`

#### constante `n`

#### constante `iso`

#### constante `fechaCorta`

#### constante `ROL`

Valor: `{ [RolNombre.ADMIN]: 'Administración', [RolNombre.CAREER_DIRECTOR]: 'Dirección', [RolNombre.TEACHER]: 'Docente', [RolNombre.SCIENTIFIC_SOCIETY]: 'Sociedad científica', [RolNombre.STUDENT]: 'Estudiante', }`

#### constante `ESTADO_CUENTA`

Valor: `{ pending_activation: { texto: 'Sin activar', tono: 'amber' }, active: { texto: 'Activa', tono: 'green' }, suspended: { texto: 'Suspendida', tono: 'red' }, inactive: { texto: 'Inactiva', tono: 'gray' }, }`

#### constante `ESTADO_ACTIVIDAD`

#### constante `REVISION_CREDENCIAL`

#### constante `PROCESO_CREDENCIAL`

#### constante `PROPUESTA`

#### constante `TIPO_ACTIVIDAD`

Valor: `{ academica: 'Académica', extracurricular: 'Extracurricular' }`

#### constante `PROYECTO_COMPARTIDO_ADMIN`

Lo que la galería muestra a cada rol (`ProjectGalleryService.visibles`).

Valor: `'p.status = 'active' AND p.visibility IN ('profile', 'public_link', 'teachers')'`

#### constante `PROYECTO_COMPARTIDO_DIRECCION`

Valor: `'p.status = 'active' AND p.visibility IN ('profile', 'public_link')'`

#### constante `ERROR_TARJETA`

Valor: `'No se pudo cargar este resumen.'`

#### clase `ConsultasDeInicio`

- **constructor** `inyecta: dataSource: DataSource`
- **q** _(protected)_ `(sql: string, params: unknown[] = []) → Promise<any[]>`
  - **Usa:** `dataSource.query`
- **calcularTarjetas** _(protected async)_ `(tarjetas: Record<string, () => Promise<Record<string, unknown>>>)`
  > §3.1 (H13): cada tarjeta se calcula por separado. Si una consulta falla,
  > esa tarjeta llega con `error` y las demás siguen; nunca se devuelve un
  > cero que parezca un dato válido.
- **detalleDe** _(protected async)_ `(segmentos: Record<string, readonly string[]>, tarjeta: string, segmento: string, consultar: () => Promise<Resultado>) → Promise<DetalleTarjeta>`
  > Valida la ruta contra la lista cerrada antes de tocar la base.
  - **Errores:** 404 «Ese resumen no existe.»
- **actividades** _(protected async)_ `(usuarioId: string, donde: string, params: unknown[], orden: string, visible: string) → Promise<Resultado>`
  > Actividades de un conjunto. `visible` es el predicado del rol, con `$1`
  > como el ID de quien consulta; `donde` usa `$2…`.
  - **SQL sobre:** `activities`, `users`, `roles`
  - **Llama internamente a:** `q`
- **revisiones** _(protected async)_ `(segmento: string) → Promise<Resultado>`
  > Credenciales externas por decisión de Dirección: pendientes, observadas o decididas.
  - **SQL sobre:** `validation_records`, `external_certificates`, `student_profiles`, `users`, `activities`
  - **Llama internamente a:** `q`
- **recursos** _(protected async)_ `(segmento: string) → Promise<Resultado>`
  > Recursos: las últimas altas o las propuestas que esperan a Dirección.
  - **SQL sobre:** `learning_resources`, `users`, `roles`
  - **Llama internamente a:** `q`
- **proyectos** _(protected async)_ `(compartido: string) → Promise<Resultado>`
  > H10: solo proyectos activos que el rol ve en la galería; nunca un borrador ni uno privado.
  - **SQL sobre:** `projects`, `project_areas`, `academic_areas`, `project_skills`, `skills`, `student_profiles`, `users`
  - **Llama internamente a:** `q`
- **concesiones** _(protected async)_ `() → Promise<Resultado>`
  - **SQL sobre:** `gamification_events`, `student_profiles`, `users`, `gamification_criteria`
  - **Llama internamente a:** `q`
- **propuestasDePuntos** _(protected async)_ `() → Promise<Resultado>`
  - **SQL sobre:** `gamification_proposals`, `student_profiles`, `users`, `gamification_criteria`
  - **Llama internamente a:** `q`

### `api/src/reports/reports.service.ts`

#### tipo `Scope` (interna)

Semestres a los que se limita un reporte.

`null` significa sin restriccion, y lo producen el director y el
administrador. Un arreglo vacio significa "ningun semestre habilitado" y
debe devolver cero filas: es lo que le corresponde a un docente al que
todavia no se le asigno alcance.

#### constante `isEmptyScope` (interna)

¿Este alcance no puede ver absolutamente nada?

#### clase @Injectable `ReportsService`

- **constructor** `inyecta: profiles ← @InjectRepository(StudentProfile), interests ← @InjectRepository(StudentInterest), projects ← @InjectRepository(Project), activities ← @InjectRepository(Activity), registrations ← @InjectRepository(ActivityRegistration), affinityEngine: AffinityEngineService, teacherScope: TeacherScopeService`
- **teacherOverview** _(async)_ `(user: AuthenticatedUser)`
  > Panel del docente, restringido a sus semestres habilitados (§68).
  >
  > Proteger el endpoint por rol no basta: hay que restringir el contenido.
  > Antes este metodo contaba todos los perfiles de la carrera y devolvia los
  > nombres de los estudiantes incompletos a cualquier docente.
  - **Usa:** `teacherScope.scopeFor`
  - **Llama internamente a:** `emptyTeacherOverview`, `countProfiles`, `profileStatusCounts`, `incompleteStudents`, `topInterestAreas`, `topTechnologies`, `participationCounts`, `semesterBreakdown`
- **teacherTeamNeeds** _(async)_ `(user: AuthenticatedUser)`
  > Necesidades de equipo abiertas cuyo responsable está en el alcance del
  > docente (V2 §62, §77). Solo lectura: el docente las ve para orientar, no
  > para invitar ni para elegir integrantes; eso es de los estudiantes (§47).
  - **Entidades:** StudentProfile (query)
  - **SQL sobre:** `team_need_skills`, `skills`, `team_need_areas`, `academic_areas`, `team_needs`, `student_profiles`, `users`
  - **Usa:** `teacherScope.scopeFor`
- **emptyTeacherOverview** _(private)_ `()`
  > Respuesta de un docente sin semestres asignados: vacia, no de la carrera.
- **teacherAffinitySummary** _(async)_ `(user: AuthenticatedUser)`
  - **Usa:** `teacherScope.scopeFor`, `affinityEngine.basicMap`
  - **Llama internamente a:** `topInterestAreas`
- **teacherProjectsSummary** _(async)_ `(user: AuthenticatedUser)`
  - **Usa:** `teacherScope.scopeFor`
  - **Llama internamente a:** `countProjects`, `projectStatusCounts`, `projectsByArea`, `topTechnologies`, `recentProjects`
- **directorOverview** _(async)_ `()`
  - **Entidades:** StudentProfile (count) · Project (count) · Activity (count) · ActivityRegistration (count)
  - **Llama internamente a:** `topActivitiesByRegistrations`, `topInterestAreas`, `skillDistribution`, `descriptiveTrends`
- **directorParticipationBySemester** _(async)_ `()`
- **directorProjectsSummary** _(async)_ `()`
  - **Entidades:** Project (count)
  - **Llama internamente a:** `projectStatusCounts`, `projectsByArea`
- **countProfiles** _(private async)_ `(scope: Scope) → Promise<number>`
  > Cuantos estudiantes entran en el alcance.
  - **Entidades:** StudentProfile (createQueryBuilder)
- **countProjects** _(private async)_ `(scope: Scope) → Promise<number>`
  > Proyectos cuyo responsable entra en el alcance.
  - **Entidades:** Project (createQueryBuilder)
- **semesterBreakdown** _(private async)_ `(scope: Scope)`
  > V2 §62: el panel docente se agrupa por semestre. Por cada semestre del
  > alcance: estudiantes, perfiles activos, participaciones confirmadas,
  > proyectos abiertos a docentes y necesidades de equipo abiertas. Son
  > cifras de Afinia, no de una asignatura: no se afirma nada oficial.
  - **Entidades:** StudentProfile (query)
  - **SQL sobre:** `activity_registrations`, `student_profiles`, `projects`, `team_needs`
- **profileStatusCounts** _(private async)_ `(scope: Scope)`
- **incompleteStudents** _(private async)_ `(scope: Scope)`
  > Lista NOMINAL de estudiantes con el perfil incompleto.
  >
  > Es el dato mas sensible de este servicio: son nombres propios. Sin el
  > filtro de alcance, un docente de un semestre veia a los de toda la
  > carrera.
- **topInterestAreas** _(private async)_ `(limit: number, scope: Scope)`
- **topTechnologies** _(private async)_ `(limit: number, scope: Scope)`
  - **Entidades:** Project (query)
  - **SQL sobre:** `projects`, `student_profiles`
- **participationCounts** _(private async)_ `(scope: Scope)`
- **projectStatusCounts** _(private async)_ `(scope: Scope)`
- **projectsByArea** _(private async)_ `(scope: Scope)`
- **recentProjects** _(private async)_ `(limit: number, scope: Scope)`
- **topActivitiesByRegistrations** _(private async)_ `(limit: number)`
- **skillDistribution** _(private async)_ `(limit: number)`
  > Tecnologías presentes en proyectos (V2 §63): las que los integrantes
  > confirmaron haber usado, contadas una vez por proyecto. Ya no se cuenta la
  > autoevaluación retirada (§22).
  - **SQL sobre:** `project_member_skills`, `project_members`, `skills`, `academic_areas`
- **descriptiveTrends** _(private async)_ `()`

## Módulo `notifications`

Módulo Nest `api/src/notifications/notifications.module.ts`:

| | |
|---|---|
| Importa | `TypeOrmModule.forFeature([Notification, ActivityRegistration, StudentProfile])` |
| Controladores | `NotificationsController` |
| Proveedores | `NotificationsService, ActivityRemindersService, { provide: NOTIFICATION_EMITTER, useClass: PersistentNotificationEmitter },` |
| Exporta | `NOTIFICATION_EMITTER, NotificationsService` |

### `api/src/notifications/activity-reminders.service.ts`

#### clase @Injectable `ActivityRemindersService`

Recordatorios de actividades con frecuencia controlada (V3 §33.1).

  inscrito o aceptado → un aviso el día antes y otro unas horas antes;
  interesado          → un solo aviso, el día antes, para que se inscriba.

Cada aviso tiene su clave de deduplicación: correr esto cada media hora
no repite nada. Se agenda con `setTimeout` encadenado, como el resto de
tareas del sistema, para que una vuelta lenta no se solape con la siguiente.

- **constructor** `inyecta: config: ConfigService, registrations ← @InjectRepository(ActivityRegistration), notifications ← @Inject(NOTIFICATION_EMITTER)`
- **onApplicationBootstrap** `() → void`
  - **Llama internamente a:** `run`
- **onApplicationShutdown** `() → void`
- **run** _(async)_ `(ahora = new Date()) → Promise<{ emitidos: number }>`
  > Una vuelta: devuelve cuántos avisos intentó emitir.
  - **Notificaciones:** `ACTIVITY_INTEREST_REMINDER`, `ACTIVITY_STARTING`
  - **Usa:** `notifications.emit`

### `api/src/notifications/notification.port.ts`

#### constante `NOTIFICATION_EMITTER`

Punto de emisión de notificaciones (V3 §33). Los servicios de negocio
emiten aquí sin saber cómo se entrega; el centro de notificaciones (B16)
las persiste con su clave de deduplicación. La operación de negocio nunca
depende de que la notificación llegue.

Valor: `Symbol('NOTIFICATION_EMITTER')`

### `api/src/notifications/notifications.service.ts`

#### clase @Injectable `PersistentNotificationEmitter`

Implementación persistente del punto de emisión (V3 §33.1).

`INSERT … ON CONFLICT DO NOTHING` sobre (destinatario, dedupe_key): la
misma alerta no se repite aunque el evento se emita varias veces, y dos
emisiones simultáneas no pueden duplicarla.

- **constructor** `inyecta: repo ← @InjectRepository(Notification)`
- **emit** _(async)_ `(e: NotificationEvent) → Promise<void>`
  - **Concurrencia:** ON CONFLICT (idempotente)

#### clase @Injectable `NotificationsService`

Bandeja del usuario: solo las suyas (§33).

- **constructor** `inyecta: repo ← @InjectRepository(Notification)`
- **list** _(async)_ `(userId: string, opts: { unread?: boolean; limit?: number }) → Promise<NotificationView[]>`
  - **Entidades:** Notification (find, createQueryBuilder)
  - **Llama internamente a:** `view`
- **unreadCount** _(async)_ `(userId: string) → Promise<{ unread: number }>`
  - **Entidades:** Notification (count)
- **markRead** _(async)_ `(userId: string, id: string) → Promise<NotificationView>`
  - **Errores:** 404 «Notificación no encontrada.»
  - **Entidades:** Notification (findOne, save)
  - **Llama internamente a:** `view`
- **markAllRead** _(async)_ `(userId: string) → Promise<{ marked: number }>`
  - **Entidades:** Notification (createQueryBuilder)
- **view** _(private)_ `(n: Notification) → NotificationView`

## Módulo `ai`

Módulo Nest `api/src/ai/ai.module.ts`:

| | |
|---|---|
| Importa | `TypeOrmModule.forFeature([AiAssistanceRun, AcademicArea]), ProjectsModule, ReportsModule` |
| Controladores | `AiController` |
| Proveedores | `{ provide: AI_ASSISTANCE_PORT, useFactory: aiAdapterFactory, inject: [ConfigService] }, AiService,` |
| Exporta | `AiService` |

### `api/src/ai/adapters/none.adapter.ts`

#### clase `NoneAiAdapter`

`AI_PROVIDER=none` (§84): no hay IA. El sistema arranca, la afinidad, las
recomendaciones, las evidencias y el CV funcionan con sus reglas, y las
pantallas no ofrecen el botón de sugerencia.

- **isEnabled** `() → boolean`
- **complete** _(async)_ `() → Promise<string>`

### `api/src/ai/adapters/openai-compatible.adapter.ts`

#### clase `OpenAiCompatibleAdapter`

Adaptador para cualquier API compatible con `POST {base}/chat/completions`
(OpenAI, Azure OpenAI con base propia, Ollama, LM Studio, vLLM...).

Nunca deja escapar la clave: los errores dicen qué pasó (tiempo agotado,
código HTTP, respuesta vacía) sin repetir cabeceras ni cuerpo del pedido.

- **constructor** `inyecta: config: OpenAiCompatibleConfig, fetchImpl: typeof fetch`
- **isEnabled** `() → boolean`
- **complete** _(async)_ `({ system, user, maxTokens = 600 }: AiCompletionRequest) → Promise<string>`
  - **Llama internamente a:** `fetchImpl`

### `api/src/ai/ai-assistance.port.ts`

#### interfaz `AiCompletionRequest`

Puerto del asistente de IA (especificación V2 §43.1).

El resto del sistema habla con esta interfaz y no sabe qué hay detrás:
`none` (no hay IA, y todo funciona igual) u `openai_compatible` (cualquier
servicio con `/chat/completions`). Cambiar de proveedor es configuración,
no código.

#### constante `AI_ASSISTANCE_PORT`

Valor: `Symbol('AI_ASSISTANCE_PORT')`

#### clase `AiUnavailableError`

El proveedor no está, no respondió a tiempo o devolvió un error.

- **constructor** `inyecta: message: string`

### `api/src/ai/ai-text.ts`

> Lo que rodea a una llamada de IA y no depende del proveedor (V2 §43.3,
> §43.4, §61.3): saneamiento, huella, instrucciones por tarea y validación de
> la respuesta. Funciones puras, probadas sin red.

#### función `sanitizeForAi`

Quita lo que nunca debe salir hacia un proveedor externo (§43.4): correos,
teléfonos, tokens (JWT, `Bearer`, cadenas largas tipo clave) y parámetros
de URL. Luego normaliza espacios y recorta a `maxChars`.

Firma: `(text: string, maxChars: number) → string`

#### función `inputFingerprint`

Huella de la entrada saneada (§43.3): reconoce pedidos iguales sin guardarlos.

Firma: `(task: AiTaskType, input: string) → string`

#### función `parseJsonLoose`

Primer objeto JSON de la respuesta, aunque venga envuelto en texto o en ```.

Firma: `(text: string) → Record<string, unknown> | null`

#### constante `PROMPTS`

#### función `numbersIn`

Números de un texto, para comparar contra la fuente. Todos, también los de
una cifra: «2 años» de experiencia que el original no decía es justo lo que
§61.3 prohíbe inventar. (Los números escritos en letras no se detectan; la
instrucción al modelo también los prohíbe.)

Firma: `(text: string) → Set<string>`

#### constante `VALIDATE`

Validación determinista de lo que vuelve (§5.3): la respuesta se acepta solo
si tiene la forma esperada y no trae datos que la fuente no tenía.

### `api/src/ai/ai.service.ts`

#### constante `TASK_ROLES` (interna)

Quién puede pedir cada tarea. La moderación es interna: nadie la pide.

#### constante `AI_DISCLAIMER`

Valor: `'Sugerencia generada por IA. Revísala antes de usarla: no cambia nada hasta que la guardes.'`

#### interfaz `AiSuggestion`

Respuesta común de una sugerencia.

#### clase @Injectable `AiService`

Asistente de IA (V2 §43). Interpreta y sugiere; nunca escribe afinidad,
respaldo, aprobación, participación ni constancias (§43.3). Lo que devuelve
es una propuesta: la persona la acepta y la guarda por el camino normal, que
aplica sus propias reglas.

- **constructor** `inyecta: port ← @Inject(AI_ASSISTANCE_PORT), runs ← @InjectRepository(AiAssistanceRun), areas ← @InjectRepository(AcademicArea), projects: ProjectsService, analytics: AnalyticsService, audit: AuditService, config: ConfigService`
- **status** `(user: AuthenticatedUser)`
  - **Usa:** `port.isEnabled`
- **suggest** _(async)_ `(user: AuthenticatedUser, dto: AiSuggestionDto) → Promise<AiSuggestion>`
  - **Errores:** 403 «Tu rol no puede usar esta ayuda de IA.»
  - **Usa:** `port.isEnabled`
  - **Llama internamente a:** `proyecto`, `resolverPorRegla`, `armar`, `ejecutar`
- **accept** _(async)_ `(user: AuthenticatedUser, runId: string)`
  > §43.3: aceptar deja constancia de quién adoptó la sugerencia. No aplica nada.
  - **Errores:** 404 «Sugerencia no encontrada.» · 409 «Esa sugerencia no se completó.»
  - **Entidades:** AiAssistanceRun (findOne, save)
  - **Auditoría:** `AI_SUGGESTION_ACCEPTED`
  - **Usa:** `audit.record`
  - **Llama internamente a:** `vista`
- **recent** _(async)_ `(limit = 50)`
  > Soporte: metadatos de las últimas ejecuciones, sin el contenido.
  - **Entidades:** AiAssistanceRun (find)
- **moderateTeamName** _(async)_ `(name: string, actorUserId: string, teamId: string | null)`
  > Moderación de un nombre de equipo (§44), ya aprobado por las reglas.
  > Si la IA no está o falla, no bloquea: las reglas son la barrera.
  - **Usa:** `port.isEnabled`
  - **Llama internamente a:** `ejecutar`
- **resolverPorRegla** _(private async)_ `(user: AuthenticatedUser, dto: AiSuggestionDto) → Promise<AiSuggestion | null>`
  - **Errores:** 403 «El catálogo de habilidades es de la Administración.»
  - **Entidades:** AcademicArea (find) · Skill (find)
  - **Usa:** `port.isEnabled`
  - **Llama internamente a:** `falta`, `proyecto`
- **armar** _(private async)_ `(user: AuthenticatedUser, dto: AiSuggestionDto) → Promise<Pedido>`
  - **Errores:** 400 «El proyecto no tiene evidencias registradas para resumir.» · 400 «Esa tarea no se puede pedir directamente.»
  - **Entidades:** AcademicArea (find)
  - **Usa:** `analytics.societyMetrics`, `analytics.directorTrends`
  - **Llama internamente a:** `falta`, `proyecto`
- **ejecutar** _(private async)_ `(user: AuthenticatedUser, p: Pedido) → Promise<AiSuggestion>`
  - **Entidades:** AiAssistanceRun (save)
  - **Auditoría:** `AI_SUGGESTION_CREATED`
  - **Usa:** `port.complete`, `audit.record`
- **proyecto** _(private async)_ `(user: AuthenticatedUser, dto: AiSuggestionDto)`
  - **Usa:** `projects.findOneForUser`
  - **Llama internamente a:** `falta`
- **falta** _(private)_ `(campo: string, mensaje: string)`
- **vista** _(private)_ `(run: AiAssistanceRun)`

