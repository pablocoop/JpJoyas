# Plan de implementación v3 — JpJoyas según el mockup final

| | |
|---|---|
| **Proyecto** | JpJoyas remake (rama `jpjoyas-react-remake`) |
| **Documento** | Plan de implementación v3: del sitio actual al diseño del mockup final |
| **Versión** | 3.3 · 17 de diciembre de 2026 (usuario objetivo con teléfono básico, imágenes en vez de arte SVG y mockup prop14; 3.2: método de slices verticales; 3.1: decisiones sobre tipos, tono, grabado, etiquetas y WhatsApp) |
| **Diseño de referencia** | `docs/mockup_final.html` (prop14: Ronda 4 · Propuesta 1 · «Vitrina con recorrido», refinada según este plan en `docs/refinamiento_mockup_final.md`) |
| **Base** | `docs/plan_arch_inicial_remake.md` (v2) · `docs/arch/jpjoyas-remake-plan.md` (Opción B) · `docs/bitacora_slice1.md` · base de TiendaDCC (`Proyecto-webs-reactivas`) |
| **Método y documentos** | `docs/constitution.md` (slices verticales) · `docs/design-system.md` · cada slice en `slices/sliceN-nombre/` con `sliceN.md` (spec) y `bitacora_sliceN.md` (ejecución) |
| **Estado** | Propuesta |

Secciones:

1. Resumen
2. Evaluación de los planes anteriores frente al mockup
3. Inventario del mockup: secciones e interacciones
4. Arquitectura del frontend
5. Plan por slices
6. Casos de uso para validación con Playwright
7. Cambios al modelo de datos
8. Pendientes del negocio y mejoras propuestas
9. Riesgos

---

## 1. Resumen

**El mockup final cambia la forma del sitio, no su base técnica.** El sitio pasa de varias páginas (inicio, blog, quién soy) a **una sola página de recorrido**: una gema facetada a pantalla completa funciona como menú. Al girarla se elige uno de cuatro capítulos (Vitrina, Elegir mi joya, Datos y Mi historia). Al bajar, la gema vuela a la esquina de la barra superior y desde ahí controla el recorrido.

- **Se mantiene** lo construido en el slice 1: Laravel 13 como API, React 19 con React Router 8, TanStack Query, Zustand, Sanctum + Fortify con 2FA para el admin, el dashboard, la auditoría y el despliegue automático en cPanel (`react.jpjoyas.cl`, S1-D19).
- **Cambia el orden de trabajo.** Los planes anteriores construían primero el inventario y después el catálogo. Ahora se construye **primero todo el frontend**, con datos de ejemplo detrás de un contrato (esquemas Zod), y después los modelos, los endpoints y el backend que lo alimentan. Así el negocio puede revisar el sitio completo en el teléfono antes de cargar ≈3.000 joyas.
- **Orden de los slices:** 2 · Página principal → 3 · HUD, barras y UI → 4 · Datos → 5 · Mi historia → 6 · Elegir tu joya → 7 · Vitrina → 8 · Modelos → 9 · Endpoints → 10 · Backend → 11 · Dashboard de administración → 12 · Detalles del frontend → 13 · Despliegue final → 14 · Documentación.
- **Usuario objetivo: teléfono básico.** La mayoría de los clientes de Villarrica usa, como mucho, un Redmi Note 8. Cada slice respeta un presupuesto de recursos y se mide en un equipo real de esa gama (§4.8).
- **El mockup es una idea, no la lista de requisitos.** Lo que no es parte del negocio se deja fuera: no hay tipo «Dijes» (un dije es un colgante), no hay tonos ni filtro por tono, y el grabado queda como mejora propuesta (§2.4 y §8).
- **Los slices 2 y 3 están detallados paso a paso** (sección 5, `slices/slice2-pagina-principal/` y `slices/slice3-hud-barras-ui/`): al terminarlos, la página principal y toda su interfaz (gema, barra, menú, Mi lista, buscador, vista rápida) funcionan con datos de ejemplo.
- **Patrones:** se heredan de TiendaDCC la especificación antes que el código, la lógica separada de la interfaz, los repositorios con fuentes intercambiables, los stores de Zustand con lógica pura y persistencia validada, el panel lateral accesible y los tokens de diseño y de movimiento. Se proponen además una gema *headless*, un controlador de desplazamiento sin renders por fotograma, un reductor puro del recorrido, un registro de secciones y rutas modales para la vista rápida (sección 4).

> Este documento **reemplaza** los slices 2 a 4 de `plan_arch_inicial_remake.md` (inventario, catálogo y contenido). El modelo de inventario de ese plan (§5) sigue vigente con los ajustes de la sección 7 de este documento.

```mermaid
flowchart TB
  S1["Slice 1 ✅<br/>React en Laravel"] --> F
  subgraph F["Frontend con datos de ejemplo"]
    direction LR
    S2["2 · Página principal"] --> S3["3 · HUD, barras y UI"] --> S4["4 · Datos"] --> S5["5 · Mi historia"] --> S6["6 · Elegir tu joya"] --> S7["7 · Vitrina"]
  end
  F --> B
  subgraph B["Datos reales y administración"]
    direction LR
    S8["8 · Modelos"] --> S9["9 · Endpoints"] --> S10["10 · Backend"] --> S11["11 · Dashboard"]
  end
  B --> C
  subgraph C["Cierre"]
    direction LR
    S12["12 · Detalles del frontend"] --> S13["13 · Despliegue final"] --> S14["14 · Documentación"]
  end
```

---

## 2. Evaluación de los planes anteriores frente al mockup

### 2.1 Qué se mantiene

| Tema | Decisión vigente | Fuente |
|---|---|---|
| Arquitectura | Un solo proyecto Laravel con React en `resources/js`; Laravel como API (`/api/*`) y contenedor de la SPA | Plan v2 §3.0 |
| Hosting | cPanel sin Node ni terminal, 1 GB de cuota, MySQL 5.7, PHP 8.3, cron con 120 s de CPU | Plan v2 §1.2 |
| Despliegue | Rama de artefactos + cron `actualizar.sh`; primero en `react.jpjoyas.cl` con base propia | Bitácora 1, S1-D15 y S1-D19 |
| Autenticación | Sanctum (cookies) + Fortify sin vistas; 2FA obligatoria para el admin | DD-08, slice 1.4 |
| Estado | Datos del servidor en TanStack Query; Zustand solo para estado de interfaz | DD-20 |
| Formularios | react-hook-form + Zod; errores 422 en el mismo campo | DD-22 |
| Seguridad | CSP con *nonce*, HSTS, HTML saneado en el servidor | Slice 1.7 |
| Inventario | Códigos `PUL460` por tipo (1–999), variantes con SKU, características configurables, movimientos de stock, lotes | Plan v2 §5 |
| Fotos | Fuera del hosting (S3 compatible) o ampliación de cuota: decisión en el slice de backend | Plan v2 §5.6 |
| Pruebas | PHPUnit, Vitest y Playwright (escritorio, Pixel 7, iPhone 14) con axe; `@smoke` de solo lectura | DD-28 a DD-32 |

### 2.2 Qué cambia

| Tema | Antes (plan v2) | Ahora (mockup final) | Por qué |
|---|---|---|---|
| Forma del sitio | Páginas separadas: inicio, catálogo, ficha, blog, quién soy | **Una página de recorrido** con portada (gema) y cuatro capítulos; la ficha se abre como **vista rápida** encima | Es la propuesta elegida en la ronda 4, pensada primero para el teléfono |
| Orden de trabajo | Inventario (slice 2) → catálogo (3) → contenido (4) | **Frontend completo primero** con datos de ejemplo; modelos, endpoints y backend después | Validar la experiencia con el negocio antes de invertir en la carga de datos |
| Navegación | Menú superior con enlaces | La gema es el menú y el carrusel; barra con flechas, nombre de la sección, puntos, lista de secciones y progreso | Diseño del mockup |
| Descubrimiento | *Deck* de tarjetas para deslizar (fase 4) | **Elegir mi joya**: cuatro pasos con una joya que se arma en vivo | El deck desaparece del mockup; el buscador guiado lo reemplaza |
| Catálogo | Listado con panel de facetas y filtros por característica | **Vitrina**: fichas por tipo (Todas + 6), orden por precio y grilla; las facetas completas quedan para más adelante | La vitrina del mockup es más simple; el modelo de características se conserva para crecer |
| Blog | Lista y detalle en páginas aparte | **Datos**: los artículos se leen dentro del capítulo, con joyas relacionadas y «Sigue leyendo» | Diseño del mockup; `/blog/{slug}` se mantiene para enlaces directos y vistas previas |
| Quién soy | Texto editable en el inicio | **Mi historia**: línea de tiempo de 4 hitos, «Quién soy» con firma y cuatro servicios | Diseño del mockup |
| Cierre de la compra | Carrito con Webpay (etapa siguiente) y WhatsApp con el código | **Mi lista** (favoritos) con total y «Enviar mi lista por WhatsApp» | El mockup no tiene carrito; WhatsApp es el canal real de venta hoy |
| Cuenta | Perfil con datos básicos y 2FA | Menú ☰ con cuenta, **perfil ampliado** (teléfono, comuna, talla de anillo, avisos por WhatsApp), Mi lista y cierre de sesión | Diseño del mockup |
| Diseño | Dragonwick para títulos, letra del sistema, superficies plateadas translúcidas sobre foto (DD-25) | **Plata cepillada**: fondo grafito, secciones de plata pulida alternadas, Gilda Display (títulos), Urbanist (texto) y Dragonwick solo para la firma | Diseño del mockup |
| Imágenes de joyas | Fotos obligatorias desde el inicio | **Cada joya tiene su imagen**, también en los datos de ejemplo; el arte SVG de joyas queda solo en el mockup. SVG solo para el brillante y los íconos | Decisión del 17-12-2026 (S2-D28): el sitio real mostrará fotos |
| Dashboard | El del slice 1 (contenido, publicaciones, actividad) crece con módulos nuevos | **Se rehace con base en el panel de TiendaDCC** (spec 013): resumen con indicadores, tabla de joyas con filtros en la URL e interruptores «Más pedido» y «Nuevo», contenido y usuarios (slice 11) | El administrador marca las etiquetas de las joyas; el panel de TiendaDCC ya resolvió ese flujo y está probado |
| Entorno de prueba | `beta.jpjoyas.cl` | `react.jpjoyas.cl` (ya creado) | S1-D19 |

### 2.3 Qué queda fuera de esta etapa

Integración con Instagram, tablero con GA4, carrito con Webpay Plus, promociones, reseñas, quiz de regalos y bloques editables genéricos con versiones. El modelo de datos los sigue contemplando (plan v2 §5.7), pero ningún slice de este plan los implementa.

### 2.4 Diferencias entre el mockup y los datos del negocio

El mockup es una idea de diseño y no contiene todas las decisiones finales. Las diferencias con el negocio quedan resueltas así (16-12-2026); las que siguen abiertas están en §8. Los slices de frontend no dependen de las abiertas: tipos y modelos llegan como datos, no están escritos en los componentes.

| # | Mockup | Decisión | Estado |
|---|---|---|---|
| D-1 | 6 tipos, entre ellos **Dijes** | **No existe el tipo Dijes**: un dije se considera un colgante. Los tipos son los 6 confirmados: `PUL` pulseras, `ARO` aros, `ANI` anillos, `COL` colgantes, `CAD` cadenas y `PHR` pulseras de hilo rojo. En los datos de ejemplo, las joyas «Dije …» del mockup pasan a `COL` y se agregan algunas `PHR` (el mockup no las trae); el arte de `PHR` se diseña nuevo con el estilo del mockup. La vitrina queda con Todas + 6 fichas | ✅ Resuelto |
| D-2 | 4 tonos (Plata 925, Plata 950, Baño de oro, Plata oxidada): filtro, paso de Elegir y «Ver en otro tono» | **El tono no es parte del negocio** y se retira de toda la interfaz: no hay filtro por tono, ni paso de tono en Elegir, ni cambio de tono en la ficha. | ✅ Resuelto |
| D-3 | «Se fabrica a pedido en 5 a 7 días» al cambiar el tono | Se retira junto con el tono. **Variantes de modelo:** podrían existir, pero no hay lógica de negocio confirmada. Se consulta con el cliente antes del slice 8 (§8) | 🟨 Consultar |
| D-4 | Paso «Elige el modelo» con modelos por tipo | Característica `modelo` (select) por tipo, con sus opciones. Falta la lista real de modelos de cada tipo | 🟨 Pendiente |
| D-5 | Etiquetas «Más pedido» y «Nuevo» | **Las marca el administrador** en el nuevo dashboard (slice 11), con interruptores como el «Destacado» de TiendaDCC. Campo `highlight` (`best_seller`, `new` o nulo) | ✅ Resuelto |
| D-6 | Etiqueta «Grabable» y grabado de hasta 12 letras en la vista previa | **Descartado por ahora**; queda como mejora propuesta (§8.2) | ✅ Resuelto |
| D-7 | Perfil con teléfono, comuna, talla de anillo y avisos por WhatsApp | Nuevas columnas opcionales en `users` (sección 7); confirmar uso y aviso de privacidad | 🟨 Pendiente |
| D-8 | Encabezado de Vitrina: «Filtra por tipo y tono» | Sin fila de tonos (D-2). El encabezado pasa a «Filtra por tipo, ordena por precio y toca cualquier joya para verla de cerca» | ✅ Resuelto |
| D-9 | Texto «Presentación» definido pero no visible | `info_contents.descripcion` editable. Decidir si va como bajada de la portada en escritorio o en «Mi historia» | 🟨 Pendiente |
| D-10 | Conteos fijos («28 joyas · 6 categorías», «4 artículos») | Se calculan desde los datos | ✅ Resuelto |
| D-11 | Panel «Notas de la propuesta» | Solo del mockup: no se implementa | ✅ Resuelto |
| D-12 | Botones de WhatsApp | El enlace actual (`wa.me/message/RCSEZTH4EZGMA1`) no admite mensaje prellenado. **Se aborda al llegar a los sub-slices 3.8 y 3.10**; hasta entonces, los botones abren ese enlace sin mensaje | 🟨 Al implementar |
| D-13 | Elegir mi joya «en cuatro pasos» | Sin el paso de tono quedan **tres pasos**: qué buscas, modelo y presupuesto. Un cuarto paso basado en una característica confirmada (por ejemplo «Para quién» u «Ocasión», plan v2 §5.4) se consulta con el cliente | 🟨 Consultar |

---

## 3. Inventario del mockup: secciones e interacciones

Cada elemento tiene un identificador `UI-xx` que se usa en los slices, en la bitácora y en las pruebas.

| ID | Elemento | Comportamiento | Slice |
|---|---|---|---|
| UI-01 | Barra superior | Logo y nombre, buscador, botón de WhatsApp, botón ☰ con iniciales y contador de Mi lista. Pegada arriba, translúcida | 2 (estática), 3 (completa) |
| UI-02 | Portada | Brillante centrado que ocupa la pantalla (tamaño según el alto disponible), con las 4 secciones alrededor y un botón «Entrar a la vitrina» con flecha que rebota | 2 |
| UI-03 | Gema giratoria | Clic en una opción la gira; arrastre con mouse (sigue el ángulo) o con el dedo (deslizamiento lateral como una rueda); teclado (← → ↑ ↓, Inicio, Fin, Enter); vibración breve al cambiar; vista previa mientras se arrastra | 2 |
| UI-04 | Lupa | Lupa de joyero sobre la opción activa con aumento real de las facetas, número «01 / 04», ícono, nombre y llamada a la acción | 2 |
| UI-05 | Acople de la gema | Al bajar, la gema se encoge, gira 90°, vuela a la esquina superior izquierda y se asienta con un vaivén; oculta etiquetas | 3 |
| UI-06 | Tira de secciones | Flechas ‹ ›, nombre (largo o corto según el ancho), cuatro puntos, ▾; pestañas y botón «Inicio» en escritorio; barra de progreso bajo la barra | 3 |
| UI-07 | Lista de secciones | Al tocar el nombre: «Inicio» y las cuatro secciones con ícono, resumen y «Estás aquí» | 3 |
| UI-08 | Aviso | La primera vez que la gema se acopla: «Toca aquí para ver todas las secciones», con ×; se cierra solo a los 4 s | 3 |
| UI-09 | Carrusel de capítulos | La sección elegida queda primera y las demás siguen en el orden de la gema; al cambiar desde la barra, el contenido se desliza a un lado | 2 (orden), 3 (animación) |
| UI-10 | Gema que sigue el recorrido | Mientras se baja, la gema gira de un capítulo al siguiente y la tira cambia de nombre | 3 |
| UI-11 | Capítulo | Número 01–04 en metal, título y bajada; superficies plata y grafito alternadas; aparición suave; botón «Sigue: X» al final | 2 |
| UI-12 | Fin del recorrido | Gema girando, «Ya viste las cuatro secciones», orden recorrido, «Volver al inicio» y accesos para recorrer de nuevo desde cualquier sección | 2 |
| UI-13 | Pie | Logo y redes (WhatsApp, Instagram, Facebook) | 2 |
| UI-14 | Menú de la cuenta | Panel con cuenta o «Ingresar», Volver al inicio, Mi perfil, Mi lista (contador), WhatsApp y Cerrar sesión | 3 |
| UI-15 | Mi perfil | Diálogo con nombre, correo, teléfono, comuna, talla de anillo y avisos por WhatsApp | 3 (interfaz), 10 (datos nuevos) |
| UI-16 | Mi lista | Panel lateral con las joyas guardadas, quitar, total y «Enviar mi lista por WhatsApp» | 3 |
| UI-17 | Aviso breve (*toast*) | «♥ … en tu lista», «Quitada de tu lista», «Perfil guardado» | 3 |
| UI-29 | Dashboard de administración | Resumen, tabla de joyas con interruptores «Más pedido» y «Nuevo», ficha de joya, automatizaciones, contenido y usuarios (no está en el mockup; base: panel de TiendaDCC) | 11 |
| UI-18 | Buscador | Resultados mientras se escribe (sin tildes ni mayúsculas), hasta 6, mensaje si no hay; abre la vista rápida | 3 |
| UI-19 | Vista rápida | Ficha en diálogo: imagen, tipo y modelo, nombre, precio, descripción, guardar, consultar por WhatsApp, piezas hermanas (sin cambio de tono, D-2) | 3 |
| UI-20 | Tarjeta de joya | Imagen, etiqueta («Más pedido» o «Nuevo»), nombre, tipo y modelo, precio y corazón; tocar la imagen o el nombre abre la vista rápida | 3 |
| UI-21 | Redes de la vitrina | «Vitrina también en» con WhatsApp, Instagram y Facebook bajo el título de Vitrina | 7 |
| UI-22 | Datos | Tarjetas de artículos; lector dentro del capítulo con «← Todos los datos», joyas relacionadas y «Sigue leyendo» | 4 |
| UI-23 | Mi historia | Línea de tiempo de 4 hitos seleccionable; «Quién soy» con cita y firma; cuatro servicios | 5 |
| UI-24 | Elegir mi joya | Vista previa que se arma (tipo y modelo), 3 pasos (qué buscas, modelo, presupuesto; D-13), resultados con conteo, «Ver las N en la vitrina», estado vacío con «Quitar el modelo», «Empezar de nuevo» | 6 |
| UI-25 | Vitrina | Fichas de tipo con conteo (4 + 3 en el teléfono, 7 en escritorio), orden (destacadas, menor y mayor precio), conteo de resultados, grilla y estado vacío | 7 |
| UI-26 | Imágenes y brillante | Cada joya con su imagen (tamaño reservado, carga diferida); el brillante facetado, con luz desde arriba a la izquierda, es el único SVG de joyería | 2 |
| UI-27 | Teclado y movimiento | ← → cambian de sección fuera de los campos; todo respeta `prefers-reduced-motion` | 2 y 3 |
| UI-28 | Enlaces directos | `#vitrina`, `#elegir`, `#datos`, `#historia` abren el sitio con esa sección elegida | 2 |

---

## 4. Arquitectura del frontend

### 4.1 Principios

Se adopta una **constitución** propia (`docs/constitution.md`), adaptada de la de TiendaDCC al método de **slices verticales** (Goal Driven + Spec Driven). Sus reglas técnicas principales:

1. **Slice especificado antes que código.** Cada slice tiene su spec (`slices/sliceN-nombre/sliceN.md`: objetivo, funcionalidades con criterios de aceptación, sub-slices y pruebas) y su bitácora, que es la lista de tareas. No hay `plan.md` ni `tasks.md`; lo que un slice necesita y el plan no previó se incorpora al slice actual y se registra.
2. **Lógica separada de la interfaz.** Los componentes solo presentan y manejan estado de interfaz. Las reglas (filtros, orden, matemática de la gema, mensajes de WhatsApp, normalización de búsqueda) viven en funciones puras y hooks con pruebas.
3. **Contrato antes que origen.** Toda lectura de datos pasa por un repositorio con un esquema Zod. La fuente puede ser de ejemplo o la API sin cambiar los componentes.
4. **El diseño tiene una sola fuente.** Colores, tipografías, radios, curvas y duraciones son tokens; los componentes no usan valores sueltos.
5. **Quieto si se pide.** Toda animación tiene su versión para `prefers-reduced-motion`.
6. **Idioma.** Código en inglés; textos para el usuario en español (DD-36).

### 4.2 Patrones heredados de TiendaDCC

| Patrón | En TiendaDCC | En JpJoyas | Slice |
|---|---|---|---|
| Spec antes que código (adaptado a slices) | `docs/constitution.md`, `specs/NNN-*/{spec,plan,tasks}.md` | `docs/constitution.md` y `slices/sliceN-*/sliceN.md` + `bitacora_sliceN.md` | 2.0 |
| Spec del sistema de diseño con contrastes medidos | `specs/00-design-system` (tokens, contraste WCAG por par) | `docs/design-system.md` con la paleta plata | 2.0, 2.1 |
| Lógica pura + hooks | `logic/productFilter.ts`, `logic/catalogQuery.ts`, `useCatalogPage` | `features/*/logic/*.ts` y `use*.ts` | Todos |
| Repositorio con fuentes intercambiables | `productRepository.ts` (`ProductListSource`) | `lib/catalog/source.ts` (`CatalogSource`): de ejemplo → API | 2.3, 9 |
| Fábricas de datos de prueba | `productFixtures.ts` (`makeProduct`) | `makeJewel`, `makeArticle` | 2.3 |
| Store de Zustand con reglas puras y persistencia validada | `cartStore.ts` + `cartOperations.ts` + `cartStorage.ts` (Zod) | `favoritesStore.ts` + `favorites.ts` + `favoritesStorage.ts` | 3.8 |
| Sincronización con la cuenta | `CartSync` + huella por usuario | `FavoritesSync` al iniciar sesión | 10 |
| Panel lateral accesible | `CartDrawer` (trampa de foco, Escape, devuelve el foco, bloquea el desplazamiento) | `Drawer` para Mi lista y el menú | 3.7, 3.8 |
| Tokens de movimiento TS ↔ CSS con prueba de sincronía | `motionTokens.ts` + `motionTokens.test.ts` | `lib/motion.ts` + prueba | 2.1 |
| Línea de tiempo con presupuesto | `heroTimeline.ts` (todo el hero termina antes de 2 s) | `logic/dock.ts`: progreso del acople y tiempos del asentado | 3.1 |
| Consulta de URL con valores por defecto | `catalogQuery.ts` (parámetros inválidos vuelven al valor por defecto) | `vitrinaQuery.ts`, `finderQuery.ts` | 6, 7 |
| Guardas de ruta | `OnlyAdminRoute`, `OnlyAuthenticatedRoute` | Ya existen: `RequireAuth`, `RequireGuest`, guarda del admin | — |
| Panel de administración | Spec 013: `AdminLayout` + `adminSections.ts`, `StatCard`, `CategoryBars`, `AdminProductsTable`, `FeaturedSwitch` (`role="switch"` con reversión si falla), `SegmentedFilter`, `AdminSearchField`, `ConfirmDeleteDialog`, `adminQuery.ts` (filtros en la URL), `useAdminList`/`useAdminResource`, paginación de 20 | Dashboard nuevo: resumen, tabla de joyas con interruptores «Más pedido» y «Nuevo», contenido y usuarios | 11 |

### 4.3 Patrones propuestos

| Patrón | Dónde | Por qué |
|---|---|---|
| **Gema *headless*:** hook `useGemRotation` (estado, gestos, teclado) + componentes `Gem`, `GemOption`, `GemLoupe` | `features/tour/gem/` | El mockup mezcla gestos, ángulos y HTML en una función de 120 líneas. Separar el comportamiento permite probarlo sin DOM y reutilizar la gema (portada, acoplada, fin del recorrido) |
| **Matemática pura de la gema** | `features/tour/logic/gem-math.ts` | Normalizar ángulos, índice más cercano, giro por el camino corto, sentido del deslizamiento según el lado: son las partes con más casos borde |
| **Reductor puro del recorrido** (`tourReducer`) | `features/tour/logic/tour.ts` | Sección elegida, orden del carrusel, acoplada o no, sección visible, navegación en curso. Es la «máquina de estados» que el mockup reparte en variables sueltas |
| **Controlador de desplazamiento en un solo `requestAnimationFrame`** que escribe variables CSS | `features/tour/use-scroll-frame.ts` | El acople cambia tamaño, posición y giro en cada fotograma. Hacerlo con estado de React provocaría un render por fotograma. React solo se entera de los cambios discretos (acoplada, sección activa) |
| **Registro de secciones** (`SECTIONS`) | `features/tour/sections.ts` | Una lista con id, nombre, pestaña, número, llamada a la acción, ícono y componente diferido. La gema, la tira, la lista, el carrusel y el fin del recorrido se generan desde ella |
| **Marcador de posición por sección** (`SectionPlaceholder`) | `features/tour/` | El slice 2 entrega la página completa con cada capítulo ocupando su lugar; los slices 4 a 7 reemplazan un marcador a la vez |
| **Ruta modal para la vista rápida** (*background location* de React Router) | `/joyas/:slug` | Desde el sitio, la ficha se abre encima y «atrás» la cierra; un enlace directo abre la ficha como página. Laravel podrá servir sus metadatos para compartir |
| **`<dialog>` nativo** para la vista rápida y el perfil | `components/ui/dialog.tsx` | Trampa de foco, Escape y capa superior sin librerías; es lo que usa el mockup |
| **SVG solo para el brillante** (`BrilliantSvg`) e imágenes con tamaño reservado (`JewelImage`) | `components/` | Las joyas se muestran con fotos; el brillante necesita SVG (facetas, aumento de la lupa). `useId` en vez del contador global del mockup |
| **Aparición al entrar** con un solo `IntersectionObserver` compartido (`useReveal`) | `lib/use-reveal.ts` | Un observador para todos los elementos, como el mockup, sin un observador por componente |
| **Avisos breves** extendiendo `stores/flash.ts` con un tipo de mensaje `toast` | `stores/flash.ts` | Evita un segundo sistema de mensajes |

### 4.4 Estructura

```text
resources/js/
├─ app/                      router, layouts (TourLayout para "/", PageLayout para el resto), proveedores
├─ components/
│  ├─ ui/                    button, chip, dialog, drawer, icon, toast (estilo shadcn, DD-24)
│  ├─ brilliant-svg.tsx      Brillante facetado (único SVG de joyería)
│  ├─ jewel-image.tsx        Imagen de joya con tamaño reservado y respaldo
│  └─ layout/                topbar, footer, social
├─ features/
│  ├─ tour/                  portada, gema, capítulos, carrusel, tira, lista de secciones, fin del recorrido
│  ├─ catalog/               tarjeta, vista rápida, buscador, Vitrina (slice 7)
│  ├─ finder/                Elegir mi joya (slice 6)
│  ├─ articles/              Datos (slice 4), reutiliza features/blog
│  ├─ story/                 Mi historia (slice 5)
│  ├─ favorites/             Mi lista
│  ├─ account/               menú de la cuenta y perfil (reutiliza features/auth)
│  └─ admin/                 dashboard (slice 1; se rehace en el slice 11)
├─ lib/
│  ├─ catalog/               esquemas Zod, repositorio y datos de ejemplo
│  ├─ motion.ts              tokens de movimiento
│  └─ whatsapp.ts            enlaces y mensajes
└─ stores/                   flash, favorites, tour
```

### 4.5 Rutas

| URL | Qué muestra | Nota |
|---|---|---|
| `/` | Portada y recorrido | `#vitrina`, `#elegir`, `#datos` e `#historia` eligen la sección (UI-28). `#presentacion` (enlace antiguo) lleva a `#historia` |
| `/?tipo=anillos&orden=asc#vitrina` | Vitrina filtrada | Filtros en la URL para compartir (slice 7) |
| `/#datos/tipos-de-plata` | Artículo abierto dentro de Datos | Slice 4 |
| `/joyas/:slug` | Vista rápida (encima del recorrido) o ficha como página (enlace directo) | Slice 3; metadatos para compartir en el slice 10 |
| `/blog/:slug` | Artículo como página, con el mismo lector | Se conserva por enlaces existentes y la redirección 301 desde `/blog/{id}` |
| `/login`, `/register`, `/profile`, `/admin/*` | Igual que en el slice 1, con el nuevo diseño | `PageLayout` con la barra compacta |

`SpaController::ROUTES` suma `/joyas/[^/]+` (DD-03).

### 4.6 Dependencias

| Cambio | Motivo |
|---|---|
| `@fontsource/gilda-display` y `@fontsource-variable/urbanist` | Fuentes empaquetadas por Vite, sin CDN, como en TiendaDCC (RF-5). El mockup las trae en base64 dentro del HTML, lo que impide la cache |
| Sin librería de animación | Todo el movimiento del mockup es CSS (transiciones con variables) y Web Animations API. `motion` (≈30 KB) no aporta lo suficiente para el primer slice; se reevalúa en el 12 |
| Sin carrusel ni virtualización | La vitrina pagina («Ver más») y los carruseles del mockup son filas con desplazamiento nativo |

### 4.7 Datos de ejemplo y contrato

*(Ver también §4.8.)*

Los slices 2 a 7 usan los datos del mockup ajustados a las decisiones de §2.4 (6 tipos `PUL`, `ARO`, `ANI`, `COL`, `CAD` y `PHR`; los dijes del mockup como colgantes; algunas pulseras de hilo rojo nuevas; sin tonos ni grabado; 4 artículos, 4 hitos y 4 servicios) en `lib/catalog/fixtures/*.json`. Cada colección tiene un esquema Zod (`Jewel`, `JewelType`, `Article`, `Milestone`, `Service`) con **la misma forma que tendrá la respuesta de la API**. En el slice 9 los repositorios cambian de fuente y los esquemas validan las respuestas reales. Los mismos JSON alimentan el seeder de Laravel en el slice 8, así que el sitio de ejemplo y la base de prueba muestran lo mismo.

### 4.8 Usuario objetivo y presupuesto de rendimiento

La mayoría de los clientes de Villarrica usa teléfonos básicos: **como mucho un Redmi Note 8** (Snapdragon 665, GPU Adreno 610, 4 GB de RAM, pantalla de 1080 × 2340) con conexión móvil. Es el equipo de referencia de todos los slices (S2-D29):

| Regla | Detalle |
|---|---|
| Medición en equipo real | Cada slice con interfaz cierra con una revisión en un teléfono de esa gama (o inferior). La simulación de Chrome (CPU 6× más lenta, 4G lenta) es solo una revisión previa |
| Presupuesto | JavaScript inicial de la portada ≤ 180 KB comprimido; fuentes ≤ 120 KB; portada visible en < 2,5 s con 4G; CLS < 0,1; sin tareas de más de 50 ms al girar la gema o desplazarse |
| Imágenes | WebP con ancho y alto conocidos, `loading="lazy"` fuera de pantalla, 600 px en listados y 1200 px en la ficha |
| Efectos | En el teléfono no se usan `backdrop-filter`, `background-attachment: fixed` ni filtros (`drop-shadow`, `blur`) sobre elementos que se animan; el fondo cepillado va en una capa fija; se anima solo `transform` y `opacity` siempre que sea posible (`docs/design-system.md` §7) |
| Carga diferida | Lo que no está en la portada (capítulos fuera de pantalla, dashboard, cuentas) se carga cuando hace falta |

---

## 5. Plan por slices

### 5.0 Resumen

| Slice | Nombre | Tipo | Resultado | Detalle |
|---|---|---|---|---|
| 1 | React integrado, seguridad y paridad | Completo | En publicación en `react.jpjoyas.cl` (fase G de su bitácora) | `bitacora_slice1.md` |
| **2** | **Página principal** | Frontend | Portada con la gema girable y los cuatro capítulos con marcadores de posición | **Paso a paso** |
| **3** | **HUD, barras y UI** | Frontend | Acople, barra con la tira, lista de secciones, menú, Mi lista, buscador y vista rápida | **Paso a paso** |
| 4 | Datos | Frontend + API existente | Artículos del blog leídos dentro del capítulo | Pasos |
| 5 | Mi historia | Frontend + API existente | Línea de tiempo, Quién soy y servicios | Pasos |
| 6 | Elegir tu joya | Frontend | Buscador guiado con datos de ejemplo | Pasos |
| 7 | Vitrina | Frontend | Vitrina con datos de ejemplo | Pasos |
| 8 | Modelos | Backend | Migraciones, modelos, seeders y fábricas | Pasos |
| 9 | Endpoints | Backend + contrato | API pública y del admin; el frontend cambia a datos reales | Pasos |
| 10 | Backend | Backend | Códigos, almacenamiento de fotos, automatizaciones en cola, Mi lista en la cuenta, metadatos para compartir | Pasos |
| 11 | Dashboard de administración | Frontend + admin | Panel nuevo con base en TiendaDCC: resumen, joyas con «Más pedido» y «Nuevo», ficha de joya, automatizaciones, contenido y usuarios | Pasos |
| 12 | Detalles del frontend | Frontend | Fotos, estados reales, rendimiento, accesibilidad y pulido | Pasos |
| 13 | Despliegue final | Operación | El remake reemplaza a `jpjoyas.cl` | Pasos |
| 14 | Documentación | Documentación | README, DESARROLLO, manual del admin, cierre de bitácoras | Pasos |

**Definición de terminado de cada sub-slice:** `sliceN.md` actualizado si cambió el alcance, pruebas Vitest (y PHPUnit si toca la API) de la lógica nueva, `npm run typecheck` sin errores y bitácora al día. **De cada slice:** además, sus pruebas Playwright en verde en local (escritorio y teléfono), axe sin violaciones críticas, publicado en `react.jpjoyas.cl` y `@smoke` en verde contra ese subdominio.

### Slice 2 — Página principal

**Objetivo:** al abrir `/` se ve la portada del mockup con la gema girable y, al bajar, los cuatro capítulos con su cabecera y un marcador de posición, en el orden que dicta la gema, hasta el fin del recorrido. El resto del sitio (login, perfil, blog, admin) sigue funcionando con el nuevo sistema de diseño.

| Sub-slice | Pasos | Hecho cuando |
|---|---|---|
| **2.0 Preparación** | 1) Constitución en `docs/constitution.md` (slices verticales). 2) Spec `slices/slice2-pagina-principal/slice2.md`. 3) Mockup en `docs/mockup_final.html`. 4) `docs/design-system.md`. 5) Capturas de referencia del mockup con Playwright a 390 × 844 y 1280 × 800 en `docs/capturas-mockup/`. 6) Script `npm run check` | Spec aprobada y capturas en el repo |
| **2.1 Sistema de diseño plata** | 1) Tokens de `docs/design-system.md`. 2) Tokens en `@theme` de `app.css`: `--color-bg`, `bg-deep`, `surface`, `surface-2`, `line`, `line-strong`, `text`, `muted`, `metal-hi`, `focus`; degradados `--metal`, `--art-bg`, `--brushed`; forma `--oct`; radios `--r-card` 8 px y `--r-btn` 4 px. 3) Superficie plata como variante: `data-surface="silver"` reasigna los mismos tokens (equivale a `.is-silver`). 4) Fuentes: Gilda Display y Urbanist por `@fontsource`, Dragonwick (ya local) para la firma. 5) Logo como archivo (`public/images/logo-jp.webp`) usado como máscara, no en base64. 6) `lib/motion.ts` con `--ease` (rebote), `--ease-out` y duraciones; prueba de sincronía con el CSS. 7) Regla global de `prefers-reduced-motion`. 8) Retirar la foto de fondo y la paleta `silver-*` de DD-25 (las pantallas de cuenta y admin pasan a los tokens nuevos) | Inicio, login y admin usan solo tokens nuevos; contrastes AA verificados |
| **2.2 Primitivas** | 1) `Button` con variantes `metal` (`.jp-btn`) y `ghost`. 2) `Chip` con `aria-pressed`. 3) `Icon` con el sprite del mockup (buscar, corazón, usuario, WhatsApp, Instagram, Facebook, menú, cerrar, flechas, inicio, salir), que reemplaza los íconos genéricos de DD-27. 4) `Dialog` sobre `<dialog>` con animación de entrada. 5) `Drawer` con trampa de foco (patrón `CartDrawer`). 6) `Skeleton` para los marcadores de posición | Primitivas con pruebas de accesibilidad básicas (rol, nombre, foco) |
| **2.3 Datos de ejemplo e imágenes** | 1) Esquemas Zod en `lib/catalog/schemas.ts`. 2) JSON de ejemplo con los datos del mockup ajustados (§2.4): los dijes pasan a colgantes, se agregan pulseras de hilo rojo, sin tonos ni grabado; más lo que el mockup no trae y la API sí tendrá: código (`ANI001`, `COL001`, `PHR001`…), *slug* y `highlight`. 3) `CatalogSource` con la fuente de ejemplo y `useCatalog()` sobre TanStack Query (misma interfaz que tendrá la API). 4) Una imagen WebP por joya en `public/images/ejemplos/` y `JewelImage` (tamaño reservado, carga diferida, respaldo sin imagen). 5) `BrilliantSvg` (port de `brilliantSVG()`). 6) Fábricas `makeJewel`. 7) Pruebas: los JSON cumplen los esquemas; `BrilliantSvg` tiene ids únicos | Vitest en verde; imágenes de ejemplo en su lugar |
| **2.4 Registro de secciones y capítulos** | 1) `SECTIONS` con los cuatro capítulos (datos de `OPTS` del mockup). 2) `Chapter`: número en metal, título, bajada, superficie alternada, `scroll-margin-top`. 3) `useReveal` para la aparición. 4) `SectionPlaceholder` por capítulo con un esqueleto que anticipa su contenido (grilla, pasos, tarjetas, línea de tiempo) y el texto «Esta sección se está construyendo». 5) `ChapterNext` («Sigue: X» o «Fin del recorrido»). 6) `LoopEnd`: gema girando, orden del recorrido, «Volver al inicio» y accesos por sección. 7) Pie con redes | Los cuatro capítulos y el fin del recorrido se ven en escritorio y en el teléfono |
| **2.5 Portada y gema** | 1) `gem-math.ts` con pruebas: normalizar índice, giro por el camino corto, índice desde un ángulo, sentido del deslizamiento según el lado. 2) `useGemRotation`: índice, ángulo, vista previa, arrastre (mouse por ángulo, dedo por deslizamiento con `touch-action: pan-y`), teclado (← → ↑ ↓, Inicio, Fin, Enter, Escape), vibración breve. 3) `Gem` con opciones alrededor (`role="tablist"`), mesa con el logo, luz y `GemLoupe` con aumento real. 4) `Hero`: gema centrada (`--hs` según el alto disponible), botón «Entrar a…» que cambia con la sección (`aria-live`) y flecha que rebota. 5) Tocar la lupa o el botón baja al primer capítulo | La gema gira con clic, arrastre, dedo y teclado; el botón cambia de texto; E2E-50 y E2E-51 en verde |
| **2.6 Recorrido básico** | 1) `tourReducer` con pruebas: elegir sección, orden del carrusel (`tourOrder(sel)`), siguiente y anterior, inicio. 2) `stores/tour.ts` (Zustand) con el estado discreto. 3) Reordenar los capítulos según la sección elegida (la elegida queda primera). 4) `goToChapter(k)` con desplazamiento suave o instantáneo según `prefers-reduced-motion`. 5) Enlaces directos `#vitrina`… y alias `#presentacion`. 6) Teclado global ← → fuera de campos y diálogos | E2E-52 y E2E-53 en verde |
| **2.7 Integración en la aplicación** | 1) `TourLayout` para `/` (barra estática: marca, WhatsApp y acceso a la cuenta; el buscador llega en el slice 3, S2-D26) y `PageLayout` para el resto con la misma barra. 2) Retirar `home-page.tsx`, `SiteHeader` y `SiteFooter` antiguos. 3) `app.blade.php`: `theme-color`, `color-scheme: dark`, título y descripción nuevos. 4) Actualizar E2E-01 y E2E-02 (el inicio ya no tiene «Presentación» ni menú «Principal») | Ninguna ruta del slice 1 queda rota; `npm run e2e` en verde |
| **2.8 Cierre** | 1) axe en la portada y en un capítulo. 2) Comparación visual con las capturas de 2.0 (revisión humana en el teléfono). 3) Publicar en `react.jpjoyas.cl` y `@smoke`. 4) Revisión con el negocio y registro en la bitácora | Suite del slice 2 en verde; el negocio aprueba la portada |

### Slice 3 — HUD, barras y UI de la página principal

**Objetivo:** la página se comporta como el mockup de punta a punta: la gema se acopla a la barra al bajar, la barra controla el recorrido, y funcionan el menú de la cuenta, el perfil, Mi lista, el buscador y la vista rápida, todo con los datos de ejemplo.

| Sub-slice | Pasos | Hecho cuando |
|---|---|---|
| **3.1 Controlador de desplazamiento** | 1) `logic/dock.ts` con pruebas: progreso `p` (con suavizado) según el desplazamiento y el alto de la portada (62 % en escritorio, 50 % en teléfono), tamaño, posición y giro (0° → 90°) interpolados, posición de acople (escritorio 58 px / 140 px; teléfono 44 px / 104 px). 2) `useScrollFrame`: un solo `requestAnimationFrame` por desplazamiento que escribe `--S`, `--dock`, `left`, `top`, `--gem-space` y `--prog`; observa cambios de tamaño. 3) Al cruzar `p > 0,985` cambia `docked` en el store (único render) | El acople sigue al dedo sin saltos en un teléfono de gama media; la prueba de `dock.ts` cubre escritorio y teléfono |
| **3.2 Gema acoplada** | 1) Clase `is-docked` en `<html>` desde el store. 2) Estilos acoplados: sin etiquetas, opciones mínimas, lupa reducida, halo. 3) Animación de asentado (vaivén) una vez por acople. 4) En la esquina, la lupa y la gema llevan al inicio («Volver al inicio»). 5) Versión sin movimiento: cambio de tamaño sin vaivén | E2E-60 en verde |
| **3.3 La gema sigue el recorrido** | 1) Índice decimal `f` según la posición de cada capítulo (ventana del 40 % del alto). 2) `setFloat(f)` gira la gema de forma continua y actualiza la sección activa. 3) Arrastrar sobre el nombre de la barra también gira la gema (`dragEls`). 4) Bloqueo durante una navegación programada (`navigating`) para que el desplazamiento no pelee con el giro | Al bajar, la gema y el nombre de la barra cambian en cada capítulo |
| **3.4 Tira de secciones** | 1) Flechas ‹ › (sección anterior o siguiente). 2) Nombre con puntos y ▾; nombre corto en teléfonos angostos. 3) Pestañas y botón «Inicio» desde 900 px. 4) Barra de progreso. 5) `aria-live` y `aria-label` «Sección 02 de 04: Elegir mi joya». 6) Compactación de la barra cuando la gema está acoplada (logo pequeño, sin nombre de marca) | E2E-61 en verde |
| **3.5 Lista de secciones y aviso** | 1) `SectionPicker`: «Inicio» y las cuatro secciones, ícono, resumen y «Estás aquí». 2) Fondo que cierra, Escape devuelve el foco a la barra. 3) Aviso de primera vez (700 ms después del primer acople; se cierra con × o a los 4 s; una vez por carga) | E2E-62 en verde |
| **3.6 Carrusel animado** | 1) Al elegir otra sección con la gema acoplada, el contenido sale hacia un lado y entra por el otro (Web Animations API, 170 ms + 360 ms). 2) Dirección según el camino corto. 3) Sin animación con `prefers-reduced-motion` | El carrusel se desliza en la dirección correcta |
| **3.7 Menú de la cuenta y perfil** | 1) Botón ☰ con iniciales del usuario (o sin ellas si no hay sesión) y contador de Mi lista. 2) Panel con la cuenta real (`useMe()`), «Ingresar» → `/login`, Volver al inicio, Mi perfil, Mi lista, WhatsApp y Cerrar sesión (flujo de DD-35). 3) Diálogo de perfil: nombre y correo reales (API del slice 1); teléfono, comuna, talla de anillo y avisos se muestran deshabilitados con «Disponible pronto» hasta el slice 10. 4) Seguridad (contraseña, 2FA, eliminar cuenta) sigue en `/profile` | E2E-63 en verde |
| **3.8 Mi lista** | 1) `favorites.ts` (puro): agregar, quitar, alternar, total, mensaje de WhatsApp con códigos, nombres y total. 2) `favoritesStore` con persistencia en `localStorage` validada con Zod (ids desconocidos se descartan). 3) `FavoriteToggle` (corazón) y aviso breve. 4) `Drawer` de Mi lista: filas, quitar, total y «Enviar mi lista por WhatsApp». El mensaje con los códigos necesita el número en formato `569…` (D-12, se resuelve en este paso); mientras tanto el botón abre el enlace corto actual. 5) Contador en ☰ y en el menú | E2E-64 en verde |
| **3.9 Buscador de la barra** | 1) `search.ts` (puro): normaliza tildes y mayúsculas, busca en nombre, modelo, tipo y **código** (`pul1` → `PUL001`), máximo 6. 2) Lista de resultados con arte, nombre y precio; mensaje sin resultados; Escape cierra. 3) Navegación con flechas en la lista (`aria-activedescendant`). 4) En el teléfono, la lupa abre el buscador a todo el ancho | E2E-65 en verde |
| **3.10 Tarjeta y vista rápida** | 1) `JewelCard` (UI-20) con etiqueta («Más pedido» o «Nuevo»), tipo y modelo, precio y corazón. 2) Ruta modal `/joyas/:slug`: desde el sitio abre un `Dialog` sobre el recorrido; «atrás» lo cierra; un enlace directo muestra la ficha como página. 3) Ficha: tipo y modelo, nombre, precio, descripción, guardar en Mi lista, «Consultar por WhatsApp» con el código (D-12), piezas hermanas (mismo tipo). 4) Joya inexistente → 404 de la SPA | E2E-66 y E2E-67 en verde |
| **3.11 Accesibilidad y teclado** | 1) Revisión de roles (`tablist`, `aria-selected`, `aria-current`, `aria-expanded`). 2) Orden de foco: barra → gema → capítulo. 3) Lectores de pantalla: la sección activa se anuncia una vez, no en cada fotograma. 4) Prueba con `prefers-reduced-motion: reduce` | axe sin violaciones críticas en portada, barra acoplada, menú, Mi lista y vista rápida |
| **3.12 Cierre** | 1) Revisión de rendimiento: desplazamiento sin tirones en Pixel 7 simulado, CLS < 0,1, la gema no bloquea el hilo principal. 2) Publicar en `react.jpjoyas.cl` y `@smoke`. 3) Revisión con el negocio en el teléfono | Suite del slice 3 en verde; el negocio aprueba la navegación |

### Slice 4 — Datos

**Objetivo:** el capítulo Datos muestra los artículos reales del blog y los abre dentro del capítulo. Va primero porque la API del blog ya existe (slice 1.5).

| Sub-slice | Pasos | Hecho cuando |
|---|---|---|
| **4.1 Tarjetas** | `GET /api/blog` con TanStack Query; tarjeta con fecha, título, extracto e imagen (portada del post o, si no tiene, la imagen de una joya relacionada) | Los 4 posts reales aparecen como tarjetas |
| **4.2 Lector dentro del capítulo** | `Reader` con «← Todos los datos», fecha, título y cuerpo (`RichContent` con estilos para superficie plata); `#datos/{slug}`; desplazamiento al inicio del capítulo; «Sigue leyendo» | E2E-70 en verde |
| **4.3 Joyas relacionadas** | Hasta 2 joyas del tipo asociado al artículo (datos de ejemplo; por características en el slice 9) | Las tarjetas abren la vista rápida |
| **4.4 Página `/blog/:slug`** | El mismo `Reader` como página (enlaces directos y redirección 301 del slice 1) | E2E-07 sigue en verde |
| **4.5 Cierre** | Estados de carga, error y vacío; axe; publicación | Suite del slice 4 en verde |

### Slice 5 — Mi historia

| Sub-slice | Pasos | Hecho cuando |
|---|---|---|
| **5.1 Línea de tiempo** | 4 hitos seleccionables (`aria-pressed`), el activo resaltado; dos columnas en el teléfono. Datos de ejemplo | E2E-75 en verde |
| **5.2 Quién soy** | Texto de `GET /api/content` (`historia`), cita final y firma en Dragonwick; el admin lo sigue editando como en el slice 1 | El texto editado en el dashboard aparece en el capítulo (E2E-06 actualizado) |
| **5.3 Servicios** | Cuatro servicios con arte (`services.ts` actual + íconos del mockup) | Visible en ambas superficies |
| **5.4 Cierre** | axe; publicación; decidir dónde va «Presentación» (D-9) | Suite del slice 5 en verde |

### Slice 6 — Elegir tu joya (solo frontend)

| Sub-slice | Pasos | Hecho cuando |
|---|---|---|
| **6.1 Estado del buscador** | `finder.ts` (puro): pasos tipo, modelo y presupuesto (D-13); al cambiar el tipo se borra el modelo; filtro de resultados; «relajar» (quitar el modelo); reinicio. Estado en la URL (`finderQuery.ts`). El título del capítulo pasa a «Encuentra tu joya en tres pasos» | Pruebas de todos los casos |
| **6.2 Pasos** | `fieldset`/`legend` con número octogonal que se marca al completar; tipos con arte; modelos del tipo elegido (o «Primero elige qué buscas»); deslizador de presupuesto (5.000 a 60.000, «Sin límite»). Preparado para un cuarto paso si el cliente confirma una característica (D-13) | E2E-80 en verde |
| **6.3 Vista previa** | Imagen de la primera joya que coincide con lo elegido (o la representativa del tipo y modelo), con animación de cambio; leyenda «Anillo solitario». Sin grabado (D-6) | La vista previa cambia con cada elección |
| **6.4 Resultados** | Conteo, hasta 8 tarjetas, «Ver las N en la vitrina» (lleva a Vitrina con el mismo tipo), estado vacío con «Quitar el modelo», «Empezar de nuevo» | E2E-81 en verde |
| **6.5 Cierre** | axe; publicación | Suite del slice 6 en verde |

### Slice 7 — Vitrina (solo frontend)

| Sub-slice | Pasos | Hecho cuando |
|---|---|---|
| **7.1 Consulta** | `vitrinaQuery.ts`: `tipo`, `orden` (destacadas, menor y mayor precio), `pagina`; valores inválidos vuelven al valor por defecto (patrón `catalogQuery` de TiendaDCC) | Pruebas de lectura y escritura de la URL |
| **7.2 Fichas de tipo** | «Todas» (brillante) + tipos con conteo; 4 + 3 en el teléfono y 7 en escritorio; `aria-pressed` | E2E-85 en verde |
| **7.3 Grilla** | Sin filtro por tono (D-2, D-8). Conteo («12 joyas en anillos»), orden, tarjetas, estado vacío («Puedo fabricarla a pedido»), «Ver más» de 24 en 24 (preparado para ≈3.000 joyas) | E2E-86 en verde |
| **7.4 Redes** | «Vitrina también en» bajo el título del capítulo | Visible |
| **7.5 Cierre** | axe; publicación; revisión del frontend completo con el negocio | Suite del slice 7 en verde; **el frontend del mockup está completo con datos de ejemplo** |

### Slice 8 — Modelos

| Sub-slice | Pasos | Hecho cuando |
|---|---|---|
| **8.1 Inventario** | Migraciones del plan v2 §5 con los ajustes de la sección 7 (6 tipos de D-1, `highlight`, característica `modelo`; variantes de modelo según lo que confirme el cliente, D-3) | `migrate` en MySQL 5.7 local |
| **8.2 Cuenta** | `favorites` y columnas nuevas de `users` | Migraciones reversibles |
| **8.3 Contenido** | `story_milestones`, `services`, `site_settings` (WhatsApp, redes) y campos de arte en `blog_posts` | Ídem |
| **8.4 Seeders y fábricas** | Seeder que lee los mismos JSON de ejemplo del frontend; fábricas para PHPUnit y Playwright | `migrate:fresh --seed` reproduce el sitio de ejemplo |
| **8.5 Cierre** | Ensayo con la copia de `jpjoyas_db` (migraciones solo agregan tablas y columnas) | PHPUnit en verde |

### Slice 9 — Endpoints

| Sub-slice | Pasos | Hecho cuando |
|---|---|---|
| **9.1 Catálogo público** | `GET /api/catalog` (tipo, modelo, presupuesto, orden, página; conteos por tipo), `GET /api/catalog/search?q=` (nombre y código normalizado), `GET /api/jewels/{slug}` (detalle + hermanas), `GET /api/jewel-types` (tipos, modelos y conteos) | Respuesta < 300 ms con 3.000 joyas de prueba |
| **9.2 Contenido** | `GET /api/home` (secciones, hitos, servicios, redes, WhatsApp) y relacionadas de cada artículo | Pruebas PHPUnit |
| **9.3 Cuenta** | `GET/PUT /api/me/favorites` y `PATCH /api/me/profile` (campos nuevos) | Pruebas con y sin sesión |
| **9.4 Admin** | `GET /api/admin/overview` (indicadores del resumen), `GET /api/admin/jewels` (búsqueda, tipo, etiqueta, estado, página de 20), `PATCH /api/admin/jewels/{id}/highlight` (`best_seller`, `new` o nulo), CRUD de joyas, tipos, características, hitos, servicios y ajustes, `GET /api/admin/users` | Autorización `admin.2fa` probada |
| **9.5 Contrato** | OpenAPI (Scramble) → tipos TS; los esquemas Zod del frontend validan las respuestas | `npm run api:types` sin diferencias |
| **9.6 Cambio de fuente** | Los repositorios pasan de los datos de ejemplo a la API; los datos de ejemplo quedan para pruebas | El sitio en `react.jpjoyas.cl` muestra datos de la base |

### Slice 10 — Backend

| Sub-slice | Pasos | Hecho cuando |
|---|---|---|
| **10.1 Servicio de códigos** | Siguiente número libre con bloqueo, rango 1–999, no reutilización, alias, normalización (plan v2, 2.2) | Pruebas de casos borde |
| **10.2 Fotos** | Decisión de almacenamiento (plan v2 §5.6); disco de Laravel; recepción de WebP redimensionados en el navegador (600 y 1200 px); la foto reemplaza a la imagen de ejemplo | Una foto subida se ve en la tarjeta y en la vista rápida |
| **10.3 Automatizaciones** | Servicios y trabajos en cola para la carga masiva de fotos por nombre de archivo, la edición masiva de precios y la asignación masiva de características; lotes (`import_batches`) procesados por partes con el cron `schedule:run` | Lote de 50 fotos procesado en el servidor |
| **10.4 Mi lista y perfil** | Sincronización de Mi lista al iniciar sesión (patrón `CartSync`: se unen la lista local y la de la cuenta) y perfil ampliado (D-7) | E2E-90 en verde |
| **10.5 Compartir** | Laravel sirve `/joyas/{slug}` con `og:title`, `og:description`, `og:image`; `sitemap.xml` | E2E-91 en verde |
| **10.6 Stock y Excel** | Movimientos de stock y alertas; exportar e importar Excel (opcional) | Según alcance acordado |

### Slice 11 — Dashboard de administración

**Objetivo:** reemplazar el dashboard del slice 1 por uno con la estructura del panel de TiendaDCC (spec 013), adaptado a un solo administrador con 2FA (D-11 del plan de implementación) y al inventario de joyas. Mantiene la carga diferida (DD-23) y la guarda `admin.2fa`.

| Sub-slice | Pasos | Hecho cuando |
|---|---|---|
| **11.1 Armazón** | `AdminLayout` con barra lateral generada desde `adminSections.ts` (Resumen, Joyas, Automatizaciones, Contenido, Publicaciones, Usuarios, Actividad) y su versión para el teléfono; primitivas del panel: `AdminSectionHeading`, `AdminSearchField`, `AdminSelect`, `SegmentedFilter`, `AdminNotice`, `AdminErrorState`, `ConfirmDeleteDialog`; `adminQuery.ts` (filtros en la URL), `useAdminList` y `useAdminResource` sobre TanStack Query. Las pantallas del slice 1 (Presentación, Quién soy, Publicaciones, Actividad) se mueven al armazón nuevo | El admin navega todas las secciones; E2E-05 y E2E-09 siguen en verde |
| **11.2 Resumen** | `StatCard` (joyas activas, «Más pedido», «Nuevo», borradores, usuarios registrados, joyas más guardadas en Mi lista), `CategoryBars` (joyas por tipo, `role="img"` con todos los valores), actividad reciente (auditoría), últimas joyas creadas, botón «Actualizar» | Datos de `GET /api/admin/overview` |
| **11.3 Joyas** | Tabla (patrón `AdminProductsTable`) con miniatura, código, nombre, tipo, precio, estado e interruptores **«Más pedido»** y **«Nuevo»** (patrón `FeaturedSwitch`: `role="switch"`, `aria-checked`, deshabilitado mientras responde, vuelve atrás si falla y muestra el resultado). Búsqueda por código o nombre, filtro por tipo, `SegmentedFilter` (Todas, Más pedido, Nuevo, Borradores), filtros en la URL, paginación de 20, acciones Ver, Editar y Archivar con confirmación | E2E-92 en verde |
| **11.4 Ficha de joya** | Formulario dinámico por tipo (características y modelo), variantes si el cliente las confirma (D-3), galería ordenable, estados y etiqueta | E2E-93 en verde |
| **11.5 Automatizaciones** | Pantallas de carga masiva de fotos (arrastrar una carpeta, redimensión en el navegador, reporte del lote), edición masiva de precios con vista previa y asignación masiva de características (servicios del slice 10) | Lote de 50 fotos desde el panel |
| **11.6 Contenido** | Presentación y Quién soy (editor Tiptap del slice 1), hitos de Mi historia, servicios, número de WhatsApp y redes | El cambio aparece en el sitio |
| **11.7 Usuarios** | Lista de cuentas (patrón `AdminUsersTable`) con búsqueda, fecha de registro y cantidad de joyas en Mi lista; sin cambio de rol (hay un único administrador) | Lista paginada y filtrable |
| **11.8 Cierre** | axe en todas las secciones; publicación; revisión con el administrador | Suite del slice 11 en verde |

### Slice 12 — Detalles del frontend

Estados reales de carga, error y vacío en cada capítulo; fotos con `srcset` y tamaños fijos (sin saltos); carga diferida de los capítulos fuera de pantalla; revisión de LCP (< 2,5 s en 4G simulado) y del tamaño de los paquetes; WebKit (iPhone) completo; revisión fina de animaciones contra el mockup; textos finales con el negocio; banner de consentimiento para GA4 y textos legales; reevaluar `motion` si alguna transición lo justifica.

### Slice 13 — Despliegue final

Es el sub-slice 1.8 de la bitácora 1 actualizado: respaldo de `jpjoyas_db`, `laravel/` y `public_html`; migraciones sobre la base real; el workflow vuelve a construir `deploy-produccion`; redirecciones de los enlaces antiguos (`/#presentacion`, `/blog/{id}`); `@smoke` contra `jpjoyas.cl`; monitoreo de una semana. `react.jpjoyas.cl` queda como entorno de pruebas (o se elimina para liberar cuota).

### Slice 14 — Documentación

README y DESARROLLO (decisiones DD-40 en adelante), specs finales, manual del administrador (cargar joyas, fotos y precios; editar contenido), procedimiento de despliegue y vuelta atrás, cierre de las bitácoras y actualización de este plan.

---

## 6. Casos de uso para validación con Playwright

Se mantienen E2E-01 a E2E-10 del slice 1 (E2E-01 y E2E-02 se actualizan en 2.7). Los casos E2E-11 a E2E-46 del plan v2 se reemplazan por los siguientes. Todos corren en `desktop-chromium` y `mobile-chrome`; los `@smoke` también contra `react.jpjoyas.cl`.

| ID | Slice | Caso | Pasos | Resultado esperado |
|---|---|---|---|---|
| E2E-50 `@smoke` | 2.5 | Portada | Abrir `/` | Gema visible con 4 opciones; botón «Entrar a la vitrina»; sin errores en consola |
| E2E-51 | 2.5 | Girar la gema | Clic en «Datos»; luego ← con el foco en la gema; en el teléfono, deslizar sobre la gema | La lupa y el botón cambian a la sección elegida; `aria-selected` coherente |
| E2E-52 | 2.6 | Entrar a una sección | Elegir «Mi historia» y tocar el botón | Baja al capítulo 04; el orden es Historia, Vitrina, Elegir, Datos |
| E2E-53 `@smoke` | 2.6 | Enlace directo | Abrir `/#datos` | El primer capítulo bajo la portada es Datos |
| E2E-54 | 2.4 | Fin del recorrido | Bajar hasta el final y tocar «Volver al inicio»; luego «Recorrer desde Elegir» | Vuelve a la portada; luego Elegir queda primero |
| E2E-60 | 3.2 | Acople | Bajar más allá de la portada | La gema queda en la esquina (`html.is-docked`); tocarla vuelve arriba |
| E2E-61 | 3.4 | Tira | Con la gema acoplada, tocar › dos veces | El nombre cambia a la sección siguiente; el contenido se desliza; la gema gira |
| E2E-62 | 3.5 | Lista de secciones | Tocar el nombre de la sección; elegir «Inicio»; repetir con Escape | La lista muestra «Estás aquí»; «Inicio» sube a la portada; Escape devuelve el foco |
| E2E-63 | 3.7 | Menú de la cuenta | Sin sesión: abrir ☰ → «Ingresar». Con sesión de cliente: abrir ☰ → «Cerrar sesión» | Lleva al login; luego cierra la sesión y el menú muestra «Ingresar» |
| E2E-64 | 3.8 | Mi lista | Guardar 2 joyas, recargar, abrir Mi lista, quitar una | El contador muestra 2 tras recargar; total correcto; «Enviar por WhatsApp» lleva un `href` `wa.me` con los códigos |
| E2E-65 `@smoke` | 3.9 | Buscador | Escribir «figaro» y «pul1» | Aparece la cadena Fígaro (sin tilde); el código abre la joya correcta |
| E2E-66 | 3.10 | Vista rápida | Tocar una tarjeta; abrir una pieza hermana; «atrás» del navegador | La URL pasa a `/joyas/{slug}`; la pieza hermana reemplaza el contenido del diálogo; «atrás» cierra el diálogo |
| E2E-67 `@smoke` | 3.10 | Ficha directa | Abrir `/joyas/{slug}` en una pestaña nueva | Se ve la ficha como página, con piezas hermanas |
| E2E-68 | 3.11 | Accesibilidad | axe en portada, barra acoplada, menú, Mi lista y vista rápida | Sin violaciones críticas |
| E2E-70 `@smoke` | 4.2 | Leer un artículo | En Datos, abrir «Tipos de plata» y luego «Sigue leyendo» | El lector reemplaza las tarjetas; la URL tiene `#datos/tipos-de-plata` |
| E2E-75 | 5.1 | Línea de tiempo | Tocar el hito 3 | El hito 3 queda activo (`aria-pressed`) |
| E2E-80 | 6.2 | Elegir | Elegir Anillos → Cintillo | La vista previa y la leyenda cambian; 1 joya coincide |
| E2E-81 | 6.4 | Sin resultados | Elegir un tipo y un modelo con presupuesto bajo → «Quitar el modelo» | Vuelven a aparecer resultados (o se sugiere subir el presupuesto) |
| E2E-85 `@smoke` | 7.2 | Vitrina por tipo | Tocar «Cadenas» y ordenar por menor precio | Solo cadenas, ordenadas; la URL tiene `tipo=cadenas&orden=asc` |
| E2E-86 | 7.4 | URL compartible | Abrir la URL de E2E-85 en otra pestaña | Mismos filtros y resultados |
| E2E-90 | 10.4 | Mi lista en la cuenta | Guardar sin sesión, iniciar sesión en otra ventana con otra lista | Ambas listas quedan unidas en la cuenta |
| E2E-91 `@smoke` | 10.5 | Compartir una joya | Pedir `/joyas/{slug}` sin JavaScript | El HTML trae `og:title`, `og:image` y `og:description` de la joya |
| E2E-92 | 11.3 | Marcar etiquetas | Admin activa «Más pedido» en una joya y «Nuevo» en otra; un fallo simulado de la API | Las tarjetas del sitio muestran las etiquetas; con el fallo, el interruptor vuelve a su estado y aparece el error |
| E2E-93 | 11.4 | Crear una joya | Admin → Joyas → Nueva, tipo `PHR` | Se propone el siguiente código libre; al guardar aparece en la tabla y en la vitrina |

---

## 7. Cambios al modelo de datos

Sobre el modelo del plan v2 §5:

| Tabla | Cambio | Motivo |
|---|---|---|
| `product_types` | Los 6 tipos confirmados (`PUL`, `ARO`, `ANI`, `COL`, `CAD`, `PHR`; sin `DIJ`, D-1); `icon_model` para el arte de la ficha de tipo | Vitrina y Elegir |
| `products` | `highlight` enum nulo (`best_seller`, `new`), editable desde el dashboard | D-5 |
| `attributes` | Sembrar `modelo` por tipo. Sin característica de tono (D-2) | D-4 |
| `product_variants` | Sin cambios hasta que el cliente confirme si existen variantes de modelo (D-3) | D-3 |
| `favorites` (nueva) | `user_id`, `product_id`, `created_at`; único (usuario, joya) | Mi lista en la cuenta |
| `users` | `phone`, `comuna`, `ring_size`, `whatsapp_opt_in` (todos opcionales) | D-7 |
| `story_milestones` (nueva) | `when_label`, `title`, `text`, `position` | Mi historia |
| `services` (nueva) | `title`, `text`, `icon_type`, `icon_model`, `position` | Mi historia |
| `site_settings` (nueva) | Clave/valor: número de WhatsApp, enlaces de redes | Barra, pie, Mi lista |
| `blog_posts` | `art_type`, `art_model`, `art_tone` (arte de la tarjeta) y `related_type_id` | Datos |

---

## 8. Pendientes del negocio y mejoras propuestas

### 8.1 Pendientes

1. **Variantes de modelo (D-3):** ¿un modelo puede tener variantes (y cuáles)? Hoy no hay lógica de negocio confirmada; consultar con el cliente antes del slice 8.
2. **Modelos por tipo (D-4):** lista de modelos de cada uno de los 6 tipos, para Elegir y para la ficha de la joya.
3. **Cuarto paso de Elegir (D-13):** ¿se agrega una pregunta basada en una característica confirmada («Para quién», «Ocasión»…)?
4. **Perfil (D-7):** confirmar teléfono, comuna, talla de anillo y avisos por WhatsApp, y el texto de privacidad.
5. **Presentación (D-9):** dónde va el texto de presentación.
6. **WhatsApp (D-12):** número en formato `569…` para los mensajes con códigos. Pablo lo resuelve al llegar a los sub-slices 3.8 y 3.10.
7. **Contenido:** enlaces de redes, textos de los 4 hitos y de los servicios.
8. **Fotos:** sigue pendiente lo del plan v2 (cantidad por joya, estándar y almacenamiento).

### 8.2 Mejoras propuestas (fuera de esta etapa)

| Mejora | Origen | Qué implicaría |
|---|---|---|
| **Grabado** | Mockup (etiqueta «Grabable» y vista previa con texto) | Campo `engraving_max_chars` por joya, campo de texto en la vista rápida y en Elegir, texto en el mensaje de WhatsApp y vista previa en el arte SVG (el mockup ya lo dibuja en placas y esclavas) |
| **Tono o acabado** | Mockup (4 tonos, filtro y «Ver en otro tono») | Solo si el cliente lo incorpora al negocio: característica filtrable, chips en Vitrina, paso en Elegir y aviso de fabricación a pedido |

## 9. Riesgos

| Riesgo | Mitigación |
|---|---|
| El acople y el giro con el desplazamiento se ven entrecortados en teléfonos básicos (Redmi Note 8 o inferior) | Controlador en un solo `requestAnimationFrame` que escribe variables CSS, sin renders de React por fotograma; solo `transform`/`opacity` donde se pueda; sin efectos caros en el teléfono (§4.8); revisión previa con CPU 6× más lenta y **prueba final en un equipo real** |
| El gesto sobre la gema compite con el desplazamiento vertical | `touch-action: pan-y` y umbral de 8 px antes de decidir el eje, como en el mockup |
| La gema es un control propio, difícil para lectores de pantalla | `tablist` con `aria-selected`, teclado completo, nombres accesibles en lupa y botones, anuncio de la sección una sola vez |
| Una página única perjudica el posicionamiento en buscadores | Las joyas tienen URL propia (`/joyas/{slug}`) con metadatos y sitemap; los artículos conservan `/blog/{slug}` |
| Los datos de ejemplo y la API divergen | Mismos esquemas Zod para ambos y los mismos JSON para el seeder |
| Imágenes pesadas para teléfonos básicos | WebP de 600 y 1200 px, tamaño reservado, carga diferida fuera de pantalla y presupuesto por página (§4.8) |
| Cambios de diseño tardíos sobre la gema | El registro de secciones y la gema *headless* concentran los cambios en pocos archivos |
