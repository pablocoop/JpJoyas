# Bitácora — Slice 3: HUD, barras y UI de la página principal

|                        |                                                                                                                                  |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| **Proyecto**           | JpJoyas remake (rama `jpjoyas-react-remake`)                                                                                     |
| **Slice**              | 3 de 14 · HUD, barras y UI de la página principal                                                                                |
| **Spec del slice**     | `slices/slice3-hud-barras-ui/slice3.md` (borrador; se completa y aprueba al iniciar el slice)                                    |
| **Plan general**       | `slices/plan_implementacion_mockup_final.md` v3.1 §4, §5 (Slice 3) y §6 (E2E-60 a E2E-68)                                         |
| **Referencias**        | `docs/constitution.md` · `docs/design-system.md` · `docs/mockup_final.html` · `slices/slice2-pagina-principal/bitacora_slice2.md` |
| **Creada**             | 16 de diciembre de 2026 (separada de la bitácora conjunta de los slices 2 y 3 el 17-12-2026)                                      |
| **Estado del slice**   | ⬜ No iniciado (depende del slice 2)                                                                                              |
| **Inicio real**        |                                                                                                                                  |
| **Cierre real**        |                                                                                                                                  |

Leyenda de estados: ⬜ no iniciado · 🟨 en curso · 🟥 bloqueado · ✅ terminado.

Secciones:

1. Cómo usar esta bitácora
2. Prerrequisitos y estado inicial del repositorio
3. Pasos por sub-slice (3.1 a 3.12)
4. Patrones de diseño aplicados
5. Tablero de avance
6. Decisiones y bloqueos
7. Registro de sesiones
8. Trazabilidad con el código
9. Referencias: mapa del mockup

---

## 1. Cómo usar esta bitácora

- Al iniciar el slice: completar y aprobar `slice3.md`, y escribir el estado inicial del repositorio (§2) a partir del cierre del slice 2.
- Los pasos con casillas son la lista de tareas (constitución, regla 5). Lo necesario para el objetivo que no estaba previsto se agrega aquí y en `slice3.md` (regla 4).
- Decisiones nuevas desde `S3-D14`; las técnicas y duraderas también en `DESARROLLO.md`.
- El slice es **solo frontend** (salvo la ruta `/joyas/{slug}` en `SpaController`): usa los datos de ejemplo y las primitivas del slice 2, y la sesión real de la API del slice 1.

---

## 2. Prerrequisitos y estado inicial del repositorio

### Prerrequisitos

| # | Requisito | Para qué | Estado | Nota |
|---|---|---|---|---|
| P3-01 | Slice 2 cerrado y publicado | Portada, gema, capítulos, primitivas y datos de ejemplo | ⬜ | |
| P3-02 | Número de WhatsApp en formato `569…` y enlaces de redes vigentes | «Enviar mi lista» y «Consultar por WhatsApp» con los códigos | 🟨 | Pablo lo aborda al llegar a 3.8 y 3.10 (plan D-12). Hoy `wa.me/message/RCSEZTH4EZGMA1` no acepta texto prellenado |
| P3-03 | Teléfono real | Gestos, acople y rendimiento | ✅ | |
| P3-04 | WebKit de Playwright | E2E en iPhone 14 | 🟨 | Pendiente desde el slice 1 |

### Estado inicial del repositorio

*Se completa al iniciar el slice, a partir del cierre del slice 2.*

---

## 3. Pasos por sub-slice

### 3.1 Controlador de desplazamiento

**Objetivo:** el acople de la gema calculado una vez por fotograma, sin renders de React.

- [ ] 1. `features/tour/logic/dock.ts` (puro): `dockProgress(scrollY, heroHeight, isDesktop)` (suavizado *ease-in-out*, 62 % del alto de la portada en escritorio y 50 % en teléfono); `dockTarget(isDesktop, topH)` (escritorio `x 58`, tamaño 140; teléfono `x 44`, tamaño 104; `y = topH/2 + 10` u `8`; giro 90°); `dockFrame(p, slotRect, target)` → `{ size, left, top, off, dockOpacity }`; `chapterFloat(scrollY, anchors, viewportH)` (ventana del 40 %).
- [ ] 2. `features/tour/logic/dock.test.ts`: `p` = 0 arriba y 1 tras el umbral; tamaño y posición interpolados; escritorio vs teléfono; `chapterFloat` entre capítulos.
- [ ] 3. `features/tour/use-scroll-frame.ts`: escucha `scroll` (pasivo) y `resize`; un `requestAnimationFrame` pendiente como máximo; en cada fotograma calcula con `dock.ts` y **escribe estilos directamente** en `#gem` y en `<html>` (`--S`, `--dock`, `left`, `top`, `--gem-space`, `--prog`); `ResizeObserver` sobre `body`.
- [ ] 4. Clase `is-live` durante el arrastre o el desplazamiento (sin transiciones) y quitarla 160 ms después.
- [ ] 5. Solo cuando `p` cruza 0,985 se despacha `setDocked` al store (S3-D01, S3-D02).

**Hecho cuando:** el acople sigue al desplazamiento sin saltos en Pixel 7 simulado con la CPU reducida 4×; pruebas de `dock.ts` en verde.

### 3.2 Gema acoplada

- [ ] 1. `useEffect` en `TourLayout`: `document.documentElement.classList.toggle('is-docked', docked)`.
- [ ] 2. Estilos en `tour.css` (del mockup): `#gem.is-docked` sin etiquetas, opciones de 1,5 rem, lupa con arte al 62 %, halo `--dock`; barra con `padding-left: var(--gem-space)`.
- [ ] 3. Animación `settle` al acoplarse (una vez por acople; nunca con movimiento reducido).
- [ ] 4. En la esquina, la llamada a la acción de la lupa pasa a «Volver al inicio»; tocar la lupa o la opción activa llama `goToChapter(-1)`.
- [ ] 5. Al desacoplarse: se cierra la lista de secciones, se oculta el aviso y el botón de la portada vuelve a la sección de la gema.

**Hecho cuando:** E2E-60 en verde.

### 3.3 La gema sigue el recorrido

- [ ] 1. En `useScrollFrame`, con la gema acoplada y sin navegación en curso: `f = chapterFloat(...)`; `gem.setFloat(selected + f)` gira la gema de forma continua.
- [ ] 2. `setFloat` actualiza la sección activa solo cuando cambia el índice redondeado (`setActive`), para que la tira y el lector de pantalla se actualicen una vez por capítulo.
- [ ] 3. Arrastrar sobre el nombre de la barra gira la gema (`dragTargets` de `useGemRotation`).
- [ ] 4. Mientras `navigating` está activo (flechas, lista, pestañas), el desplazamiento no mueve la gema.

**Hecho cuando:** al bajar por los cuatro capítulos, la gema y la tira cambian en cada uno.

### 3.4 Tira de secciones

- [ ] 1. `features/tour/section-strip.tsx`: visible solo con la gema acoplada; flechas ‹ › (`aria-label` «Sección anterior/siguiente») que llaman a `gem.go(index ± 1)`.
- [ ] 2. Botón central (`data-picker`): cuatro puntos octogonales (el activo agrandado), nombre largo o corto (`sn-l`/`sn-s` bajo 900 px), ▾; `aria-haspopup`, `aria-expanded`, `aria-label` «Sección 02 de 04: Elegir mi joya. Ver todas las secciones»; animación `stripIn` al cambiar.
- [ ] 3. Desde 900 px: pestañas con `aria-current` y botón «Inicio».
- [ ] 4. Barra de progreso (`--prog`) bajo la barra superior.
- [ ] 5. Barra compacta con la gema acoplada (logo 2,35 rem, sin nombre de marca, botones reducidos; reglas `html.is-docked` del mockup).
- [ ] 6. Al cambiar de sección con la gema acoplada se llama a `select(i)` con dirección (para el carrusel de 3.6).

**Hecho cuando:** E2E-61 en verde.

### 3.5 Lista de secciones y aviso

- [ ] 1. `features/tour/section-picker.tsx`: `nav` con «Inicio» y las cuatro secciones (ícono octogonal, nombre, `meta`, número; la actual con «Estás aquí»); fondo que cierra; Escape devuelve el foco al botón de la tira; al abrir, el foco va a la sección actual.
- [ ] 2. Elegir una sección: con la gema acoplada, `gem.go(i)`; sin acoplar, `gem.go(i)` y bajar al primer capítulo. Elegir «Inicio»: `goToChapter(-1)`.
- [ ] 3. `features/tour/dock-hint.tsx`: aparece 700 ms después del primer acople, una vez por carga (S3-D03); se cierra con × o a los 4 s; se oculta al abrir la lista.
- [ ] 4. El menú de la cuenta y la lista de secciones no pueden estar abiertos a la vez.

**Hecho cuando:** E2E-62 en verde.

### 3.6 Carrusel animado

- [ ] 1. `features/tour/use-carousel-swap.ts`: al cambiar `selected` con la gema acoplada, anima el contenedor de capítulos (sale 36 px hacia un lado en 170 ms, se reordena y se lleva el desplazamiento al primer capítulo sin animación, entra desde el otro lado en 360 ms) con Web Animations API (S3-D04).
- [ ] 2. Dirección con `directionTo` (camino corto); las flechas fuerzan su propia dirección.
- [ ] 3. `navigating` activo durante 900 ms para que el desplazamiento no gire la gema a mitad de la animación.
- [ ] 4. Con movimiento reducido: reordenar y desplazar sin animación.

**Hecho cuando:** el contenido se desliza en la dirección de la flecha y la gema queda en la sección elegida.

### 3.7 Menú de la cuenta y perfil

- [ ] 1. `features/account/account-button.tsx`: ☰, iniciales del usuario (de `useMe()`; ocultas sin sesión) y contador de Mi lista; `aria-expanded`, `aria-controls`.
- [ ] 2. `features/account/account-menu.tsx` sobre `Drawer` superior: cabecera con avatar, nombre y correo, o «Hola · Ingresa para ver tu perfil y guardar tu lista» con botón «Ingresar» (`/login`); opciones Volver al inicio, Mi perfil, Mi lista (contador), Escribir por WhatsApp; «Cerrar sesión» (o «Ingresar» sin sesión).
- [ ] 3. Cerrar sesión con el mismo flujo de `SiteHeader` del slice 1 (DD-35: navegar, `logout()`, limpiar la cache de `me` y de `admin`, aviso «Sesión cerrada.»).
- [ ] 4. `features/account/profile-dialog.tsx` sobre `Dialog`: nombre y correo con los endpoints de Fortify del slice 1 (`PUT /user/profile-information`); teléfono, comuna, talla de anillo y avisos por WhatsApp visibles pero deshabilitados con «Disponible pronto» (S3-D05). Enlace «Seguridad de la cuenta» a `/profile` (S3-D06).
- [ ] 5. Sin sesión, «Mi perfil» lleva al login con regreso al inicio (`sign-in-destination`).

**Hecho cuando:** E2E-63 en verde.

### 3.8 Mi lista

- [ ] 1. `features/favorites/favorites.ts` (puro): `toggle(ids, id)`, `remove`, `total(ids, jewels)`, `buildWhatsAppListMessage(jewels, siteName)` («Hola, me interesan estas joyas: · PUL001 Esclava lisa grabable ($29.990) … Total: $…»).
- [ ] 2. `features/favorites/favorites-storage.ts`: clave `jp-favorites`; lectura con `try/catch` y validación Zod (arreglo de ids); ids que no existen en el catálogo se descartan al resolver (patrón `cartStorage` de TiendaDCC).
- [ ] 3. `stores/favorites.ts` (Zustand): `ids`, `isOpen`, `toggle`, `remove`, `open`, `close`; persiste en cada cambio.
- [ ] 4. Pruebas `favorites.test.ts` y `favorites-storage.test.ts` (JSON corrupto, ids repetidos, almacenamiento no disponible).
- [ ] 5. `features/favorites/favorite-toggle.tsx`: corazón con `aria-pressed` y `aria-label` «Guardar {nombre} en mi lista»; aviso breve «♥ {nombre} en tu lista» o «Quitada de tu lista».
- [ ] 6. `features/favorites/favorites-drawer.tsx` sobre `Drawer` derecho: filas (arte que abre la vista rápida, código, nombre y precio, quitar), estado vacío, total y «Enviar mi lista por WhatsApp» (`lib/whatsapp.ts`: `waLink(number, text)`). El mensaje necesita el número en formato `569…`: Pablo lo resuelve en este paso (plan D-12); mientras tanto el botón abre el enlace corto actual sin mensaje.
- [ ] 7. Contador en ☰ y en el menú (`data-fav-count` del mockup).

**Hecho cuando:** E2E-64 en verde.

### 3.9 Buscador de la barra

- [ ] 1. `lib/catalog/search.ts` (puro): `normalize` (NFD sin tildes, minúsculas); `normalizeCode('pul 1')` → `PUL001`; `searchJewels(jewels, types, q, limit = 6)`: código exacto primero, luego coincidencias en nombre, modelo y tipo.
- [ ] 2. `lib/catalog/search.test.ts`: «figaro» encuentra «Fígaro»; «PUL1», «pul 001» y «PUL001» dan la misma joya; vacío no busca.
- [ ] 3. `features/catalog/topbar-search.tsx`: `role="combobox"` con lista `role="listbox"`, flechas y Enter (`aria-activedescendant`), Escape cierra y quita el foco, clic fuera cierra; resultados con arte, nombre y precio; «Nada con "…". Prueba con cadena, anillo o plata.».
- [ ] 4. En el teléfono (bajo 760 px), el campo se oculta y la lupa abre el buscador a todo el ancho bajo la barra.
- [ ] 5. Elegir un resultado navega a `/joyas/{slug}` con la ubicación de fondo (vista rápida).

**Hecho cuando:** E2E-65 en verde.

### 3.10 Tarjeta y vista rápida

- [ ] 1. `features/catalog/jewel-card.tsx`: arte (o foto cuando exista), etiqueta («Más pedido» o «Nuevo», desde `highlight`), nombre, tipo y modelo, precio y `FavoriteToggle`; tocar el arte o el nombre abre la vista rápida (`Link` con `state.background`).
- [ ] 2. `app/router.tsx`: ruta `joyas/:slug`. Si hay `location.state.background`, se renderiza el recorrido de fondo y la ficha en `Dialog` (patrón de rutas modales de React Router, S3-D10); si no, la ficha como página dentro de `PageLayout`.
- [ ] 3. `features/catalog/jewel-detail.tsx`: arte, «Anillos · modelo Solitario · Más pedido», nombre, precio, descripción, «Guardar en mi lista», «Consultar por WhatsApp» (mensaje con el código, plan D-12), «Piezas hermanas» (hasta 5 del mismo tipo, abren otra ficha en el mismo diálogo).
- [ ] 4. Cerrar el diálogo (×, Escape, fondo) hace `navigate(-1)`; «atrás» del navegador lo cierra.
- [ ] 5. *Slug* inexistente → `NotFoundPage`.
- [ ] 6. `SpaController::ROUTES` suma `#^/joyas/[^/]+$#` y `SpaRoutingTest` lo cubre (único cambio de PHP del slice 3).

**Hecho cuando:** E2E-66 y E2E-67 en verde.

### 3.11 Accesibilidad y teclado

- [ ] 1. Revisar roles y estados: `tablist`/`tab`/`aria-selected` en la gema, `aria-current` en pestañas y lista, `aria-expanded` en ☰, en la tira y en el buscador.
- [ ] 2. Orden de foco: «Saltar al contenido» → barra → gema → capítulos → pie.
- [ ] 3. Región `aria-live` única para la sección activa (cambios discretos, nunca por fotograma; S3-D13).
- [ ] 4. Proyecto de Playwright con `reducedMotion: 'reduce'` para E2E-60 a E2E-62.
- [ ] 5. E2E-68: axe en portada, barra acoplada, menú, Mi lista y vista rápida.

**Hecho cuando:** axe sin violaciones críticas y navegación completa solo con teclado.

### 3.12 Cierre del slice 3

- [ ] 1. Rendimiento: grabación de *Performance* en Chrome con Pixel 7 y CPU 4× durante el acople (sin tareas largas > 50 ms por fotograma); CLS < 0,1 en la portada.
- [ ] 2. Prueba en teléfono real: gesto sobre la gema vs desplazamiento, vibración, acople.
- [ ] 3. Pull request, publicación en `react.jpjoyas.cl` y `@smoke`.
- [ ] 4. Revisión con el negocio; `DESARROLLO.md` con las decisiones técnicas nuevas (DD-41 en adelante).

**Hecho cuando:** suite de los slices 2 y 3 en verde y navegación aprobada.

---

## 4. Patrones de diseño aplicados

Varios patrones del slice 2 (lógica pura, `Drawer`, `<dialog>`, repositorio) se reutilizan aquí; ver `bitacora_slice2.md` §4.

### 4.1 Heredados de TiendaDCC

| Patrón | Origen en TiendaDCC | Dónde se aplica | Por qué |
|---|---|---|---|
| Lógica separada de la interfaz | `logic/*.ts` puros + hooks `use*` | `gem-math.ts`, `tour.ts`, `dock.ts`, `favorites.ts`, `search.ts` | Son las partes con más casos borde y las más fáciles de romper al ajustar el diseño. En el mockup están mezcladas con el DOM y no se pueden probar |
| Store con reglas puras y persistencia validada | `cartStore.ts` + `cartOperations.ts` + `cartStorage.ts` | `stores/favorites.ts` + `favorites.ts` + `favorites-storage.ts` | Mi lista es el equivalente del carrito: mismo problema (estado local que sobrevive a la recarga y luego se une con la cuenta) |
| Panel lateral accesible | `CartDrawer.tsx` (trampa de foco, Escape, bloqueo del desplazamiento, devuelve el foco, se cierra al navegar) | `components/ui/drawer.tsx` (Mi lista y menú) | Ya probado con E2E en TiendaDCC; el mockup no maneja el foco |
| Línea de tiempo calculada | `heroTimeline.ts` | `dock.ts` | Todas las posiciones y tiempos del acople salen de una función, no de números repartidos por los componentes |
| Consulta de URL con valores por defecto | `catalogQuery.ts` | `vitrinaQuery.ts`, `finderQuery.ts` (slices 6 y 7); *hash* de sección en 2.6 | Enlaces compartibles y tolerantes a valores inválidos |

### 4.2 Propuestos

| Patrón | Dónde | Por qué | Alternativa descartada |
|---|---|---|---|
| Controlador de desplazamiento que escribe CSS | `useScrollFrame` | Evita un render de React por fotograma; el navegador solo recompone `transform`/posición. React se entera de los cambios discretos | `useState` con la posición del desplazamiento; librerías de animación por desplazamiento |
| Ruta modal (*background location*) | `/joyas/:slug` | La ficha tiene URL para compartir y «atrás» la cierra, sin perder la posición del recorrido. Con enlace directo se ve como página, lo que prepara los metadatos del slice 10 | Vista rápida solo con estado local (sin URL); página aparte (rompe el recorrido) |
| `<dialog>` nativo | `components/ui/dialog.tsx` | Capa superior, Escape y foco inicial del navegador, sin dependencias; es lo que usa el mockup | Radix Dialog (una dependencia más para lo mismo) |
| Avisos sobre el store existente | `stores/flash.ts` con un tipo de mensaje `toast` | No se crea un segundo sistema de mensajes | Store nuevo de *toasts* |

---

## 5. Tablero de avance

| Sub-slice | Estado | Inicio | Término | E2E | Tests | Nota |
|---|---|---|---|---|---|---|
| 3.1 Controlador de desplazamiento | ⬜ | | | — | `dock.test.ts` | |
| 3.2 Gema acoplada | ⬜ | | | E2E-60 | — | |
| 3.3 La gema sigue el recorrido | ⬜ | | | — | `dock.test.ts` (`chapterFloat`) | |
| 3.4 Tira de secciones | ⬜ | | | E2E-61 | — | |
| 3.5 Lista de secciones y aviso | ⬜ | | | E2E-62 | — | |
| 3.6 Carrusel animado | ⬜ | | | E2E-61 | `tour.test.ts` (`directionTo`) | |
| 3.7 Menú de la cuenta y perfil | ⬜ | | | E2E-63 | — | |
| 3.8 Mi lista | ⬜ | | | E2E-64 | `favorites*.test.ts` | |
| 3.9 Buscador de la barra | ⬜ | | | E2E-65 | `search.test.ts` | |
| 3.10 Tarjeta y vista rápida | ⬜ | | | E2E-66, E2E-67 | `SpaRoutingTest` | |
| 3.11 Accesibilidad y teclado | ⬜ | | | E2E-68 | — | |
| 3.12 Cierre del slice 3 | ⬜ | | | `@smoke` | — | |

---

## 6. Decisiones y bloqueos

### 6.1 Decisiones

S3-D01 a S3-D13 se tomaron al planificar (16-12-2026).

| ID | Fecha | Sub-slice | Decisión | Motivo | Alternativas descartadas |
|---|---|---|---|---|---|
| S3-D01 | 16-12-2026 | 3.1 | Acople con un `requestAnimationFrame` que escribe variables CSS; React solo recibe `docked` y la sección activa | Rendimiento en teléfonos (ver 6.2) | Estado de React por fotograma |
| S3-D02 | 16-12-2026 | 3.1, 3.2 | Umbral de acople `p > 0,985` y clase `is-docked` en `<html>` | Igual al mockup; los estilos de la barra dependen de esa clase | Umbral distinto; clase en otro elemento |
| S3-D03 | 16-12-2026 | 3.5 | El aviso de la tira aparece **una vez por carga** | Igual al mockup y sin guardar nada en el navegador. Si el negocio prefiere una vez por visitante, se guarda en `localStorage` | Persistirlo desde ya |
| S3-D04 | 16-12-2026 | 3.6 | Carrusel con Web Animations API y bloqueo `navigating` de 900 ms | Igual al mockup; el bloqueo evita que el desplazamiento programado gire la gema | Transición CSS con clases (no permite reordenar a mitad de camino) |
| S3-D05 | 16-12-2026 | 3.7 | Menú con la **sesión real**; los campos nuevos del perfil, deshabilitados hasta el slice 10 | La autenticación ya existe; los campos nuevos necesitan columnas (slice 8) | Sesión simulada como en el mockup; ocultar los campos |
| S3-D06 | 16-12-2026 | 3.7 | Contraseña, 2FA y eliminar la cuenta siguen en `/profile` | El diálogo del mockup es para datos de contacto; la seguridad ya está probada en el slice 1 | Mover todo al diálogo |
| S3-D07 | 16-12-2026 | 3.8 | Mi lista local (Zustand + `localStorage` validado); unión con la cuenta en el slice 10 | Patrón probado del carrito de TiendaDCC; un visitante sin cuenta también arma su lista | Exigir sesión para guardar |
| S3-D08 | 16-12-2026 | 3.8 | Número de WhatsApp y redes desde `lib/catalog/fixtures/links.json` hasta el slice 9 (`site_settings`); el número en formato `569…` lo define Pablo al llegar a 3.8 | Una sola fuente para barra, pie, Mi lista y vista rápida; el enlace corto actual no admite mensaje | Repetirlos en cada componente |
| S3-D09 | 16-12-2026 | 3.9 | Búsqueda local sobre los datos de ejemplo, con la misma firma que tendrá el endpoint | El cambio del slice 9 no toca la interfaz; la búsqueda por código ya queda probada | Esperar al endpoint |
| S3-D10 | 16-12-2026 | 3.10 | Vista rápida como **ruta modal** | Ver 6.2 | Estado local; página aparte |
| S3-D11 | 16-12-2026 | 3.10 | `<dialog>` para vista rápida y perfil; `Drawer` propio para Mi lista y el menú | El diálogo es modal y centrado; los paneles se deslizan desde un borde y siguen el patrón de TiendaDCC | Todo con `<dialog>`; todo con Radix |
| S3-D12 | 16-12-2026 | 3.10 | Único cambio de PHP del slice: `SpaController::ROUTES` con `/joyas/{slug}` | Sin eso, un enlace directo respondería 404 (DD-03) | Fallback que responde 200 a todo |
| S3-D13 | 16-12-2026 | 3.11 | Una sola región `aria-live` para la sección activa, solo en cambios discretos | Anunciar en cada fotograma saturaría al lector de pantalla | `aria-live` en cada componente |

### 6.2 Bloqueos

| ID | Fecha | Sub-slice | Bloqueo | Responsable | Desbloqueo esperado | Resuelto |
|---|---|---|---|---|---|---|
| S3-B01 | 16-12-2026 | 3.8, 3.10 | Número de WhatsApp en formato `569…` (el enlace corto actual no admite mensaje) y enlaces de redes (P3-02) | Pablo | Al llegar a 3.8 (plan D-12). Mientras tanto, el botón abre el enlace corto sin mensaje | ⬜ |

---

## 7. Registro de sesiones

**Cómo usarlo:** una entrada por sesión de trabajo, la más reciente **arriba** (misma plantilla que la bitácora del slice 2).

### Entradas

<!-- Agregar nuevas entradas justo debajo de esta línea -->

### 2026-12-17 01:40 · Preparación · Bitácora del slice 3 separada

| Campo | Valor |
|---|---|
| Autor | Claude (a pedido de Pablo) |
| Duración | — |
| Objetivo de la sesión | Dejar la bitácora del slice 3 en su carpeta, con el método de slices verticales |
| Qué se hizo | Se separó de la bitácora conjunta de los slices 2 y 3: pasos 3.1 a 3.12, patrones, decisiones S3-D01 a S3-D13, bloqueo de WhatsApp, trazabilidad y mapa del mockup. El historial de planificación quedó en la bitácora del slice 2 |
| Archivos / commits | `slices/slice3-hud-barras-ui/bitacora_slice3.md`, `slices/slice3-hud-barras-ui/slice3.md` (borrador) |
| Pendiente / próximo paso | Iniciar el slice cuando cierre el slice 2 |
| Estado del sub-slice al cerrar | ⬜ |

---

## 8. Trazabilidad con el código

Rutas relativas a `jpjoyas/`. Es el código **previsto**; se corrige al implementar.

| Sub-slice | Código principal | Pruebas que lo cubren |
|---|---|---|
| 3.1 | `features/tour/logic/dock.ts`, `features/tour/use-scroll-frame.ts` | `dock.test.ts` |
| 3.2–3.3 | `resources/css/tour.css`, `features/tour/gem/use-gem-rotation.ts` (`setFloat`), `app/tour-layout.tsx` | E2E-60 |
| 3.4–3.6 | `features/tour/{section-strip,section-picker,dock-hint}.tsx`, `features/tour/use-carousel-swap.ts` | `tour.test.ts`, E2E-61, E2E-62 |
| 3.7 | `features/account/{account-button,account-menu,profile-dialog}.tsx` | E2E-63 |
| 3.8 | `features/favorites/{favorites.ts,favorites-storage.ts,favorite-toggle.tsx,favorites-drawer.tsx}`, `stores/favorites.ts`, `lib/whatsapp.ts` | `favorites.test.ts`, `favorites-storage.test.ts`, E2E-64 |
| 3.9 | `lib/catalog/search.ts`, `features/catalog/topbar-search.tsx` | `search.test.ts`, E2E-65 |
| 3.10 | `features/catalog/{jewel-card,jewel-detail}.tsx`, `app/router.tsx` (ruta modal), `app/Http/Controllers/SpaController.php` | `SpaRoutingTest`, E2E-66, E2E-67 |
| 3.11 | Todos los anteriores | E2E-68 (axe) |

---

## 9. Referencias: mapa del mockup

| En el mockup | Qué hace | En React | Sub-slice |
|---|---|---|---|
| `Gem()` (`setItems`, `go`, `setFloat`, `setOff`, `lens`, gestos) | Gema | `gem-math.ts`, `useGemRotation`, `Gem`, `GemLoupe` | 2.5, 3.3 |
| `frame()` | Acople y giro con el desplazamiento | `dock.ts`, `useScrollFrame` | 3.1 a 3.3 |
| `setStrip`, `.strip-tabs`, `.strip-progress` | Tira de secciones | `SectionStrip` | 3.4 |
| `renderPicker`, `setPicker`, `showHint` | Lista de secciones y aviso | `SectionPicker`, `DockHint` | 3.5 |
| `wrap.animate(...)` dentro de `select` | Carrusel | `useCarouselSwap` | 3.6 |
| `jpMenu`, `openProfile` | Menú y perfil | `AccountMenu`, `ProfileDialog` | 3.7 |
| `favs`, `toggleFav`, `openList`, `renderList` | Mi lista | `favorites.ts`, `stores/favorites.ts`, `FavoritesDrawer` | 3.8 |
| `toast` | Avisos breves | `stores/flash.ts` (tipo de mensaje `toast`) | 3.8 |
| `search2` | Buscador | `search.ts`, `TopbarSearch` | 3.9 |
| `productCard` | Tarjeta | `JewelCard` | 3.10 |
| `productDetail`, `openQV` | Vista rápida | `JewelDetail` + ruta modal | 3.10 |
