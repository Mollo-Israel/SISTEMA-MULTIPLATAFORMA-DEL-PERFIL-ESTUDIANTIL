# Parte 5a · Servicios: núcleo, configuración, identidad, cuentas y archivos

Generado de los archivos de cada módulo de `api/src` (excepto controladores, DTO y entidades, que están en las Partes 1 a 3). Por cada archivo: su propósito, y por cada clase o función, **su documentación tal como está en el código**, la firma y la visibilidad. Las dependencias que recibe cada servicio salen de su constructor (inyección de NestJS).

## Módulo `config`

### `api/src/config/database-connection.ts`

#### función `databaseConnection`

Datos de conexión a PostgreSQL, compartidos por la API y las migraciones.

En local se usan las variables POSTGRES_*. Los servicios administrados suelen
entregar una sola `DATABASE_URL`, que tiene prioridad si existe. El cifrado se
activa con `DATABASE_SSL=true`.

Firma: `(get: (clave: string) => string | undefined)`

### `api/src/config/database.config.ts`

#### función `buildDatabaseConfig`

Firma: `(config: ConfigService) → TypeOrmModuleOptions`

### `api/src/config/environment.check.ts`

#### función `assertEnvironment`

Validación de entorno al iniciar (especificación §84).

Un despliegue mal configurado que arranca es peor que uno que no arranca:
parece sano y falla más tarde, en producción, con datos reales. En
producción cualquier ausencia detiene el proceso; en desarrollo solo avisa,
para no obligar a montar SMTP antes de poder programar.

Firma: `(config: ConfigService) → void`

#### función `revisarBaseDeDatos` (interna)

Firma: `(config: ConfigService, problems: Lista) → void`

#### función `revisarProduccion` (interna)

En producción, lo que falte detiene el arranque.

Firma: `(config: ConfigService, problems: Lista, warnings: Lista) → void`

#### función `revisarDesarrollo` (interna)

En desarrollo solo se avisa.

Firma: `(config: ConfigService, warnings: Lista) → void`

#### función `revisarSubidas` (interna)

Firma: `(config: ConfigService, problems: Lista) → void`

#### función `revisarIa` (interna)

Firma: `(config: ConfigService, isProduction: boolean, problems: Lista, warnings: Lista) → void`

#### función `revisarVideo` (interna)

Firma: `(config: ConfigService, warnings: Lista) → void`

### `api/src/config/identity.config.ts`

#### función `num` (interna)

Firma: `(config: ConfigService, key: string, fallback: number) → number`

#### constante `rateLimits`

Limites de peticiones (§15, §100).

Los valores por defecto son los de produccion. Se configuran por entorno
porque una suite de integracion hace decenas de inicios de sesion seguidos
desde la misma IP y quedaria bloqueada por su propio exito.

#### constante `envNum` (interna)

Limites estrechos de los endpoints sensibles.

Se leen de `process.env` y no de ConfigService porque los decoradores de
@Throttle se evaluan al importar la clase, antes de que exista el contenedor
de inyeccion. `main.ts` carga el .env antes de importar la aplicacion para
que estos valores esten disponibles.

#### constante `AUTH_RATE_LIMIT`

Login y refresh: objetivo natural de la fuerza bruta (§15).

Valor: `{ limit: envNum('RATE_LIMIT_AUTH_PER_MINUTE', 10), ttl: 60_000 }`

#### constante `REFRESH_RATE_LIMIT`

Renovación de sesión: límite propio, más amplio que el del login.

El refresh token son 48 bytes aleatorios: no se adivina por fuerza bruta.
Compartir el tope de 10 del login hacía que unos cuantos F5 seguidos
agotaran el cupo y la sesión se cerrara con un 429.

Valor: `{ limit: envNum('RATE_LIMIT_REFRESH_PER_MINUTE', 60), ttl: 60_000 }`

#### constante `ACTIVATION_RATE_LIMIT`

Activacion y recuperacion: ademas evitan el envio masivo de correo (§15).

Valor: `{ limit: envNum('RATE_LIMIT_ACTIVATION_PER_MINUTE', 5), ttl: 60_000, }`

#### constante `identityConfig`

Duraciones y umbrales de identidad (V2 §15.3, valores iniciales definitivos).

48 horas para activar, 30 minutos para recuperar, 2 minutos entre reenvíos,
5 envíos por día y 10 intentos con el código. Todos se pueden ajustar por
entorno sin tocar código (V2 §10.3).

#### función `webAppUrl`

Dirección pública de la aplicación web, para construir los enlaces del correo.

`WEB_APP_URL` si está; si no, el primer origen de `WEB_ORIGINS`, que en un
despliegue normal es exactamente esa dirección.

Firma: `(config: ConfigService) → string`

#### función `appTimezone`

Zona horaria con la que se escriben las fechas en los correos.

Firma: `(config: ConfigService) → string`

#### función `institutionalEmailDomains`

Dominios de correo institucional autorizados (§11).

No se codifica ninguno: la especificacion prohibe inventar el dominio real.
Sin configuracion, no se restringe por dominio y se avisa, porque una lista
vacia interpretada como "ninguno permitido" dejaria el sistema inservible.

Firma: `(config: ConfigService) → string[]`

#### función `isInstitutionalEmail`

¿El correo pertenece a un dominio institucional autorizado?

Firma: `(email: string, domains: string[]) → boolean`

#### función `resolveRefreshSecret`

Secreto de firma del refresh token.

Debe ser distinto del de acceso: si coincidieran, un access token robado
podria presentarse como refresh y anular la ventaja de que el primero sea
corto. En produccion es obligatorio.

Firma: `(config: ConfigService, accessSecret: string) → string`

### `api/src/config/security.config.ts`

#### función `isProduction` (interna)

Firma: `(config: ConfigService) → boolean`

#### función `resolveJwtSecret`

Secreto de firma del JWT.

En produccion es obligatorio: si falta o conserva un valor de ejemplo, la
aplicacion no arranca. En desarrollo se permite un valor de respaldo, pero se
avisa por consola para que nadie lo confunda con una configuracion completa.

Firma: `(config: ConfigService) → string`

#### función `resolveCorsOptions`

Origenes permitidos por CORS (§84, §100).

Lee `WEB_ORIGINS`, que es el nombre que fija §100 y el que valida el chequeo
de entorno. Antes leia `CORS_ORIGINS` y nadie los reconciliaba: quien
configuraba el sistema siguiendo la especificacion definia `WEB_ORIGINS`, el
arranque lo daba por bueno y CORS se quedaba aceptando cualquier origen sin
que nada lo dijera. `CORS_ORIGINS` sigue funcionando como alias historico.

En desarrollo, sin ninguno de los dos, se acepta cualquier origen y se avisa:
la app movil llega por IP de red local y enumerarlas seria inutil. En
produccion, sin lista, no se arranca.

Firma: `(config: ConfigService)`

## Módulo `common`

### `api/src/common/busqueda-nombre.ts`

> Búsqueda de personas por nombre y apellidos (V7.1 §11 y §12.1).
> 
> «Quispe, Ana», «ana quispe» y «Ána Quíspe» deben encontrar a la misma
> persona: se comparan palabras normalizadas (sin tildes, en minúsculas, sin
> comas ni guiones), en cualquier orden, contra «nombre apellidos». Cada
> palabra se envía como parámetro: nunca se interpola el texto del usuario ni
> se acepta una expresión regular suya. No usa extensiones de PostgreSQL.

#### constante `MIN_LETRAS_NOMBRE`

Mínimo de letras para sugerir personas: con menos no se enumera a nadie.

Valor: `2`

#### constante `MAX_PALABRAS` (interna)

Palabras que se consideran como máximo (nombre compuesto + dos apellidos).

Valor: `5`

#### constante `MAX_LARGO_PALABRA` (interna)

Largo máximo de cada palabra.

Valor: `40`

#### función `normalizarNombre`

Texto en minúsculas, sin tildes y con un solo espacio entre palabras.

Firma: `(texto: string) → string`

#### función `palabrasDeNombre`

Las palabras que hay que encontrar. Vacío si, en total, tienen menos de
{@link MIN_LETRAS_NOMBRE} caracteres: así una sola letra no lista a nadie.

Firma: `(texto: string | null | undefined) → string[]`

#### función `nombreNormalizadoSql`

«nombre apellidos» normalizado en SQL, para el alias de la tabla `users`.

Firma: `(aliasUsuario: string) → string`

#### función `condicionDeNombre`

Condición «todas las palabras aparecen en el nombre», con parámetros con
nombre para TypeORM (`:prefijo0`, `:prefijo1`…). Las palabras solo tienen
letras y dígitos, así que no llevan comodines de LIKE.

Firma: `(aliasUsuario: string, palabras: string[], prefijo = 'nombre') → { sql: string; params: Record<string, string> }`

### `api/src/common/estado-de-listado.ts`

#### tipo `EstadoDeCatalogo`

V7.1 §4.1 · Estado excluyente de un listado.

Sustituye a las casillas «Mostrar también…». El servidor filtra antes de
que nadie pagine, así que el total que ve la persona es siempre el del
filtro elegido. Filtrar no borra ni cambia nada.

#### constante `ESTADOS_DE_CATALOGO`

Valor: `['active', 'inactive', 'all']`

#### función `leerFiltro`

Lee un filtro de la consulta (`?status=…`). Sin valor devuelve `undefined`
y el endpoint conserva su comportamiento anterior; un valor que no existe
es un 400 con el campo señalado, nunca un filtro ignorado en silencio.

Firma: `(crudo: string | undefined, validos: readonly T[], nombre = 'status') → T | undefined`

- **Errores:** 400 «INVALID_LIST_FILTER»

#### función `estadoDeCatalogoPara`

Lo dado de baja es de Administración. Cualquier otro rol recibe solo lo
vigente, pida lo que pida. Administración, sin filtro, sigue recibiendo
todo, porque sus formularios lo usan para mostrar referencias históricas.

Firma: `(role: RolNombre | string, pedido: EstadoDeCatalogo | undefined) → EstadoDeCatalogo`

#### función `condicionDeVigencia`

Condición sobre `isActive` según el estado pedido.

Firma: `(estado: EstadoDeCatalogo) → { isActive?: boolean }`

### `api/src/common/http-exception.filter.ts`

#### constante `CODIGO_POR_ESTADO` (interna)

Código estable por estado, para que el cliente no tenga que leer el texto.

#### interfaz `RespuestaDeError`

Respuesta de error, con la forma que fija §103.

`code`, `message`, `details` opcional y `requestId` opcional. La forma es la
misma para los cuatrocientos y para los quinientos: un cliente que tiene que
distinguir dos formatos según el estado acaba tratando mal uno de los dos.

#### función `esMapaDeCampos` (interna)

Firma: `(valor: unknown) → valor is Record<string, string[]>`

#### función `traducirHttp` (interna)

Una HttpException de Nest: con cuerpo de objeto (validación, campos) o con un mensaje simple.

Firma: `(exception: HttpException, requestId: string | undefined) → Traduccion`

#### función `traducirObjeto` (interna)

Firma: `(objeto: Record<string, unknown>, status: number, exception: HttpException, requestId: string | undefined) → Traduccion`

#### clase @Catch `HttpExceptionFilter`

Formato de error consistente (§103) y registro sin secretos (§102).

§103 pide una forma única y **no exponer trazas en producción**. Eso último
no es cosmético: una traza revela rutas del sistema de archivos, versiones de
dependencias y, cuando el error viene de la base, fragmentos de la consulta
con los valores dentro.

Por eso un error no controlado se responde con un mensaje genérico y su
`requestId`: quien lo reporta da ese identificador y el registro del servidor
tiene el detalle completo. El usuario obtiene lo justo para pedir ayuda, y
nadie obtiene un mapa del sistema.

- **constructor** `inyecta: config: ConfigService`
- **esProduccion** _(private)_ `() → boolean`
- **catch** `(exception: unknown, host: ArgumentsHost) → void`
  - **Llama internamente a:** `traducir`
- **traducir** _(private)_ `(exception: unknown, requestId: string | undefined) → { status: number; cuerpo: RespuestaDeError; paraRegistro?: string }`

### `api/src/common/request-context.ts`

#### constante `REQUEST_ID_HEADER`

Cabecera por la que entra o sale el identificador de la petición.

Valor: `'x-request-id'`

#### interfaz `RequestConId`

Petición con su identificador ya asignado.

Se guarda en el objeto de la petición y no en un almacenamiento por contexto
porque todo lo que lo necesita —el registro y el filtro de errores— lo recibe
como argumento. Un `AsyncLocalStorage` resolvería lo mismo pagando una capa
de indirección que aquí no hace falta.

#### clase @Injectable `RequestIdMiddleware`

Asigna un identificador a cada petición (§102).

§102 pide `request_id` en el registro. Sin él, los mensajes de una petición
que falló quedan mezclados con los de otras treinta y no hay forma de
reconstruir qué pasó.

Si el cliente —o un proxy— ya envió uno, se respeta: así una traza atraviesa
varios servicios sin romperse. Se acota a 64 caracteres y a un alfabeto
seguro porque ese valor acaba en los registros, y un identificador con saltos
de línea permitiría inyectar líneas falsas en ellos.

- **use** `(req: RequestConId, res: Response, next: NextFunction) → void`
  - **Llama internamente a:** `sanear`
- **sanear** _(private)_ `(valor: string | undefined) → string | null`

### `api/src/common/request-logging.interceptor.ts`

#### constante `SILENCIOSAS` (interna)

Rutas que no se registran: su ruido tapa lo que importa.

Valor: `['/api/health']`

#### clase @Injectable `RequestLoggingInterceptor`

Registro estructurado de peticiones (§102).

§102 pide exactamente estos campos: `request_id`, `user_id` cuando
corresponda, `route`, `status`, `duration` y `error_code`. Se registran esos
y **nada más**.

Lo que la misma sección prohíbe —JWT completos, contraseñas, tokens de
activación, tokens de refresco, binarios— no se cumple filtrando: no se toca
el cuerpo de la petición ni las cabeceras en ningún punto de este archivo. Un
filtro de secretos hay que mantenerlo al día cada vez que aparece un campo
nuevo, y basta olvidarse una vez para que una contraseña acabe en un archivo
de registro que se rota a saber dónde.

El `user_id` sí se registra: identifica a quien hizo la petición, que es
justo lo que §70 necesita para auditar, y no es un secreto — es el mismo
identificador que viaja en cada respuesta.

- **intercept** `(context: ExecutionContext, next: CallHandler) → Observable<unknown>`

### `api/src/common/texto.ts`

> Utilidades de texto de costo lineal.
> 
> Reemplazan expresiones regulares que, ante ciertas entradas, retroceden de
> forma no lineal (SonarQube S8786). Cada función devuelve exactamente lo
> mismo que la expresión que reemplaza; test/jest/unit/texto.spec.ts lo
> comprueba comparando ambas sobre miles de entradas.

#### función `recortarFinal`

Quita del final los caracteres del conjunto. Ej.: `recortarFinal('a//', '/')` → `'a'`.

Firma: `(texto: string, conjunto: string) → string`

#### función `recortarExtremos`

Quita al inicio y al final los caracteres del conjunto.

Firma: `(texto: string, conjunto: string) → string`

#### función `separarNombreYDireccion`

Separa «Nombre <correo@dominio>» en sus dos partes. Equivale a
`/^(.*)<([^>]+)>\s*$/.exec(texto)` (grupos 1 y 2), o null si no tiene esa forma.

Firma: `(texto: string) → [string, string] | null`

#### función `siHay`

Parte opcional de un mensaje: `antes + valor + despues` si hay valor; si no, vacío.
Ej.: `siHay(lugar, 'en ')` → «en Aula 3» o «».

Firma: `(valor: string | number | null | undefined | false, antes: string, despues = '') → string`

#### función `entreComillas`

El texto entre comillas latinas: «texto».

Firma: `(texto: string) → string`

#### función `escaparComodinesLike`

Escapa «%», «_» y «\» para que un ILIKE busque el texto tal cual.

Firma: `(texto: string) → string`

#### función `quitarBarrasFinales`

Equivale a `texto.replace(/\/+$/, '')`: una URL base sin barras al final.

Firma: `(texto: string) → string`

#### función `tieneFormatoDeCorreo`

Equivale a `/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(texto)`.

Firma: `(texto: string) → boolean`

#### función `ocultarCorreos`

Equivale a `texto.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, reemplazo)`.
Un correo solo puede empezar al comienzo de un tramo de caracteres válidos
que termina en «@»; el dominio termina en el último «.xx» posible del tramo.

Firma: `(texto: string, reemplazo: string) → string`

#### función `finDeDominio` (interna)

Fin del dominio que empieza en `desde`, o -1 si no hay un «.xx» válido.

Firma: `(texto: string, desde: number) → number`

#### función `ocultarCorreosEnMensaje`

Equivale a `texto.replace(/[^\s@'"]+@[^\s@'"]+/g, reemplazo)`.

Firma: `(texto: string, reemplazo: string) → string`

#### función `reemplazarEtiquetas`

Equivale a `html.replace(/<[^>]+>/g, reemplazo)`: cada etiqueta se cambia por el reemplazo.

Firma: `(html: string, reemplazo: string) → string`

#### función `cortarDesdeBarra`

Equivale a `texto.replace(/\/.*$/, '')`: corta desde la primera barra de la última línea.

Firma: `(texto: string) → string`

#### función `limpiarBordesDeLineas`

Firma: `(texto: string) → string`

#### función `quitarInicio` (interna)

Firma: `(texto: string, conjunto: string) → string`

### `api/src/common/validation-messages.ts`

#### constante `MARCAS_INGLESAS` (interna)

Frases con las que `class-validator` redacta sus mensajes por omisión.

Detectar el idioma por estas marcas es más fiable que intentar adivinar si un
mensaje es nuestro: ninguna de ellas aparece en un texto escrito en español, y
todas aparecen en los que la librería genera sola.

Valor: `[ ' must be ', ' should not ', ' must not ', ' must contain ', ' must match ', ' must have ', 'each value in ', ]`

#### constante `TRADUCCION` (interna)

Traducción de las restricciones que se dejan sin mensaje.

La mayoría son comprobaciones de tipo: en un DTO se escribe el mensaje de lo
que el usuario puede equivocarse —un correo mal puesto, un texto demasiado
largo— y no el de «esto debía ser una cadena», que solo ocurre cuando alguien
manda algo raro a mano.

#### función `mensajesDeValidacion`

Convierte los errores de validación en mensajes en español.

Se hace en un solo sitio y no decorador por decorador. Poner un mensaje en
cada `@IsString()` de cada DTO serían doscientas ediciones que además hay que
repetir en cada DTO nuevo; basta olvidarse una vez para que al usuario le
llegue «password must be a string», que es justo lo que pasaba.

Un mensaje escrito a mano en el DTO gana siempre: aquí solo se traduce lo que
la librería redactó sola.

Firma: `(errores: ValidationError[]) → BadRequestException`

#### función `recolectar` (interna)

Firma: `(errores: ValidationError[], prefijo: string, porCampo: Record<string, string[]>) → string[]`

#### función `traducir` (interna)

Firma: `(restriccion: string, campo: string, mensaje: string) → string`

### `api/src/common/validation.ts`

#### constante `trim`

#### constante `trimLower`

#### constante `cleanLine`

#### constante `cleanText`

#### constante `trimUniqueArray`

#### constante `NAME_RE`

Valor: `/^[A-Za-zÀ-ÿ]+(?:[ '-][A-Za-zÀ-ÿ]+)*$/`

#### constante `UNIVALLE_RE`

Valor: `/^[a-z0-9._%+-]+@(?:[a-z0-9-]+\.)*univalle\.edu$/i`

#### constante `PASSWORD_MIN`

Contrasena (especificacion §13): 12 a 128 caracteres, con mayuscula,
minuscula, numero y simbolo, sin espacios.

Nota sobre el hash: bcrypt solo considera los primeros 72 bytes. Se admiten
128 caracteres porque la especificacion lo exige y porque una frase larga es
mejor practica, pero mas alla de 72 bytes la cola no aporta entropia
adicional. 72 bytes ya son holgadamente suficientes.

Valor: `12`

#### constante `PASSWORD_MAX`

Valor: `128`

#### constante `PASSWORD_RE`

Valor: `new RegExp( String.raw'^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])(?!.*\s).{${PASSWORD_MIN},${PASSWORD_MAX}}$', )`

#### constante `NAME_MSG`

Valor: `'Solo admite letras, espacios, apóstrofo o guion.'`

#### constante `EMAIL_MSG`

Valor: `'El correo debe ser institucional (terminar en univalle.edu).'`

#### constante `PASSWORD_MSG`

Valor: `'La contraseña debe tener al menos ${PASSWORD_MIN} caracteres e incluir mayúscula, ' + 'minúscula, número y símbolo, sin espacios.'`

#### función `passwordPolicyError`

Comprobaciones que una expresion regular no puede hacer (§13): la
contrasena no puede ser el propio correo ni contener el codigo
universitario. Devuelve el motivo del rechazo, o null si es aceptable.

Firma: `(password: string, context: { email?: string | null; universityCode?: string | null } = {}) → string | null`

#### función `IsNotBeforeField`

Valida que una fecha no sea anterior a la de otro campo del mismo DTO.
Se usa para rangos: la fecha "hasta" nunca antes que la fecha "desde".

Firma: `(otherField: string, validationOptions?: ValidationOptions)`

#### función `IsNotFutureDate`

Firma: `(validationOptions?: ValidationOptions)`

#### constante `CATALOG_NAME_RE`

Nombre de área, categoría o criterio: empieza por letra, tiene al menos tres
letras y solo admite signos de puntuación entre palabras. Acepta «Industria
4.0» o «Gestión de Proyectos (PMI)»; rechaza «#!@#!@#» y «123213».

Valor: `new RegExp(String.raw'^[${LETRA}]+(?:[ .,/&'()-]+[${LETRA}0-9]+)*\)?$')`

#### constante `SKILL_NAME_RE`

Nombre de habilidad o tecnología. Más permisivo, porque las tecnologías
tienen nombres raros —«C++», «C#», «.NET», «Node.js», «UI/UX»—, pero exige
al menos una letra y que los signos vayan entre palabras.

Valor: `new RegExp( String.raw'^\.?[${LETRA}0-9]+(?:[ ./&'()-]+[${LETRA}0-9]+)*\)?(?:\+\+|#)?$', )`

#### constante `TAG_RE`

Etiqueta del motor: minúsculas, números y los signos de una tecnología.

Valor: `/^[a-z0-9áéíóúüñ][a-z0-9áéíóúüñ .+#-]{0,39}$/`

#### constante `CODE_RE`

Código interno: minúsculas, números y guion bajo, empezando por letra.

Valor: `/^[a-z][a-z0-9_]{2,59}$/`

#### constante `CODE_MSG`

Valor: `'El código solo admite minúsculas, números y guion bajo, y empieza por letra (3 a 60 caracteres).'`

#### función `slugCode`

«Bases de Datos» → «bases_de_datos». Para sugerir y para rellenar códigos.

Firma: `(nombre: string) → string`

#### función `regla` (interna)

Decorador a partir de una función que devuelve el motivo del error o null.

El mensaje se recalcula desde el valor en `defaultMessage`, en lugar de
guardarlo entre una llamada y otra: así no hay estado compartido entre dos
validaciones.

Firma: `(nombre: string, validar: (v: string) => string | null, validationOptions?: ValidationOptions)`

#### función `IsCatalogName`

Nombre de catálogo (área, categoría, criterio) con un mensaje preciso.

Firma: `(validationOptions?: ValidationOptions)`

#### constante `PLACE_MSG`

V4.1 A41-004 · Aula o lugar de una actividad presencial o híbrida.

Acepta «Aula 201», «Laboratorio B-12», «Auditorio Principal» o «Torre
Académica, piso 4» (con acentos y ñ). Rechaza lo que no nombra un lugar:
solo números («123123»), solo signos («!@#$», «____») o solo espacios. Un
texto vacío no se valida aquí: si el lugar es obligatorio lo decide la
modalidad, en el servicio.

Valor: `'Escribe un aula o lugar reconocible, por ejemplo «Aula 201» o «Laboratorio B-12».'`

#### función `IsPlaceName`

Firma: `(validationOptions?: ValidationOptions)`

#### función `IsMeaningfulText`

V4.1 A41-014 (A.4) · Texto que dice algo: título de un recurso, quién lo
publica. Rechaza solo números («123456»), solo signos («!!!!») o espacios;
exige al menos dos letras (con acentos y ñ).

Firma: `(que: string, validationOptions?: ValidationOptions)`

#### función `IsSkillName`

Nombre de habilidad o tecnología.

Firma: `(validationOptions?: ValidationOptions)`

#### constante `lowerTags`

Etiquetas de área (V3 §9.4): limpia espacios y mayúsculas, pero **no** quita
repetidas en silencio. Una etiqueta duplicada (aunque cambie la mayúscula)
llega a `ArrayUnique` y se rechaza con su mensaje: se bloquea, no se oculta.

#### función `IsTagList`

Cada etiqueta, con el motivo exacto si alguna no sirve.

Firma: `(validationOptions?: ValidationOptions)`

## Módulo `auth`

Módulo Nest `api/src/auth/auth.module.ts`:

| | |
|---|---|
| Importa | `UsersModule, IdentityModule, PassportModule, JwtModule.registerAsync({ imports: [ConfigModule` |
| Controladores | `AuthController` |
| Proveedores | `AuthService, JwtStrategy` |
| Exporta | `AuthService` |

### `api/src/auth/auth.service.ts`

#### tipo `ClientKind`

Cliente que se presenta en la cabecera `X-Afinia-Client` (V2 §67). No es
autorización —un cliente cualquiera puede omitirla y entonces es la web,
donde cada rol tiene su lugar—: es la regla de producto «la app móvil es
del Estudiante», aplicada antes de emitir la sesión y no ocultando botones.

#### función `assertClientAllowsRole`

Firma: `(client: ClientKind | undefined, role: string) → void`

- **Errores:** 403 «MOBILE_STUDENT_ONLY: La aplicación móvil es para estudiantes. Entra a Afinia desde la web.»

#### clase @Injectable `AuthService`

Autenticación (especificación §14).

No existe `register`: §9.1 elimina el registro público. Una cuenta se crea
por provisionamiento administrativo y se activa desde `/activation`.

El access token es corto y el refresh es rotatorio y revocable. La sesión
vive en base de datos precisamente para poder cortarla antes de que el JWT
caduque.

- **constructor** `inyecta: usersService: UsersService, jwtService: JwtService, sessions: AuthSessionsService, audit: AuditService, config: ConfigService`
- **login** _(async)_ `(dto: LoginDto, context: SessionContext = {}) → Promise<AuthResult>`
  - **Errores:** 401 «Credenciales inválidas.» · 401
  - **Usa:** `usersService.findByEmailWithPassword`, `sessions.create`
  - **Llama internamente a:** `explainStatus`, `signAccessToken`
- **refresh** _(async)_ `(refreshToken: string, client?: ClientKind) → Promise<AuthResult>`
  > Canjea un refresh token por un par nuevo.
  >
  > La rotación es condicional: si el mismo token llega dos veces, solo el
  > primero encuentra la sesión. Un token reutilizado no produce acceso.
  - **Errores:** 401 «La sesión expiró o fue cerrada. Inicie sesión de nuevo.» · 401
  - **Usa:** `sessions.findUsable`, `sessions.revoke`, `sessions.rotate`
  - **Llama internamente a:** `explainStatus`, `signAccessToken`
- **logout** _(async)_ `(refreshToken: string | undefined, userId: string | null) → Promise<{ message: string }>`
  > Cierra la sesión presentada. Idempotente: cerrar dos veces no es un error.
  - **Auditoría:** `SESSION_REVOKED`
  - **Usa:** `sessions.revokeByToken`, `audit.record`
- **logoutAll** _(async)_ `(userId: string) → Promise<{ message: string; revoked: number }>`
  > Cierra todas las sesiones del usuario, incluida la actual.
  - **Auditoría:** `ALL_SESSIONS_REVOKED`
  - **Usa:** `sessions.revokeAllForUser`, `audit.record`
- **listSessions** `(userId: string)`
  - **Usa:** `sessions.listActive`
- **me** `(userId: string) → Promise<PublicUser>`
  - **Usa:** `usersService.findOne`
- **signAccessToken** _(private)_ `(user: PublicUser) → string`
  - **Usa:** `jwtService.sign`
- **explainStatus** _(private)_ `(status: UserStatus) → string`

### `api/src/auth/decorators/current-user.decorator.ts`

#### constante `CurrentUser`

### `api/src/auth/decorators/public.decorator.ts`

#### constante `IS_PUBLIC_KEY`

Valor: `'isPublic'`

#### constante `Public`

### `api/src/auth/decorators/roles.decorator.ts`

#### constante `ROLES_KEY`

Valor: `'roles'`

#### constante `Roles`

### `api/src/auth/guards/jwt-auth.guard.ts`

#### clase @Injectable `JwtAuthGuard`

- **constructor** `inyecta: reflector: Reflector`
- **canActivate** `(context: ExecutionContext)`

### `api/src/auth/guards/roles.guard.ts`

#### clase @Injectable `RolesGuard`

- **constructor** `inyecta: reflector: Reflector`
- **canActivate** `(context: ExecutionContext) → boolean`
  - **Errores:** 403 «No tiene permisos para acceder a este recurso.»

### `api/src/auth/refresh-cookie.ts`

#### constante `REFRESH_COOKIE`

Refresh token de la web en cookie HttpOnly (V2 §18).

El navegador guarda el refresh token donde JavaScript no lo alcanza: un XSS
podría leer `localStorage`, no una cookie HttpOnly. El access token vive en
memoria y dura 15 minutos.

Es opcional por petición: el cliente lo pide con la cabecera
`X-Session-Transport: cookie`. El móvil no la envía y sigue recibiendo el
refresh token en el cuerpo, que guarda en Expo SecureStore.

Valor: `'afinia_rt'`

#### constante `SESSION_TRANSPORT_HEADER`

Valor: `'x-session-transport'`

#### función `wantsCookie`

Firma: `(req: Request) → boolean`

#### función `readRefreshCookie`

Firma: `(req: Request) → string | undefined`

#### función `cookieOptions` (interna)

Firma: `(config: ConfigService)`

#### función `setRefreshCookie`

Firma: `(res: Response, token: string, config: ConfigService) → void`

#### función `clearRefreshCookie`

Firma: `(res: Response, config: ConfigService) → void`

### `api/src/auth/strategies/jwt.strategy.ts`

#### clase @Injectable `JwtStrategy`

- **constructor** `inyecta: config: ConfigService, usersService: UsersService`
- **validate** _(async)_ `(payload: JwtPayload) → Promise<AuthenticatedUser>`
  > El token solo identifica al usuario. El rol y el estado se leen de la base
  > en cada peticion, de modo que:
  >  - un usuario desactivado deja de tener acceso de inmediato, sin esperar a
  >    que expire su token (RF2);
  >  - un cambio de rol hecho por el administrador surte efecto de inmediato;
  >  - un rol manipulado dentro del token no tiene ningun efecto.
  - **Errores:** 401 «La sesión ya no es válida.» · 401 «La cuenta está inactiva.»
  - **Usa:** `usersService.findAuthContext`

### `api/src/auth/types/authenticated-user.ts`

## Módulo `identity`

Módulo Nest `api/src/identity/identity.module.ts`:

| | |
|---|---|
| Importa | `TypeOrmModule.forFeature([AccountToken, AuthSession, User, StudentProfile, MailJob]), ConfigModule,` |
| Controladores | `ActivationController` |
| Proveedores | `AccountTokensService, AuthSessionsService, ActivationService, AccountMailService` |
| Exporta | `AccountTokensService, AuthSessionsService, ActivationService, AccountMailService` |

### `api/src/identity/account-mail.service.ts`

#### constante `ESPERAS_MS` (interna)

Reintentos tras un fallo del proveedor: 1, 5, 15 y 60 minutos.

Valor: `[60_000, 5 * 60_000, 15 * 60_000, 60 * 60_000]`

#### constante `ATASCADO_MS` (interna)

Un envío que quedó «enviándose» más de esto es de un proceso que murió.

Valor: `5 * 60_000`

#### interfaz `LatestMail`

Lo que el administrador ve del último correo de una cuenta.

#### clase @Injectable `AccountMailService`

Cola de los correos de cuenta: activaciones y recuperaciones.

Toda petición de correo de cuenta entra aquí y la atiende un worker dentro
del monolito, igual que la validación (§76): sin Redis, con la base como
cola. El token se emite en el momento de enviar, así que la cola nunca
guarda un enlace utilizable.

El worker arranca en cuanto alguien encola —la espera típica es de
milisegundos— y además barre cada medio minuto los reintentos pendientes.

- **constructor** `inyecta: jobs ← @InjectRepository(MailJob), users ← @InjectRepository(User), mail ← @Inject(MAIL_PORT), tokens: AccountTokensService, config: ConfigService`
- **onModuleInit** _(async)_ `() → Promise<void>`
  - **SQL sobre:** `mail_jobs`
  - **Llama internamente a:** `programar`
- **onApplicationShutdown** `() → void`
- **check** _(async)_ `(userId: string, kind: MailJobKind) → Promise<RequestCheck>`
  > ¿Puede pedirse ahora otro correo de este tipo para este usuario?
  >
  > Lo consultan las solicitudes públicas —que responden igual se pueda o no,
  > para no delatar cuentas— y el reenvío del administrador, que sí recibe el
  > motivo porque ya sabe que la cuenta existe.
  - **Entidades:** MailJob (exists)
  - **Usa:** `tokens.cooldownRemaining`, `tokens.sentInLastDay`
- **enqueue** _(async)_ `(userId: string, kind: MailJobKind, requestedBy: string | null) → Promise<string>`
  > Encola un correo de cuenta y despierta al worker. Devuelve el id del envío.
  - **Entidades:** MailJob (save)
  - **Llama internamente a:** `despertar`
- **waitFor** `(jobId: string, ms: number) → Promise<FinalJobState>`
  > Espera a que un envío termine, como mucho `ms` milisegundos.
  >
  > Lo usa el alta desde administración para poder decir «enviado» o «falló:
  > motivo» en la misma respuesta, en lugar de un «en cola» que no informa.
  - **Entidades:** MailJob (findOne)
  - **Usa:** `esperas.get`, `esperas.set`, `esperas.delete`
- **findJob** _(async)_ `(jobId: string) → Promise<MailJob | null>`
  - **Entidades:** MailJob (findOne)
- **latestFor** _(async)_ `(userIds: string[]) → Promise<Map<string, LatestMail>>`
  > El último envío de cada usuario, para que el administrador vea en qué quedó.
  - **Entidades:** MailJob (query)
  - **SQL sobre:** `mail_jobs`
- **programar** _(private)_ `(ms: number) → void`
  - **Llama internamente a:** `vuelta`
- **despertar** _(private)_ `() → void`
  - **Llama internamente a:** `vuelta`
- **vuelta** _(private async)_ `() → Promise<void>`
  - **Llama internamente a:** `reclamar`, `procesar`, `programar`
- **reclamar** _(private async)_ `() → Promise<MailJob | null>`
  > Reclamo atómico: dos procesos no se llevan el mismo envío.
  - **Entidades:** MailJob (query, findOne)
  - **SQL sobre:** `mail_jobs`
  - **Concurrencia:** FOR UPDATE SKIP LOCKED
- **procesar** _(private async)_ `(job: MailJob) → Promise<void>`
  - **Entidades:** User (findOne) · MailJob (query)
  - **SQL sobre:** `mail_jobs`
  - **Usa:** `tokens.issue`, `mail.send`
  - **Llama internamente a:** `terminar`
- **terminar** _(private async)_ `(job: MailJob, estado: MailJobStatus, motivo: string | null) → Promise<void>`
  - **Entidades:** MailJob (update)
  - **Usa:** `esperas.get`, `esperas.delete`

### `api/src/identity/account-tokens.service.ts`

#### función `hash` (interna)

SHA-256 en hexadecimal. Un token tiene entropía suficiente: no necesita sal.

Firma: `(token: string) → string`

#### función `igualesEnTiempoConstante` (interna)

Firma: `(a: string, b: string) → boolean`

#### clase @Injectable `AccountTokensService`

- **constructor** `inyecta: tokens ← @InjectRepository(AccountToken), config: ConfigService`
- **issue** _(async)_ `(userId: string, purpose: AccountTokenPurpose, manager?: EntityManager) → Promise<IssuedToken>`
  > Emite un token y revoca los anteriores del mismo propósito (§12).
  >
  > Pedir un enlace nuevo invalida el viejo: si no fuera así, un enlace
  > filtrado seguiría sirviendo indefinidamente mientras el usuario pide
  > reenvíos.
  - **Llama internamente a:** `ttlMs`, `codeHash`
- **inspect** _(async)_ `(token: string, purpose: AccountTokenPurpose) → Promise<{ record: AccountToken | null; state: TokenState | 'invalid' }>`
  > Estado de un token, para explicarle al usuario qué le pasó.
  >
  > `invalid` cubre tanto el token inexistente como el mal copiado: esos dos sí
  > se confunden, porque distinguirlos no le sirve a nadie.
  - **Entidades:** AccountToken (findOne)
- **findUsable** _(async)_ `(token: string, purpose: AccountTokenPurpose) → Promise<AccountToken | null>`
  > Busca un token utilizable. Null si no existe, expiró, se usó o se revocó.
  - **Llama internamente a:** `inspect`
- **verifyCode** _(async)_ `(userId: string, purpose: AccountTokenPurpose, code: string) → Promise<CodeCheck>`
  > Comprueba un código de seis dígitos contra el token vivo del usuario.
  >
  > Cada fallo cuenta. Al quinto, el token se revoca: seis dígitos solo son
  > seguros si no se pueden probar todos.
  - **Entidades:** AccountToken (findOne, query, update)
  - **SQL sobre:** `account_tokens`, `como`
  - **Llama internamente a:** `codeHash`
- **consume** _(async)_ `(tokenId: string, manager?: EntityManager) → Promise<void>`
  > Marca el token como consumido. Un token sirve exactamente una vez.
- **cooldownRemaining** _(async)_ `(userId: string, purpose: AccountTokenPurpose) → Promise<number>`
  > Segundos que faltan para poder pedir otro envío, o 0 si ya se puede (§12).
  > Evita que el reenvío se convierta en un generador de correo masivo.
  - **Entidades:** AccountToken (findOne)
- **sentInLastDay** _(async)_ `(userId: string, purpose: AccountTokenPurpose) → Promise<number>`
  > Cuántos correos de este propósito se enviaron al usuario en 24 horas.
  >
  > El cooldown evita la ráfaga; esto evita el goteo: veinte reenvíos a lo
  > largo de un día bastan para que un proveedor marque el remitente como
  > spam, y entonces dejan de llegar también los correos legítimos.
  - **Entidades:** AccountToken (count)
- **revokeAll** _(async)_ `(userId: string, manager?: EntityManager, reason: TokenRevocationReason = 'account_suspended') → Promise<void>`
  > Revoca los tokens vivos de un usuario, por ejemplo al suspender la cuenta.
- **ttlMs** _(private)_ `(purpose: AccountTokenPurpose) → number`
- **codeHash** _(private)_ `(userId: string, purpose: AccountTokenPurpose, code: string) → string`
  > HMAC del código, atado al usuario y al propósito.
  >
  > La clave se deriva del secreto de firma, así que no hay que configurar un
  > secreto más; y como incluye el usuario, el mismo código de dos personas
  > no produce el mismo hash.

### `api/src/identity/activation.service.ts`

#### función `respuestaGenerica` (interna)

Respuesta deliberadamente idéntica exista o no la cuenta (§12).

Si el mensaje cambiara, cualquiera podría averiguar qué correos están dados
de alta probando uno por uno. Por eso tampoco depende del tiempo: el correo
se encola y la respuesta sale al instante, haya o no algo que enviar.

`retryAfterSeconds` es lo que realmente falta para poder pedir otro (V3.2
§8.4): cerrar y volver a abrir la pantalla no reinicia la espera. Se lleva
por correo escrito, exista o no la cuenta, para que el número tampoco delate
nada.

Firma: `(segundos: number)`

#### función `respuestaYaActiva` (interna)

V3.2 §8.3: una cuenta que ya está activa no recibe otra activación. No se
crea token, no se encola correo y no se afirma ningún envío: se orienta a
iniciar sesión o a recuperar la contraseña.

Firma: `()`

#### función `explicarEstado` (interna)

Qué hacer con cada estado de un enlace, en palabras del usuario.

Firma: `(state: TokenState | 'invalid', purpose: AccountTokenPurpose, vence?: string) → string`

#### clase @Injectable `ActivationService`

- **constructor** `inyecta: users ← @InjectRepository(User), tokens: AccountTokensService, sessions: AuthSessionsService, accountMail: AccountMailService, audit: AuditService, config: ConfigService, dataSource: DataSource`
- **cooldown** _(private)_ `() → number`
- **esperaPara** _(private)_ `(email: string, proposito: string, servidor = 0) → number`
  > Segundos que faltan para la próxima solicitud de este correo. Si ya no
  > falta nada, la solicitud actual abre una ventana nueva. `servidor` es lo
  > que dicen los tokens de una cuenta real (p. ej. el que emitió el
  > administrador): manda el mayor de los dos.
  - **Usa:** `ultimaSolicitud.delete`, `ultimaSolicitud.get`, `ultimaSolicitud.set`
- **assertInstitutional** _(private)_ `(email: string) → void`
  > Comprueba que el correo sea institucional antes de nada.
  >
  > No delata cuentas: decir «ese dominio no es institucional» depende del
  > texto escrito, no de lo que haya en la base.
  - **Errores:** 400 «Usa tu correo institucional…. A otros correos no enviamos nada.»
- **requestActivation** _(async)_ `(email: string)`
  > Solicita (o reenvía) el correo de activación.
  >
  > La respuesta es la misma exista o no la cuenta, salvo una excepción que
  > pide V3.2 §8.3: si la cuenta ya está activa se dice, sin enviar nada.
  - **Auditoría:** `ACTIVATION_REQUESTED`
  - **Usa:** `accountMail.check`, `accountMail.enqueue`, `audit.record`
  - **Llama internamente a:** `assertInstitutional`, `findByEmail`, `esperaPara`
- **queueActivation** _(async)_ `(user: User, requestedBy: string | null) → Promise<string>`
  > Encola la activación de una cuenta recién provisionada.
  >
  > Devuelve el identificador del envío, **nunca el token**: el código solo
  > viaja al correo institucional de su titular. Antes, sin SMTP configurado,
  > se le devolvía al administrador para poder activar en desarrollo, y eso
  > dejaba en manos de quien crea la cuenta la llave para entrar en ella.
  - **Usa:** `accountMail.enqueue`
- **checkToken** _(async)_ `(token: string, purpose: AccountTokenPurpose) → Promise<TokenCheck>`
  > Estado de un enlace, para que la pantalla diga qué pasa antes de pedir la contraseña.
  - **Usa:** `tokens.inspect`
- **activate** _(async)_ `(input: ConsumeInput) → Promise<{ message: string }>`
  > Activa la cuenta: con el enlace o con correo y código, aplica la política
  > de contraseña y deja el usuario ACTIVE. Todo en una transacción (§75).
  - **Errores:** 400
  - **Entidades:** User (update)
  - **Concurrencia:** transacción
  - **Auditoría:** `ACCOUNT_ACTIVATED`
  - **Usa:** `dataSource.transaction`, `tokens.consume`, `audit.record`
  - **Llama internamente a:** `resolver`, `assertPasswordAcceptable`
- **requestPasswordReset** _(async)_ `(email: string)`
  - **Auditoría:** `PASSWORD_RESET_REQUESTED`
  - **Usa:** `accountMail.check`, `accountMail.enqueue`, `audit.record`
  - **Llama internamente a:** `assertInstitutional`, `findByEmail`, `esperaPara`
- **resetPassword** _(async)_ `(input: ConsumeInput) → Promise<{ message: string }>`
  > Restablece la contraseña y **cierra todas las sesiones** (§14).
  >
  > Si alguien recupera la cuenta es porque pudo haberla perdido: dejar
  > abiertas las sesiones de quien la tuviera anularía la recuperación.
  - **Errores:** 400 «Esta cuenta no está activa. Contacta con la administración.»
  - **Entidades:** User (update)
  - **Concurrencia:** transacción
  - **Auditoría:** `PASSWORD_CHANGED`
  - **Usa:** `dataSource.transaction`, `tokens.consume`, `sessions.revokeAllForUser`, `audit.record`
  - **Llama internamente a:** `resolver`, `assertPasswordAcceptable`
- **resolver** _(private async)_ `(input: ConsumeInput, purpose: AccountTokenPurpose) → Promise<AccountToken>`
  > Encuentra el token a partir del enlace o del par correo + código.
  >
  > Con el enlace se explica el motivo exacto si no sirve. Con el código no:
  > ahí cualquiera puede escribir un correo ajeno, y un mensaje distinto
  > según exista o no la cuenta serviría para enumerarlas.
  - **Errores:** 400 · 400 «Abre el enlace del correo o escribe tu correo institucional y el código de 6 dígitos.»
  - **Usa:** `tokens.inspect`, `tokens.verifyCode`
  - **Llama internamente a:** `findByEmail`
- **findByEmail** _(private async)_ `(email: string) → Promise<User | null>`
  - **Entidades:** User (findOne)
- **assertPasswordAcceptable** _(private async)_ `(password: string, user: User) → Promise<void>`
  > Aplica §13, incluidas las reglas que dependen del propio usuario.
  - **Errores:** 400

### `api/src/identity/auth-sessions.service.ts`

#### función `hash` (interna)

Firma: `(value: string) → string`

#### clase @Injectable `AuthSessionsService`

Sesiones revocables (especificacion §14).

El refresh token es opaco y rotatorio: cada uso emite uno nuevo e invalida
el anterior. Asi, si un refresh token se filtra, o bien lo usa el atacante y
el usuario legitimo encuentra su sesion cortada, o bien lo usa el usuario y
el del atacante deja de servir. En ambos casos el robo se vuelve visible.

- **constructor** `inyecta: sessions ← @InjectRepository(AuthSession), config: ConfigService`
- **create** _(async)_ `(userId: string, context: SessionContext = {}, manager?: EntityManager) → Promise<{ sessionId: string; refreshToken: string; expiresAt: Date }>`
  > Abre una sesion y devuelve el refresh token en claro.
  - **Llama internamente a:** `ttlMs`
- **findUsable** _(async)_ `(refreshToken: string) → Promise<AuthSession | null>`
  > Sesion viva que corresponde a este refresh token, o null.
  >
  > Acepta tambien el token recien reemplazado, solo durante la gracia de
  > reutilizacion: si la pagina se recarga mientras se renueva la sesion, el
  > navegador descarta la cookie nueva y presenta la anterior. Pasada esa
  > ventana, un token viejo vuelve a ser lo que era: inservible.
  - **Entidades:** AuthSession (findOne)
  - **Llama internamente a:** `graceMs`
- **rotate** _(async)_ `(session: AuthSession, presentedToken?: string) → Promise<{ refreshToken: string; expiresAt: Date } | null>`
  > Rota el refresh token de una sesion viva.
  >
  > La rotacion es una escritura condicionada al hash vigente: si dos
  > peticiones llegan con el mismo token, solo una encuentra la fila. La otra
  > puede reintentar (ver AuthService.refresh): dentro de la gracia, su token
  > ya figura como el anterior y la sesion vuelve a rotar desde el vigente.
  - **Entidades:** AuthSession (update)
  - **Llama internamente a:** `ttlMs`
- **revoke** _(async)_ `(sessionId: string, manager?: EntityManager) → Promise<void>`
  > Cierra una sesion concreta.
- **revokeByToken** _(async)_ `(refreshToken: string) → Promise<boolean>`
  > Cierra la sesion asociada a un refresh token concreto (logout).
  - **Llama internamente a:** `findUsable`, `revoke`
- **revokeAllForUser** _(async)_ `(userId: string, manager?: EntityManager) → Promise<number>`
  > Cierra todas las sesiones de un usuario.
  >
  > Es lo que hace util esta tabla: al cambiar la contraseña o suspender una
  > cuenta, el acceso se corta de inmediato en lugar de esperar a que caduquen
  > los JWT ya emitidos.
- **listActive** _(async)_ `(userId: string)`
  > Sesiones vivas del usuario, para que pueda reconocerlas y cerrarlas.
  - **Entidades:** AuthSession (find)
- **purgeExpired** _(async)_ `() → Promise<number>`
  > Retira sesiones caducadas. No es critico, pero evita crecimiento inutil.
  - **Entidades:** AuthSession (delete)
- **graceMs** _(private)_ `() → number`
- **ttlMs** _(private)_ `() → number`

## Módulo `users`

Módulo Nest `api/src/users/users.module.ts`:

| | |
|---|---|
| Importa | `TypeOrmModule.forFeature([User, TeacherSemesterAccess]), RolesModule, IdentityModule` |
| Controladores | `UsersController` |
| Proveedores | `UsersService` |
| Exporta | `UsersService` |

### `api/src/users/surnames.ts`

#### interfaz `Apellidos`

V5-04 / V5-05 (A01–A03): primer apellido obligatorio y segundo opcional.

`last_name` se conserva como el apellido completo que ya muestran la API,
la web, el móvil y los informes. Los dos apellidos se guardan aparte. Un
apellido heredado con espacios («Pérez García», «De la Cruz») NO se parte
por suposición: queda pendiente de que Administración lo separe (A02).

#### función `componerApellidos`

Apellido completo a partir de los dos apellidos.

Firma: `(primero: string, segundo?: string | null) → string`

#### función `separarLegado`

Un apellido heredado de una sola palabra se separa sin ambigüedad; con
espacios queda pendiente (primero y segundo en null).

Firma: `(apellido: string) → Apellidos`

#### función `resolverApellidos`

Lo que se guarda según lo que llegó: los dos apellidos mandan; si solo
llegó el apellido completo (clientes y plantillas anteriores), se separa
solo cuando no es ambiguo.

Firma: `(dato: { firstSurname?: string | null; secondSurname?: string | null; lastName?: string | null }) → Apellidos | null`

### `api/src/users/types/public-user.ts`

#### tipo `DeliveryState`

Estado mínimo del intento de envío que pide la V2 (§19). `SENT_TO_SMTP`
significa que el servidor de correo lo aceptó, no que llegó al buzón: Afinia
no puede saber eso, y no debe afirmarlo.

#### función `deliveryStateOf`

Firma: `(status: string) → DeliveryState`

#### función `toPublicUser`

Firma: `(user: User) → PublicUser`

### `api/src/users/users.service.ts`

#### interfaz `PaginaDeUsuarios`

V7.1 §4.1: una página del listado de cuentas, con el total del filtro.

#### constante `ORDEN_DE_USUARIOS` (interna)

Orden de cada columna de la grilla. Rol y estado ordenan por la palabra
que se lee en pantalla, no por el código interno.

#### constante `ESPERA_INVITACION_MS` (interna)

Lo que el alta espera al correo antes de responder. Después, «en cola».

Valor: `6_000`

#### interfaz `AuthContext`

Contexto minimo que los guards necesitan en cada peticion.

#### función `aplicarApellidos` (interna)

V5-04: los dos apellidos mandan; un apellido completo solo se separa si no es ambiguo.

Firma: `(user: User, params: UpdateUserParams) → void`

#### clase @Injectable `UsersService`

- **constructor** `inyecta: usersRepository ← @InjectRepository(User), semesterAccess ← @InjectRepository(TeacherSemesterAccess), rolesService: RolesService, sessions: AuthSessionsService, accountTokens: AccountTokensService, activation: ActivationService, accountMail: AccountMailService, mail: MailService, dataSource: DataSource, audit: AuditService`
- **create** _(async)_ `(params: CreateUserParams, actorUserId?: string) → Promise<PublicUser>`
  - **Errores:** 400 «Indique el primer apellido.» · 400 «Indique el semestre.» · 400
  - **Entidades:** User (save) · StudentProfile (save)
  - **Concurrencia:** transacción
  - **Auditoría:** `USER_PROVISIONED`
  - **Usa:** `rolesService.findByName`, `dataSource.transaction`, `audit.record`, `activation.queueActivation`
  - **Llama internamente a:** `assertEmailAvailable`, `assertUniversityCodeFormat`, `assertUniversityCodeAvailable`, `alcanceAdicional`, `invitationOutcome`
- **invitationOutcome** _(private async)_ `(jobId: string, email: string) → Promise<InvitationView>`
  > Espera brevemente al envío y lo describe para el administrador.
  - **Usa:** `accountMail.waitFor`, `accountMail.findJob`
- **assertUniversityCodeFormat** _(private)_ `(value: string | null | undefined, role: RolNombre) → string`
  > Código normalizado (mayúsculas, sin espacios) o error de campo si no sigue
  > el formato `PREFIJO-XXXXXXX` con el prefijo del rol.
  - **Errores:** 400
- **assertUniversityCodeAvailable** _(private async)_ `(code: string, exceptUserId?: string) → Promise<void>`
  > El código es único entre todas las cuentas.
  - **Errores:** 409 «Ese código universitario ya pertenece a otra cuenta.»
  - **Entidades:** User (findOne)
- **findAll** _(async)_ `(search?: string, role?: RolNombre, status?: EstadoDeCuenta) → Promise<PublicUser[]>`
  > Listado administrativo con busqueda por nombre, apellido o correo.
  - **Llama internamente a:** `consultaDeUsuarios`, `completarListado`
- **findPage** _(async)_ `(f: QueryUsersDto) → Promise<PaginaDeUsuarios>`
  > V7.1 §4.1: una página del listado. Filtra en SQL antes de paginar, así
  > que `total` es el del filtro y no el de la página. El orden termina en el
  > id para que dos cuentas iguales no salten de una página a otra.
  - **Llama internamente a:** `consultaDeUsuarios`, `completarListado`
- **consultaDeUsuarios** _(private)_ `(f: { search?: string; role?: RolNombre; status?: EstadoDeCuenta; surnames?: 'pending' })`
  > Búsqueda, rol, estado y apellidos por separar, sin orden ni página.
  - **Entidades:** User (createQueryBuilder)
- **completarListado** _(private async)_ `(result: PublicUser[]) → Promise<PublicUser[]>`
  > Semestres de los docentes y estado de la invitación, en lote.
  - **Llama internamente a:** `agregarSemestresDocentes`, `agregarEstadoDeInvitacion`
- **agregarSemestresDocentes** _(private async)_ `(result: PublicUser[]) → Promise<void>`
  > Los semestres habilitados se resuelven en lote (sin consultas dentro del bucle).
  - **Llama internamente a:** `getSemestersForTeachers`
- **agregarEstadoDeInvitacion** _(private async)_ `(result: PublicUser[]) → Promise<void>`
  > Para las cuentas sin activar, en qué quedó su invitación: es lo que el
  > administrador necesita saber cuando alguien dice «no me llegó».
  - **Usa:** `accountMail.latestFor`
  - **Llama internamente a:** `activationExpiries`
- **activationExpiries** _(private async)_ `(userIds: string[]) → Promise<Map<string, Date>>`
  > V3.2 §8.6: vencimiento del último enlace de activación de cada cuenta
  > (una sola consulta para todo el listado).
  - **SQL sobre:** `account_tokens`
- **findOne** _(async)_ `(id: string) → Promise<PublicUser>`
  - **Llama internamente a:** `findEntityOrFail`
- **findAuthContext** _(async)_ `(id: string) → Promise<AuthContext | null>`
  > Rol y estado actuales, leidos en cada peticion autenticada.
  > Devuelve null si el usuario ya no existe.
  - **Entidades:** User (findOne)
- **cambiarRol** _(private async)_ `(user: User, nuevo: RolNombre | undefined) → Promise<void>`
  - **Entidades:** TeacherSemesterAccess (delete)
  - **Usa:** `rolesService.findByName`
- **ajustarCodigo** _(private async)_ `(user: User, pedido: string | undefined, rol: RolNombre) → Promise<void>`
  > El código se puede corregir, nunca dejar vacío, y debe llevar el prefijo
  > del rol: si el rol cambia, el código anterior deja de servir.
  - **Llama internamente a:** `assertUniversityCodeFormat`, `assertUniversityCodeAvailable`
- **ajustarSemestreYAlcance** _(private)_ `(user: User, params: UpdateUserParams, rol: RolNombre) → void`
  > Semestre (solo y obligatorio en los roles que lo cursan) y arrastre o repetición (solo estudiantes).
  - **Errores:** 400 «Indique el semestre.»
  - **Llama internamente a:** `alcanceAdicional`
- **sincronizarPerfil** _(private async)_ `(saved: User) → Promise<void>`
  > El perfil del estudiante guarda una copia de su semestre y su código.
  - **Usa:** `dataSource.getRepository`
- **update** _(async)_ `(id: string, params: UpdateUserParams, actorUserId?: string) → Promise<PublicUser>`
  - **Entidades:** User (save)
  - **Auditoría:** `INSTITUTIONAL_DATA_CHANGED`
  - **Usa:** `audit.record`
  - **Llama internamente a:** `findEntityOrFail`, `assertEmailAvailable`, `cambiarRol`, `ajustarCodigo`, `ajustarSemestreYAlcance`, `sincronizarPerfil`
- **setStatus** _(async)_ `(id: string, status: UserStatus, actorUserId: string | null) → Promise<PublicUser>`
  > Cambia el estado de una cuenta (§9.3).
  >
  > Retirar el acceso revoca las sesiones abiertas: si no, el usuario
  > suspendido seguiria operando hasta que caducara su JWT, que es
  > exactamente lo que la suspension pretende impedir.
  >
  > Reactivar una cuenta que nunca se activo la devuelve a
  > PENDING_ACTIVATION, no a ACTIVE: su titular aun no fijo contrasena.
  - **Errores:** 400 «La cuenta aún no fue activada por su titular. Reenvíe el enlace de activación.»
  - **Entidades:** User (save)
  - **Auditoría:** `USER_STATUS_CHANGED`
  - **Usa:** `sessions.revokeAllForUser`, `accountTokens.revokeAll`, `audit.record`
  - **Llama internamente a:** `findEntityOrFail`
- **resendActivation** _(async)_ `(id: string, actorUserId: string | null) → Promise<{ message: string; invitation: InvitationView }>`
  > Reenvía la invitación de una cuenta provisionada.
  >
  > Lo usa el administrador cuando el correo original no llegó. Respeta la
  > misma espera y el mismo tope diario que el reenvío público: si no, el
  > botón del administrador sería la vía para inundar un buzón —y para que
  > Outlook marque a Afinia como spam—. Al administrador sí se le dice cuánto
  > falta: él ya sabe que la cuenta existe.
  - **Errores:** 400 «Esta cuenta ya está activada.» · Http
  - **Auditoría:** `ACTIVATION_REQUESTED`
  - **Usa:** `accountMail.check`, `activation.queueActivation`, `audit.record`
  - **Llama internamente a:** `findEntityOrFail`, `invitationOutcome`
- **deactivate** _(async)_ `(id: string, actorId: string) → Promise<PublicUser>`
  > Da de baja una cuenta (§85).
  >
  > §85 lo dice sin rodeos: *preferir `status = INACTIVE` sobre hard delete*.
  > La razon se ve mirando la base: de `student_profiles` cuelgan veintiocho
  > tablas en cascada —afinidad, proyectos, evidencias, contribuciones, puntos,
  > equipos—. Borrar una cuenta no es quitar a alguien de una lista: es destruir
  > su historial academico completo, y ademas el de los proyectos en los que
  > colaboro con otros.
  >
  > Dar de baja cierra el acceso, que es lo que se persigue el 99 % de las
  > veces, y deja la historia intacta.
  - **Errores:** 404 «Usuario no encontrado: …»
  - **Entidades:** User (findOne, save)
  - **Auditoría:** `USER_STATUS_CHANGED`
  - **Usa:** `sessions.revokeAllForUser`, `audit.record`
- **remove** _(async)_ `(id: string, actorId: string) → Promise<void>`
  > Borra una cuenta de verdad (§85).
  >
  > Solo para cuentas sin historial: §85 lo reserva a *datos de prueba o
  > cuentas sin historial bajo reglas controladas*. Si la cuenta tiene perfil
  > estudiantil, se niega y explica que lo que corresponde es darla de baja.
  >
  > No se comprueba «tiene historial» contando filas por todas las tablas: la
  > existencia del perfil es la condicion suficiente, porque es de el de donde
  > cuelga todo lo demas.
  - **Errores:** 404 «Usuario no encontrado: …» · 409
  - **Entidades:** User (findOne, delete) · StudentProfile (exists)
  - **Auditoría:** `USER_STATUS_CHANGED`
  - **Usa:** `sessions.revokeAllForUser`, `audit.record`
- **findByEmailWithPassword** `(email: string) → Promise<User | null>`
  - **Entidades:** User (findOne)
- **getTeacherSemesters** _(async)_ `(teacherId: string) → Promise<number[]>`
  > Semestres que un docente tiene habilitados, ordenados.
  - **Entidades:** TeacherSemesterAccess (find)
- **getSemestersForTeachers** _(async)_ `(teacherIds: string[]) → Promise<Map<string, number[]>>`
  > Igual que el anterior, en lote, para no consultar dentro de un bucle.
  - **Entidades:** TeacherSemesterAccess (find)
- **alcanceAdicional** _(private)_ `(semestres: number[] | undefined, actual: number | null | undefined) → number[]`
  > Semestres de arrastre normalizados: sin repetidos, ordenados y sin el
  > semestre actual, que ya cuenta por sí mismo.
- **setTeacherSemesters** _(async)_ `(teacherId: string, semesters: number[], grantedById: string) → Promise<number[]>`
  > Reemplaza el conjunto completo de semestres habilitados de un docente.
  - **Errores:** 400 «Los semestres habilitados solo aplican a usuarios con rol docente.»
  - **Entidades:** TeacherSemesterAccess (delete, save)
  - **Llama internamente a:** `findEntityOrFail`
- **findEntityOrFail** _(private async)_ `(id: string) → Promise<User>`
  - **Errores:** 404 «Usuario no encontrado: …»
  - **Entidades:** User (findOne)
- **assertEmailAvailable** _(private async)_ `(email: string) → Promise<void>`
  - **Errores:** 409 «El correo ya está registrado.»
  - **Entidades:** User (findOne)

## Módulo `roles`

Módulo Nest `api/src/roles/roles.module.ts`:

| | |
|---|---|
| Importa | `TypeOrmModule.forFeature([Role])` |
| Controladores | `RolesController` |
| Proveedores | `RolesService` |
| Exporta | `RolesService` |

### `api/src/roles/roles.service.ts`

#### clase @Injectable `RolesService`

- **constructor** `inyecta: rolesRepository ← @InjectRepository(Role)`
- **findAll** `() → Promise<Role[]>`
  - **Entidades:** Role (find)
- **findByName** _(async)_ `(name: RolNombre) → Promise<Role>`
  - **Errores:** 404 «Rol no encontrado: …»
  - **Entidades:** Role (findOne)

## Módulo `imports`

Módulo Nest `api/src/imports/imports.module.ts`:

| | |
|---|---|
| Importa | `TypeOrmModule.forFeature([ImportBatch, ImportBatchRow, User, StudentProfile, Role, TeacherSemesterAccess]), MulterModule.register({ storage: memoryStorage() }), IdentityModule,` |
| Controladores | `ImportsController` |
| Proveedores | `ImportsService, TeacherImportService` |
| Exporta | `ImportsService, TeacherImportService` |

### `api/src/imports/csv.parser.ts`

#### interfaz `ParsedCsv`

Lector de CSV (especificación §10).

Se implementa aquí en lugar de añadir una dependencia porque el formato que
hace falta es acotado y conocido: cabecera, comillas dobles con escape
duplicado, y separador coma o punto y coma. Un lector propio de 60 líneas se
audita entero; una librería de propósito general, no.

#### función `columnasDeApellido`

V5-05 (A03): la plantilla nueva trae `first_surname` y `second_surname`; la
anterior, `last_name`. Con la nueva se compone `last_name` (el apellido
completo que valida y muestra el padrón) y se conservan los dos apellidos.
Con la anterior no se toca nada: no hay desplazamiento de columnas porque
cada valor se lee por su nombre de cabecera.

Firma: `(parsed: ParsedCsv) → void`

#### función `columnasProblema`

V3.2 §7.6: una fila con distinta cantidad de columnas que la cabecera no se
interpreta. Si se rellenara por posición, el correo terminaría en el
apellido y la fila parecería válida.

Firma: `(row: { columns?: number }, esperadas: number) → string | null`

#### función `codificacionProblema`

V3.2 §7.6: un archivo que no es UTF-8 llega con caracteres de reemplazo.

Firma: `(content: string) → string | null`

#### función `detectDelimiter` (interna)

Detecta el separador por la cabecera: gana el que más columnas produzca.

Firma: `(headerLine: string) → string`

#### función `splitLine` (interna)

Divide una línea respetando comillas dobles y el escape `""`.

Firma: `(line: string, delimiter: string) → string[]`

#### función `normalizeHeader` (interna)

Normaliza un encabezado: minúsculas, sin acentos, con guion bajo.

Firma: `(raw: string) → string`

#### función `parseCsv`

Firma: `(content: string) → ParsedCsv`

### `api/src/imports/imports.service.ts`

#### constante `REQUIRED_HEADERS` (interna)

Columnas mínimas de la plantilla (§10).

Valor: `[ 'university_code', 'first_name', 'last_name', 'institutional_email', 'semester', ] as const`

#### interfaz `ContextoDeFilas` (interna)

Lo ya conocido al evaluar las filas: cuentas existentes y lo visto en el archivo.

#### función `leerFila` (interna)

Los valores de una fila, limpios.

Firma: `(values: Record<string, string>)`

#### clase @Injectable `ImportsService`

- **constructor** `inyecta: batches ← @InjectRepository(ImportBatch), rows ← @InjectRepository(ImportBatchRow), users ← @InjectRepository(User), profiles ← @InjectRepository(StudentProfile), roles ← @InjectRepository(Role), activation: ActivationService, audit: AuditService, config: ConfigService, dataSource: DataSource`
- **preview** _(async)_ `(adminUserId: string, file: { buffer: Buffer; originalname: string }) → Promise<{ batchId: string; counts: Record<string, number>; totalRows: number; rows: unknown[] }>`
  > Analiza el archivo y persiste el veredicto de cada fila **sin aplicar
  > nada** (§10).
  >
  > Que la previsualización se guarde en base de datos no es un capricho: lo
  > que se aplica después es exactamente lo que se mostró, no un segundo
  > análisis que podría diferir si los datos cambiaron entre medias.
  - **Errores:** 400 «IMPORT_ENCODING» · 400 · 400 «El archivo no contiene filas de datos.»
  - **Entidades:** ImportBatch (save) · ImportBatchRow (save)
  - **Llama internamente a:** `limpiarPrevisualizaciones`, `evaluateRows`, `countByStatus`
- **evaluateRows** _(private async)_ `(parsed: { lineNumber: number; values: Record<string, string>; columns?: number }[], columnasPlantilla: number) → Promise<EvaluatedRow[]>`
  > Decide qué es cada fila.
  >
  > La identificación es por `university_code` y, como control secundario, por
  > correo normalizado (§10.1). Si ambos apuntan a usuarios distintos la fila
  > es CONFLICT: resolverlo automáticamente podría fusionar dos personas.
  - **Entidades:** StudentProfile (find) · User (find)
  - **Llama internamente a:** `evaluarFila`
- **evaluarFila** _(private async)_ `(fila: FilaLeida, ctx: ContextoDeFilas) → Promise<EvaluatedRow>`
  > Una fila: inválida, en conflicto, nueva, con cambios o sin ellos.
  - **Llama internamente a:** `validateRow`, `conflictoDeIdentidad`, `cambiosDeFila`
- **conflictoDeIdentidad** _(private async)_ `(universityCode: string, byCodeMatch: StudentProfile | undefined, byEmailMatch: User | undefined, accountByCode: Map<string, string>) → Promise<string | null>`
  > El código y el correo, ¿apuntan a cuentas que no encajan? Devuelve el
  > motivo del conflicto, o null si no lo hay.
  - **Entidades:** StudentProfile (findOne)
- **cambiosDeFila** _(private async)_ `(d: DatosDeFila, userId: string, byCodeMatch: StudentProfile | undefined, byEmailMatch: User | undefined) → Promise<string[]>`
  > Qué cambiaría al aplicar la fila sobre la cuenta existente.
  - **Entidades:** User (findOne) · StudentProfile (findOne)
- **validateRow** _(private)_ `(input: { universityCode: string | null; email: string | null; firstName: string | null; lastName: string | null; semesterRaw: string; semester: number | null…) → string | null`
- **apply** _(async)_ `(adminUserId: string, batchId: string)`
  > Aplica una previsualización.
  >
  > Solo toca NEW y UPDATE. UNCHANGED, CONFLICT e INVALID se dejan como están:
  > reimportar el mismo archivo no vuelve a crear nada (§10.1), y una ausencia
  > en el archivo nuevo **no desactiva** a nadie (§10.3).
  - **Errores:** 404 «Lote de importación no encontrado.» · 400 «Este lote ya se aplicó.» · 400 «Este lote fue descartado. Vuelva a subir el archivo.» · 400 «No existe el rol de estudiante.»
  - **Entidades:** ImportBatch (findOne, update) · ImportBatchRow (find) · Role (findOne)
  - **Concurrencia:** transacción
  - **Auditoría:** `IMPORT_APPLIED`, `USER_PROVISIONED`
  - **Usa:** `dataSource.transaction`, `audit.record`, `activation.queueActivation`
  - **Llama internamente a:** `marcarFallido`, `resumen`
- **resumen** `(counts: Record<string, number>, insertados: number, actualizados: number)`
  > V3.2 §7.3: el resumen completo. Las filas con conflicto o inválidas no
  > bloquean a las demás: se informan para corregirlas en otro archivo.
- **marcarFallido** _(async)_ `(batchId: string, error: unknown)`
  > V3.2 §7.5: un lote que no se pudo aplicar queda con su motivo.
  - **Entidades:** ImportBatch (update)
- **limpiarPrevisualizaciones** _(async)_ `() → Promise<number>`
  > V3.2 §7.5: una previsualización es temporal. Las que nadie aplicó en
  > `IMPORT_PREVIEW_TTL_HOURS` (24 por omisión) se borran con sus filas, y
  > también las descartadas: no son historial.
- **discard** _(async)_ `(batchId: string)`
  > Descarta una previsualización sin aplicarla.
  - **Errores:** 404 «Lote de importación no encontrado.» · 400 «Este lote ya se aplicó: no puede descartarse.»
  - **Entidades:** ImportBatch (findOne, delete)
- **listBatches** _(async)_ `(limit = 20, kind?: 'students' | 'teachers')`
  - **Entidades:** ImportBatch (find)
  - **Llama internamente a:** `limpiarPrevisualizaciones`
- **getBatch** _(async)_ `(batchId: string)`
  - **Errores:** 404 «Lote de importación no encontrado.»
  - **Entidades:** ImportBatch (findOne) · ImportBatchRow (find)
- **countByStatus** _(private)_ `(rows: EvaluatedRow[]) → Record<string, number>`

### `api/src/imports/teacher-import.service.ts`

#### constante `TEACHER_IMPORT_HEADERS`

Columnas del padrón de docentes (V3 §7.1).

Valor: `[ 'university_code', 'first_name', 'last_name', 'institutional_email', 'authorized_semesters', ] as const`

#### constante `SEMESTRE_MAX` (interna)

Semestres que un docente puede tener habilitados (como en la pantalla de Usuarios).

Valor: `8`

#### función `parseAuthorizedSemesters`

Lee la celda de semestres autorizados. Acepta `1;5`, `1|5`, `1 5` o `1,5`
entre comillas. Vacía significa «ninguno todavía», que es válido: el docente
existe aunque aún no acompañe a ningún semestre.

Firma: `(raw: string | undefined) → number[] | string`

#### interfaz `ContextoDocentes` (interna)

Lo ya conocido al evaluar las filas: cuentas existentes y lo visto en el archivo.

#### función `conflictoDeDocente` (interna)

El código o el correo ya son de una cuenta que no encaja; null si no hay conflicto.

Firma: `(porCod: User | undefined, porMail: User | undefined, universityCode: string | null) → string | null`

#### clase @Injectable `TeacherImportService`

Importación del padrón de **docentes** (V3 §7.1).

Mismo circuito que el de estudiantes —previsualizar, aplicar, descartar,
idempotente— sobre las mismas tablas de lotes, distinguidas por `kind`. Lo
que cambia es el esquema: en lugar del semestre que cursa, los semestres que
el docente acompaña, que se convierten en su alcance (`teacher_semester_access`).

- **constructor** `inyecta: batches ← @InjectRepository(ImportBatch), rows ← @InjectRepository(ImportBatchRow), users ← @InjectRepository(User), roles ← @InjectRepository(Role), access ← @InjectRepository(TeacherSemesterAccess), activation: ActivationService, audit: AuditService, config: ConfigService, imports: ImportsService, dataSource: DataSource`
- **preview** _(async)_ `(adminUserId: string, file: { buffer: Buffer; originalname: string })`
  - **Errores:** 400 «IMPORT_ENCODING» · 400 · 400 «El archivo no contiene filas de datos.»
  - **Entidades:** ImportBatch (save) · ImportBatchRow (save)
  - **Usa:** `imports.limpiarPrevisualizaciones`
  - **Llama internamente a:** `evaluar`, `contar`
- **evaluar** _(private async)_ `(parsed: { lineNumber: number; values: Record<string, string>; columns?: number }[], columnasPlantilla: number) → Promise<FilaEvaluada[]>`
  - **Entidades:** User (find) · TeacherSemesterAccess (find)
  - **Llama internamente a:** `evaluarFila`
- **evaluarFila** _(private)_ `(fila: { lineNumber: number; values: Record<string, string>; columns?: number }, ctx: ContextoDocentes) → FilaEvaluada`
  > Una fila: inválida, en conflicto, nueva, con cambios o sin ellos.
  - **Llama internamente a:** `validar`
- **validar** _(private)_ `(i: { universityCode: string | null; email: string | null; firstName: string | null; lastName: string | null; dominios: string[]; }) → string | null`
- **apply** _(async)_ `(adminUserId: string, batchId: string)`
  > Aplica NEW y UPDATE de un lote de docentes. Idempotente.
  - **Errores:** 404 «Lote de importación de docentes no encontrado.» · 400 «Este lote ya se aplicó.» · 400 «Este lote fue descartado. Vuelva a subir el archivo.» · 400 «No existe el rol docente.»
  - **Entidades:** ImportBatch (findOne, update) · ImportBatchRow (find, update) · Role (findOne)
  - **Concurrencia:** transacción
  - **Auditoría:** `TEACHER_SCOPE_CHANGED`, `IMPORT_APPLIED`, `USER_PROVISIONED`
  - **Usa:** `dataSource.transaction`, `audit.record`, `imports.marcarFallido`, `activation.queueActivation`, `imports.resumen`
- **contar** _(private)_ `(filas: FilaEvaluada[]) → Record<string, number>`

## Módulo `access`

Módulo Nest `api/src/access/access.module.ts`:

| | |
|---|---|
| Importa | `TypeOrmModule.forFeature([TeacherSemesterAccess, StudentProfile, ApprovalPolicy, User])` |
| Controladores | `ApprovalPoliciesController` |
| Proveedores | `TeacherScopeService, ApprovalPoliciesService` |
| Exporta | `TeacherScopeService, ApprovalPoliciesService` |

### `api/src/access/approval-policies.service.ts`

#### constante `MODULOS_CON_EXCEPCION`

Módulos en los que Dirección puede conceder una excepción hoy (§9.2).

Valor: `['RESOURCE', 'GAMIFICATION']`

#### tipo `EstadoDeAutonomia`

V7.1 §4.1: el listado de excepciones se filtra por un único estado.

#### constante `ESTADOS_DE_AUTONOMIA`

Valor: `['active', 'revoked', 'all']`

#### clase @Injectable `ApprovalPoliciesService`

Autonomía docente (V5 §9.2): REQUIRE_REVIEW por defecto y excepciones que
concede Dirección, por docente y por módulo.

- Solo Dirección concede y revoca: Administración ve, pero no es autoridad
  académica (§10.2).
- Solo para docentes. La sociedad científica no hereda excepciones (E08).
- `ACTIVITY` queda en revisión obligatoria hasta la decisión institucional
  (ND-03): la API la rechaza aunque el esquema la admita.
- Revocar cierra la excepción para lo que venga; lo publicado u otorgado
  con ella se conserva y sigue apuntando a la fila (E03).

- **constructor** `inyecta: policies ← @InjectRepository(ApprovalPolicy), users ← @InjectRepository(User), audit: AuditService`
- **vigente** _(async)_ `(user: AuthenticatedUser | undefined, module: ApprovalModule, manager?: EntityManager) → Promise<ApprovalPolicy | null>`
  > La excepción vigente del usuario para el módulo, o null (REQUIRE_REVIEW).
- **mias** _(async)_ `(user: AuthenticatedUser)`
  > Lo que el docente puede hacer sin revisión, para que la interfaz lo diga.
  - **Entidades:** ApprovalPolicy (find)
- **docentes** _(async)_ `(user: AuthenticatedUser)`
  > Docentes con cuenta activa y sus semestres, para elegir a quién conceder.
  - **SQL sobre:** `teacher_semester_access`, `users`, `roles`
  - **Llama internamente a:** `assertPuedeVer`
- **list** _(async)_ `(user: AuthenticatedUser, estado: EstadoDeAutonomia = 'active')`
  > V7.1 §4.1: vigentes, revocadas o todas, filtradas aquí y no en la página.
  - **Entidades:** ApprovalPolicy (find)
  - **Llama internamente a:** `assertPuedeVer`, `vista`
- **grant** _(async)_ `(user: AuthenticatedUser, dto: { teacherUserId: string; module: string; justification: string })`
  - **Errores:** 400 «ACTIVITY_OVERRIDE_NOT_ENABLED» · 400 · 404 «Docente no encontrado.» · 400 «POLICY_TEACHER_ONLY» · 409 «… … ya publica … sin revisión.»
  - **Entidades:** User (findOne) · ApprovalPolicy (findOne, save)
  - **Auditoría:** `APPROVAL_POLICY_GRANTED`
  - **Usa:** `audit.record`
  - **Llama internamente a:** `assertDireccion`, `vista`
- **revoke** _(async)_ `(user: AuthenticatedUser, id: string, reason: string)`
  - **Errores:** 400 · 404 «Excepción no encontrada.» · 409 «Esa excepción ya estaba revocada.»
  - **Entidades:** ApprovalPolicy (findOne, save)
  - **Auditoría:** `APPROVAL_POLICY_REVOKED`
  - **Usa:** `audit.record`
  - **Llama internamente a:** `assertDireccion`, `vista`
- **historialDirecto** _(async)_ `(user: AuthenticatedUser, teacherUserId?: string)`
  > Historial de acciones directas (§9.3, §9.4): lo que un docente publicó u
  > otorgó con una excepción. Dirección lo ve sin tener que aprobarlo.
  - **SQL sobre:** `learning_resources`, `approval_policies`, `users`, `gamification_proposals`, `gamification_criteria`, `student_profiles`
  - **Llama internamente a:** `assertPuedeVer`
- **assertDireccion** _(private)_ `(user: AuthenticatedUser)`
  - **Errores:** 403 «Las excepciones de revisión las concede y revoca Dirección.»
- **assertPuedeVer** _(private)_ `(user: AuthenticatedUser)`
  - **Errores:** 403 «Su rol no consulta las excepciones de revisión.»
- **vista** _(private async)_ `(filas: (ApprovalPolicy & { teacher?: User })[])`
  - **Entidades:** User (find)

### `api/src/access/teacher-scope.service.ts`

#### función `effectiveSemesters`

Semestres que cuentan para el alcance docente de un estudiante (V3 §8.1): el
actual y los de arrastre o repetición.

Firma: `(profile: { semester: number | null; academicScopeSemesters?: number[] | null; }) → number[]`

#### función `inTeacherScope`

¿El estudiante entra en alguno de estos semestres habilitados?

Firma: `(profile: { semester: number | null; academicScopeSemesters?: number[] | null }, allowed: number[]) → boolean`

#### función `scopeSql`

La misma regla en SQL, para los listados: el semestre actual **o** uno de
arrastre está en el alcance. `param` es el nombre del parámetro con la lista
de semestres; el alias apunta a `student_profiles`.

Firma: `(alias: string, param = 'scope') → string`

#### clase @Injectable `TeacherScopeService`

Alcance de consulta del docente sobre perfiles de estudiantes (RF3 + privacidad
del Objetivo 2).

Un docente solo accede a los perfiles de los semestres que el administrador le
habilito. El director de carrera y el administrador ven la cohorte completa,
porque su funcion es justamente la vista agregada de la carrera.

Se centraliza aqui para que perfiles, afinidad y constancias apliquen
exactamente la misma regla.

- **constructor** `inyecta: access ← @InjectRepository(TeacherSemesterAccess), profiles ← @InjectRepository(StudentProfile)`
- **isUnrestricted** `(role: RolNombre) → boolean`
  > true cuando el rol ve la cohorte completa sin restriccion por semestre.
- **allowedSemesters** _(async)_ `(teacherId: string) → Promise<number[]>`
  > Semestres habilitados de un docente, ordenados.
  - **Entidades:** TeacherSemesterAccess (find)
- **allowedSemestersMany** _(async)_ `(teacherIds: string[]) → Promise<Map<string, number[]>>`
  > Semestres habilitados de varios docentes en una sola consulta.
  - **Entidades:** TeacherSemesterAccess (find)
- **scopeFor** _(async)_ `(user: AuthenticatedUser) → Promise<number[] | null>`
  > Semestres que el usuario puede consultar.
  > `null` significa "sin restriccion" (director y administrador).
  - **Llama internamente a:** `isUnrestricted`, `allowedSemesters`
- **assertCanAccessProfile** _(async)_ `(user: AuthenticatedUser, studentProfileId: string) → Promise<StudentProfile>`
  > Verifica que el usuario pueda consultar el perfil indicado y lo devuelve.
  > Un perfil sin semestre declarado no entra en el alcance de ningun docente:
  > no hay forma de ubicarlo en un semestre habilitado.
  - **Errores:** 404 «Perfil no encontrado.» · 403 «Su rol no puede consultar perfiles de estudiantes.» · 403 «No tiene semestres habilitados. Solicite al administrador que le asigne los semestres que debe acompañar.» · 403 «Este estudiante no pertenece a los semestres que tiene habilitados.»
  - **Entidades:** StudentProfile (findOne)
  - **Llama internamente a:** `isUnrestricted`, `allowedSemesters`

## Módulo `audit`

Módulo Nest `api/src/audit/audit.module.ts`:

| | |
|---|---|
| Importa | `TypeOrmModule.forFeature([AuditEvent])` |
| Controladores | `AuditController` |
| Proveedores | `AuditService` |
| Exporta | `AuditService` |

### `api/src/audit/audit-labels.ts`

#### tipo `AuditModule`

V3.2 §59 (C13) · Auditoría legible para una persona.

El registro guarda códigos estables (`ACTIVITY_APPROVED`, `user`) y
metadatos técnicos. Aquí se traducen a lo que la Administración necesita
leer: quién (actor), en qué módulo, qué acción, cuándo y con qué resultado.
El código sigue disponible para quien lo necesite, pero ya no es lo primero
que se ve.

#### constante `AUDIT_MODULE_LABEL`

#### constante `AUDIT_RESULT_LABEL`

Valor: `{ correcto: 'Correcto', rechazado: 'Rechazado', cancelado: 'Cancelado', moderado: 'Moderado', }`

#### constante `AUDIT_EVENT_LABEL`

Módulo, acción en español y resultado de cada tipo de evento.

#### constante `AUDIT_ENTITY_LABEL`

Lo que el evento afecta, en palabras.

#### constante `CAMPO` (interna)

Nombres de los datos de detalle más frecuentes.

#### función `auditDetail`

El detalle como pares legibles, sin volcar JSON.

Firma: `(metadata: Record<string, unknown> | null | undefined) → { campo: string; valor: string }[]`

#### función `eventTypesOf`

Tipos de evento de un módulo, para filtrar.

Firma: `(modulo: string) → string[]`

#### función `eventTypesWithResult`

Tipos de evento con un resultado dado.

Firma: `(resultado: string) → string[]`

### `api/src/audit/audit.service.ts`

#### constante `AuditEventType`

Verbos de auditoria (especificacion §70).

Se declaran como constantes para que el conjunto sea finito y consultable:
una cadena escrita a mano en cada llamada acaba produciendo variantes que
nadie puede filtrar despues.

#### constante `FORBIDDEN_KEYS` (interna)

Claves que nunca deben acabar en la bitacora (§70).

Valor: `new Set([ 'password', 'passwordhash', 'token', 'tokenhash', 'secret', 'accesstoken', 'refreshtoken', 'authorization', ])`

#### clase @Injectable `AuditService`

- **constructor** `inyecta: events ← @InjectRepository(AuditEvent)`
- **record** _(async)_ `(input: AuditInput, manager?: EntityManager) → Promise<void>`
  > Registra un evento.
  >
  > Nunca lanza: una bitacora rota no puede tumbar la operacion que intentaba
  > describir. Si falla, deja constancia en el log de aplicacion.
  >
  > `manager` permite escribir dentro de la transaccion de quien llama, para
  > que el evento y el hecho que describe se confirmen o se deshagan juntos.
  - **Llama internamente a:** `sanitize`
- **list** _(async)_ `(params: { entityType?: string; entityId?: string; actorUserId?: string; eventType?: string; limit?: number; })`
  > Consulta de auditoria para el administrador.
- **listHuman** _(async)_ `(params: { modulo?: string; eventType?: string; actor?: string; desde?: string; hasta?: string; resultado?: string; limit?: number; offset?: number; })`
  > V3.2 §59 (C13): la auditoría para una persona. Actor, módulo, acción,
  > fecha y resultado, con filtros que funcionan y de a 10 (§6.1). El código
  > del evento sigue en la respuesta, pero no es lo que se muestra primero.
  - **Entidades:** AuditEvent (createQueryBuilder)
- **catalogoHumano** `()`
  > Módulos y acciones disponibles para los filtros de la pantalla.
- **sanitize** _(private)_ `(metadata: Record<string, unknown>) → Record<string, unknown>`
  > Retira del metadata cualquier clave sensible y recorta los valores largos.
  > Es una red de seguridad: el llamante no deberia enviarlas, pero un
  > descuido no debe convertirse en un secreto persistido.
  - **Llama internamente a:** `sanitize`

## Módulo `mail`

Módulo Nest `api/src/mail/mail.module.ts`:

| | |
|---|---|
| Importa | `ConfigModule` |
| Controladores | `MailController` |
| Proveedores | `MailService, { provide: MAIL_PORT, useExisting: MailService }` |
| Exporta | `MAIL_PORT, MailService` |

### `api/src/mail/mail-capture.ts`

#### constante `CONSERVAR` (interna)

Cuántos correos se conservan. Los más viejos se borran.

Valor: `400`

#### clase `MailCapture`

Copia local de los correos, solo fuera de producción.

Sirve para dos cosas. En desarrollo, para ver exactamente qué recibiría el
estudiante —se puede abrir el `.html` en el navegador—. En las pruebas
automáticas, para leer el código de activación sin que el administrador lo
vea nunca: antes la API se lo devolvía al administrador para que las pruebas
pudieran activar cuentas, y eso es justo lo que no puede pasar.

Un archivo por correo, en lugar de uno que crece: así escribir nunca compite
con leer, y podar es borrar archivos.

- **constructor** `inyecta: dir: string`
- **write** _(async)_ `(registro: CapturedMail) → Promise<void>`
  - **Llama internamente a:** `podar`
- **podar** _(private async)_ `() → Promise<void>`

### `api/src/mail/mail-test.cli.ts`

> Prueba de correo desde la terminal.
> 
>   npm run mail:test -- tu.correo@dominio.com
> 
> Lee la misma configuración que la API (`.env`), se conecta al servidor de
> correo y envía un mensaje de prueba. No arranca la API ni toca la base de
> datos: sirve para comprobar las credenciales antes de nada, y si fallan,
> dice qué variable revisar.

#### función `main` (interna)

Firma: `() → Promise<void>`

### `api/src/mail/mail.port.ts`

#### constante `MAIL_PORT`

Puerto de salida de correo (especificacion §101).

El dominio pide "envia esto"; no sabe si detras hay SMTP, un servicio
externo o la consola de desarrollo. Cambiar de proveedor no debe obligar a
tocar activacion, recuperacion ni importacion.

Valor: `Symbol('MAIL_PORT')`

#### tipo `MailKind`

`email_ownership` (V9): código para comprobar que un estudiante controla un
correo personal (el que usó en Credly, Coursera…). Por definición va a una
dirección no institucional: es la única excepción, además de `test`.

#### interfaz `MailDelivery`

Cómo salió un correo.

#### clase `RecipientRejectedError`

El destinatario no está permitido por la política de dominios.

- **constructor** `inyecta: recipient: string`

### `api/src/mail/mail.service.ts`

#### interfaz `MailStatus`

Estado del correo, tal como lo ve el administrador. Sin secretos.

#### función `maskEmail`

u•••@dominio: lo justo para reconocer la cuenta sin publicarla.

Firma: `(email: string) → string`

#### función `explainSmtpError`

Traduce un error de SMTP a algo que el administrador pueda corregir.

Los proveedores responden con códigos y textos en inglés que no dicen qué
variable tocar. Aquí se reconocen los casos que de verdad aparecen al
configurar un correo por primera vez.

Firma: `(error: unknown, settings?: MailSettings) → string`

#### función `explainBrevoError`

Traduce una respuesta de Brevo a algo que el administrador pueda corregir.

Firma: `(status: number, cuerpo: string) → string`

- **SQL sobre:** `debe`

#### clase @Injectable `MailService`

Salida de correo de Afinia.

Decide el transporte, impone la regla de que solo se escribe a direcciones
institucionales, guarda una copia local fuera de producción y traduce los
errores del proveedor. Quien llama solo dice qué enviar.

- **constructor** `inyecta: config: ConfigService`
- **onModuleInit** `() → void`
  - **Llama internamente a:** `prepare`, `verify`
- **prepare** `() → boolean`
  > Prepara el transporte SMTP sin conectar todavía.
  >
  > Devuelve false si la configuración tiene errores. Separado de
  > `onModuleInit` para que la prueba desde la terminal pueda preparar y
  > comprobar en ese orden, sin una comprobación doble.
  - **Llama internamente a:** `buildTransport`
- **onApplicationShutdown** `() → void`
- **buildTransport** _(private)_ `() → Transporter`
- **verify** _(async)_ `() → Promise<boolean>`
  > Comprueba conexión y credenciales contra el servidor.
  - **Usa:** `transporter.verify`
  - **Llama internamente a:** `verifyBrevo`, `fromHeader`
- **fromHeader** _(private)_ `() → string`
- **isAllowedRecipient** `(to: string) → boolean`
  > ¿Puede este destinatario recibir correo de Afinia?
- **send** _(async)_ `(message: MailMessage) → Promise<MailDelivery>`
  - **Usa:** `transporter.sendMail`
  - **Llama internamente a:** `isAllowedRecipient`, `sendBrevo`, `fromHeader`
- **verifyBrevo** _(private async)_ `() → Promise<boolean>`
  > Confirma que Brevo acepta la llave, sin enviar ningún correo.
  - **Llama internamente a:** `fromHeader`
- **sendBrevo** _(private async)_ `(message: MailMessage, brevo: { apiKey: string; apiUrl: string }) → Promise<MailDelivery>`
  > Envío por la API HTTPS de Brevo. Mismos encabezados y copia local que por SMTP.
- **sendTest** _(async)_ `(to: string) → Promise<MailDelivery>`
  > Envía el correo de prueba de configuración.
  - **Llama internamente a:** `fromHeader`, `send`
- **status** `() → MailStatus`
  - **Llama internamente a:** `fromHeader`

### `api/src/mail/mail.settings.ts`

#### función `elegirTransporte` (interna)

El transporte elegido (o deducido en modo «auto»).

Firma: `(get: Leer, problems: string[], warnings: string[]) → MailSettings['transport']`

#### función `leerRemitente` (interna)

El remitente: nombre y dirección, aceptando «Nombre <dir>» y, si falta, la cuenta SMTP.

Firma: `(get: Leer) → { name: string; address: string }`

#### función `revisarRemitente` (interna)

Un remitente que el proveedor acepte, y el aviso de Gmail/Outlook si no coincide con la cuenta.

Firma: `(transport: MailSettings['transport'], fromAddress: string, get: Leer, problems: string[], warnings: string[]) → void`

- **SQL sobre:** `debe`

#### función `leerPuerto` (interna)

Puerto y modo seguro, con los avisos de las combinaciones que suelen colgarse.

Firma: `(get: Leer, problems: string[], warnings: string[]) → { port: number; secure: boolean }`

#### función `leerAutenticacion` (interna)

La autenticación SMTP: login (con contraseña de aplicación), oauth2 o ninguna.

Firma: `(config: ConfigService, get: Leer, host: string, problems: string[]) → SmtpAuth`

#### función `leerSmtp` (interna)

La configuración SMTP completa (solo si el transporte es SMTP y hay servidor).

Firma: `(config: ConfigService, get: Leer, problems: string[], warnings: string[]) → SmtpSettings`

#### función `readMailSettings`

Lee la configuración de correo del entorno y la valida.

Todo lo que se pueda deducir se deduce —el modo seguro por el puerto, el
remitente por el usuario— y lo que esté mal se explica con la variable que
hay que tocar. El objetivo es que poner cuatro variables baste para que el
correo sea real, y que si falla diga exactamente por qué.

Firma: `(config: ConfigService) → MailSettings`

#### función `isLocalCatcher`

¿Es un servidor local de pruebas, que no entrega a buzones reales?

Firma: `(settings: MailSettings) → boolean`

### `api/src/mail/templates.ts`

#### constante `BORDO` (interna)

Plantillas de los correos de cuenta.

Están escritas para el cliente más exigente del entorno: el Outlook de
escritorio que usan las cuentas institucionales, que dibuja el HTML con el
motor de Word. De ahí las tablas en lugar de `div`, los estilos en línea,
el botón hecho con una celda de color y la ausencia de degradados y de
imágenes —que además suelen llegar bloqueadas y suben la puntuación de spam—.

Cada correo va también en texto plano con el mismo contenido. No es un
detalle: un mensaje solo en HTML puntúa peor en los filtros, y hay clientes
que muestran el texto.

Valor: `'#7a1424'`

#### función `esc` (interna)

Firma: `(valor: string) → string`

#### función `codigoLegible` (interna)

482913 → 482 913, más fácil de leer y de dictar.

Firma: `(code: string) → string`

#### función `formatearFecha`

Firma: `(fecha: Date, zona: string) → string`

#### función `duracion` (interna)

Firma: `(horas: number) → string`

#### función `envolver` (interna)

Firma: `({ preheader, titulo, cuerpo }: Envoltorio) → string`

#### función `boton` (interna)

Firma: `(url: string, texto: string) → string`

#### función `cajaCodigo` (interna)

Firma: `(code: string) → string`

#### función `enlaceDeRespaldo` (interna)

Firma: `(url: string) → string`

#### función `activationMail`

Firma: `(p: CuentaParams) → RenderedMail`

#### función `passwordResetMail`

Firma: `(p: CuentaParams) → RenderedMail`

#### función `testMail`

Firma: `(p: PruebaParams) → RenderedMail`

#### función `emailOwnershipMail`

Código para comprobar que el estudiante controla un correo personal. Con
ese correo recibió insignias (Credly, por ejemplo) y Afinia necesita saber
que es suyo para reconocerlo como destinatario.

Firma: `(p: PropiedadCorreoParams) → RenderedMail`

## Módulo `storage`

Módulo Nest `api/src/storage/storage.module.ts`:

| | |
|---|---|
| Importa | `MulterModule.register({ storage: memoryStorage() }), TypeOrmModule.forFeature([ ProjectEvidence, ExternalCertificate, Project, ProjectMember, StudentProfile, StoredFileRecord, ExternalOpportunityValidationReference, ValidationRecord, ]), AccessModule,` |
| Controladores | `UploadsController, FilesController` |
| Proveedores | `LocalStorageDriver, FileAccessService, UploadsService, OrphanFilesService, { provide: STORAGE_PORT, useFactory: storageDriverFactory, inject: [ConfigService, LocalStorageDriver] },` |
| Exporta | `STORAGE_PORT, UploadsService` |

### `api/src/storage/file-access.service.ts`

#### clase @Injectable `FileAccessService`

Autorización de descarga de archivos (especificación §27.1 y §83).

Antes los archivos se servían como estáticos: conocer la URL bastaba para
bajarse el certificado de cualquiera. Ahora toda descarga pasa por aquí y
responde la misma pregunta que responder ver la entidad que lo contiene.

  JWT → rol → propiedad / alcance / visibilidad → stream

- **constructor** `inyecta: evidences ← @InjectRepository(ProjectEvidence), certificates ← @InjectRepository(ExternalCertificate), projects ← @InjectRepository(Project), members ← @InjectRepository(ProjectMember), profiles ← @InjectRepository(StudentProfile), references ← @InjectRepository(ExternalOpportunityValidationReference), records ← @InjectRepository(ValidationRecord), teacherScope: TeacherScopeService`
- **authorize** _(async)_ `(user: AuthenticatedUser, key: string) → Promise<ResolvedFile>`
  > Determina si el usuario puede descargar el archivo y devuelve dónde está.
  >
  > Un archivo que no está referenciado por ninguna entidad es inalcanzable:
  > no se sirve aunque exista en disco. Así un archivo huérfano deja de ser
  > accesible en cuanto se borra su fila.
  - **Errores:** 404 «Archivo no encontrado.»
  - **Llama internamente a:** `sanitizeKey`, `deEvidencia`, `deCertificadoExterno`, `deMuestraDeOportunidad`, `deRecursoDeBiblioteca`, `deConstanciaEntregada`, `deImagenDeActividad`, `deImagenDeProyecto`
- **deEvidencia** _(private async)_ `(user: AuthenticatedUser, storageKey: string) → Promise<ResolvedFile | null>`
  > Evidencia: la ve quien alcanza el perfil (y el proyecto) del dueño.
  - **Entidades:** ProjectEvidence (findOne)
  - **Llama internamente a:** `assertCanReachProfile`
- **deCertificadoExterno** _(private async)_ `(user: AuthenticatedUser, storageKey: string) → Promise<ResolvedFile | null>`
  > Credencial externa del estudiante.
  - **Entidades:** ExternalCertificate (findOne) · ValidationRecord (exists)
  - **Llama internamente a:** `assertOwnerOrAdmin`
- **deMuestraDeOportunidad** _(private async)_ `(user: AuthenticatedUser, storageKey: string) → Promise<ResolvedFile | null>`
  > Certificado de ejemplo de una oportunidad externa.
- **deRecursoDeBiblioteca** _(private async)_ `(storageKey: string) → Promise<ResolvedFile | null>`
  > Imagen o material de un recurso de la Biblioteca.
  - **SQL sobre:** `learning_resources`, `stored_files`
- **deConstanciaEntregada** _(private async)_ `(user: AuthenticatedUser, storageKey: string) → Promise<ResolvedFile | null>`
  > Certificado institucional entregado.
  - **SQL sobre:** `internal_constancies`, `stored_files`, `student_profiles`
- **deImagenDeActividad** _(private async)_ `(user: AuthenticatedUser, storageKey: string) → Promise<ResolvedFile | null>`
  > Imagen de una actividad.
  - **SQL sobre:** `activities`, `stored_files`, `activity_images`, `activity_responsibles`
- **deImagenDeProyecto** _(private async)_ `(user: AuthenticatedUser, storageKey: string) → Promise<ResolvedFile | null>`
  > Imagen de muestra de un proyecto.
  - **SQL sobre:** `project_members`, `project_images`, `stored_files`, `projects`, `student_profiles`
  - **Usa:** `teacherScope.assertCanAccessProfile`
- **assertCanReachProfile** _(private async)_ `(user: AuthenticatedUser, ownerProfileId: string, projectId: string | null) → Promise<void>`
  > Quien puede alcanzar una evidencia: su dueño, un integrante aceptado del
  > proyecto, el administrador, o un docente con el proyecto visible y dentro
  > de su alcance académico.
  - **Errores:** 404 «Archivo no encontrado.»
  - **Llama internamente a:** `assertEstudiantePuedeVer`, `assertDocentePuedeVer`
- **assertEstudiantePuedeVer** _(private async)_ `(user: AuthenticatedUser, ownerProfileId: string, projectId: string | null) → Promise<void>`
  > Estudiante: el dueño o un integrante aceptado del proyecto.
  - **Errores:** 404 «Archivo no encontrado.»
  - **Entidades:** StudentProfile (findOne) · ProjectMember (findOne)
- **assertDocentePuedeVer** _(private async)_ `(user: AuthenticatedUser, ownerProfileId: string, projectId: string | null) → Promise<void>`
  > Docente: proyecto visible para docentes y estudiante dentro de su alcance.
  - **Errores:** 404 «Archivo no encontrado.» · 403 «El estudiante no pertenece a sus semestres habilitados.»
  - **Entidades:** Project (findOne) · StudentProfile (findOne)
  - **Usa:** `teacherScope.allowedSemesters`
- **assertOwnerOrAdmin** _(private async)_ `(user: AuthenticatedUser, ownerProfileId: string) → Promise<void>`
  - **Errores:** 404 «Archivo no encontrado.»
  - **Entidades:** StudentProfile (findOne)
- **sanitizeKey** _(private)_ `(key: string) → string`
  > Acepta solo un nombre de archivo plano. Cualquier separador o recorrido de
  > rutas se rechaza antes de tocar el disco.
  - **Errores:** 404 «Archivo no encontrado.»

### `api/src/storage/file-signature.ts`

#### tipo `DetectedMime`

Detección del tipo real de un archivo por su firma (especificacion §27.3).

El `Content-Type` de una subida lo escribe el cliente, así que no es un dato
sobre el archivo: es una afirmación de quien lo envía. Un ejecutable
declarado como `application/pdf` pasaría cualquier filtro que se base en esa
cabecera.

Se resuelve leyendo los primeros bytes. Son cuatro formatos y unas pocas
líneas, así que se escribe aquí en lugar de traer una dependencia: una
comprobación de seguridad que se puede leer entera en un minuto vale más que
una que hay que creerse a ciegas.

#### constante `ACCEPTED_MIME_TYPES`

Tipos que el sistema acepta (§27.3, más WEBP que ya se admitía).

Valor: `[ 'application/pdf', 'image/png', 'image/jpeg', 'image/webp', ]`

#### constante `HUMAN_ACCEPTED`

Valor: `'PDF, PNG, JPG o WEBP'`

#### función `detectMimeType`

Devuelve el tipo real del archivo, o `null` si no es ninguno de los
aceptados.

Deliberadamente no intenta reconocer nada más: saber que algo es un ZIP no
sirve de nada aquí, y una lista larga solo añade superficie.

Firma: `(buffer: Buffer) → DetectedMime | null`

#### función `mimeMatches`

Comprueba que el tipo declarado y el real sean el mismo.

Que coincidan no prueba que el archivo sea inofensivo, pero que **no**
coincidan es motivo suficiente para rechazarlo: un archivo que miente sobre
lo que es no tiene ningún motivo legítimo para hacerlo.

Firma: `(declared: string, detected: DetectedMime) → boolean`

### `api/src/storage/local-storage.driver.ts`

#### clase @Injectable `LocalStorageDriver`

Driver de disco local. Es el que permite que el sistema funcione completo sin
depender de ningun servicio externo.

- **constructor** `inyecta: config: ConfigService`
- **onModuleInit** _(async)_ `() → Promise<void>`
- **save** _(async)_ `(file: { buffer: Buffer; originalName: string; mimeType: string; size: number; }) → Promise<StoredFile>`
- **read** _(async)_ `(storageKey: string) → Promise<Buffer | null>`
- **stream** _(async)_ `(storageKey: string) → Promise<Readable | null>`
- **remove** _(async)_ `(fileUrl: string) → Promise<void>`

### `api/src/storage/orphan-files.service.ts`

#### clase @Injectable `OrphanFilesService`

Limpieza de archivos huérfanos (§136).

Subir un archivo y adjuntarlo son dos pasos. Quien abandona el formulario
entre uno y otro deja el archivo escrito en disco y su fila en
`stored_files`, sin que nada lo vuelva a nombrar nunca. No es un fallo
visible —nadie ve un error—, pero acumula: cada intento descartado de subir
una constancia se queda ahí para siempre.

Huérfano es el archivo que no menciona ningún certificado ni ninguna
evidencia, y que tampoco es el original del que otro archivo se declaró
duplicado (§28): borrar ese original dejaría a su duplicado apuntando a algo
que ya no existe, y con él la única razón por la que el sistema sabe que no
debe contarlos dos veces.

El periodo de gracia es lo que separa «abandonado» de «todavía en curso».
Sin él, esto sería una carrera contra el usuario que está llenando el
formulario. Con veinticuatro horas por omisión no hay carrera posible: el
adjuntar ocurre segundos después de subir.

Primero se borra el archivo y después su fila. Al revés, una caída entre
ambos pasos dejaría un archivo que nadie puede volver a encontrar para
borrarlo. En este orden, una caída deja una fila cuyo archivo ya no está, y
la vuelta siguiente la recoge y termina el trabajo.

- **constructor** `inyecta: archivos ← @InjectRepository(StoredFileRecord), storage ← @Inject(STORAGE_PORT), config: ConfigService`
- **onModuleInit** `() → void`
  - **Llama internamente a:** `agendar`
- **onApplicationShutdown** `() → void`
- **limpiarTanda** _(async)_ `() → Promise<number>`
  > Borra una tanda de huérfanos y devuelve cuántos quitó.
  >
  > Es público porque la suite de integración necesita provocar la limpieza
  > cuando le toca, en vez de esperar seis horas a que caiga la vuelta.
  - **Entidades:** StoredFileRecord (query, delete)
  - **SQL sobre:** `stored_files`, `external_certificates`, `project_evidences`, `external_opportunity_validation_references`, `activities`, `internal_constancies`, `learning_resources`, `activity_images`, `project_images`
  - **Usa:** `storage.remove`
- **agendar** _(private)_ `(ms: number) → void`
  - **Llama internamente a:** `vuelta`
- **vuelta** _(private async)_ `() → Promise<void>`
  - **Llama internamente a:** `limpiarTanda`, `agendar`
- **num** _(private)_ `(config: ConfigService, key: string, porOmision: number) → number`

### `api/src/storage/r2-storage.driver.ts`

#### tipo `R2Client`

Cliente mínimo que usa el driver; permite probarlo sin red.

#### función `readR2Settings`

Variables que `STORAGE_DRIVER=r2` necesita. `R2_ENDPOINT` sustituye a la cuenta.

Firma: `(config: Pick<ConfigService, 'get'>) → { settings: R2Settings; missing: string[] }`

#### clase `R2StorageDriver`

Driver de Cloudflare R2, por su API compatible con S3.

El bucket es privado: nadie llega a él directamente. La descarga sigue
pasando por FilesController, así que los permisos son los mismos que con el
disco local (§83).

- **constructor** `inyecta: settings: R2Settings, client: R2Client`
- **save** _(async)_ `(file: { buffer: Buffer; originalName: string; mimeType: string; size: number }) → Promise<StoredFile>`
  - **Usa:** `client.send`
- **read** _(async)_ `(storageKey: string) → Promise<Buffer | null>`
  - **Llama internamente a:** `body`
- **stream** _(async)_ `(storageKey: string) → Promise<Readable | null>`
  - **Llama internamente a:** `body`
- **remove** _(async)_ `(fileUrl: string) → Promise<void>`
  - **Usa:** `client.send`
  - **Llama internamente a:** `clave`
- **body** _(private async)_ `(storageKey: string) → Promise<Readable | null>`
  - **Usa:** `client.send`
  - **Llama internamente a:** `clave`
- **clave** _(private)_ `(valor: string) → string | null`
  > Solo el nombre: basename descarta cualquier intento de recorrido de rutas.

### `api/src/storage/storage-driver.factory.ts`

#### constante `STORAGE_DRIVERS`

Drivers de almacenamiento disponibles (V3 RNF08: la configuración manda).

Valor: `['local', 'r2'] as const`

#### función `storageDriverFactory`

Elige el driver según `STORAGE_DRIVER`. Un valor desconocido o una
configuración incompleta detiene el arranque: ignorarlo en silencio guardaría
los archivos donde nadie espera.

Firma: `(config: Pick<ConfigService, 'get'>, local: T) → T | R2StorageDriver`

### `api/src/storage/storage-names.ts`

#### constante `FILES_ROUTE`

Prefijo publico bajo el que se sirven los archivos guardados.

Valor: `'/api/files'`

#### función `sinCaracteresDeControl` (interna)

Quita los caracteres de control ASCII y DEL, que no deben quedar en un nombre visible.

Firma: `(texto: string) → string`

#### constante `EXTENSION_BY_MIME` (interna)

Extension segura por tipo aceptado. Nunca se usa la del nombre original.

Valor: `{ 'application/pdf': '.pdf', 'image/png': '.png', 'image/jpeg': '.jpg', 'image/webp': '.webp', }`

#### función `extensionFor`

Firma: `(mimeType: string) → string`

#### función `safeDisplayName`

Nombre visible saneado: sin rutas ni caracteres de control.

Firma: `(name: string) → string`

### `api/src/storage/storage.port.ts`

> Puerto de almacenamiento de archivos.
> 
> El sistema guarda evidencias y certificados a traves de esta abstraccion, no
> contra un proveedor concreto. En desarrollo se resuelve con el disco local; un
> proveedor externo (por ejemplo Cloudinary) se agrega implementando esta misma
> interfaz, sin tocar los modulos que la consumen.

#### constante `STORAGE_PORT`

Valor: `Symbol('STORAGE_PORT')`

### `api/src/storage/uploads.service.ts`

#### constante `MAX_FILE_BYTES`

Tope por archivo (§27.3). Configurable, 10 MB por defecto.

Valor: `10 * 1024 * 1024`

#### clase @Injectable `UploadsService`

Registro de archivos subidos (§27.2, §28).

El archivo deja de ser una URL que el cliente pasea de un endpoint a otro y
pasa a ser una entidad con dueño. Adjuntarlo a una evidencia consiste en
nombrar su identificador, y solo quien lo subió puede hacerlo.

- **constructor** `inyecta: files ← @InjectRepository(StoredFileRecord), storage ← @Inject(STORAGE_PORT), audit: AuditService`
- **store** _(async)_ `(userId: string, file: { buffer: Buffer; originalname: string; mimetype: string; size: number }) → Promise<UploadedFileView>`
  > Valida, calcula la huella y guarda.
  >
  > El orden importa: primero se comprueba **qué es** el archivo de verdad y
  > solo después se escribe en disco. Al revés se estaría almacenando lo que
  > luego se rechaza.
  - **Errores:** 400 «El archivo está vacío.» · 400 «El archivo supera el máximo de … MB.» · 400 «El contenido del archivo no corresponde a ningún formato aceptado. Se admiten ….» · 400 «El archivo se declaró como … pero su contenido es ….»
  - **Entidades:** StoredFileRecord (findOne, save)
  - **Auditoría:** `FILE_UPLOADED`
  - **Usa:** `storage.save`, `audit.record`
  - **Llama internamente a:** `toView`
- **requireOwned** _(async)_ `(userId: string, storedFileId: string) → Promise<StoredFileRecord>`
  > Comprueba que el archivo exista y sea de quien dice adjuntarlo.
  >
  > Este es el punto que cierra el agujero anterior: antes se enviaba una
  > `fileUrl` cualquiera y nada verificaba su procedencia, de modo que se podía
  > adjuntar el archivo de otra persona a una evidencia propia y, como la
  > autorización de descarga se resuelve mirando de quién es la evidencia,
  > quedar autorizado para leerlo.
  - **Errores:** 404 «El archivo no existe o ya fue eliminado.» · 403 «Solo puede adjuntar archivos que usted haya subido.»
  - **Entidades:** StoredFileRecord (findOne)
- **findById** _(async)_ `(storedFileId: string) → Promise<StoredFileRecord | null>`
  - **Entidades:** StoredFileRecord (findOne)
- **remove** _(async)_ `(storedFileId: string) → Promise<void>`
  > Borra el registro y su archivo.
  >
  > Si otro registro comparte el mismo contenido se conserva el archivo en
  > disco: borrarlo dejaría al gemelo apuntando a nada.
  - **Entidades:** StoredFileRecord (findOne, count, delete)
  - **Usa:** `storage.remove`
- **toView** `(registro: StoredFileRecord) → UploadedFileView`

## Módulo `health`

## Módulo `help`

Módulo Nest `api/src/help/help.module.ts`:

| | |
|---|---|
| Importa |  |
| Controladores |  |
| Proveedores |  |
| Exporta |  |

### `api/src/help/help-video.ts`

#### interfaz `HelpVideo`

Video explicativo configurable del centro de ayuda (V2 §65, `HELP_VIDEO_URL`).

Solo enlaces `https`. Para YouTube se deriva la dirección de inserción
(`youtube-nocookie.com/embed/…`); para cualquier otro proveedor —Stream,
Drive, Vimeo— la pantalla muestra un enlace en lugar de insertarlo, porque
cada uno tiene su propia forma de permitirlo y no se adivina.

#### función `helpVideo`

Firma: `(raw: string | undefined | null) → HelpVideo | null`

## Módulo `database`

### `api/src/database/data-source.ts`

#### constante `AppDataSource`

### `api/src/database/migrations/1780171623169-InitialSchema.ts`

#### clase `InitialSchema1780171623169`

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780172000000-RenameRoleValues.ts`

#### clase `RenameRoleValues1780172000000`

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780175301816-AddImprovementAreas.ts`

#### clase `AddImprovementAreas1780175301816`

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780175882779-AddActivityFields.ts`

#### clase `AddActivityFields1780175882779`

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780176772925-RefactorProjects.ts`

#### clase `RefactorProjects1780176772925`

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780177516870-RefactorEvidenceTables.ts`

#### clase `RefactorEvidenceTables1780177516870`

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780200000000-Objective1AccessAndCatalogs.ts`

#### clase `Objective1AccessAndCatalogs1780200000000`

Objetivo 1 - Gestion de usuarios, roles y control de acceso.

 - teacher_semester_access: semestres habilitados por docente (RF3), relacion
   N:M normalizada entre users y semestre, con auditoria de quien la otorgo.
 - gamification_criteria: administracion persistente del criterio (RF4). No es
   consumida por ningun modulo en el 40%; queda lista para la fase posterior.
 - is_active en academic_areas y skills: estado de catalogo (RF4).

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780210000000-Objective4EvidenceAndConstancies.ts`

#### clase `Objective4EvidenceAndConstancies1780210000000`

Objetivo 4 - Participacion, evidencias y constancias.

 - project_evidences: la evidencia pasa a pertenecer al perfil del estudiante
   y puede asociarse a un proyecto, a una actividad o a un area academica,
   segun lo que respalde (RF11). Se agregan los metadatos del archivo subido.
   Las filas existentes heredan el perfil del creador de su proyecto, de modo
   que no se pierde ninguna evidencia ya registrada.
 - external_certificates: archivo adjunto, area academica y descripcion.
 - internal_constancies: una sola constancia por estudiante y actividad (RF12).

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `project_evidences`, `projects`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `project_evidences`

### `api/src/database/migrations/1780220000000-Rf4CategoriesAndRf5FreeInterests.ts`

#### clase `Rf4CategoriesAndRf5FreeInterests1780220000000`

Cierre de RF4 y RF5.

RF4 - Categorias de actividad administrables.
  Las categorias dejan de ser un enum fijo del codigo y pasan a ser un
  catalogo que el administrador gestiona, como ya ocurria con las areas
  academicas y las habilidades. La migracion crea el catalogo con las mismas
  14 categorias que existian en el enum, agrega activities.category_id y lo
  rellena a partir del valor anterior de cada actividad, de modo que
  NINGUNA actividad existente se pierde ni cambia de categoria.

RF5 - Intereses en texto libre.
  El documento distingue "intereses" de "areas de preferencia". Se agrega
  student_free_interests para los primeros. La tabla student_interests se
  conserva intacta (area academica + prioridad) y pasa a representar las
  areas de preferencia: se mantiene su nombre fisico por seguridad de datos y
  se documenta el cambio de significado en la entidad y en la API.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `activity_categories`, `activities`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `activities`, `activity_categories`

### `api/src/database/migrations/1780230000000-Objective5Portfolio.ts`

#### clase `Objective5Portfolio1780230000000`

Objetivo 5 - Portafolio de proyectos estudiantiles (RF13 a RF16).

 - projects.visibility: nivel de visibilidad que pide RF13 y del que depende
   la consulta docente de RF15. Las filas existentes quedan en 'profile', que
   es exactamente el comportamiento que ya tenian: aparecen en el perfil del
   estudiante y no se exponen mas alla de eso.
 - project_invitations: RF14 exige que el invitado acepte antes de quedar
   asociado. La pertenencia deja de insertarse directamente.
 - project_feedback: RF16, retroalimentacion academica basica del docente.

PRESERVACION: no se toca project_members. Los integrantes que ya existan se
conservan tal cual y se consideran pertenencias aceptadas heredadas de la
version anterior; no se fabrica historial de invitaciones para ellos.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780260000000-Objective6AffinityEngine.ts`

#### clase `Objective6AffinityEngine1780260000000`

Objetivo 6 - Motor de afinidad estudiantil (RF17, RN-14, RN-15).

El motor ya existia y calculaba puntajes. Lo que faltaba era lo que hace que
un motor de orientacion sea defendible:

 - affinity_weights: RN-14 exige "mecanismos de ponderacion definidos para el
   sistema". Estaban incrustados como constante en el codigo fuente, donde no
   eran ni visibles ni auditables. Ahora son filas, y la migracion las siembra
   con exactamente los mismos valores que ya usaba el motor, para que este
   cambio no altere ningun puntaje existente.

 - affinity_contributions: el desglose que explica cada puntaje. RN-15 dice
   que la afinidad es orientacion; una orientacion que no se puede explicar
   es una caja negra.

 - affinity_snapshots y sus items: RF17 pide "calcular, ACTUALIZAR y
   consultar". Sin historial, actualizar es solo sobrescribir.

PRESERVACION: no se toca affinity_results. Los resultados vigentes de cada
estudiante se conservan intactos; las tablas nuevas los acompanan, no los
reemplazan.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `affinity_weights`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780270000000-Objective7Recommendations.ts`

#### clase `Objective7Recommendations1780270000000`

Objetivo 7 - Recomendaciones academicas ligeras (RF18, RN-16).

 - recommendations: cada sugerencia que el sistema hace a un estudiante, con
   su motivo y su estado. El diagrama de clases del documento ya modela
   Recommendation con generate() y markAsViewed(); RN-16 agrega que el
   estudiante "conservara la decision sobre su utilizacion", y el estado
   (nueva, vista, guardada, descartada) es donde esa decision queda
   registrada.

 - student_profiles.peer_discoverable: si el estudiante acepta aparecer como
   posible companero de equipo en las recomendaciones de otros. Activo por
   defecto y desactivable por el propio estudiante. Es la forma concreta del
   visibilityLevel que el diagrama de clases pone en StudentProfile.

 - Categoria "recurso_de_apoyo" en el catalogo de RF4. RN-16 y la Tabla 2.27
   nombran los recursos de apoyo como elemento recomendable. Se publican como
   actividades con su enlace, igual que los cursos externos, que ya eran una
   categoria del catalogo desde el Objetivo 3.

PRESERVACION: ninguna tabla existente pierde datos. La columna nueva tiene
valor por defecto y la categoria se agrega sin tocar las existentes.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `activity_categories`
  - **Concurrencia:** ON CONFLICT (idempotente)
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `activity_categories`, `activities`

### `api/src/database/migrations/1780280000000-Batch1IdentityAndSecurity.ts`

#### clase `Batch1IdentityAndSecurity1780280000000`

BATCH 1 — Identidad y seguridad (especificacion §9 a §15, §70, §74).

Aporta lo que hace falta para retirar el registro publico:
  - cuatro estados de cuenta en lugar de dos;
  - tokens de activacion y de restablecimiento, guardados como hash;
  - sesiones revocables;
  - importacion de padron auditable e idempotente;
  - bitacora de auditoria.

No toca datos existentes salvo para reetiquetar el enum de estado, y ahi
conserva el valor de cada fila.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `users`

### `api/src/database/migrations/1780290000000-Batch2ProfileAndOnboarding.ts`

#### clase `Batch2ProfileAndOnboarding1780290000000`

BATCH 2 — Perfil y onboarding (especificacion §16 a §21, §44, §73.2, §73.7).

Tres cambios sobre datos existentes, los tres conservadores:

  1. `student_skills.level` pasa de una escala 1..5 a los tres niveles que
     fija §21.1. La conversion agrupa: 1–2 basico, 3 intermedio, 4–5
     avanzado. Ninguna fila se pierde.
  2. `student_interests` gana su origen; todo lo que ya existia se marca
     `manual`, que es literalmente lo que fue: el estudiante lo eligio del
     catalogo porque el cuestionario aun no existia.
  3. La ponderacion de `improvement_area` baja a 0 (§20). Las areas de
     mejora dejan de sumar afinidad y pasan a servir solo para
     recomendaciones y objetivos personales.

El resto son columnas y tablas nuevas.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `affinity_weights`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `affinity_weights`

### `api/src/database/migrations/1780300000000-Batch3StorageAndValidation.ts`

#### clase `Batch3StorageAndValidation1780300000000`

BATCH 3 — Storage y validación (especificacion §26 a §31, §73.5, §76).

Dos tablas nuevas y una columna en cada tabla que puede llevar archivo.
Nada se reescribe: las columnas `file_url`, `file_name`, `mime_type` y
`file_size` que ya existían se conservan y se siguen rellenando, de modo que
las evidencias y los certificados anteriores siguen funcionando igual.

Lo que sí cambia es de dónde viene la autoridad: a partir de ahora el
archivo es una fila de `stored_files` con dueño y huella, y adjuntarlo exige
ser ese dueño.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780310000000-Batch4Activities.ts`

#### clase `Batch4Activities1780310000000`

BATCH 4 — Actividades (especificacion §22 a §24, §55, §73.3).

Tres cosas:

  1. La actividad declara lo que §22 exige y aún no tenía: ventana de
     fechas, alcance por semestre, modo de inscripción, requisitos y
     responsable.
  2. `activity_skills`: qué habilidades trabaja cada actividad.
  3. Dos ponderaciones bajan a 0 para cumplir §23 y §55. Interés e
     inscripción dejan de sumar afinidad —son intención, no experiencia— y
     la constancia interna deja de duplicar lo que la participación
     confirmada ya aportó.

Los datos existentes se conservan: `responsible_user_id` se rellena con el
creador de cada actividad, que es quien venía respondiendo por ella.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `activities`, `affinity_weights`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `affinity_weights`

### `api/src/database/migrations/1780320000000-Batch5Projects.ts`

#### clase `Batch5Projects1780320000000`

BATCH 5 — Proyectos (especificacion §32 a §41, §73.4).

Tres tablas nuevas y dos columnas en cada extremo de la membresia.

Nada se reescribe. Hay una sola decision sobre datos existentes: las
membresias ya aceptadas quedan con `contribution_confirmed_at` **nulo**, es
decir, sin confirmar. Es lo correcto aunque incomode: §33 exige que sea el
integrante quien confirme lo que se le atribuye, y nadie lo ha hecho todavia
porque hasta ahora no existia forma de hacerlo. Darlo por confirmado seria
fabricar un consentimiento que nunca se dio.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780330000000-Batch6AffinityV2.ts`

#### clase `Batch6AffinityV21780330000000`

BATCH 6 — Motor de Afinidad V2 (especificacion §48 a §57, §131).

Lo que cambia aqui no son solo columnas: cambia el significado de un numero
que ya existia. `affinity_results.score` guardaba puntos crudos sin techo y
pasa a ser un porcentaje sobre 100 (§52). Por eso cada fila anterior queda
marcada con `engine_version = 1` y el recalculo lo hace el motor al
arrancar, no esta migracion: el calculo vive en el motor y reescribirlo en
SQL seria tener dos versiones de la misma regla, que es como empiezan las
discrepancias que nadie sabe explicar.

§131 pide migrar «sin destruir historia»: las instantaneas de
`affinity_snapshots` se conservan intactas con su version, de modo que una
grafica de evolucion puede distinguir un cambio de escala de una caida real.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `affinity_results`, `affinity_contributions`, `affinity_snapshot_items`, `affinity_weights`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `affinity_weights`, `affinity_contributions`

### `api/src/database/migrations/1780340000000-Batch7Recommendations.ts`

#### clase `Batch7Recommendations1780340000000`

BATCH 7 — Recomendaciones (especificacion §58 a §62, §92, §132).

Crea el catalogo controlado que pide §61 y traslada a el los recursos y
cursos externos que hasta ahora vivian disfrazados de actividad.

Que estuvieran modelados como actividades nunca encajo: un recurso no tiene
fecha, ni cupo, ni inscripcion, ni participacion que confirmar. Los 71 que
habia en la base no acumulaban una sola inscripcion, que es la prueba de que
nadie los trataba como actividades.

Las actividades originales **no se borran ni se modifican**: se copian. Quien
dirija la carrera decidira que hacer con ellas; esta migracion no toma esa
decision por nadie.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `learning_resources`, `activities`, `activity_categories`, `learning_resource_skills`, `activity_skills`
  - **Concurrencia:** ON CONFLICT (idempotente)
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780350000000-Batch8Collaboration.ts`

#### clase `Batch8Collaboration1780350000000`

BATCH 8 — Colaboración (especificación §42 a §47, §73.6, §73.7, §133).

Añade el identificador público opaco del perfil compartible y las once tablas
que sostienen contactos, equipos y mensajería.

El slug se genera para todos los perfiles existentes, pero **no** activa el
perfil compartible: `public_profile_enabled` sigue en `false` desde el BATCH
2 y §44 es explícito en que nada se expone públicamente por omisión. Tener
identificador y estar publicado son cosas distintas.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `student_profiles`, `candidato`, `generate_series`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780360000000-Batch9Gamification.ts`

#### clase `Batch9Gamification1780360000000`

BATCH 9 — Gamificación y resumen de trayectoria (§66, §67, §73.8, §134).

Crea las cuatro tablas que §73.8 sugiere y pone el catálogo de criterios de
acuerdo con §66, que enumera qué se puede premiar y qué no.

Los criterios del 40 % que §66 excluye —proyecto registrado, evidencia
adjunta, certificado externo, constancia interna, perfil completo— **no se
borran**: se desactivan. Premiar un proyecto recién creado es premiar un
proyecto vacío, y adjuntar un certificado es una autodeclaración; §66 lo dice
con esas palabras. Pero borrarlos perdería el registro de lo que la carrera
llegó a configurar, y esa decisión no es de una migración.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `gamification_criteria`, `badges`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `gamification_criteria`

### `api/src/database/migrations/1780370000000-QaAccountCodes.ts`

#### clase `QaAccountCodes1780370000000`

Código corto de activación y recuperación (correcciones de QA).

Hasta ahora el correo llevaba un token de 43 caracteres que había que copiar
a mano. Se añade un código de seis dígitos que viaja junto al enlace: el
enlace sirve para quien abre el correo en el mismo equipo, el código para
quien lo lee en el teléfono y activa en otro sitio.

- `code_hash`: HMAC del código. Seis dígitos son un millón de combinaciones,
  pocas para guardarlas con un hash simple: con la tabla en la mano se
  recorrerían en segundos. El HMAC necesita además el secreto del servidor.
- `failed_attempts`: un código corto solo es seguro si se agota. Tras cinco
  intentos fallidos el token se revoca.
- `revoked_reason`: un token revocado puede estarlo porque se pidió otro,
  porque se agotaron los intentos o porque la cuenta se suspendió. Al
  usuario le sirve saber cuál de las tres le pasó.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `account_tokens`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780370100000-QaMailJobs.ts`

#### clase `QaMailJobs1780370100000`

Cola de correos de cuenta (correcciones de QA).

Ver `MailJob`: guarda la intención de enviar, no el mensaje, así que nunca
contiene un enlace o un código de activación utilizable.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780370200000-QaProfileOnboarding.ts`

#### clase `QaProfileOnboarding1780370200000`

Perfil institucional y asistente de bienvenida (correcciones de QA).

- `claimed_at`: cuándo el estudiante empezó su perfil. El alta —por padrón
  o desde administración— crea el perfil con sus datos institucionales
  (semestre, código); el estudiante lo «reclama» al completar lo suyo. Sin
  esta marca no se distinguía un perfil recién creado por la institución de
  uno que el estudiante ya trabajó.
- `onboarding_step` y `onboarding_completed_at`: por dónde va y cuándo
  terminó el asistente de bienvenida. Hasta terminarlo, el resto del sistema
  no se le muestra: casi todo depende de tener el perfil.

Los perfiles que ya tienen contenido se dan por reclamados y con el
asistente terminado: a quien ya usa el sistema no se le hace repetir la
bienvenida.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `student_profiles`, `student_interests`, `student_skills`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780370300000-QaCatalogCodes.ts`

#### clase `QaCatalogCodes1780370300000`

Código único para áreas académicas y habilidades (correcciones de QA).

Las categorías de actividad ya tenían código; áreas y habilidades se
identificaban solo por su nombre, que puede corregirse o traducirse. Un
código estable permite tratarlas como únicas aunque cambie el nombre, y es
lo que conviene usar para referirse a ellas desde importaciones o informes.

Las filas existentes reciben un código derivado de su nombre
(«Bases de Datos» → «bases_de_datos»); si dos nombres dan el mismo código,
el segundo lleva sufijo («_2», «_3»…). Nada se borra ni se renombra.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780370400000-QaGamification.ts`

#### clase `QaGamification1780370400000`

Gamificación administrable, retos docentes y recompensas (correcciones de QA).

1. **Los criterios pasan a mandar.** Hasta ahora el administrador editaba
   criterios que ningún módulo leía: los puntos salían de una tabla fija en
   el código. Ahora cada hecho válido (§66) tiene su criterio general, con
   código igual al hecho, y los puntos salen de ahí. Para no cambiar ni un
   punto en el momento del cambio, los criterios generales toman los valores
   que el sistema aplicaba de verdad (10, 25, 20, 8 y 15).
   Los criterios adicionales solo tienen sentido limitados a un área (un
   «extra» por participar en Ciberseguridad, por ejemplo). Los generales
   duplicados que hubiera se desactivan: antes no hacían nada, y activos
   competirían con el general sin que nadie supiera cuál gana.
2. **Retos docentes**: el docente define un reto con sus puntos y lo
   reconoce a estudiantes de su alcance. Cuenta como un hecho verificado
   por una persona responsable, nunca como algo autodeclarado.
3. **Recompensas**: un catálogo con costo en puntos; el estudiante canjea y
   quien la ofrece entrega o rechaza (y si rechaza, los puntos vuelven).

Nada de esto toca la afinidad: §66, «nunca puntos → afinidad».

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `gamification_criteria`
  - **Concurrencia:** ON CONFLICT (idempotente)
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `gamification_events`

### `api/src/database/migrations/1780370500000-QaTimestampsWithTimeZone.ts`

#### constante `COLUMNAS` (interna)

Fechas con zona horaria (correcciones de QA).

Las tablas de las primeras etapas guardaban `created_at`, `updated_at` y
`calculated_at` como `timestamp` **sin** zona. La base corre en UTC, así que
lo guardado es la hora UTC; pero el controlador de PostgreSQL lee un
`timestamp` sin zona como hora *local* del servidor de la API —Bolivia,
UTC−4— y todas esas fechas aparecían cuatro horas adelantadas en pantalla.

Se convierten a `timestamptz` diciendo explícitamente que lo guardado es UTC.
El instante no cambia; cambia que ahora se lee bien en cualquier zona.

#### clase `QaTimestampsWithTimeZone1780370500000`

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780380000000-V2OnboardingAndSkillInterests.ts`

#### clase `V2OnboardingAndSkillInterests1780380000000`

Bienvenida V2 e intereses por tecnología (especificación V2 §20–§22, §82).

1. `student_skill_interests`: «me interesa» / «quiero mejorar» una
   tecnología, con procedencia. Sustituye al nivel autodeclarado.
2. Migración de `student_skills`: cada autoevaluación se conserva como
   interés con procedencia `historical_self_assessment` (V2 §82: «si
   representan preferencia, migrar»; quien se autoevaluó en algo, como
   mínimo, declaró interés en ello). La tabla original **no se borra**: queda
   como histórico y deja de leerse para afinidad.
3. Marcas de la bienvenida V2 (§20.2): confirmación de datos
   institucionales, privacidad revisada y disponibilidad decidida. Los
   perfiles que ya terminaron la bienvenida anterior las reciben con esa
   fecha, para no volver a encerrarlos en el asistente.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `student_skill_interests`, `student_skills`, `student_profiles`
  - **Concurrencia:** ON CONFLICT (idempotente)
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780390000000-V2ProjectOwnerMembership.ts`

#### clase `V2ProjectOwnerMembership1780390000000`

El responsable también es integrante (especificación V2 §33, §34, §48).

La afinidad V3 atribuye un proyecto a las áreas de las tecnologías que **el
propio integrante** confirmó haber usado (`skills_used`). El creador no tenía
fila de integrante, así que no tenía dónde confirmarlas y sus proyectos solo
podían clasificarse por el área general del proyecto, que §48 prohíbe usar
para atribuir experiencia.

Se crea la fila del responsable (`is_owner = true`) en cada proyecto que no
la tenga. No es un integrante «aceptado»: el nivel de respaldo (§36) y la
gamificación la excluyen, para que crear un proyecto no lo respalde solo.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `project_members`, `projects`, `student_profiles`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `project_members`

### `api/src/database/migrations/1780390100000-V3AffinityWeights.ts`

#### constante `V3` (interna)

Pesos del motor de afinidad V3 (especificación V2 §45–§47).

Lo declarado deja de sumar (intereses, habilidades autodeclaradas, áreas de
mejora: 0) y cambian los puntos de la trayectoria respaldada: actividad
confirmada 10; proyecto 0/10/18/22/0 según su respaldo; certificado 0/8/15.

Los resultados V2 no se tocan aquí: siguen en sus instantáneas con
`engine_version = 2`, y el recálculo al arrancar (`AFFINITY_BACKFILL_ON_BOOT`)
produce los resultados V3.

#### clase `V3AffinityWeights1780390100000`

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `affinity_weights`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `affinity_weights`

### `api/src/database/migrations/1780400000000-V2CatalogSemantics.ts`

#### clase `V2CatalogSemantics1780400000000`

Catálogos V2 (especificación V2 §23, §24, §73).

- `skills.aliases`: otros nombres de la misma tecnología («ReactJS» para
  React). Sirven para reconocerla en recomendaciones y en la validación
  semántica de la clasificación.
- Unicidad de nombre normalizado (minúsculas, sin espacios sobrantes) para
  áreas, habilidades y categorías: hasta ahora la garantizaba solo el
  servicio; §73 la pide en la base. Antes de crear los índices se comprobó
  que no hay duplicados en los datos existentes.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780410000000-V2ActivityReview.ts`

#### clase `V2ActivityReview1780410000000`

Revisión de actividades por Dirección (especificación V2 §27, §30, §31.2).

- `review_status` separado del ciclo de vida: las actividades de Docente y
  Sociedad Científica se envían a Dirección, que aprueba, observa o
  rechaza; solo aprobadas (o que no lo necesitan) se publican.
- `activity_reviews`: la historia de cada decisión, con su comentario.
- `internal_constancy_enabled`: la actividad declara si emite constancias
  internas; para Docente/Sociedad es parte de lo que Dirección aprueba.
- `activity_gamification_rules`: puntos propios de la actividad dentro de
  los criterios permitidos, también revisados por Dirección.

Las actividades existentes nacieron con las reglas anteriores, que no
tenían revisión: quedan como `not_required` y con constancias habilitadas,
que es exactamente lo que permitían. No se las da por «aprobadas» por
nadie (§27.3: no reutilizar silenciosamente como aprobada).

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `activities`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780410100000-V2ConstancyIssuer.ts`

#### clase `V2ConstancyIssuer1780410100000`

Quién emite y quién autoriza una constancia interna (especificación V2 §30).

Desde la V2 una constancia la puede emitir el responsable de la actividad
cuando Dirección aprobó la actividad con constancias habilitadas. Entonces
hay dos personas: quien la emite (`issued_by`) y quien la autorizó
(`authorized_by`, la Dirección que aprobó). Las existentes las emitió y
autorizó la misma persona: se rellena `issued_by` con `authorized_by`.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `internal_constancies`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780420000000-V2AiAssistant.ts`

#### clase `V2AiAssistant1780420000000`

Asistente de IA y moderación de nombres de equipo (especificación V2 §43, §44).

- `ai_assistance_runs`: cada ejecución con proveedor, modelo, tarea, huella
  de la entrada (no la entrada), resultado y quién lo aceptó.
- `teams.name_status`: un nombre que la IA marcó como ambiguo no se comparte
  hasta corregirlo. Los equipos existentes quedan `ok`: pasaron la regla de
  su momento y la moderación nueva se aplica al crearlos o renombrarlos.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780430000000-V2ContactChannelsAndChatRetirement.ts`

#### clase `V2ContactChannelsAndChatRetirement1780430000000`

Canales de contacto, nota por contacto y retiro del chat (V2 §56, §57, §59).

- `student_contact_channels`: Teams, WhatsApp, LinkedIn, correo de contacto
  u otro enlace, cada uno con su casilla de perfil público.
- `contact_notes`: alias, contexto y canal preferido, una por dueño.
- Chat: §57 lo retira del alcance y pide no borrar historia sin auditoría.
  Las tablas `conversations`, `conversation_members` y `messages` se
  conservan tal cual, sin acceso funcional (la API ya no tiene rutas que las
  lean ni escriban), y se documenta en la propia base por qué siguen ahí.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780440000000-V2CertificateSkills.ts`

#### clase `V2CertificateSkills1780440000000`

Tecnologías de un certificado externo (especificación V2 §41, `skills[]`).

Tabla puente con clave compuesta: un certificado no repite una tecnología.
Los certificados existentes quedan sin tecnologías; nada se infiere.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780450000000-V2RefreshTokenGrace.ts`

#### clase `V2RefreshTokenGrace1780450000000`

Gracia de reutilización del refresh token (V2 §14).

Guarda el hash del token recién reemplazado y cuándo se rotó. Si el
navegador recarga la página justo mientras se renueva la sesión, descarta la
respuesta con la cookie nueva y vuelve a presentar la anterior: sin esta
ventana corta, un simple F5 cerraba la sesión.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780460000000-UniversityCodeAllAccounts.ts`

#### clase `UniversityCodeAllAccounts1780460000000`

Código universitario en todas las cuentas, con un formato único.

Hasta ahora solo los estudiantes tenían código, guardado en su perfil y sin
formato fijo. Desde aquí toda cuenta lo tiene, en `users`, con la forma
`PREFIJO-XXXXXXX` (EST, DOC, DIR o ADM según el rol). El semestre también
pasa a la cuenta, para los roles que lo cursan.

Se regularizan todas las cuentas existentes: cada una recibe un código nuevo
en el formato, sin repetidos. El perfil del estudiante conserva su copia del
código, sincronizada, porque el padrón y los reportes la leen de ahí.

Los códigos anteriores de los perfiles se guardan en
`university_code_legacy` para que `down` los devuelva tal cual.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `university_code_legacy`, `student_profiles`, `users`, `roles`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `student_profiles`, `university_code_legacy`

### `api/src/database/migrations/1780470000000-V3AcademicScopeAndTeacherImport.ts`

#### clase `V3AcademicScopeAndTeacherImport1780470000000`

V3 BATCH 2 · Alcance académico del estudiante e importación de docentes.

- `academic_scope_semesters` (V3 §8.1): semestres adicionales que el
  estudiante cursa por arrastre o repetición. Lo gestiona Administración; la
  cuenta es la fuente y el perfil guarda una copia, como el semestre.
- `import_batches.kind` (V3 §7.1): el mismo circuito de importación sirve
  para estudiantes y para docentes; los lotes existentes son de estudiantes.
- `import_batch_rows.semesters`: semestres autorizados de una fila de docente.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `import_batches`

### `api/src/database/migrations/1780480000000-V3ProfileAvatar.ts`

#### clase `V3ProfileAvatar1780480000000`

V3 BATCH 5 · Avatar de catálogo (§11.2).

Solo se guarda la clave de la ilustración elegida (`AVATAR_KEYS`); la lista
la valida la API, no la base, para poder ampliarla sin migrar. Nulo = sin
avatar, que se dibuja con las iniciales.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780490000000-V3OpportunityModel.ts`

#### clase `V3OpportunityModel1780490000000`

V3 BATCH 6 · Modelo unificado de oportunidades (§12).

- `origin_type`: interna o externa. La columna `type` existente
  (académica / extracurricular) es el `internal_type` de la V3.
- Campos de una oportunidad externa: proveedor, credencial esperada,
  dominios oficiales del emisor y palabras clave (§12.1).
- `activity_areas`: una oportunidad puede tocar varias áreas. Se conserva
  `academic_area_id` como área principal (la primera), que es la que leen
  hoy los motores; la tabla nueva guarda todas.

Datos: las actividades de las categorías de curso externo y recurso de
apoyo pasan a origen externo; todas las demás quedan internas. Cada
actividad con área recibe su fila en `activity_areas`. Nada se borra.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `activity_areas`, `activities`, `activity_categories`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780500000000-V3OutcomePolicy.ts`

#### clase `V3OutcomePolicy1780500000000`

V3 BATCH 7 · Política de resultado de una oportunidad (§14).

Se deduce de lo que ya existe: constancias habilitadas → constancia interna;
credencial esperada → credencial externa; el resto, ninguna. La columna
`internal_constancy_enabled` se conserva sincronizada porque la leen las
constancias y la gamificación.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `activities`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780510000000-V3ExternalCredentials.ts`

#### clase `V3ExternalCredentials1780510000000`

V3 BATCH 8 · Oportunidades externas y credenciales (§15, §16, §17).

- La inscripción a una externa gana el estado `accepted`: el responsable
  registra que el proveedor aceptó al estudiante. Aceptado no es haber
  obtenido la credencial (§15).
- Cada credencial dice de dónde viene: de una oportunidad en la que
  participó o histórica (§16). Las que ya existen son históricas: ninguna
  pasó por una oportunidad de Afinia.
- Referencia de validación de una oportunidad externa (§17).

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `activity_registrations`

### `api/src/database/migrations/1780520000000-V3CredentialValidation.ts`

#### clase `V3CredentialValidation1780520000000`

V3 BATCH 9 · Validación escalonada de credenciales externas (§18, §19, §20).

- El respaldo gana el nivel FLAGGED (contradicción significativa).
- `credential_check`: lo que se averiguó en la fuente oficial (estado,
  dominio, QR, insignia, contradicciones). Solo en credenciales.
- Revisión manual excepcional de Dirección para históricas sin verificador.

No toca los veredictos existentes: se vuelven a validar con la versión
nueva del validador desde `POST /validation/reprocess-outdated`.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `validation_records`

### `api/src/database/migrations/1780530000000-V3ProjectModel.ts`

#### clase `V3ProjectModel1780530000000`

V3 BATCH 10 · Proyectos: multiárea, skills del catálogo y privacidad (§21, §22, §40).

- `project_areas`: una o varias áreas. Se siembra con el área única actual.
- `project_skills`: tecnologías del catálogo. Se siembra cruzando las
  tecnologías escritas como texto con el nombre o los alias del catálogo;
  el texto original se conserva en `technologies`, nada se pierde.
- Visibilidad: se suman TEAM y PUBLIC_LINK; `public_link_token` para el
  enlace público y `team_id` para el equipo de colaboración (§21.1).

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `project_areas`, `projects`, `project_skills`, `skills`, `unnest`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `project_events`, `projects`

### `api/src/database/migrations/1780540000000-V3GithubCache.ts`

#### clase `V3GithubCache1780540000000`

V3 BATCH 11 · GitHub con caché y demo con metadata pública (§24.6, §26).

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780550000000-V3ProjectTeams.ts`

#### clase `V3ProjectTeams1780550000000`

V3 BATCH 12 · Equipos y contribuciones (§30, §31).

Nuevo evento de bitácora: el integrante pide corregir lo que le
propusieron. Los roles existentes se conservan como están: el catálogo
controlado de §30.1 rige para lo que se escriba desde ahora.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `project_events`

### `api/src/database/migrations/1780560000000-V3ProjectSkillEvidence.ts`

#### clase `V3ProjectSkillEvidence1780560000000`

V3 BATCH 13 · Respaldo por tecnología del proyecto (§24.4, §29).

Cada tecnología declarada guarda cómo se corroboró: por los lenguajes del
repositorio, por un manifiesto o por la revisión de un docente. Arranca
en DECLARED; la próxima comprobación del repositorio la pone al día.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780570000000-V3AffinityV4Weights.ts`

#### clase `V3AffinityV4Weights1780570000000`

V3 BATCH 14 · Pesos de la Afinidad V4 (§35).

Un proyecto o una credencial SUPPORTED ya no suman afinidad: siguen
sumando respaldo (§37). Los resultados se recalculan al arrancar con el
motor v4; las instantáneas de V2 y V3 se conservan (§35).

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `affinity_weights`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `affinity_weights`

### `api/src/database/migrations/1780580000000-V3Notifications.ts`

#### clase `V3Notifications1780580000000`

V3 BATCH 16 · Centro de notificaciones (§33).

Persiste `type`, `recipient`, `entity_type`, `entity_id`, `dedupe_key`,
`created_at`, `read_at` y `delivered_at` (§33.1). La clave de
deduplicación es única por destinatario: el mismo hecho no se notifica
dos veces aunque el evento se emita más de una vez.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780590000000-V3TeamApplications.ts`

#### clase `V3TeamApplications1780590000000`

V3 BATCH 17 · Necesidades con semestres objetivo y postulaciones (§31, §55).

  - `team_needs.target_semesters`: qué semestres pueden ver y postular.
    Vacío = cualquiera; las necesidades existentes quedan así, sin cambio de
    comportamiento.
  - `team_applications`: el estudiante postula y el responsable acepta o
    rechaza con un motivo predefinido y un comentario breve opcional. Una
    fila por (necesidad, estudiante): insistir no crea filas nuevas.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780600000000-V32ImportHistory.ts`

#### clase `V32ImportHistory1780600000000`

V3.2 BATCH 1 · Historial de importación limpio (§7.5).

- `failed`: una aplicación que no pudo completarse queda en el historial
  con su motivo (`failure_reason`); es lo único, además de `applied`, que
  el historial operativo muestra.
- Las previsualizaciones dejan de ser historial: se borran al descartar y
  por antigüedad. Las que ya existían como `previewed` o `discarded` no se
  tocan aquí; las retira la limpieza normal (no se destruye nada aplicado).

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `import_batches`

### `api/src/database/migrations/1780610000000-V32SkillSecondaryAreas.ts`

#### clase `V32SkillSecondaryAreas1780610000000`

V3.2 BATCH 3 · Una habilidad puede pertenecer a más de un área (§11).

`skills.academic_area_id` se conserva como área principal (§11.2: no
reescribir). Las secundarias van en `skill_area_relations` con
`relation_type = 'SECONDARY'`. Una habilidad no repite un área, y borrar la
habilidad o el área borra la relación (no hay datos que conservar en ella).

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780610000001-V32SemanticAreaTags.ts`

#### constante `TAGS` (interna)

V3.2 BATCH 3 · Catálogo semántico (§10.1–§10.4, §11.1).

1. Las etiquetas de las áreas base pasan a ser vocabulario del área
   («persistencia», «consultas»), no copias de habilidades («postgresql»):
   una etiqueta que repite una skill confunde al sugeridor (fue lo que mandó
   «aws» a Redes por la etiqueta «infraestructura»). Solo se tocan las que
   siguen exactamente como las dejó la semilla: lo que el administrador ya
   editó no se pisa.
2. Se agrega «Computación en la nube», que faltaba, con sus habilidades
   (AWS, Azure, Google Cloud, Docker, Kubernetes), si no existen ya.
3. Alias de las habilidades base: otros nombres de la misma tecnología
   («postgres» para PostgreSQL), solo si la habilidad no tenía alias y el
   nombre no lo usa otra.
4. Áreas secundarias de ejemplo de §11.1 (Linux, Python, Docker).

El `down` revierte exactamente lo que este `up` hizo y nada más: los
registros creados aquí se borran solo si nadie los usa todavía; si ya se
usan, se desactivan para no destruir datos.

#### constante `filas` (interna)

Filas de un resultado: TypeORM devuelve `[filas, n]` en UPDATE/DELETE y `filas` en lo demás.

#### constante `OCUPADO` (interna)

¿Este nombre ya identifica a alguna habilidad (por nombre o alias)?

Valor: `'EXISTS ( SELECT 1 FROM "skills" o WHERE lower(o."name") = lower($1) OR EXISTS (SELECT 1 FROM unnest(o."aliases") al WHERE lower(al) = lower($1)) )'`

#### clase `V32SemanticAreaTags1780610000001`

- **up** _(public async)_ `(q: QueryRunner) → Promise<void>`
  - **SQL sobre:** `academic_areas`, `skills`, `skill_area_relations`
  - **Concurrencia:** ON CONFLICT (idempotente)
- **down** _(public async)_ `(q: QueryRunner) → Promise<void>`
  - **SQL sobre:** `skill_area_relations`, `skills`, `academic_areas`

### `api/src/database/migrations/1780620000000-V32ActivitySkillContext.ts`

#### clase `V32ActivitySkillContext1780620000000`

V3.2 BATCH 4 · Contexto área + habilidad en una actividad (§11.4).

Si una habilidad pertenece a varias de las áreas elegidas (Python: IA y
Desarrollo Web), la actividad guarda en cuál de ellas se trabajó. La
afinidad usa ese contexto explícito y no reparte la habilidad por todas sus
áreas posibles (§11.5).

Relleno de lo existente, sin inventar: el área principal de la habilidad si
la actividad la tiene; si no, una secundaria que la actividad tenga; si no,
el área principal de la actividad. Un área borrada deja el contexto en NULL.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `activity_skills`, `skills`, `activity_areas`, `skill_area_relations`, `activities`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780630000000-V32ActivityFields.ts`

#### clase `V32ActivityFields1780630000000`

V3.2 BATCH 5 · Campos y responsables de una actividad (§16–§22, §28).

- `meeting_url`: el enlace de la reunión (virtual o híbrida), separado de
  `resource_links` (0..N: guía, material, sitio, patrocinador) y del
  `external_url` de una oportunidad externa (§18.2).
- `image_file_id`: una imagen ilustrativa opcional (§18.3).
- `cancellation_reason`: cancelar exige motivo (§21.6).
- `updated_by`: quién hizo el último cambio (§9).
- `search_keywords`: términos de búsqueda derivados de áreas y habilidades,
  nunca escritos a mano ni usados por los motores (§20).
- `activity_responsibles` (1..N) y `activity_contacts` (0..N): creador,
  responsable y contacto no son lo mismo (§16). Se rellenan con el
  responsable que ya tenía cada actividad; `responsible_user_id` se conserva
  como el responsable principal.
- Política de resultado: `participation_only` e
  `institution_issued_certificate` (§28).

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `activity_responsibles`, `activities`, `activity_areas`, `academic_areas`, `activity_skills`, `skills`
  - **Concurrencia:** ON CONFLICT (idempotente)
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `activities`

### `api/src/database/migrations/1780640000000-V32ReviewCancelSubmission.ts`

#### clase `V32ReviewCancelSubmission1780640000000`

V3.2 BATCH 6 · «Cancelar envío» (§23.1).

Mientras Dirección no decide, quien propuso puede retirar el envío para
corregir: la actividad vuelve a borrador. La historia de revisión lo registra
con la acción `cancelled`.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `activity_reviews`

### `api/src/database/migrations/1780650000000-V32InstitutionCertificate.ts`

#### clase `V32InstitutionCertificate1780650000000`

V3.2 BATCH 8 · Certificado emitido por la institución (§28.3).

- `activities.certificate_issuer`: quién emite el certificado (Univalle, una
  facultad…). Afinia no se atribuye la autoría.
- `internal_constancies` pasa a guardar dos clases de documento:
  `internal_constancy` (la constancia que emite Afinia al confirmar) e
  `institution_certificate` (el que emite la institución y el responsable
  entrega), con su emisor real, el archivo y el código de verificación.
  Todo lo existente queda como `internal_constancy`.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `internal_constancies`

### `api/src/database/migrations/1780660000000-V32ResourceLibrary.ts`

#### clase `V32ResourceLibrary1780660000000`

V3.2 BATCH 9 · Biblioteca de recursos (§35).

- `learning_resource_areas`: un recurso puede tocar varias áreas (la de
  siempre, `academic_area_id`, sigue siendo la principal y se copia aquí).
- `image_file_id`: imagen opcional del recurso.
- `learning_resource_favorites`: «guardar» un recurso. Es organización
  personal y, como mucho, una señal secundaria y explícita de preferencia;
  nunca afinidad (§35.3).

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `learning_resource_areas`, `learning_resources`
  - **Concurrencia:** ON CONFLICT (idempotente)
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780670000000-V32ProjectSkillContext.ts`

#### clase `V32ProjectSkillContext1780670000000`

V3.2 BATCH 11 · Contexto área + habilidad en un proyecto (§11.4, §40).

Igual que en las actividades: si una habilidad pertenece a varias de las
áreas del proyecto, se guarda en cuál se usó. La afinidad usa ese contexto
explícito (§11.5). Relleno: la principal de la habilidad si el proyecto la
tiene; si no, una secundaria del proyecto; si no, el área principal del
proyecto.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `project_skills`, `skills`, `project_areas`, `skill_area_relations`, `projects`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780680000000-V32NotificationNames.ts`

#### clase `V32NotificationNames1780680000000`

V3.2 BATCH 13 · Nombres de las notificaciones según §47.

- `PROJECT_MEMBER_CONFIRMATION_REQUIRED` → `PROJECT_CONFIRMATION_REQUIRED`.
- `ACTIVITY_REVIEW_APPROVED` → `ACTIVITY_APPROVED`.

Las notificaciones ya enviadas conservan su contenido; solo cambia el tipo
para que el centro de avisos y los filtros hablen un solo idioma.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `notifications`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `notifications`

### `api/src/database/migrations/1780690000000-V32CertificateContext.ts`

#### clase `V32CertificateContext1780690000000`

V3.2 BATCH 14 · Áreas y contexto de una credencial externa (§33, §50.1).

- `external_certificate_areas`: una credencial puede tocar varias áreas;
  `academic_area_id` sigue siendo la principal y se copia aquí.
- `external_certificate_skills.academic_area_id`: en cuál de sus áreas se
  acredita cada tecnología. La afinidad usa ese contexto (§11.5).
  Relleno: la principal de la tecnología si la credencial la tiene; si no,
  una secundaria; si no, el área de la credencial.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `external_certificate_areas`, `external_certificates`, `external_certificate_skills`, `skills`, `skill_area_relations`
  - **Concurrencia:** ON CONFLICT (idempotente)
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780700000000-V41ActivityImages.ts`

#### clase `V41ActivityImages1780700000000`

V4.1 BATCH 2 · Varias imágenes por actividad (A41-006, A.5).

Aditiva: `activity_images` guarda hasta cinco imágenes en orden. La imagen
que ya tenía cada actividad (`activities.image_file_id`) se copia como
portada (posición 0) y la columna se conserva como portada, así que ningún
cliente anterior pierde su imagen. `down` solo borra la tabla nueva.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `activity_images`, `activities`
  - **Concurrencia:** ON CONFLICT (idempotente)
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780710000000-V41AttendanceSettlement.ts`

#### clase `V41AttendanceSettlement1780710000000`

V4.1 BATCH 4 · Asistencia independiente del fin del evento (A41-011, §5).

Aditiva: `attendance_status` dice si el acta de asistencia sigue abierta
(`open`, también después de FINISHED: es la regularización) o ya se cerró
(`locked`). Todas las actividades existentes quedan `open`: nadie pierde la
posibilidad de registrar asistencia pendiente. `down` quita las columnas.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780710000001-V41PointsReversal.ts`

#### clase `V41PointsReversal1780710000001`

V4.1 BATCH 4 · Reversos auditables de puntos (A41-011, §5, §9.6).

Una corrección excepcional de asistencia no borra el premio: agrega un
reverso negativo en el historial. Hasta ahora `gamification_events` solo
admitía 0..1000; se admiten negativos únicamente en filas de reverso
(`dedupe_key` que empieza con `reverso:`). El resto sigue igual.

`down` restaura la regla anterior como NOT VALID: los reversos que ya
existan se conservan (no se destruyen datos) y las filas nuevas vuelven a
exigir 0..1000.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780720000000-V41ResourceReview.ts`

#### clase `V41ResourceReview1780720000000`

V4.1 BATCH 5 · Propuesta de recursos por docentes y revisión de Dirección
(A41-014, §7).

Aditiva:
- `review_status`: `not_required` (lo crean Dirección o Administración;
  todos los existentes quedan así) o `pending` / `observed` / `approved` /
  `rejected` para lo que propone un docente. Solo `not_required` y
  `approved` llegan a la Biblioteca.
- `semester_scope`: semestres a los que va dirigido (vacío = toda la carrera).
- quién revisó, cuándo y con qué comentario.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780730000000-V41GamificationCriteria.ts`

#### clase `V41GamificationCriteria1780730000000`

V4.1 BATCH 7 · Gamificación por criterios (A41-016, §9, A.10).

Aditiva:
- `gamification_criteria`: vigencia (`valid_from`, `valid_until`) y
  `is_bonus` para los extras de temporada por área. Los criterios
  existentes quedan como antes (sin vigencia, no son bonos).
- `gamification_proposals`: lo que un docente propone premiar (un proyecto
  de un estudiante de su alcance) y la decisión de Dirección. Un mismo
  criterio sobre el mismo proyecto y estudiante no se propone dos veces
  mientras no se haya rechazado.

Retos, recompensas e insignias no se tocan: su historia se conserva.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780740000000-V41CredentialValidation.ts`

#### clase `V41CredentialValidation1780740000000`

V4.1 BATCH 8 · Credenciales externas: revisión con método y prueba (A41-018, §6.2, A.8).

Aditiva:
- `validation_manual_review_enum` gana `inconclusive` y `rejected`: una
  revisión sin fuente externa queda inconclusa (B32) y una contradicción
  fuerte documentada, rechazada.
- `validation_records` gana `manual_review_method` y `manual_review_proof`.

Las decisiones anteriores (`corroborated`, `not_corroborated`) no se tocan.
El estado de validación del contrato se deriva de lo registrado; no se
guarda aparte para que nunca se desincronice del respaldo.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780750000000-V41GithubProvenance.ts`

#### clase `V41GithubProvenance1780750000000`

V4.1 BATCH 10 · GitHub con procedencia y pedidos de tecnologías (A41-020, §11).

Aditiva:
- `project_skills.provenance`: de dónde salió la afirmación («declarada» o
  «sugerida: requirements.txt (fastapi)»). La señal detectada y lo que el
  estudiante afirma son capas distintas (§11.3).
- `projects.dismissed_suggestions`: señales que el estudiante descartó, para
  no volver a sugerírselas.
- `skill_requests`: «Tecnología no catalogada» que un estudiante pide evaluar.
  No se crea ninguna tecnología sola (§11.4): la decide Administración.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780760000000-V5AdmissionAttendance.ts`

#### clase `V5AdmissionAttendance1780760000000`

V5 BATCH 4 · Inscripción, admisión y asistencia son tres cosas (§6).

Aditiva: el estado `rejected` (la solicitud no se admitió) y su motivo.
Ninguna fila cambia: las 'confirmed' siguen siendo asistencia y las
'registered' siguen pendientes. `accepted` ya existía (V3 §15) y pasa a
significar también la admisión de una interna.

`down` quita la columna y devuelve a 'registered' las solicitudes
rechazadas antes de recrear el tipo sin ese valor (Postgres no borra
valores de un enum).

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `activity_registrations`

### `api/src/database/migrations/1780770000000-V5ActivityFavorites.ts`

#### clase `V5ActivityFavorites1780770000000`

V5 BATCH 3 · Favoritos de actividades (V5-01, §14.1).

Aditiva: una tabla de marcadores personales para el acceso rápido (sobre
todo del docente, que consulta la oferta de la carrera). Un favorito
organiza: no alimenta el recomendador, ni la afinidad, ni los puntos, ni
reserva un lugar. Se borra con la persona o con la actividad.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780780000000-V5Surnames.ts`

#### clase `V5Surnames1780780000000`

V5 BATCH 1 · Primer y segundo apellido (V5-04, V5-05; A01–A03).

Aditiva: dos columnas nullable. `last_name` no cambia: sigue siendo el
apellido completo que muestran todas las pantallas.

Se copia a `first_surname` solo un apellido de una sola palabra, porque ahí
no hay ambigüedad. Uno con espacios («Pérez García», «De la Cruz») NO se
parte por suposición (A02): queda pendiente de que Administración lo separe.
`down` quita las columnas; `last_name` sigue intacto.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `users`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780790000000-V5SkillRequestResolution.ts`

#### clase `V5SkillRequestResolution1780790000000`

V5 BATCH 10–11 · Cómo se resolvió un pedido de tecnología (V5-25, §4.3).

Aditiva: `resolution` distingue dos decisiones que antes se mezclaban en
«vincular»: `alias` (el nombre detectado es otro nombre de una tecnología
que ya existe, p. ej. postgres → PostgreSQL) y `new_skill` (es una
tecnología distinta que se crea con su área, p. ej. FastAPI ≠ Python).
Los pedidos ya decididos quedan con `resolution` en null.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780800000000-V5MemberRoles.ts`

#### clase `V5MemberRoles1780800000000`

V5 BATCH 12 · Varios roles por integrante (V5-29, §4.4; G04).

Aditiva: `roles` guarda 0..N roles del catálogo controlado. `role` se
conserva como el rol principal (el primero), así las pantallas, informes y
clientes anteriores siguen leyendo lo mismo. Un rol describe; no prueba
tecnologías ni suma afinidad.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `project_members`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780810000000-V5ResourceFile.ts`

#### clase `V5ResourceFile1780810000000`

V5 BATCH 6 · Recurso por enlace o por archivo (V5-13, §8.1; D01–D04).

Aditiva: `url` deja de ser obligatoria y se agrega `file_id` (un archivo del
almacenamiento existente: los bytes nunca van a PostgreSQL). Un recurso
tiene al menos uno de los dos. Todos los recursos actuales tienen URL, así
que cumplen la regla. `down` solo es posible si ninguno quedó sin URL.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780820000000-V5ApprovalPolicies.ts`

#### clase `V5ApprovalPolicies1780820000000`

V5 BATCH 7 · Autonomía docente por módulo (§9.2).

Aditiva. Sin fila vigente, un docente sigue en REQUIRE_REVIEW: la tabla
solo guarda las excepciones que Dirección concede, con quién, cuándo, para
qué módulo y por qué. Revocar no borra la fila (se marca `revoked_at`) ni
toca lo que se hizo con la excepción.

`ACTIVITY` existe en el CHECK para que la decisión institucional pendiente
(ND-03) no necesite otra migración, pero la API la rechaza hasta entonces.

`policy_id` en recursos y propuestas de puntos guarda qué excepción permitió
publicar u otorgar sin revisión: es el historial de acciones directas.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780830000000-V5GamificationFamilies.ts`

#### clase `V5GamificationFamilies1780830000000`

V5 BATCH 8 · Gamificación: tres familias e historial que dice quién y por qué (§10).

Aditiva. Nada del historial se borra ni se recalcula:

- Nuevo hecho `recurso_completado_atestiguado` (un docente da fe de que el
  estudiante completó un recurso; abrirlo o guardarlo no cuenta) y su
  criterio general, para que el hecho pueda premiarse desde el primer día.
- El historial (`gamification_events`) gana `criterion_id`, `awarded_by` y
  `approved_by`, nulos para lo anterior salvo lo que se puede reconstruir
  con certeza: quién confirmó la asistencia y quién propuso y aprobó los
  puntos de un proyecto.
- Las propuestas docentes admiten un recurso como origen, y un recurso puede
  llevar un criterio opcional (§8.3).
- Los criterios generales de los hechos que el V5 retira (primer proyecto
  respaldado, colaboración aceptada, hito de trayectoria) se desactivan: el
  motor ya no los reconoce y sus eventos pasados se conservan.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `gamification_events`, `gamification_proposals`, `activity_registrations`, `gamification_criteria`
  - **Concurrencia:** ON CONFLICT (idempotente)
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `gamification_criteria`

### `api/src/database/migrations/1780840000000-V5ProjectImages.ts`

#### clase `V5ProjectImages1780840000000`

V5 BATCH 13 · Imágenes de muestra de un proyecto (§13.4, G08).

Aditiva. De 0 a 5 imágenes por proyecto, separadas de las evidencias: una
evidencia es privada por defecto y respalda; una imagen de muestra es lo que
el estudiante elige enseñar, y solo se ve donde el proyecto ya se ve.
Una sola portada por proyecto. Borrar el proyecto borra sus imágenes; el
archivo no se borra mientras una imagen lo use.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780850000000-V6ResponsibleSemesters.ts`

#### clase `V6ResponsibleSemesters1780850000000`

V6 BATCH 1 · Responsable × semestre (§3.2).

Aditiva. Cada responsable de una actividad queda asignado a semestres
concretos: un docente, solo dentro de su alcance; Dirección, Sociedad o
Administración, con la lista vacía, que significa «cubre toda la audiencia
de la actividad». Antes solo existía la unión (`activities.semester_scope`).

Relleno con lo que ya era cierto:
- un docente queda con la intersección de su alcance y la audiencia (o con
  todo su alcance si la actividad no declaraba semestres);
- los demás roles, con la lista vacía.
No se borra ni se reescribe nada más: las asistencias registradas conservan
a quien las confirmó.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
  - **SQL sobre:** `activity_responsibles`, `teacher_semester_access`, `activities`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780860000000-V6GalleryConsent.ts`

#### clase `V6GalleryConsent1780860000000`

V6 BATCH 10 · Integrantes visibles en «Proyectos de la carrera» (§7.5).

Aditiva. Cada integrante decide si su nombre y sus roles se muestran en la
galería de la carrera. Nace en `false`: publicar el proyecto no hace
visibles a sus integrantes sin que cada uno lo acepte.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780870000000-V6ProfilePhoto.ts`

#### clase `V6ProfilePhoto1780870000000`

V6 BATCH 11 · Foto opcional del estudiante (§8.3).

Aditiva. La foto es un archivo subido por el propio estudiante; si el
archivo se borra, el perfil vuelve al avatar. Que se vea en el perfil
compartido lo decide la casilla «Mi foto» (campo `photo` de la
visibilidad pública), que nace apagada.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780880000000-V8VerifiableCredentials.ts`

#### clase `V8VerifiableCredentials1780880000000`

V8 · Registros verificables (Open Badges 3.0 / 2.0) y bitácora de transparencia.

Es aditiva: cuatro tablas nuevas y ningún cambio en las existentes.

La integridad la protege también la base, no solo la API:
- `credential_ledger` no admite UPDATE, DELETE ni TRUNCATE (trigger).
- En `verifiable_credentials`, lo firmado no se puede cambiar, y una
  revocación no se puede deshacer (trigger).

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780890000000-V9VerifiedEmails.ts`

#### clase `V9VerifiedEmails1780890000000`

V9 · Correos personales comprobados (validación reforzada de credenciales).

Aditiva. Un correo comprobado pertenece a un solo usuario: lo garantiza un
índice único parcial, no solo el código de la aplicación.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780900000000-V71CredentialProcessing.ts`

#### clase `V71CredentialProcessing1780900000000`

V7.1 · BATCH V7-3 · Credenciales: origen, procesamiento técnico y modelo versionado.

Aditiva. No modifica ni borra datos existentes:
 - `validation_status_enum` gana `not_applicable`: una histórica, o una
   vinculada sin certificado modelo, no se procesa y va directo a Dirección
   (§5.2–§5.3). Es una omisión, no un fallo.
 - `validation_records` guarda el hash del archivo evaluado, por qué se
   omitieron las fases técnicas, la versión del modelo usada y los intentos
   anteriores. Un resultado nuevo archiva el anterior; no lo pisa (§5.3).
 - `validation_reference_versions`: versiones del certificado modelo (D03),
   con hash, autor, fecha, origen y motivo.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/migrations/1780910000000-V71CredentialReview.ts`

#### clase `V71CredentialReview1780910000000`

V7.1 · BATCH V7-4 · Revisión humana obligatoria (D01).

Aditiva: la revisión de Dirección gana dos decisiones.
 - `observed`: pide una corrección con su motivo; el estudiante la reenvía.
 - `approved`: aceptada revisando el documento, sin prueba externa
   independiente (respaldo parcial, C22).
No modifica ninguna fila.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `() → Promise<void>`

### `api/src/database/migrations/1780920000000-V71InstitutionCertificates.ts`

#### clase `V71InstitutionCertificates1780920000000`

V7.1 · BATCH V7-5 · Documentos institucionales (D04, D05).

Aditiva. No modifica filas:
 - `activities.certificate_mode`: GENERAL o INDIVIDUAL, solo cuando el
   resultado es «certificado institucional». `null` en lo existente: conserva
   el comportamiento anterior.
 - `activities.general_certificate_file_id`: el archivo real común, privado
   hasta que se entrega.
 - `internal_constancies`: versión, versiones anteriores (reemplazo
   excepcional con motivo) y fecha de entrega.

- **up** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`
- **down** _(public async)_ `(queryRunner: QueryRunner) → Promise<void>`

### `api/src/database/seeds/academic-areas.seed.ts`

#### función `seedAcademicAreas`

Firma: `(dataSource: DataSource) → Promise<void>`

### `api/src/database/seeds/populate.seed.ts`

#### constante `SEEDED_SKILL_LEVELS` (interna)

Niveles con los que se siembran las habilidades, de mayor a menor (§21.1).

Valor: `[SkillLevel.ADVANCED, SkillLevel.INTERMEDIATE, SkillLevel.BASIC]`

#### función `run` (interna)

Firma: `()`

### `api/src/database/seeds/roles.seed.ts`

#### función `seedRoles`

Firma: `(dataSource: DataSource) → Promise<void>`

### `api/src/database/seeds/seed-university-code.ts`

#### función `seedUniversityCode`

Código universitario estable para las cuentas sembradas.

Sale del correo, así que volver a sembrar no cambia el código de nadie.
Solo para datos de demostración: las cuentas reales lo reciben de quien
las crea o del padrón.

Firma: `(role: RolNombre, email: string) → string`

### `api/src/database/seeds/seed.ts`

#### función `run` (interna)

Firma: `() → Promise<void>`

### `api/src/database/seeds/skills.seed.ts`

#### constante `ALIASES` (interna)

V3.2 §10.4: otros nombres de la misma tecnología.

#### función `seedSkills`

Firma: `(dataSource: DataSource) → Promise<void>`

### `api/src/database/seeds/users.seed.ts`

#### función `seedAdminUser`

Firma: `(dataSource: DataSource) → Promise<void>`

