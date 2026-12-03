# Parte 8 · Aplicación móvil: navegación, pantallas, componentes y llamadas a la API

Expo SDK 54 · React Native 0.81.5 · React 19.1 · React Navigation 6 (stack + bottom tabs) · `axios` · `expo-secure-store`, `expo-camera`, `expo-document-picker`, `expo-file-system`, `expo-sharing`. Código en `mobile/src`. Solo para el rol Estudiante.

## Navegación (`mobile/src/navigation/RootNavigator.tsx`)

| Pantalla | Componente | Título |
|---|---|---|
| `MiPerfil` | `ProfileScreen` |  |
| `Intereses` | `InterestsScreen` |  |
| `Habilidades` | `SkillsScreen` |  |
| `Evidencias` | `EvidencesScreen` |  |
| `Colaboracion` | `CollaborationScreen` |  |
| `Progreso` | `ProgressScreen` |  |
| `Trayectoria` | `TrajectoryScreen` |  |
| `MiPortafolio` | `ProjectsScreen` |  |
| `DetalleProyecto` | `ProjectDetailScreen` |  |
| `ListaActividades` | `ActivitiesScreen` |  |
| `MisActividades` | `MyActivitiesScreen` |  |
| `Biblioteca` | `LibraryScreen` |  |
| `Inicio` | `HomeScreen` |  |
| `Perfil` | `PerfilStack` |  |
| `Actividades` | `ActividadesStack` |  |
| `Proyectos` | `ProyectosStack` |  |
| `Afinidad` | `AffinityScreen` |  |
| `Avisos` | `NotificationsScreen` |  |
| `Bienvenida` |  |  |
| `Login` | `LoginScreen` |  |

#### constante `tabIcon` (interna)

Icono de una pestaña. Se resuelve por el nombre de la ruta, de modo que
agregar una pestaña solo exige agregar su entrada en TAB_ICON.

#### función `LogoutButton` (interna)

Firma: `()`

#### función `PerfilStack` (interna)

Firma: `()`

#### función `ProyectosStack` (interna)

Firma: `()`

#### función `ActividadesStack` (interna)

Firma: `()`

#### función `StudentTabs` (interna)

Firma: `()`

#### función `StudentGate` (interna)

La app del estudiante empieza por la bienvenida (correcciones de QA): hasta
terminarla no ve las pestañas, igual que en la web. Si la consulta falla, no
lo encierra: deja pasar y la bienvenida se le ofrecerá en la próxima sesión.

Firma: `()`

#### función `RootNavigator`

Firma: `()`

#### constante `EN_LA_WEB` (interna)

V7: lo que cada rol encuentra en la web, dicho en simple, para que quien
entra con una sesión antigua sepa a dónde ir. La regla no cambia: la app es
solo del Estudiante (V2 §67).

#### función `SoloEstudiantes` (interna)

Firma: `()`

#### función `insigniaDeAvisos` (interna)

El número de avisos sin leer en la pestaña: nada si no hay, «99+» si son muchos.

Firma: `(n: number) → string | number | undefined`

## Capa de servicios: cada función y el endpoint que llama

### `authService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `login` | `POST /auth/login` |  |
| `me` | `GET /auth/me` |  |
| `logout` | `POST /auth/logout` | Cierra la sesión en el servidor, no solo en el teléfono (§14). |

### `activationService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `request` | `POST /activation/request` |  |
| `activate` | `POST /activation/activate` |  |
| `forgotPassword` | `POST /activation/forgot-password` |  |
| `resetPassword` | `POST /activation/reset-password` |  |

### `catalogService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `areas` | `GET /academic-areas` |  |
| `skills` | `GET /skills` |  |
| `activityCategories` | `GET /activity-categories` | Catálogo administrable de categorías de actividad (RF4). |

### `profileService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `getMine` | `GET /profiles/me` |  |
| `create` | `POST /profiles/me` |  |
| `update` | `PATCH /profiles/me` |  |
| `summary` | `GET /profiles/me/summary` |  |
| `allowedView` | `GET /profiles/:x/allowed` |  |
| `listStudents` | `GET /profiles/students` | Directorio con el alcance aplicado: { scope, students }. |
| `searchPeers` | `GET /profiles/peers` | Busqueda de companeros por nombre (RF14). Devuelve una tarjeta minima: nombre y semestre, sin correo. Exige al menos 2 caracteres. |
| `setPreferredAreas` | `PUT /profiles/me/preferred-areas` | Áreas de preferencia: selección del catálogo con prioridad 1-5 (RF5). |
| `freeInterests` | `GET /profiles/me/free-interests` | Intereses en texto libre, distintos de las áreas de preferencia (RF5). |
| `addFreeInterest` | `POST /profiles/me/free-interests` |  |
| `updateFreeInterest` | `PATCH /profiles/me/free-interests/:x` |  |
| `removeFreeInterest` | `DELETE /profiles/me/free-interests/:x` |  |
| `skillInterests` | `GET /profiles/me/skill-interests` | Tecnologías que me interesan o quiero mejorar (V2 §21). Reemplazo completo. |
| `replaceSkillInterests` | `PUT /profiles/me/skill-interests` |  |
| `confirmInstitutional` | `POST /profiles/me/onboarding/institutional-confirmation` |  |
| `onboardingPrivacy` | `POST /profiles/me/onboarding/privacy` |  |
| `onboarding` | `GET /profiles/me/onboarding` | Estado de la bienvenida: mientras no termine, la app muestra el asistente. |
| `saveOnboardingStep` | `PATCH /profiles/me/onboarding` |  |
| `completeOnboarding` | `POST /profiles/me/onboarding/complete` |  |

### `activityService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `list` | `GET /activities` |  |
| `page` | `GET /activities` | V3 B23: una página del listado, con lo más próximo primero. |
| `get` | `GET /activities/:x` | Detalle: para el estudiante incluye su propio estado y si puede inscribirse. |
| `myRegistrations` | `GET /activities/my-registrations` |  |
| `favorite` | `PUT /activities/:x/favorite` | V6 §9.1: «Guardar» es un favorito de acceso rápido; no cambia recomendaciones. |
| `unfavorite` | `DELETE /activities/:x/favorite` |  |
| `register` | `POST /activities/:x/register` |  |
| `cancelRegistration` | `POST /activities/:x/cancel-registration` | Baja voluntaria, solo antes de que confirmen la participacion (§23). |

### `libraryService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `list` | `GET /library` |  |
| `favorite` | `PUT /library/:x/favorite` |  |
| `unfavorite` | `DELETE /library/:x/favorite` |  |

### `projectService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `mine` | `GET /projects/my` | Portafolio del estudiante: propios y aquellos donde es integrante aceptado. |
| `get` | `GET /projects/:x` |  |
| `create` | `POST /projects` |  |
| `update` | `PATCH /projects/:x` |  |
| `readiness` | `GET /projects/:x/readiness` | V3 §22: qué le falta para pasar a ACTIVE. |
| `members` | `GET /projects/:x/members` |  |
| `removeMember` | `DELETE /projects/:x/members/:x` |  |
| `membersDetailed` | `GET /projects/:x/members/detailed` | Integrantes con su contribucion y sus tecnologias (§33, §34). |
| `confirmMyContribution` | `PUT /projects/:x/my-contribution` | Confirmar la contribucion propia (§33). |
| `checks` | `GET /projects/:x/checks` | Nivel de respaldo y estado de repositorio y demo (§36, §37, §39). |
| `timeline` | `GET /projects/:x/timeline` | Bitacora del proyecto (§41). |

### `projectInvitationService`

Invitaciones a integrar proyectos (RF14).

| Función | Endpoint(s) | Nota |
|---|---|---|
| `ofProject` | `GET /projects/:x/invitations` | Invitaciones enviadas desde un proyecto propio. |
| `invite` | `POST /projects/:x/invitations` |  |
| `cancel` | `PATCH /projects/:x/invitations/:x/cancel` |  |
| `mine` | `GET /projects/invitations/mine` | Invitaciones recibidas por el estudiante. |
| `respond` | `PATCH /projects/invitations/:x` |  |

### `projectFeedbackService`

Retroalimentación académica del docente sobre un proyecto (RF16).

| Función | Endpoint(s) | Nota |
|---|---|---|
| `list` | `GET /projects/:x/feedback` |  |

### `BACKING_TIER_LABEL`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `declared` |  |  |
| `supported` |  |  |
| `corroborated` |  |  |
| `flagged` |  |  |

### `BACKING_TIER_HELP`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `declared` |  |  |
| `supported` |  |  |
| `corroborated` |  |  |
| `flagged` |  |  |

### `uploadService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `upload` | `POST /uploads` | En React Native el archivo se envia por su uri; no se lee a memoria. El objeto { uri, name, type } es la forma que FormData espera aqui. |
| `fileUrl` |  |  |

### `validationService`

Consulta del Motor de Validacion (§26).

| Función | Endpoint(s) | Nota |
|---|---|---|
| `forResource` | `GET /validation/:x/:x` |  |

### `evidenceService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `create` | `POST /evidences` |  |
| `mine` | `GET /evidences/my` |  |
| `remove` | `DELETE /evidences/:x` |  |
| `add` | `POST /projects/:x/evidences` |  |

### `certificateService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `mine` | `GET /certificates/external/my` |  |
| `create` | `POST /certificates/external` |  |
| `remove` | `DELETE /certificates/external/:x` |  |
| `eligibleOpportunities` | `GET /certificates/external/eligible-opportunities` | V3 §15: oportunidades terminadas en las que ya puede adjuntar la credencial. |

### `constancyService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `mine` | `GET /constancies/internal/my` |  |

### `collaborationService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `myChannels` | `GET /profiles/me/contact-channels` |  |
| `saveChannels` | `PUT /profiles/me/contact-channels` |  |
| `myPublicLink` | `GET /profiles/me/public-link` |  |
| `rotatePublicLink` | `POST /profiles/me/public-link/rotate` |  |
| `requestContact` | `POST /contacts/requests` |  |
| `publicProfile` | `GET /public/profiles/:x` | V7.1 §12.1: el perfil al que lleva un QR; la API decide si existe y qué campos se ven. |
| `searchPeople` | `GET /contacts/search` | V7.1 §12.1: por nombre y apellidos (sin tildes, coma ni orden), mínimo 3 letras, hasta 10, sin correos. |
| `receivedRequests` | `GET /contacts/requests/received` |  |
| `decideContactRequest` | `PATCH /contacts/requests/:x` |  |
| `contacts` | `GET /contacts` |  |
| `myTeamInvitations` | `GET /teams/invitations/mine` |  |
| `decideTeamInvitation` | `PATCH /teams/invitations/:x` |  |
| `openNeeds` | `GET /team-needs` |  |
| `applyToNeed` | `POST /team-needs/:x/applications` |  |
| `myApplications` | `GET /team-applications/mine` |  |
| `withdrawApplication` | `DELETE /team-applications/:x` |  |

### `notificationService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `mine` | `GET /notifications/me` |  |
| `unreadCount` | `GET /notifications/me/unread-count` |  |
| `markRead` | `PATCH /notifications/:x/read` |  |
| `markAllRead` | `POST /notifications/me/read-all` |  |

### `trajectoryService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `history` | `GET /trajectory/me` |  |

### `gamificationService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `myProgress` | `GET /gamification/me` |  |
| `wallet` | `GET /gamification/me/wallet` | Saldo canjeable y puntos de la semana, el mes y el año. |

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

### `recommendationService`

| Función | Endpoint(s) | Nota |
|---|---|---|
| `mine` | `GET /recommendations/me` |  |
| `detail` | `GET /recommendations/me/:x` | Abrir el detalle marca la recomendacion como vista (markAsViewed). |
| `decide` | `PATCH /recommendations/me/:x` |  |
| `history` | `GET /recommendations/me/history?status=:x` |  |
| `rules` | `GET /recommendations/rules` |  |

## Infraestructura del cliente

### `mobile/src/api/client.ts`

#### constante `tokenStore`

Almacen de sesion (§14).

Ambos tokens viven en SecureStore, no en AsyncStorage: en Android quedan
cifrados con la clave del dispositivo, de modo que otra aplicacion no puede
leerlos. El access dura minutos; el refresh es el que de verdad importa y el
servidor puede revocarlo en cualquier momento.

#### constante `CLIENT_HEADER`

V2 §67: la app móvil es del Estudiante. Se identifica en cada pedido y la
API rechaza el inicio de sesión de otros roles desde aquí; personal docente,
dirección, sociedad y administración usan la web.

Valor: `{ 'X-Afinia-Client': 'mobile' }`

#### constante `api`

Valor: `axios.create({ baseURL: API_URL, headers: CLIENT_HEADER })`

#### constante `setUnauthorizedHandler`

#### constante `refreshing` (interna)

Renovacion en curso.

Una pantalla suele lanzar varias peticiones a la vez. Si el access acaba de
caducar, todas fallarian con 401 y cada una pediria su propio refresh; como
el refresh rota en cada canje, solo la primera funcionaria y el resto
cerraria la sesion. Compartiendo la promesa, solo se canjea una vez.

Valor: `null`

#### función `renovarSesion` (interna)

Firma: `() → Promise<string | null>`

#### función `apiError`

Firma: `(error: unknown, fallback = 'Ocurrió un error.') → string`

### `mobile/src/archivos.ts`

#### función `abrirArchivo`

Abrir un archivo subido (evidencia, certificado). `/api/files/:key` exige
sesión con el token en la cabecera: abrirlo con el navegador del teléfono
daba 401. Se descarga con el token a la caché de la app y se ofrece con el
visor del sistema (PDF, imagen); nunca queda en una carpeta pública.

Firma: `(relativa: string, nombre = 'archivo') → Promise<void>`

### `mobile/src/auth/AuthContext.tsx`

#### función `AuthProvider`

Firma: `({ children }: Readonly<{ children: ReactNode }>)`

#### función `useAuth`

Firma: `()`

### `mobile/src/components/EscanerQr.tsx`

#### función `EscanerQr`

V7.1 §12.1 (T04): cámara para leer el QR de un perfil compartible.

Solo lee códigos QR y entrega el texto una única vez; qué hacer con él lo
decide `leerQrDePerfil` (nunca se abre una URL desde aquí). El permiso de
cámara lo pide la pantalla cuando la persona toca «Escanear QR».

Firma: `({ visible, onLeido, onCerrar }: Readonly<{ visible: boolean; onLeido: (texto: string) => void; onCerrar: () => void; }>)`

### `mobile/src/components/ImagenProtegida.tsx`

#### función `ImagenProtegida`

Imagen de una actividad o de un recurso (V3.2 §18.3, §35). `/api/files/:key`
exige sesión, así que se pide con el token en la cabecera; la ruta que da la
API es relativa a su origen.

Firma: `({ src, style, fallback = null, }: Readonly<{ src: string; style?: StyleProp<ImageStyle>; fallback?: ReactNode }>)`

### `mobile/src/components/PriorityPicker.tsx`

#### constante `NIVELES` (interna)

Interés en un área, en tres intensidades con nombre (V7.1 §10.1).

Igual que la web: «Mucho», «Bastante» y «Un poco». Por dentro siguen siendo
las prioridades 1, 3 y 5 de §18, así que el orden de las recomendaciones no
cambia. Una prioridad intermedia guardada antes (2 o 4) se muestra en la
intensidad más cercana.

`0` significa «sin declarar».

Valor: `[ { valor: 0, label: '—' }, { valor: 1, label: 'Mucho' }, { valor: 3, label: 'Bastante' }, { valor: 5, label: 'Un poco' }, ]`

#### función `nivelDeInteres`

Una prioridad cualquiera (1-5) llevada a la intensidad más cercana.

Firma: `(prioridad: number) → number`

#### función `PriorityPicker`

Firma: `({ value, onChange, }: Readonly<{ value: number; onChange: (v: number) => void; }>)`

### `mobile/src/components/feedback.tsx`

#### tipo `ToastKind` (interna)

Avisos flotantes y confirmaciones de la aplicacion movil.

Es el equivalente de lo que el panel web ya tenia: en lugar de dejar un
texto de exito colgado dentro de la pantalla, el aviso aparece encima y se
va solo; y en lugar del dialogo del sistema, una ventana centrada que se ve
igual en Android y en iOS. Se usa solo la API de React Native.

#### constante `LIFE` (interna)

El error se lee mas despacio que una confirmacion.

Valor: `{ success: 3200, info: 3800, error: 6000 }`

#### función `ToastProvider`

Firma: `({ children }: Readonly<{ children: ReactNode }>)`

#### función `ToastStack` (interna)

Firma: `({ items, onDismiss, }: Readonly<{ items: ToastItem[]; onDismiss: (id: number) => void; }>)`

#### función `ToastRow` (interna)

Firma: `({ item, onDismiss }: Readonly<{ item: ToastItem; onDismiss: () => void }>)`

#### función `useToast`

Fuera del proveedor no falla: simplemente no muestra nada.

Firma: `() → ToastApi`

#### función `ConfirmProvider`

Firma: `({ children }: Readonly<{ children: ReactNode }>)`

#### función `useConfirm`

Fuera del proveedor se resuelve en true: no bloquea la accion.

Firma: `() → ConfirmFn`

### `mobile/src/components/icons.tsx`

#### tipo `IconName`

Iconos de la aplicacion movil.

Se usa Feather, que es exactamente el mismo conjunto que el panel web
consume a traves de `react-icons/fi`: la lupa, la papelera o el calendario se
dibujan igual en los dos clientes.

Antes se usaban caracteres Unicode sueltos ("⌕", "☷", "✦"). Se veian
distintos en cada telefono y en Android varios caian en el cuadro vacio de
"glifo no disponible", porque dependian de la fuente del sistema. Una fuente
de iconos empaquetada con la aplicacion no depende de nada externo.

#### función `Icon`

Firma: `({ name, size = 16, color = colors.gray500, style, }: Readonly<{ name: IconName; size?: number; color?: string; style?: StyleProp<TextStyle>; }>)`

#### constante `TAB_ICON`

Icono de cada pestaña de la barra inferior, por rol.

### `mobile/src/components/ui.tsx`

#### función `Screen`

Firma: `({ children, refreshing, onRefresh, }: Readonly<{ children: ReactNode; refreshing?: boolean; onRefresh?: () => void; }>)`

#### función `Card`

Firma: `({ children, title }: Readonly<{ children: ReactNode; title?: string }>)`

#### función `H1`

Firma: `({ children }: Readonly<{ children: ReactNode }>)`

#### función `Muted`

Firma: `({ children }: Readonly<{ children: ReactNode }>)`

#### función `Button`

Boton de la aplicacion. `loading` evita el doble envio: mientras dura la
peticion muestra un indicador y deja de responder.

Firma: `({ title, onPress, variant = 'primary', disabled, loading, small, icon, }: Readonly<{ title: string; onPress: () => void; variant?: 'primary' | 'secondary' | …)`

#### función `Field`

Firma: `({ label, value, onChangeText, placeholder, secureTextEntry, keyboardType, multiline, }: Readonly<{ label: string; value: string; onChangeText: (t: string) =>…)`

#### función `Badge`

Firma: `({ children, color = colors.gray500 }: Readonly<{ children: ReactNode; color?: string }>)`

#### función `Loading`

Firma: `()`

#### función `EmptyState`

Firma: `({ message = 'Sin datos.', icon, action, }: Readonly<{ message?: string; icon?: IconName; action?: ReactNode; }>)`

#### función `PageHeader`

Encabezado de pantalla: titulo, explicacion y, si hace falta, una accion.

Firma: `({ title, description, right, }: Readonly<{ title: string; description?: string; right?: ReactNode; }>)`

#### función `SearchInput`

Buscador con boton de limpiar. El icono es texto: no hay libreria de iconos.

Firma: `({ value, onChangeText, placeholder = 'Buscar…', }: Readonly<{ value: string; onChangeText: (t: string) => void; placeholder?: string; }>)`

#### función `singular`

«1 proyecto», no «1 proyectos»: actividades → actividad, áreas → área.

Firma: `(noun: string) → string`

#### función `ResultCount`

Firma: `({ shown, total, noun = 'resultados', }: Readonly<{ shown: number; total: number; noun?: string; }>)`

#### función `Skeleton`

Bloque gris que late mientras llegan los datos, en lugar de una pantalla vacia.

Firma: `({ height = 14, width }: Readonly<{ height?: number; width?: number | string }>)`

#### función `SkeletonCards`

Firma: `({ count = 3 }: Readonly<{ count?: number }>)`

#### función `ProgressBar`

Barra de progreso con avance animado.

Firma: `({ value, label, tone = colors.bordo, }: Readonly<{ value: number; label?: string; tone?: string; }>)`

#### función `FadeIn`

Entrada escalonada de una tarjeta de la lista.

Firma: `({ children, index = 0 }: Readonly<{ children: ReactNode; index?: number }>)`

#### función `Chip`

Filtro rapido en forma de pastilla.

Firma: `({ label, on, onPress, }: Readonly<{ label: string; on: boolean; onPress: () => void; }>)`

#### función `ErrorText`

Firma: `({ message }: Readonly<{ message: string }>)`

#### función `Success`

Firma: `({ message }: Readonly<{ message: string }>)`

### `mobile/src/config.ts`

#### constante `API_PORT` (interna)

Puerto de la API. Coincide con API_PORT del .env de la raiz.

Valor: `3010`

#### función `expoHost` (interna)

Host del servidor de desarrollo, segun Expo. Es la via que siempre existe.

Firma: `() → string | null`

#### función `packagerHost` (interna)

Host segun el propio React Native. Se conserva como respaldo porque no
depende de Expo, aunque con la Nueva Arquitectura puede no estar disponible.

Firma: `() → string | null`

#### función `resolveApiUrl` (interna)

Firma: `() → string`

#### constante `API_URL`

Valor: `resolveApiUrl()`

### `mobile/src/constants.ts`

#### constante `ROLE_LABEL`

Valor: `{ STUDENT: 'Estudiante', TEACHER: 'Docente', CAREER_DIRECTOR: 'Director de carrera', SCIENTIFIC_SOCIETY: 'Sociedad científica', ADMIN: 'Administrador', }`

#### constante `ACTIVITY_STATUS_LABEL`

Valor: `{ draft: 'Borrador', published: 'Publicada', open: 'Abierta', closed: 'Cerrada', finished: 'Finalizada', cancelled: 'Cancelada', }`

#### constante `REGISTRATION_STATUS_LABEL`

#### constante `ACTIVITY_TYPE_LABEL`

Valor: `{ academica: 'Académica', extracurricular: 'Extracurricular', }`

#### constante `ACTIVITY_STATUSES`

Valor: `['draft', 'published', 'open', 'closed', 'finished', 'cancelled']`

#### constante `CATEGORIES_BY_TYPE`

Categorías propias de cada tipo, según el documento del proyecto.

#### constante `lbl`

### `mobile/src/fechas.ts`

#### constante `ZONA`

V3.2 §38: fechas y horas en la zona de la institución (America/La_Paz),
sea cual sea la del teléfono, igual que la web.

Valor: `'America/La_Paz'`

#### función `fechaHora`

Firma: `(iso?: string | null, opciones: Intl.DateTimeFormatOptions = {}) → string`

#### función `soloFecha`

Firma: `(iso?: string | null) → string`

#### función `soloHora`

Solo la hora, para el fin de una actividad del mismo día.

Firma: `(iso?: string | null) → string`

#### función `rango`

El fin se escribe entero solo si cae otro día que el inicio.

Firma: `(inicio?: string | null, fin?: string | null) → string`

### `mobile/src/hooks/useAsync.ts`

> Carga de datos de una pantalla, con memoria de la sesión.
> 
> Si la pantalla ya se abrió, devuelve al instante lo último que mostró y
> pide lo fresco en segundo plano (`loading` en `true` con `data` presente
> significa «recargando»). Un pedido viejo que llega tarde se descarta.

#### función `claveDeVista`

Clave de la memoria de una pantalla: el código de la función que carga y sus
dependencias. Hermes (la app compilada y Expo Go) no conserva ese código:
toString() devuelve lo mismo para todas las funciones y dos pantallas
distintas compartirían datos (Mi trayectoria recibía los de otra pantalla y
se cerraba). Sin código disponible, la pantalla no usa la memoria.

Firma: `(fn: () => unknown, deps: unknown[]) → string | null`

#### función `useAsync`

Firma: `(fn: () => Promise<T>, deps: unknown[] = [])`

### `mobile/src/hooks/useCategoryLabel.ts`

#### función `useCategoryLabel`

Nombre visible de una categoría de actividad, tomado del catálogo real.

Las categorías las administra el administrador (§21): puede agregar una
mañana. Antes cada pantalla del móvil las traía escritas a mano, así que una
categoría nueva se mostraba con su valor interno —«club_estudio»— mientras la
web, que sí lee el catálogo, mostraba su nombre. Dos clientes, dos verdades,
sobre el mismo dato.

Mientras el catálogo no ha llegado, o si la petición falla, se devuelve el
valor tal cual: es feo, pero es cierto, y no deja la fila vacía.

Firma: `() → (value: string) => string`

### `mobile/src/hooks/viewCache.ts`

#### constante `memoria` (interna)

Memoria de lo último que mostró cada pantalla, durante la sesión.

Al volver a una pantalla ya vista se pinta al instante con estos datos y se
pide la versión fresca en segundo plano. Así abrir una pantalla no pasa por
«esqueleto → contenido» cada vez. Vive solo en memoria y se borra al
iniciar o cerrar sesión: nunca se ven datos de otra persona.

Valor: `new Map<string, unknown>()`

#### constante `viewCache`

#### función `claveDeps`

Firma: `(deps: unknown[]) → string`

### `mobile/src/qrPerfil.ts`

> V7.1 §12.1 (T04, T05): qué hacer con el texto de un QR escaneado.
> 
> Solo se acepta el enlace de un perfil compartible de Afinia:
> `http(s)://<el mismo servidor que el enlace propio>/p/<identificador>`. No se
> siguen URLs arbitrarias ni se abre el navegador: de un QR válido solo se
> extrae el identificador, y el perfil se pide a la API, que decide si existe
> y qué campos se ven. Un QR de otro sitio, con usuario y contraseña, con
> parámetros o con un identificador mal formado se descarta con un mensaje.
> 
> Sin dependencias de React Native: lo prueban las unitarias de la API
> (api/test/unit/v7-qr-perfil.test.ts).

#### constante `ALFABETO_IDENTIFICADOR`

Mismo alfabeto y largo que `PUBLIC_SLUG_ALPHABET` y `PUBLIC_SLUG_LENGTH` de shared.

Valor: `'23456789bcdfghjkmnpqrstvwxyz'`

#### constante `LARGO_IDENTIFICADOR`

Valor: `12`

#### función `servidorDe`

Servidor (host y puerto, en minúsculas) de un enlace http(s), o null.

Firma: `(url: string | null | undefined) → string | null`

#### función `identificadorValido` (interna)

Firma: `(slug: string) → boolean`

#### función `leerQrDePerfil`

@param texto lo que leyó la cámara.
@param enlacePropio el enlace del propio perfil: dice cuál es el servidor de Afinia.

Firma: `(texto: string, enlacePropio: string | null | undefined) → LecturaDeQr`

### `mobile/src/theme.ts`

#### constante `colors`

#### constante `tints`

V7: los mismos tonos de los accesos de la web (rosa, azul, verde, ámbar,
bordó y cian), para que el inicio se vea igual en los dos clientes.

Valor: `[ { fg: '#db2777', bg: '#fdf2f8' }, { fg: '#2563eb', bg: '#eff6ff' }, { fg: '#059669', bg: '#ecfdf5' }, { fg: '#d97706', bg: '#fffbeb' }, { fg: '#6b1220', bg: '#f3e3e6' }, { fg: '#0891b2', bg: '#ecfeff' }, ]`

#### constante `shadow`

Sombra suave con tinte bordó, como las tarjetas de la web.

Valor: `{ shadowColor: '#6b1220', shadowOpacity: 0.08, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 2, }`

#### constante `affinityColor`

#### constante `registrationColor`

## Pantallas

### `mobile/src/screens/LoginScreen.tsx` (300 líneas)

#### tipo `Modo` (interna)

Pantallas de entrada (§9, §12, §13).

No hay registro: la cuenta la crea la universidad y su titular la activa
con lo que recibe en su correo institucional. En el teléfono se usa el
**código de seis dígitos** de ese correo: antes había que pegar un token de
43 caracteres, que en un móvil es casi imposible de copiar bien.

#### función `requisitos` (interna)

Misma política que el servidor (V2 §17), incluida la regla del correo.

Firma: `(p: string, email: string)`

#### función `reloj` (interna)

Firma: `(seg: number) → string`

#### función `LoginScreen`

Firma: `()`

#### función `colorDeAvance` (interna)

El color de la barra de la contraseña: verde completa, ámbar a medias, rojo si falta mucho.

Firma: `(avance: number) → string`

**Llamadas a la API:** `activationService.forgotPassword`, `activationService.activate`, `activationService.resetPassword`, `activationService.request`

**Componentes propios:** `Field, Button, ErrorText, Success`, `Icon`

### `mobile/src/screens/student/ActivitiesScreen.tsx` (632 líneas)

#### constante `RESULTADO` (interna)

V3.2 §28: lo que la actividad genera al terminar, como en la web.

#### constante `areasDe` (interna)

V3.2 §13: todas las áreas de la actividad y sus habilidades.

#### función `textoDeSolicitud` (interna)

V6 §4.1: cómo se admite la solicitud (mismo texto que la web).

Firma: `(auto: boolean, capacidad?: number | null) → string`

#### función `textoDeEstado` (interna)

V5 §6: el estado de la participación, en palabras del estudiante.

Firma: `(mine: MiParticipacion, externa: boolean) → string`

#### función `resueltaPorElResponsable` (interna)

§23: lo que ya registró el responsable no se cambia desde la app.

Firma: `(mine: MiParticipacion | null | undefined, externa: boolean) → boolean`

#### función `ActivitiesScreen`

Firma: `({ navigation }: any)`

#### función `mensajeSinActividades` (interna)

Por qué la lista está vacía: la búsqueda, los filtros o que no hay nada publicado.

Firma: `(query: string, hasFilters: boolean) → string`

#### función `DatosDeActividad` (interna)

Fechas, lugar, áreas, responsables, contactos y cupo de una actividad abierta.

Firma: `({ d }: Readonly<{ d: any }>)`

**Llamadas a la API:** `activityService.page`, `catalogService.activityCategories`, `catalogService.areas`, `activityService.get`, `activityService.register`, `activityService.unfavorite`, `activityService.favorite`, `activityService.cancelRegistration`

**Componentes propios:** `ImagenProtegida`, `Screen, Card, Muted, Button, Chip, ErrorText, EmptyState, FadeIn, Badge, Field, PageHeader, ResultCount, SearchInput, SkeletonCards,`, `useConfirm, useToast`, `Icon`

**Títulos visibles:** «Actividades», «Biblioteca de recursos», «Limpiar filtros», «Quitar filtros», «Abrir la reunión», «Abrir enlace externo»

### `mobile/src/screens/student/ActivityTabs.tsx` (102 líneas)

#### función `ParaTi`

«Para ti» dentro de Actividades: las oportunidades sugeridas con su motivo
en palabras. V6 §9.1: sin «No me interesa» ni «Más sugerencias»; «Guardar»
es un favorito que no cambia el orden.

Firma: `()`

#### función `MisInscripciones`

Inscritas e Historial, desde tus inscripciones.

Firma: `({ grupo }: Readonly<{ grupo: keyof typeof GRUPOS }>)`

**Llamadas a la API:** `recommendationService.mine`, `activityService.unfavorite`, `activityService.favorite`, `activityService.myRegistrations`

**Componentes propios:** `Badge, Button, EmptyState, ErrorText, Muted, SkeletonCards`, `useToast`

### `mobile/src/screens/student/AffinityScreen.tsx` (498 líneas)

#### constante `LEVEL_LABEL` (interna)

Pantalla "Mis afinidades" (RF17).

Es el medio que el documento asigna al requerimiento, y cubre sus dos
salidas: mostrar las areas con su nivel, o informar de forma explicita que
todavia no hay informacion suficiente para orientar.

Cada area se puede abrir para ver POR QUE tiene ese puntaje. Esa es la parte
que convierte un numero en orientacion: RN-15 dice que la afinidad es
complementaria y orientativa, y una orientacion que no se explica no sirve
para orientar a nadie.

Valor: `{ high: 'Alta', medium: 'Media', low: 'Baja', }`

#### constante `FAMILY_LABEL` (interna)

Familias de prueba de §53 y §54, en las palabras del estudiante.

Valor: `{ preference: 'Lo que declaras', activity: 'Actividades', project: 'Proyectos', external_certificate: 'Certificados externos', academic_review: 'Revisión académica', other: 'Otras señales', }`

#### función `AffinityScreen`

Firma: `()`

**Llamadas a la API:** `affinityService.summary`, `affinityService.history`, `affinityService.recalculateMine`, `affinityService.breakdown`, `affinityService.weights`

**Componentes propios:** `Screen, Card, Muted, Button, Chip, EmptyState, ErrorText, FadeIn, Badge, PageHeader, SkeletonCards,`, `useConfirm, useToast`

**Títulos visibles:** «Mis afinidades», «Recalcular mis afinidades», «Todavía no hay trayectoria respaldada»

### `mobile/src/screens/student/CollaborationScreen.tsx` (445 líneas)

#### constante `CANALES` (interna)

Colaboracion en el movil (§43, §45, §46).

El telefono es donde se piden y se responden contactos, y donde se contestan
las invitaciones a un equipo: son cosas que pasan en un pasillo, no sentado.

El codigo QR se imprime desde la web. Dibujarlo aqui pediria una libreria de
SVG que el proyecto no tiene, y el enlace se comparte igual de bien copiado.

#### función `MisCanales` (interna)

«Cómo contactarte» (V2 §59). La validación es la del servidor: aquí solo se
escribe y se muestra el error del canal que no pasó.

Firma: `()`

#### función `CollaborationScreen`

Firma: `()`

**Llamadas a la API:** `collaborationService.myChannels`, `collaborationService.saveChannels`, `collaborationService.myPublicLink`, `collaborationService.contacts`, `collaborationService.receivedRequests`, `collaborationService.myTeamInvitations`, `collaborationService.searchPeople`, `collaborationService.rotatePublicLink`, `collaborationService.publicProfile`, `collaborationService.requestContact`, `collaborationService.decideContactRequest`, `collaborationService.decideTeamInvitation`

**Componentes propios:** `EscanerQr`, `Badge, Button, Card, EmptyState, Field, Muted, SkeletonCards,`, `useConfirm, useToast`

**Títulos visibles:** «Cómo contactarte», «Guardar canales», «Mi perfil compartible», «Cambiar identificador», «Buscar a alguien», «Buscar», «Escanear QR», «Abrir ajustes», «Solicitar contacto», «Aceptar», «Rechazar», «Declinar», «Mis contactos»

### `mobile/src/screens/student/EvidencesScreen.tsx` (650 líneas)

#### constante `MAX_BYTES` (interna)

§27.3: maximo por archivo.

Valor: `10 * 1024 * 1024`

#### función `EvidencesScreen`

Firma: `()`

#### función `useFilePicker` (interna)

Firma: `(onError: (m: string) => void)`

#### función `Picker` (interna)

Firma: `({ label, options, value, onChange, emptyLabel, }: Readonly<{ label: string; options: { id: string; label: string }[]; value: string; onChange: (v: string) =>…)`

#### función `CertificateForm` (interna)

Firma: `({ areas, onSaved, onError, }: Readonly<{ areas: any[]; onSaved: () => void; onError: (m: string) => void; }>)`

#### función `tituloDeAdjunto` (interna)

El botón de adjuntar: subiendo, cambiar el que ya hay o adjuntar uno.

Firma: `(subiendo: boolean, hayArchivo: boolean) → string`

**Llamadas a la API:** `evidenceService.mine`, `certificateService.mine`, `constancyService.mine`, `catalogService.areas`, `evidenceService.remove`, `certificateService.remove`, `uploadService.upload`, `certificateService.eligibleOpportunities`, `certificateService.create`

**Componentes propios:** `Screen, Card, Muted, Field, Button, EmptyState, FadeIn, Badge, PageHeader, ResultCount, SearchInput, SkeletonCards,`, `useConfirm, useToast`

**Títulos visibles:** «Credenciales y constancias», «Limpiar búsqueda», «Abrir», «Eliminar», «Ver», «Adjuntar credencial externa», «Enviar a revisión»

### `mobile/src/screens/student/HomeScreen.tsx` (247 líneas)

> V7: el inicio de la app se ve como el de la web: saludo, «tu siguiente
> paso», cifras y accesos con palabras simples. Mismos datos que antes
> (/profiles/me/summary); los accesos solo abren pantallas que ya existen.

#### función `siguientePaso` (interna)

El paso más útil que le falta dar, como en la web.

Firma: `(d: any) → { titulo: string; texto: string; cta: string; ir: Destino }`

#### función `HomeScreen`

Firma: `({ navigation }: any)`

#### función `Hero` (interna)

Tarjeta de saludo con fondo bordó, círculos que flotan y el avance del perfil.

Firma: `({ nombre, semestre, avance, onPerfil }: Readonly<{ nombre?: string; semestre?: number | null; avance?: number; onPerfil: () => void }>)`

#### función `Fila` (interna)

Firma: `({ icon, texto }: Readonly<{ icon: IconName; texto: string }>)`

**Llamadas a la API:** `profileService.summary`

**Componentes propios:** `Icon, type IconName`, `Screen, Card, Muted, ErrorText, Badge, Button, FadeIn, ProgressBar, SkeletonCards,`

**Títulos visibles:** «Aún no tienes perfil», «Completar perfil», «Tus áreas fuertes», «Lo que ya cargaste»

### `mobile/src/screens/student/InterestsScreen.tsx` (150 líneas)

#### función `InterestsScreen`

Intereses por area del estudiante (RF5).

El estudiante no crea intereses: elige del catalogo de areas de la carrera y
le pone una prioridad de 1 a 5. Es exactamente lo que ofrece el panel web en
"Intereses y habilidades", para que el mismo dato se declare igual desde
cualquiera de los dos clientes.

Firma: `()`

**Llamadas a la API:** `catalogService.areas`, `profileService.setPreferredAreas`

**Componentes propios:** `Screen, Card, Muted, Button, EmptyState, PageHeader, ResultCount, SearchInput, SkeletonCards,`, `useToast`, `PriorityPicker`

**Títulos visibles:** «Intereses por área», «Limpiar búsqueda», «Guardar intereses»

### `mobile/src/screens/student/LibraryScreen.tsx` (162 líneas)

#### función `LibraryScreen`

Biblioteca de recursos (V3.2 §35), igual que en la web: búsqueda, filtro
por área y favoritos. Marcar un favorito es una señal secundaria para las
recomendaciones; no suma afinidad.

Firma: `()`

#### función `mensajeSinRecursos` (interna)

Por qué no hay recursos: sin favoritos, sin coincidencias o sin nada publicado.

Firma: `(favoritos: boolean, buscando: boolean) → string`

**Llamadas a la API:** `libraryService.list`, `libraryService.favorite`, `libraryService.unfavorite`

**Componentes propios:** `Badge, Button, Card, Chip, EmptyState, ErrorText, FadeIn, Muted, PageHeader, ResultCount, Screen, SearchInput, SkeletonCards,`, `useToast`, `Icon`, `ImagenProtegida`

**Títulos visibles:** «Biblioteca», «Abrir», «Ver material»

### `mobile/src/screens/student/MyActivitiesScreen.tsx` (145 líneas)

#### función `MyActivitiesScreen`

Firma: `()`

**Llamadas a la API:** `activityService.myRegistrations`

**Componentes propios:** `Screen, Card, Muted, ErrorText, EmptyState, Badge, Button, FadeIn, PageHeader, ResultCount, SearchInput, SkeletonCards,`

**Títulos visibles:** «Mis actividades», «Limpiar búsqueda»

### `mobile/src/screens/student/NotificationsScreen.tsx` (126 líneas)

#### función `destino` (interna)

A qué pantalla de la app lleva el enlace web de cada aviso.

Firma: `(link: string | null) → [string, Record<string, unknown>?] | null`

#### función `cuando` (interna)

Firma: `(fecha: string)`

#### función `NotificationsScreen`

Centro de notificaciones (V3 §33), el mismo de la web: qué pasó y adónde
ir. Tocar un aviso lo marca como leído.

Firma: `({ navigation }: any)`

**Llamadas a la API:** `notificationService.mine`, `notificationService.markRead`, `notificationService.markAllRead`

**Componentes propios:** `Screen, Button, Chip, EmptyState, ErrorText, PageHeader, SkeletonCards`, `useToast`

**Títulos visibles:** «Avisos», «Marcar todo como leído»

### `mobile/src/screens/student/ProfileScreen.tsx` (210 líneas)

#### función `ProfileScreen`

Firma: `({ navigation }: any)`

#### función `colorDeAvance` (interna)

El color del avance del perfil: verde casi completo, ámbar a medias, bordó al empezar.

Firma: `(completion: number) → string`

**Llamadas a la API:** `catalogService.areas`, `profileService.getMine`, `profileService.update`, `profileService.create`

**Componentes propios:** `Screen, Card, Muted, Field, Button, Chip, EmptyState, PageHeader, ProgressBar, ResultCount, SearchInput, SkeletonCards,`, `useToast`

**Títulos visibles:** «Completar perfil», «Limpiar búsqueda», «Registrar intereses», «Tecnologías que me interesan», «Credenciales y documentos», «Mi trayectoria», «Colaboración y equipos»

### `mobile/src/screens/student/ProgressScreen.tsx` (164 líneas)

#### función `ProgressScreen`

Progreso del estudiante (§66).

Los puntos no se piden: se obtienen haciendo cosas, y se canjean por las
recompensas de los docentes (en la web). Muestra el saldo y los puntos de la
semana, el mes y el año. Y no hay tabla de posiciones —§66 no la exige y publicarla convertiria
un reconocimiento en una comparacion entre companeros—, asi que esta pantalla
no tiene con que compararse.

Firma: `()`

**Llamadas a la API:** `gamificationService.myProgress`, `gamificationService.wallet`

**Componentes propios:** `Badge, Card, EmptyState, Muted, SkeletonCards`

**Títulos visibles:** «Tus puntos», «Insignias», «Que se reconoce», «Historial»

### `mobile/src/screens/student/ProjectDetailScreen.tsx` (888 líneas)

#### constante `ROLE_SUGGESTIONS` (interna)

V3 §30.1: catálogo controlado de roles de proyecto.

Valor: `[ 'Responsable', 'Frontend', 'Backend', 'Base de Datos', 'Mobile', 'QA', 'UX/UI', 'DevOps', 'Datos/IA', 'Documentación', 'Otro', ]`

#### función `ProjectDetailScreen`

Detalle de un proyecto del portafolio (RF13, RF14, RF15, RF16).

La pantalla distingue al responsable del integrante: solo el responsable ve
la edición, la visibilidad y la gestión de invitaciones. El backend aplica la
misma regla; ocultar un botón no sería autorización.

Firma: `({ route, navigation }: any)`

#### función `colorDeInvitacion` (interna)

El color de una invitación: aceptada, rechazada o pendiente.

Firma: `(status: string) → string`

#### función `ParaActivarlo` (interna)

V3 §22: qué le falta a un borrador para activarse y el botón para hacerlo.

Firma: `({ readiness, isOwner, activando, onActivar }: Readonly<{ readiness: any; isOwner: boolean; activando: boolean; onActivar: () => void }>)`

#### función `InformacionDelProyecto` (interna)

Descripción, área, tecnologías y enlaces del proyecto.

Firma: `({ project, isOwner, onEditar }: Readonly<{ project: any; isOwner: boolean; onEditar: () => void }>)`

#### función `InvitacionesEnviadas` (interna)

Invitaciones del responsable: las pendientes se pueden cancelar.

Firma: `({ invitations, pendingInvites, answeredInvites, onCancelar }: Readonly<{ invitations: any[]; pendingInvites: any[]; answeredInvites: any[]; onCancelar: (id: …)`

#### función `RetroalimentacionDocente` (interna)

La retroalimentación de los docentes: orientación, no una nota.

Firma: `({ feedback, visibleParaDocentes }: Readonly<{ feedback: any[]; visibleParaDocentes: boolean }>)`

**Llamadas a la API:** `projectService.confirmMyContribution`, `projectService.get`, `projectService.readiness`, `projectService.members`, `projectFeedbackService.list`, `projectService.membersDetailed`, `catalogService.skills`, `projectInvitationService.ofProject`, `catalogService.areas`, `projectService.update`, `profileService.searchPeers`, `projectInvitationService.invite`, `projectInvitationService.cancel`, `projectService.removeMember`, `evidenceService.create`

**Componentes propios:** `Screen, Card, H1, Muted, Field, Button, ErrorText, EmptyState, SkeletonCards, Badge, Chip,`, `useConfirm, useToast`

**Títulos visibles:** «Volver», «Editar proyecto», «Cancelar», «Mi contribución», «Invitar integrante», «Para activarlo», «Activar proyecto», «Información», «Abrir repositorio», «Abrir demostración»

### `mobile/src/screens/student/ProjectsScreen.tsx` (556 líneas)

#### función `ProjectsScreen`

Portafolio de proyectos del estudiante (RF13 y RF15).

Tres secciones: los proyectos de los que es responsable, aquellos en los que
participa por haber aceptado una invitación, y las invitaciones pendientes.

Firma: `({ navigation }: any)`

#### función `ProjectCard` (interna)

Firma: `({ project, onOpen }: Readonly<{ project: any; onOpen: () => void }>)`

#### función `SelectorDeAreasYTecnologias` (interna)

Áreas del proyecto y, por cada una, sus tecnologías (§4: al quitar un área, salen sus tecnologías).

Firma: `({ form, setForm, areas, skills }: Readonly<{ form: typeof emptyForm; setForm: (f: typeof emptyForm) => void; areas: any[]; skills: any[]; }>)`

**Llamadas a la API:** `projectService.mine`, `projectInvitationService.mine`, `catalogService.areas`, `catalogService.skills`, `projectService.create`, `projectInvitationService.respond`

**Componentes propios:** `Screen, Card, Muted, Field, Button, Chip, EmptyState, FadeIn, Badge, PageHeader, ResultCount, SearchInput, SkeletonCards,`, `useConfirm, useToast`, `Icon`

**Títulos visibles:** «Portafolio», «Nuevo proyecto», «Crear proyecto», «Cancelar», «Limpiar búsqueda», «Aceptar», «Rechazar»

### `mobile/src/screens/student/SkillsScreen.tsx` (164 líneas)

#### función `SkillsScreen`

Tecnologías que me interesan o quiero mejorar (V2 §21, §22).

Ya no se declara un nivel: «soy avanzado en React» no era una señal fiable.
Lo que se sabe hacer aparece aparte, como tecnologías respaldadas por
proyectos y actividades confirmadas.

Firma: `()`

**Llamadas a la API:** `catalogService.skills`, `profileService.skillInterests`, `profileService.summary`, `profileService.replaceSkillInterests`

**Componentes propios:** `Screen, Card, Muted, Button, EmptyState, PageHeader, ResultCount, SearchInput, SkeletonCards,`, `useToast`

**Títulos visibles:** «Tecnologías», «Con respaldo en tu trayectoria», «Limpiar búsqueda», «Guardar tecnologías»

### `mobile/src/screens/student/TeamNeedsSection.tsx` (122 líneas)

#### función `TeamNeedsSection`

Necesidades abiertas para tu semestre y tus postulaciones (V3 §31, §55),
como en la web: postular con una presentación breve, retirar y ver la
respuesta con su motivo.

Firma: `()`

**Llamadas a la API:** `collaborationService.openNeeds`, `collaborationService.myApplications`, `collaborationService.applyToNeed`, `collaborationService.withdrawApplication`

**Componentes propios:** `Badge, Button, Card, EmptyState, Field, Muted, SkeletonCards`, `useToast`

**Títulos visibles:** «Necesidades abiertas de tu semestre», «Retirar postulación», «Enviar postulación», «Cancelar», «Postular», «Mis postulaciones»

### `mobile/src/screens/student/TrajectoryScreen.tsx` (98 líneas)

#### función `TrajectoryScreen`

Mi trayectoria (V3 §42): todo lo hecho, con el nivel de cada cosa en
palabras —declarado, con respaldo, corroborado, revisado o inconcluso—, y
qué puede ir al resumen de trayectoria. El resumen se arma desde la web.

Firma: `()`

**Llamadas a la API:** `trajectoryService.history`

**Componentes propios:** `Screen, Card, Badge, Chip, EmptyState, ErrorText, Muted, PageHeader, SkeletonCards`

**Títulos visibles:** «Mi trayectoria», «Cómo leerla», «Afinidad y respaldo actuales»

### `mobile/src/screens/student/WelcomeScreen.tsx` (287 líneas)

#### función `WelcomeScreen`

Bienvenida en el móvil (V2 §20).

Los mismos pasos obligatorios que la web y que exige el servidor (§20.2):
confirmar datos institucionales, al menos un interés o área de mejora,
decidir la disponibilidad y revisar la privacidad. Las tecnologías de
interés y la orientación (opcionales) se completan después desde «Perfil».

Firma: `({ onDone }: Readonly<{ onDone: () => void }>)`

#### función `Fact` (interna)

Firma: `({ label, value }: Readonly<{ label: string; value: string }>)`

**Llamadas a la API:** `catalogService.areas`, `profileService.onboarding`, `profileService.getMine`, `profileService.summary`, `profileService.saveOnboardingStep`, `profileService.confirmInstitutional`, `profileService.setPreferredAreas`, `profileService.update`, `profileService.onboardingPrivacy`, `profileService.completeOnboarding`

**Componentes propios:** `Button, Card, Chip, ErrorText, Field, FadeIn, Muted, Screen, SkeletonCards`, `useToast`

**Títulos visibles:** «Empezar», «1 · ¿Son correctos tus datos?», «Mis datos son correctos», «2 · ¿Qué te interesa?», «Siguiente», «Atrás», «3 · ¿Qué quieres mejorar?», «4 · Colaboración y privacidad», «Terminar», «Ir al inicio», «Salir»

