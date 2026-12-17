# Bitácora — Slice 2: Página principal

|                        |                                                                                                                                  |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| **Proyecto**           | JpJoyas remake (rama `jpjoyas-react-remake`)                                                                                     |
| **Slice**              | 2 de 14 · Página principal (portada con la gema y capítulos con marcadores de posición)                                          |
| **Spec del slice**     | `slices/slice2-pagina-principal/slice2.md`                                                                                       |
| **Plan general**       | `slices/plan_implementacion_mockup_final.md` v3.1 §4 (arquitectura del frontend), §5 (Slice 2) y §6 (E2E-50 a E2E-54)            |
| **Referencias**        | `docs/constitution.md` · `docs/design-system.md` · `docs/mockup_final.html` (prop14) · `docs/refinamiento_mockup_final.md` · `docs/capturas-mockup/` |
| **Creada**             | 16 de diciembre de 2026 (separada de la bitácora conjunta de los slices 2 y 3 el 17-12-2026)                                      |
| **Estado del slice**   | 🟨 En curso: 2.0 y 2.1 terminados; sigue 2.2                                                                                      |
| **Inicio real**        | 17-12-2026                                                                                                                       |
| **Cierre real**        |                                                                                                                                  |

Leyenda de estados: ⬜ no iniciado · 🟨 en curso · 🟥 bloqueado · ✅ terminado.

Secciones:

1. Cómo usar esta bitácora
2. Prerrequisitos y estado inicial del repositorio
3. Pasos por sub-slice (2.0 a 2.8)
4. Patrones de diseño aplicados
5. Tablero de avance
6. Decisiones y bloqueos
7. Registro de sesiones
8. Trazabilidad con el código
9. Referencias: mapa del mockup

---

## 1. Cómo usar esta bitácora

- `slice2.md` dice **qué** debe cumplir el slice (funcionalidades y criterios); esta bitácora dice **cómo** se avanza: los pasos con casillas son la lista de tareas (constitución, regla 5).
- Hacer los sub-slices en orden. Al terminar un paso, marcar `[x]` y anotar al final, en cursiva, la fecha y cualquier detalle.
- Si aparece algo necesario para el objetivo que no estaba previsto, se agrega aquí y en `slice2.md`, con su decisión (constitución, regla 4).
- Decisiones nuevas desde `S2-D33`; las técnicas y duraderas también en `DESARROLLO.md` (`DD-40` en adelante).
- El slice es **solo frontend**: los datos vienen de los JSON de ejemplo (2.3) detrás de un repositorio; la sesión usa la API del slice 1.
- El slice 1 sigue abierto en su fase G (verificación en `react.jpjoyas.cl`). Se puede avanzar en paralelo.

---

## 2. Prerrequisitos y estado inicial del repositorio

### Prerrequisitos y accesos

| #    | Requisito                                                          | Para qué                               | Estado                                                | Nota                                                                                                                                                                                                                             |
| ---- | ------------------------------------------------------------------ | -------------------------------------- | ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P-01 | Mockup final aprobado                                              | Referencia visual y de comportamiento  | ✅                                                     | `prop13/mockup_final.html`, 16-12-2026                                                                                                                                                                                           |
| P-02 | Slice 1 en local: PHP 8.3+, Composer, Node 22, `npm ci`            | Desarrollo y pruebas                   | ✅                                                     | Bitácora 1, P-05                                                                                                                                                                                                                 |
| P-03 | Despliegue a `react.jpjoyas.cl` funcionando                        | Publicar cada slice                    | ✅                                                     | Bitácora 1, fase F (16-12-2026)                                                                                                                                                                                                  |
| P-04 | Chromium (y WebKit) de Playwright instalados                       | E2E en escritorio, Pixel 7 e iPhone 14 | 🟨                                                    | WebKit pendiente (bitácora 1, 1.7 paso 6)                                                                                                                                                                                        |
| P-05 | Un teléfono real (Android e iPhone si es posible)                  | Revisar gestos, acople y rendimiento   | ✅                                                     | La simulación no reemplaza el dedo                                                                                                                                                                                               |
| P-06 | Número de WhatsApp (en formato `569…`) y enlaces de redes vigentes | Barra, pie, Mi lista, vista rápida     | 🟨 Pablo lo aborda al llegar a 3.8 y 3.10 (plan D-12) | Hoy `social-links.tsx` usa `wa.me/message/RCSEZTH4EZGMA1`, un enlace corto que **no acepta texto prellenado**. Para «Enviar mi lista» y «Consultar por WhatsApp» con el código hace falta el número (`wa.me/569XXXXXXXX?text=…`) |
| P-07 | Tipos de joya definitivos (plan §2.4, D-1)                         | Tipos de los datos de ejemplo          | ✅                                                     | 16-12-2026: no existe «Dijes» (un dije es un colgante). Tipos: `PUL`, `ARO`, `ANI`, `COL`, `CAD`, `PHR`                                                                                                                          |
| P-08 | Teléfono de bajos recursos (Redmi Note 8 o inferior) | Medir RNF2-2 en el equipo del usuario objetivo | ⬜ | Spec §1.1. Sin él, solo queda la simulación de Chrome, que no basta para cerrar el slice |
| P-09 | Imágenes de ejemplo de las joyas | Datos de ejemplo (2.3) | ⬜ | Origen por definir (S2-B03) |

---

### Estado del repositorio al iniciar el slice 2

Revisado el 17-12-2026, centrado en lo que toca el slice 2. Rutas relativas a `jpjoyas/`.

#### Repositorio y despliegue

| Elemento | Situación |
|---|---|
| Rama | `jpjoyas-react-remake` en `9ea9328` («docs(deploy): Documenta el entorno react.jpjoyas.cl (DD-39)»), al día con `origin`. Solo `.gitignore` de la raíz está sin seguimiento |
| Paquete publicado | `deploy-react`, último paquete del 16-12-2026 03:29; instalado en `react.jpjoyas.cl` por el cron (bitácora 1, fase F) |
| Slice 1 | Código terminado; quedan C2 (certificado) y la fase G (verificación en el subdominio). No bloquea este slice, que no cambia el servidor |
| Metodología | Al iniciar el slice no existían constitución ni specs. Desde 2.0: `docs/constitution.md` (slices verticales), `slices/` con el plan general y una carpeta por slice, `devdocs/` con la documentación local (fuera de Git) |
| Mockup | Copiado a `docs/mockup_final.html` (2.0) |

#### Frontend que reemplaza o modifica el slice 2

| Elemento                                            | Situación actual                                                                                                                                                                                                   | Qué pasa en el slice 2                                                                                                                                        |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `resources/js/app/router.tsx`                       | `createBrowserRouter` con un solo *layout* (`PublicLayout`): índice → `HomePage`, `blog`, `blog/:slug`, pantallas de cuenta y `/admin` con carga diferida, 404                                                     | El índice pasa a `TourPage` dentro de `TourLayout`; el resto, bajo `PageLayout` (2.7)                                                                         |
| `resources/js/app/public-layout.tsx`                | «Saltar al contenido», `ScrollManager` (desplaza al `#ancla`), `SiteHeader`, `<main>` con relleno, `SiteFooter`                                                                                                    | Se reemplaza por `TourLayout` y `PageLayout`. La lógica de `ScrollManager` se reutiliza en `PageLayout`                                                       |
| `features/home/home-page.tsx` (129 líneas)          | Página con título «JP Joyas» (Dragonwick), redes, foto de portada (`home.jpg` / `home-mobile.jpg`), Servicios, «Presentación» y «Quién soy» editables (botón «Editar» para el admin) y las últimas 5 publicaciones | Se retira. Sus contenidos vuelven en los slices 4 (Datos) y 5 (Mi historia)                                                                                   |
| `features/home/api.ts`, `features/home/services.ts` | `useSiteContent()` (`GET /api/content`) y los textos de los 4 servicios                                                                                                                                            | Se conservan para el slice 5                                                                                                                                  |
| `components/layout/site-header.tsx` (133 líneas)    | Barra clara pegada arriba: logo SVG, «JP Joyas», navegación «Principal» (Inicio, Presentación, Quién soy, Datos), menú móvil y menú de cuenta (Mi perfil, Dashboard, Cerrar sesión con el flujo de DD-35)          | Se reemplaza por la barra del mockup (estática en este slice). El flujo de cierre de sesión se reutiliza en el slice 3                                        |
| `components/layout/site-footer.tsx`                 | Fondo negro, «Contáctame solo por teléfono o WhatsApp», redes y ©                                                                                                                                                  | Se reemplaza por el pie del mockup (logo y redes)                                                                                                             |
| `components/layout/social-links.tsx`                | WhatsApp (`wa.me/message/RCSEZTH4EZGMA1`, enlace corto sin mensaje), Instagram (`jp.joyas`) y Facebook; íconos genéricos de lucide (DD-27)                                                                         | Los enlaces pasan a `lib/catalog/fixtures/links.json`; los íconos, al sprite del mockup (S2-D09). El número para mensajes se define en el slice 3 (plan D-12) |
| `components/ui/`                                    | `alert`, `button` (cva + `asChild`), `card` (`Card`, `Surface`), `form-field`, `input`, `spinner`                                                                                                                  | Se adaptan a los tokens nuevos; se agregan `chip`, `icon`, `icon-sprite`, `dialog`, `drawer` y `skeleton` (2.2)                                               |
| `stores/`                                           | Solo `flash.ts` (mensajes con tipos `success`, `error` e `info`)                                                                                                                                                   | Se agrega `tour.ts` (2.6). El tipo `toast` llega en el slice 3                                                                                                |
| `lib/`                                              | `api.ts`, `query-client.ts`, `types.ts`, `forms.ts`, `use-document-title.ts`, `utils.ts` (`cn`)                                                                                                                    | Se agregan `motion.ts`, `use-reveal.ts` y `catalog/` (2.1, 2.3, 2.4)                                                                                          |
| Pantallas de cuenta y dashboard                     | Usan `Card`, `Surface` y la paleta `silver-*`                                                                                                                                                                      | Se adaptan a los tokens nuevos sin cambiar su comportamiento (2.1, paso 10)                                                                                   |

#### Estilos, recursos y servidor

| Elemento | Situación actual | Qué pasa en el slice 2 |
|---|---|---|
| `resources/css/app.css` (78 líneas) | Tailwind v4 + `@tailwindcss/typography`; `@font-face` de Dragonwick; `@theme` con `font-sans` del sistema, `font-display` Dragonwick, `silver-50…900`, `ink`, `accent`, `danger`, `success`, `radius-card` y `shadow-card`; `body` negro con `fondo-jpjoyas.jpg`; estilos de `.rich-content` y `.tiptap` | Tokens plata en `@theme`, superficie plata por `data-surface`, fondo cepillado, Gilda Display y Urbanist; se retiran la foto y la paleta anterior (2.1). Se crea `tour.css` para la gema (2.5) |
| `resources/fonts/` | Solo `Dragonwick.ttf` | Dragonwick queda para la firma; Gilda Display y Urbanist llegan por `@fontsource` |
| `public/images/` | `fondo-jpjoyas.jpg`, `home.jpg`, `home-mobile.jpg`, `logo-jpjoyas.svg` y `contra.txt` (vacío) | Se agrega `logo-jp.webp` (logo del mockup). `fondo-jpjoyas.jpg` deja de usarse; `home.jpg` sigue como imagen para compartir hasta el slice 10 |
| Restos versionados del sitio anterior | `public/build.zip`, `public/public_contents.zip`, `public/public/` y `public/images/contra.txt` están en Git; `deploy/build.sh` ya los excluye del paquete | Candidatos a eliminar del repositorio en 2.7 (opcional, sin efecto en el servidor) |
| `resources/views/app.blade.php` | Título y descripción del sitio anterior, Open Graph con `home.jpg`, favicon SVG, Vite, GA4 con *nonce*. Sin `theme-color` ni `color-scheme` | `theme-color`, `color-scheme: dark`, `viewport-fit=cover`, textos nuevos, precarga de la fuente de títulos (2.7) |
| `app/Http/Controllers/SpaController.php` | Lista blanca: `/`, `/blog`, `/blog/{x}`, cuenta, `/admin/*` (DD-03) | Sin cambios en este slice (`/joyas/{slug}` llega en el slice 3) |
| `app/Http/Middleware/SecurityHeaders.php` | CSP con `style-src 'self' 'unsafe-inline'` y `font-src 'self' data:` | Compatible: las variables CSS que escribe React y las fuentes empaquetadas no requieren cambios |
| `package.json` | React 19.3, React Router 8.5, TanStack Query 5, Zustand 5, Zod 4, react-hook-form, Tiptap 3, lucide-react; Vite 8, Tailwind 4.3, Vitest 5, Playwright 1.66, axe. Sin `@fontsource` ni librería de animación | Se agregan `@fontsource/gilda-display` y `@fontsource-variable/urbanist` (anotadas antes en la spec y en `DESARROLLO.md §11`) |
| `DESARROLLO.md` | Decisiones hasta DD-39; DD-25 (diseño) y DD-27 (íconos genéricos) | DD-25 → DD-40 (sistema de diseño plata); DD-27 revisada por S2-D09 |

#### Pruebas

| Suite | Situación actual | Qué pasa en el slice 2 |
|---

## 3. Pasos por sub-slice

### 2.0 Preparación

**Objetivo:** dejar la constitución, la spec del slice y la referencia visual en el repositorio antes de escribir código.

- [x] 1. Constitución en `docs/constitution.md` (Pablo); reescrita para el método de slices verticales: plan general en `slices/`, spec y bitácora por slice, sin `plan.md` ni `tasks.md`, iteración dentro del slice (S2-D27).
- [x] 2. Spec del slice en `slices/slice2-pagina-principal/slice2.md`: objetivo, alcance, funcionalidades F2-01 a F2-12 con criterios «Cuando…, deberá…», requisitos no funcionales, sub-slices, pruebas y definición de terminado.
- [x] 3. ~~`plan.md` y `tasks.md`~~ No aplica: el plan general y esta bitácora cumplen ese rol (constitución, regla 5).
- [x] 4. Mockup en `docs/mockup_final.html` (Pablo). `/docs` sale del `.gitignore` de la raíz para versionar la constitución, el sistema de diseño, el mockup y las capturas; `/devdocs` sigue fuera de Git como respaldo.
- [x] 5. Sistema de diseño en `docs/design-system.md` (tokens, tipografías, formas, movimiento y contrastes; adelanta el paso 1 de 2.1). *17-12-2026: se agregan `--color-danger` y `--color-success` para los formularios del slice 1 (no están en el mockup), con su contraste medido.*
- [x] 6. Script `jpjoyas/e2e/tools/mockup-captures.mjs` (fuera de la suite): abre el mockup con Playwright y guarda capturas a 390 × 844 y 1280 × 800 de la portada, de la gema acoplada, de cada capítulo y del fin del recorrido en `docs/capturas-mockup/`. *17-12-2026: 16 JPEG (3,1 MB): por tamaño, portada, gema en vuelo (30 % de la portada), cada capítulo, fin del recorrido y página completa; se oculta el panel de notas del mockup. Generadas con Chrome en el entorno de Claude (`E2E_CHROMIUM_PATH`), porque la máquina virtual no tiene navegadores de Playwright.*
- [x] 7. Script `npm run check` (`typecheck` + Vitest) en `jpjoyas/package.json`, que exige la constitución (regla 11). *17-12-2026: `check` = `npm run typecheck && npm run test`.*
- [x] 8. Aprobación de `slice2.md` (S2-B01), anotada en el registro. *17-12-2026: aprobada con cambios (S2-D28, S2-D29); referencia visual pasa a prop14 (S2-D30) y se regeneraron las capturas.*

**Hecho cuando:** spec aprobada; constitución, sistema de diseño, mockup y capturas en el repositorio.

### 2.1 Sistema de diseño plata

**Objetivo:** una sola fuente de verdad para colores, tipografía, formas y movimiento, con contrastes medidos.

- [x] 1. ~~Spec `000-design-system`~~ Hecho en 2.0, paso 5: `docs/design-system.md`.
- [x] 2. `resources/css/app.css`, bloque `@theme`: `--color-bg #2a2e35`, `--color-bg-deep #1c1f24`, `--color-surface #363b43`, `--color-surface-2 #444a54`, `--color-text #f2f4f7`, `--color-muted #b5bdc7`, `--color-metal-hi #e3e9f0`, `--color-focus #f4f7fa`, `--color-line` y `--color-line-strong` (con alfa), `--font-display` (Gilda Display), `--font-sans` (Urbanist), `--font-signature` (Dragonwick), `--radius-card 8px`, `--radius-btn 4px`.
- [x] 3. Variables que no son colores planos (fuera de `@theme`, en `:root`): `--metal`, `--art-bg`, `--brushed`, `--btn-bg`, `--oct`, `--ease`, `--ease-out`, `--top-h`, `--gem-space`.
- [x] 4. Superficie plata: `[data-surface="silver"]` reasigna `--color-text #171b21`, `--color-muted #4a535e`, líneas, `--btn-bg` oscuro y fondo de plata pulida. Los componentes no saben en qué superficie están (S2-D04).
- [x] 5. Fondo de la página: degradados radiales + `--brushed` + degradado grafito (como el mockup), en una capa fija (`body::before`, `position: fixed`) en vez de `background-attachment: fixed`, que obliga a repintar al desplazarse en teléfonos básicos (S2-D29). *Hecho en `@layer base` de `app.css`.*
- [x] 6. Fuentes: `npm i @fontsource/gilda-display @fontsource-variable/urbanist`; importarlas en `main.tsx`; `@font-face` de Dragonwick ya existe. *17-12-2026: `@fontsource/gilda-display/400.css` y `@fontsource-variable/urbanist/wght.css` (≈ 48 KB en latín; el navegador baja solo el subconjunto que usa).*
- [x] 7. Logo: exportar el WebP del mockup a `public/images/logo-jp.webp`; clase `.jp-logo` con `mask` y relleno metálico (`--logo-fill`). *28 KB, 440 × 278, extraído del mockup.*
- [x] 8. `resources/js/lib/motion.ts`: duraciones (`fast` 160 ms, `base` 250 ms, `slow` 400 ms, `gem` 850 ms) y curvas (`ease` = `cubic-bezier(.45,1.3,.4,1)`, `easeOut` = `cubic-bezier(.2,.8,.2,1)`); `lib/motion.test.ts` lee `app.css` y verifica que coincidan (patrón `motionTokens.test.ts`). *Se agregó `reveal` (700 ms) y `effectiveDuration()`; la prueba lee `app.css` desde la raíz del proyecto (en `jsdom`, `import.meta.url` no es una ruta de archivo).*
- [x] 9. Regla global de `prefers-reduced-motion` (copiada del mockup) y hook `usePrefersReducedMotion()`. *`lib/use-prefers-reduced-motion.ts` con `useSyncExternalStore` y su prueba.*
- [x] 10. Retirar `body { background-image: fondo-jpjoyas.jpg }`, la paleta `silver-*`, `accent`, `--shadow-card` y adaptar `components/ui/*`, las pantallas de cuenta y el dashboard a los tokens nuevos (S2-D19). *17-12-2026: 28 archivos migrados por equivalencias (DD-40) y ajuste manual de `Button` (`primary` = `.btn-metal`), `Card`, `Surface` (sin `backdrop-blur`), `Input`, `Alert`, avisos, barra (sin desenfoque, logo nuevo), pie, menú del dashboard y `prose-invert` en el contenido HTML. Sin colores literales en `resources/js`. Revisado con capturas de login, registro, perfil, blog, publicación, inicio actual, dashboard, editor y 404 a 390 px y 1280 px (SPA compilada con la API simulada). `fondo-jpjoyas.jpg` y `logo-jpjoyas.svg` quedan sin uso: se eliminan en la limpieza de 2.7.*
- [x] 11. `DESARROLLO.md`: DD-25 queda reemplazada por DD-40 (sistema de diseño plata). *DD-40 y fila de dependencias en §11.*

**Hecho cuando:** login, perfil, blog y admin se ven con la paleta nueva; ningún componente usa colores literales; `motion.test.ts` en verde.

### 2.2 Primitivas

**Objetivo:** los controles comunes del mockup como componentes reutilizables, al estilo shadcn (DD-24).

- [ ] 1. `components/ui/button.tsx`: variantes `metal` (`.jp-btn`: degradado `--btn-bg`, sombra interior) y `ghost` (`.jp-btn-ghost`); tamaños; `asChild`.
- [ ] 2. `components/ui/chip.tsx`: botón con `aria-pressed` y estilo activo `--btn-bg`.
- [ ] 3. `components/ui/icon.tsx` + `components/ui/icon-sprite.tsx`: el `<svg>` de símbolos del mockup se monta una vez en el layout; `<Icon name="wa" />` usa `<use href>`. Nombres tipados (`IconName`).
- [ ] 4. `components/ui/dialog.tsx`: envoltura de `<dialog>` con `showModal()`, cierre con Escape, clic en el fondo y botón; animación `qvIn`; devuelve el foco al abridor.
- [ ] 5. `components/ui/drawer.tsx`: panel lateral (derecha) o superior, con fondo, trampa de foco, Escape, bloqueo del desplazamiento y devolución del foco (patrón `CartDrawer` de TiendaDCC).
- [ ] 6. `components/ui/skeleton.tsx`: bloques con brillo suave (sin animación si se pide movimiento reducido).
- [ ] 7. Pruebas en `components/ui/*.test.tsx`: rol, nombre accesible, `aria-pressed`, foco al abrir y al cerrar `Dialog` y `Drawer`.

**Hecho cuando:** pruebas de las primitivas en verde.

### 2.3 Datos de ejemplo e imágenes

**Objetivo:** que todo el frontend tenga datos con la forma definitiva y una imagen por joya (S2-D28).

- [ ] 1. `lib/catalog/schemas.ts` (Zod): `JewelType` (`id`, `prefix`, `name`, `one`, `models[]`), `Jewel` (`id`, `code`, `slug`, `name`, `typeId`, `model`, `price`, `highlight` (`best_seller`, `new` o nulo), `image` (`src`, `width`, `height`)). Sin tono ni grabado (S2-D22, S2-D24), `Article` (`slug`, `title`, `date`, `excerpt`, `art`, `relatedTypeId`), `Milestone`, `Service`, `SiteLinks` (WhatsApp y redes).
- [ ] 2. `lib/catalog/fixtures/{types,jewels,articles,milestones,services,links}.json` con los datos del mockup ajustados (S2-D23): los 6 tipos confirmados; las cinco joyas «Dije …» del mockup pasan a `COL`; se agregan 4 o 5 pulseras de hilo rojo (`PHR`) de ejemplo; se agregan código (`ANI001`, `CAD001`, `ARO001`, `PUL001`, `COL001`, `PHR001`…) y *slug*; «Más pedido» y «Nuevo» pasan a `highlight`; cada joya apunta a su imagen; la etiqueta «Grabable» y los tonos se descartan.
- [ ] 3. `lib/catalog/source.ts`: interfaz `CatalogSource` (`listJewels`, `getJewel`, `listTypes`, `search`) y `fixtureSource` que valida los JSON con los esquemas al cargarlos.
- [ ] 4. `lib/catalog/queries.ts`: `useJewels()`, `useJewel(slug)`, `useJewelTypes()` sobre TanStack Query (claves `['catalog', …]`).
- [ ] 5. `lib/catalog/fixtures.test.ts`: todos los JSON cumplen sus esquemas; códigos únicos; cada `typeId` y `model` existe; el prefijo del código coincide con el tipo.
- [ ] 6. `lib/catalog/make-jewel.ts`: fábrica para pruebas (patrón `makeProduct`).
- [ ] 7. Imágenes de ejemplo en `public/images/ejemplos/{codigo}.webp` (600 px de lado, ≤ 60 KB cada una), según el origen que se defina (S2-B03).
- [ ] 8. `components/jewel-image.tsx`: `<img>` con `width`/`height` de los datos, `loading="lazy"` y `decoding="async"` (salvo las que estén en la portada), `alt` con el nombre; si falta o falla, fondo `--art-bg` con el nombre de la joya.
- [ ] 9. `components/brilliant-svg.tsx`: `<BrilliantSvg />` (port de `brilliantSVG()`: mesa, estrellas, cometas y filetín sombreados según la luz), con ids de degradado de `useId()`. Es el único SVG de joyería del sitio (gema, lupa, ficha «Todas» y fin del recorrido).
- [ ] 10. Pruebas: `brilliant-svg.test.tsx` (mismo SVG para los mismos datos; dos instancias no repiten ids) y `jewel-image.test.tsx` (tamaño reservado, carga diferida y respaldo sin imagen).

**Hecho cuando:** Vitest en verde y las imágenes de ejemplo se ven con su tamaño reservado.

### 2.4 Registro de secciones y capítulos

**Objetivo:** la estructura de la página, generada desde una sola lista.

- [ ] 1. `features/tour/sections.ts`: `SECTIONS` con `id`, `label`, `tab`, `short`, `n`, `title`, `lead`, `cta`, `explore`, `meta`, `icon` (tipo y modelo), `surface` (`silver` o `dark`) y `Body` (componente diferido; en este slice, el marcador de posición). Datos del `OPTS` del mockup; `meta` se calcula desde los datos (D-10).
- [ ] 2. `features/tour/chapter.tsx`: `<section id>` con `scroll-margin-top: var(--top-h)`, cabecera con número en `metal-text`, título `h2`, bajada y cuerpo; `data-surface` según la sección.
- [ ] 3. `lib/use-reveal.ts`: un `IntersectionObserver` compartido (umbral 0,06) que agrega `is-in` una vez; sin efecto con movimiento reducido.
- [ ] 4. `features/tour/section-placeholder.tsx`: esqueleto representativo por sección (Vitrina: 7 fichas + grilla de 8; Elegir: vista previa + 3 pasos; Datos: 4 tarjetas; Historia: línea de 4 hitos + 2 columnas) con el texto «Esta sección se está construyendo» (S2-D17).
- [ ] 5. `features/tour/chapter-next.tsx`: «Sigue: Elegir mi joya ↓» o «Fin del recorrido ↓».
- [ ] 6. `features/tour/loop-end.tsx`: brillante girando (16 s; quieto con movimiento reducido), «Ya viste las cuatro secciones», «Tu recorrido: …», «Volver al inicio» y chips para recorrer desde cada sección.
- [ ] 7. `components/layout/site-footer.tsx` nuevo: logo y redes con `Icon`.
- [ ] 8. Página interna `/_dev/recorrido` (solo con `import.meta.env.DEV`) que monta los capítulos, el fin del recorrido y el pie, para revisarlos antes de la integración (2.7).

**Hecho cuando:** los cuatro capítulos y el fin del recorrido se ven en `/_dev/recorrido`, en escritorio y en el teléfono, en superficies alternadas.

### 2.5 Portada y gema

**Objetivo:** la gema del mockup, girable por todos los medios, separada en comportamiento y presentación.

- [ ] 1. `features/tour/logic/gem-math.ts` (puro): `normIndex(i, n, wrap)`, `shortestTarget(current, target)` (giro por el camino corto), `indexFromRotation(r, step, n)`, `swipeSign(pointerY, centerY, height)` (sobre el centro, a la derecha = horario), `angleDelta(a0, a1)`.
- [ ] 2. `features/tour/logic/gem-math.test.ts`: vueltas completas, índices negativos, empates en el camino corto, sentido arriba y abajo del centro.
- [ ] 3. `features/tour/gem/use-gem-rotation.ts`: estado (`index`, `rotation`, `previewIndex`, `dragging`), `go(i, opts)`, `setFloat(f)` (para el slice 3) y manejadores `onPointerDown`, `onKeyDown`, `onWheel` opcional. Escucha `pointermove`/`pointerup` en `window` durante el arrastre; umbral de 8 px antes de decidir el eje; con el dedo, si el gesto es vertical, se abandona para no bloquear el desplazamiento; `navigator.vibrate(6)` al pasar de opción.
- [ ] 4. `features/tour/gem/gem.tsx`: anillo con `BrilliantSvg`, opciones (`role="tablist"`, cada una `role="tab"`, `aria-selected`, `tabIndex` móvil), mesa con el logo, luz. Escribe `--r`, `--off`, `--step`, `--lx`, `--ly` como variables en su raíz.
- [ ] 5. `features/tour/gem/gem-loupe.tsx`: lupa con `loupe-zoom` (segundo `BrilliantSvg` ampliado 2,1 veces y desplazado), número «01 / 04», imagen de la sección, nombre y llamada a la acción; animación `lz` al cambiar.
- [ ] 6. `resources/css/tour.css` (`@layer components`): estilos de `.gem`, `.gem-ring`, `.gem-opt`, `.loupe*`, copiados del mockup con sus fórmulas `calc()` (S2-D06).
- [ ] 7. `features/tour/hero.tsx`: portada `min-height: calc(100dvh - var(--top-h))`, ranura `--hs` (fórmula del mockup para escritorio y teléfono), botón «Entrar a…» con el texto de `explore` de la sección elegida, cambio con desvanecimiento de 180 ms y `aria-live="polite"`, flecha que rebota.
- [ ] 8. La gema vive en un contenedor `position: fixed` (`#gem`), posicionado sobre la ranura de la portada (en el slice 3 viaja a la esquina).
- [ ] 9. Clic en la opción activa, en la lupa o en el botón → baja al primer capítulo.
- [ ] 10. Prueba de componente `gem.test.tsx` con Testing Library: teclado (→ cambia `aria-selected`; Enter en la activa llama `onEnter`).

**Hecho cuando:** E2E-50 y E2E-51 en verde.

### 2.6 Recorrido básico

**Objetivo:** que la gema mande sobre el orden de los capítulos y se pueda llegar a cualquiera.

- [ ] 1. `features/tour/logic/tour.ts` (puro): estado `{ selected, active, docked, navigating }`; acciones `select(i)`, `setActive(i)`, `setDocked(b)`, `startNavigation(target)`, `endNavigation()`; derivados `tourOrder(selected, n)` (la elegida primero y las demás en el orden de la gema), `nextOf(i)`, `isLast(i)`, `directionTo(from, to, n)`.
- [ ] 2. `features/tour/logic/tour.test.ts`: elegir Datos da Datos, Historia, Vitrina, Elegir; el último del recorrido apunta al fin; dirección por el camino corto.
- [ ] 3. `stores/tour.ts`: Zustand con el reductor (S2-D15). Los componentes leen con selectores para no renderizar de más.
- [ ] 4. `features/tour/tour-page.tsx`: portada + capítulos en `tourOrder` + fin del recorrido.
- [ ] 5. `features/tour/use-tour-navigation.ts`: `goToChapter(k)` (posición en el recorrido; −1 = portada), desplazamiento suave o instantáneo según `prefers-reduced-motion`, fin de la navegación con `scrollend` (o 1,6 s como respaldo).
- [ ] 6. Enlaces directos: al cargar con `#vitrina|#elegir|#datos|#historia`, la gema elige esa sección sin animación y el capítulo queda primero; `#presentacion` → `#historia` (S2-D20). Al elegir una sección, el *hash* se actualiza con `replaceState` (sin crear historial).
- [ ] 7. Teclado global: ← → cambian de sección si el foco no está en un campo, un diálogo o la gema.

**Hecho cuando:** E2E-52, E2E-53 y E2E-54 en verde.

### 2.7 Integración en la aplicación

**Objetivo:** que la página nueva sea el inicio y que el resto del sitio conviva con ella.

- [ ] 1. `app/tour-layout.tsx` (ruta `/`): `IconSprite`, barra estática (marca, WhatsApp y acceso a la cuenta: «Ingresar» o iniciales → `/profile`; sin buscador hasta el slice 3, S2-D26), `#gem`, `<main>` y pie.
- [ ] 2. `app/page-layout.tsx` (resto de rutas): misma barra sin tira de secciones, contenido centrado, pie. Reemplaza `public-layout.tsx`.
- [ ] 3. `app/router.tsx`: índice → `TourPage` dentro de `TourLayout`; las demás rutas bajo `PageLayout`.
- [ ] 4. Retirar `features/home/home-page.tsx`, `components/layout/site-header.tsx` y el pie antiguo. `features/home/services.ts` se conserva para el slice 5.
- [ ] 5. `resources/views/app.blade.php`: `<meta name="theme-color" content="#2a2e35">`, `color-scheme: dark`, `viewport-fit=cover`, título y descripción nuevos; precarga de la fuente de títulos.
- [ ] 6. E2E-01: comprobar portada, gema y capítulos en vez de «Presentación». E2E-02: navegar a `/blog/{slug}` desde el pie o por URL y volver sin recarga. E2E-06: el inicio ya no muestra «Quién soy» hasta el slice 5, así que la prueba comprueba el cambio con `GET /api/content` y en *Actividad*; en el slice 5 vuelve a mirarlo en el capítulo.
- [ ] 7. `php artisan test`: `SpaRoutingTest` sigue en verde (no cambian rutas en este slice).
- [ ] 8. (Opcional) Eliminar del repositorio los restos del sitio anterior en `public/`: `build.zip`, `public_contents.zip`, `public/public/` e `images/contra.txt` (§2; `build.sh` ya los excluye del paquete).

**Hecho cuando:** `npm run e2e` completo en verde y ninguna ruta del slice 1 rota.

### 2.8 Cierre del slice 2

- [ ] 1. axe en la portada y en un capítulo de cada superficie (E2E dentro de `e2e/tour.spec.ts`).
- [ ] 2. Comparación con las capturas de 2.0 a 390 px y 1280 px; anotar diferencias.
- [ ] 3. Pull request a `produccion`, publicación en `react.jpjoyas.cl` y `E2E_BASE_URL=https://react.jpjoyas.cl npm run e2e:smoke`.
- [ ] 4. Revisión con el negocio en un teléfono; anotar observaciones en el log.

**Hecho cuando:** suite del slice 2 en verde y portada aprobada.

---

## 4. Patrones de diseño aplicados

### 4.1 Heredados de TiendaDCC

| Patrón | Origen en TiendaDCC | Dónde se aplica | Por qué |
|---|---|---|---|
| Constitución y spec antes que código (adaptado a slices) | `docs/constitution.md`, `specs/NNN/{spec,plan,tasks}.md` | `docs/constitution.md` y `slices/sliceN-*/sliceN.md` (spec por slice, sin `plan.md` ni `tasks.md`; S2-D27) | El mockup tiene muchos comportamientos finos (umbrales, tiempos, órdenes). Escribirlos como criterios de aceptación evita perderlos al traducirlos a React y da qué probar |
| Sistema de diseño como spec con contraste por par | `specs/00-design-system` (RF-1 a RF-6) | `docs/design-system.md` (2.0) y `app.css` (2.1) | Las superficies plata y grafito alternan; medir cada par de color evita textos ilegibles en una de las dos |
| Lógica separada de la interfaz | `logic/*.ts` puros + hooks `use*` | `gem-math.ts`, `tour.ts`, `dock.ts`, `favorites.ts`, `search.ts` | Son las partes con más casos borde y las más fáciles de romper al ajustar el diseño. En el mockup están mezcladas con el DOM y no se pueden probar |
| Repositorio con fuentes intercambiables | `productRepository.ts` (`ProductListSource`, `createFeaturedProductsSource`) | `lib/catalog/source.ts` (`CatalogSource`, `fixtureSource`) | Permite construir los slices 2 a 7 sin backend y cambiar a la API en el slice 9 sin tocar componentes |
| Fábricas para pruebas | `productFixtures.ts` (`makeProduct`) | `make-jewel.ts` | Un campo nuevo del modelo cambia un solo archivo |
| Panel lateral accesible | `CartDrawer.tsx` (trampa de foco, Escape, bloqueo del desplazamiento, devuelve el foco, se cierra al navegar) | `components/ui/drawer.tsx` (Mi lista y menú) | Ya probado con E2E en TiendaDCC; el mockup no maneja el foco |
| Tokens de movimiento TS ↔ CSS con prueba | `motionTokens.ts` + `motionTokens.test.ts` | `lib/motion.ts` + prueba | La gema usa la misma curva en CSS (transiciones) y en JS (Web Animations API); la prueba impide que diverjan |
| Consulta de URL con valores por defecto | `catalogQuery.ts` | `vitrinaQuery.ts`, `finderQuery.ts` (slices 6 y 7); *hash* de sección en 2.6 | Enlaces compartibles y tolerantes a valores inválidos |

### 4.2 Propuestos

| Patrón | Dónde | Por qué | Alternativa descartada |
|---|---|---|---|
| Componente *headless* + componentes compuestos | `useGemRotation` + `Gem`, `GemLoupe` | La misma gema aparece en la portada, acoplada y (en pequeño) en el fin del recorrido. El hook concentra gestos y estado; los componentes, la forma. Se puede probar el comportamiento sin dibujar | Portar `Gem()` del mockup como un solo componente (difícil de probar y de cambiar) |
| Reductor puro (máquina de estados del recorrido) | `tour.ts` + `stores/tour.ts` | El mockup reparte el estado en `sel`, `docked`, `navigating`, `stripId`, `shownCopy`. Un reductor deja explícitas las transiciones y las prueba | Estado suelto en varios `useState` |
| Registro de secciones (configuración como datos) | `sections.ts` | La gema, la tira, la lista, las pestañas, el carrusel, el fin del recorrido y los enlaces directos salen de la misma lista; cambiar un nombre o el orden es una línea | Repetir la lista en cada componente, como el mockup con `OPTS` y `EXPLORE` |
| Marcador de posición como contrato visual | `section-placeholder.tsx` | Entrega una página navegable desde el slice 2 y permite revisar ritmo y alturas antes de tener contenido. Cada slice siguiente reemplaza un marcador | Capítulos vacíos u ocultos hasta tenerlos |
| `<dialog>` nativo | `components/ui/dialog.tsx` | Capa superior, Escape y foco inicial del navegador, sin dependencias; es lo que usa el mockup | Radix Dialog (una dependencia más para lo mismo) |
| SVG solo para el brillante, con `useId` | `components/brilliant-svg.tsx` | Las joyas se muestran con imágenes (S2-D28); el brillante sí necesita SVG (facetas y aumento real de la lupa). `useId` reemplaza el contador global del mockup, que en React daría ids distintos entre renders | Portar todo el arte SVG del mockup |
| Un solo `IntersectionObserver` | `use-reveal.ts` | Menos observadores y mismo efecto del mockup | Un observador por componente |

---

## 5. Tablero de avance

| Sub-slice | Estado | Inicio | Término | E2E | Tests | Nota |
|---|---|---|---|---|---|---|
| 2.0 Preparación | ✅ | 17-12-2026 | 17-12-2026 | — | — | Spec aprobada con cambios (S2-D28 a S2-D30) |
| 2.1 Sistema de diseño plata | ✅ | 17-12-2026 | 17-12-2026 | — | `motion.test.ts`, `use-prefers-reduced-motion.test.ts` | Revisión visual con API simulada; Playwright pendiente de un equipo con PHP |
| 2.2 Primitivas | ⬜ | | | — | `components/ui/*.test.tsx` | |
| 2.3 Datos de ejemplo e imágenes | ⬜ | | | — | `fixtures.test.ts`, `brilliant-svg.test.tsx`, `jewel-image.test.tsx` | |
| 2.4 Registro de secciones y capítulos | ⬜ | | | E2E-54 | — | |
| 2.5 Portada y gema | ⬜ | | | E2E-50, E2E-51 | `gem-math.test.ts`, `gem.test.tsx` | |
| 2.6 Recorrido básico | ⬜ | | | E2E-52, E2E-53 | `tour.test.ts` | |
| 2.7 Integración en la aplicación | ⬜ | | | E2E-01, E2E-02 | `SpaRoutingTest` | |
| 2.8 Cierre del slice 2 | ⬜ | | | axe + `@smoke` | — | |

---

## 6. Decisiones y bloqueos

### 6.1 Decisiones

S2-D01 a S2-D25 se tomaron al planificar (16-12-2026), cuando la bitácora era común a los slices 2 y 3.

| ID | Fecha | Sub-slice | Decisión | Motivo | Alternativas descartadas |
|---|---|---|---|---|---|
| S2-D01 | 16-12-2026 | Todos | **Frontend completo primero**, con datos de ejemplo detrás de un contrato; modelos, endpoints y backend después (slices 8 a 10) | El mockup cambió la experiencia por completo. Validarla en el teléfono antes de cargar ≈3.000 joyas reduce el riesgo de rehacer el inventario | Mantener el orden del plan v2 (inventario primero) |
| S2-D02 | 16-12-2026 | 2.6 | **Una sola página** con las secciones en el *hash* (`#vitrina`…), no rutas por sección | El mockup es un recorrido continuo con un carrusel que reordena capítulos; rutas separadas romperían el desplazamiento y el acople. Joyas y artículos sí tienen URL propia para buscadores y para compartir | `/vitrina`, `/elegir`… como rutas |
| S2-D03 | 16-12-2026 | 2.0 | Constitución y `specs/` dentro de `jpjoyas/` (metodología de TiendaDCC). **Reemplazada por S2-D27** | Lo exigía el plan v2 (§3.0) y el slice 1 no lo creó; el mockup tiene muchos detalles que conviene fijar como criterios | Documentar solo en la bitácora |
| S2-D04 | 16-12-2026 | 2.1 | Superficie plata como **reasignación de tokens** (`data-surface="silver"`) | Los componentes usan siempre `text-text`, `text-muted`, `border-line`; la superficie cambia los valores. Es lo que hace `.is-silver` en el mockup | Variantes `silver:` en cada clase; componentes duplicados por superficie |
| S2-D05 | 16-12-2026 | 2.1 | Fuentes por `@fontsource` (Gilda Display y Urbanist) y Dragonwick local | Cache del navegador, sin CDN (CSP `font-src 'self'`), sin base64 dentro del HTML como en el mockup | Google Fonts por CDN; base64 |
| S2-D06 | 16-12-2026 | 2.1, 2.5 | **Tailwind para la maquetación y una capa `tour.css`** para la gema, la lupa y el acople | Esas reglas son cadenas de `calc()` con variables (`--S`, `--r`, `--off`, `--lx`). Pasarlas a clases arbitrarias de Tailwind las haría ilegibles y fáciles de romper; copiarlas del mockup garantiza el mismo resultado | Todo en Tailwind; todo en CSS propio |
| S2-D07 | 16-12-2026 | 2.1 | Logo como archivo WebP usado como máscara | Se cachea; el mockup lo incrusta en base64 (≈37 KB en cada carga) | Mantener el base64; SVG nuevo (no existe) |
| S2-D08 | 16-12-2026 | 2.5, 3.6 | **Sin librería de animación**: transiciones CSS con variables y Web Animations API | El mockup logra todo así; `motion` sumaría ≈30 KB al paquete público. Se reevalúa en el slice 11 | `motion` (usado en TiendaDCC) |
| S2-D09 | 16-12-2026 | 2.2 | Sprite de íconos del mockup (incluye WhatsApp, Instagram y Facebook); lucide se mantiene en el dashboard | Revisa DD-27: el mockup trae íconos de redes reconocibles y livianos; lucide no los tiene | Íconos genéricos con nombre (DD-27) |
| S2-D10 | 16-12-2026 | 2.3 | Portar el arte SVG del mockup como **funciones puras + componentes**, con `useId()`. **Reemplazada por S2-D28** | Arte para todas las joyas sin fotos y respaldo permanente; ids únicos y estables en React | Fotos de ejemplo; un ícono genérico |
| S2-D11 | 16-12-2026 | 2.3 | Los datos de ejemplo se leen por **TanStack Query**, igual que la API | Los estados de carga y error existen desde el primer día y el cambio del slice 9 es solo de fuente | Importar los JSON directo en los componentes |
| S2-D12 | 16-12-2026 | 2.3 | Datos de ejemplo en **JSON** (no en TypeScript) | El seeder de Laravel (slice 8) leerá los mismos archivos: sitio de ejemplo y base de prueba iguales | Constantes en TypeScript |
| S2-D13 | 16-12-2026 | 2.5 | Gema ***headless***: `useGemRotation` + `Gem` + `GemLoupe` | Ver 6.2 | Un solo componente |
| S2-D14 | 16-12-2026 | 2.5, 2.6 | Matemática de la gema y reglas del recorrido en funciones puras con pruebas | Ver 6.1 (lógica separada de la interfaz) | Lógica dentro de los componentes |
| S2-D15 | 16-12-2026 | 2.6 | Estado del recorrido en **Zustand** (estado de interfaz, DD-20) con un reductor puro | Lo leen componentes lejanos (gema, tira, lista, carrusel, botón de la portada) sin pasar props | Contexto de React (re-renderiza a todos los consumidores); TanStack Query (no es estado del servidor) |
| S2-D16 | 16-12-2026 | 2.4 | **Registro de secciones** como única lista | Ver 6.2 | Listas repetidas por componente |
| S2-D17 | 16-12-2026 | 2.4 | Marcadores de posición con **esqueleto representativo** del contenido futuro | Permite juzgar el ritmo de la página y las alturas reales (que afectan el acople y el carrusel) | Texto «Próximamente» sin forma; ocultar capítulos |
| S2-D18 | 16-12-2026 | 2.7 | Dos *layouts* (`TourLayout` y `PageLayout`) con la misma barra | Login, perfil, blog y admin no tienen gema ni tira, pero deben verse del mismo sitio | Una barra distinta por página |
| S2-D19 | 16-12-2026 | 2.1 | El sistema de diseño nuevo se aplica a **todo el sitio** en el slice 2 | Evita dos estilos conviviendo durante varios slices | Dejar las pantallas del slice 1 con el estilo anterior hasta el slice 11 |
| S2-D20 | 16-12-2026 | 2.6 | `#presentacion` lleva a `#historia` | Es el ancla del sitio anterior más enlazada; `#historia` coincide con el capítulo nuevo | Romper el enlace |
| S2-D21 | 16-12-2026 | 2.0, 2.8 | Comparación visual **manual** con capturas del mockup | Las capturas automáticas (`toHaveScreenshot`) fallan por diferencias de fuentes y animaciones entre máquinas | Regresión visual automática |
| S2-D22 | 16-12-2026 | 2.3, 3.9, 3.10 | **Sin tono**: no hay filtro, paso de Elegir, cambio en la ficha ni campo en los datos | El tono no forma parte del negocio; el mockup es una idea. Queda como mejora si el cliente lo incorpora (plan §8.2) | Mantenerlo como en el mockup |
| S2-D23 | 16-12-2026 | 2.3 | **6 tipos confirmados, sin «Dijes»**: los dijes del mockup pasan a colgantes y se agregan pulseras de hilo rojo con arte nuevo | Un dije se considera un colgante; `PHR` es un tipo real que el mockup no dibuja | Tipo `DIJ` provisorio |
| S2-D24 | 16-12-2026 | 2.3, 3.10 | **Sin grabado** (ni etiqueta «Grabable», ni texto en la vista previa) | Descartado por ahora; queda como mejora propuesta (plan §8.2). El arte conserva la capacidad de dibujar texto para cuando se retome | Implementarlo como en el mockup |
| S2-D25 | 16-12-2026 | 2.3, 3.10 | Las etiquetas «Más pedido» y «Nuevo» vienen de `highlight` en los datos; las marcará el administrador en el dashboard nuevo (slice 11) | Decisión del negocio; en los slices 2 y 3 se leen de los datos de ejemplo | Calcularlas (ventas, fecha de publicación) |
| S2-D26 | 17-12-2026 | 2.7 | La barra del slice 2 trae un **acceso a la cuenta** («Ingresar» o las iniciales, que llevan a `/profile`) y **no muestra el buscador** | Al retirar la barra anterior desaparecían el login, el perfil y el dashboard hasta el slice 3; un buscador deshabilitado confunde | Barra con ☰ sin panel y buscador deshabilitado (plan original) |
| S2-D27 | 17-12-2026 | 2.0 | **Método de slices verticales** (Goal Driven + Spec Driven): plan general en `slices/`, spec y bitácora por slice, sin `plan.md` ni `tasks.md`, y se puede incorporar al slice actual lo que su objetivo necesite | Pedido de Pablo: menos fricción que especificar cada funcionalidad por completo, con margen para iterar | Specs por funcionalidad con `spec`, `plan` y `tasks` (TiendaDCC) |

| S2-D28 | 17-12-2026 | 2.3, 2.4, 2.5 | **Cada joya se muestra con su imagen**; el arte SVG de joyas queda solo en el mockup. SVG únicamente para el brillante y los íconos. Las secciones de la gema usan la imagen de una joya representativa | Aprobación de la spec: el sitio real mostrará fotos; dibujar joyas en SVG no aporta y suma código | Portar `jewel()` del mockup (S2-D10) |
| S2-D29 | 17-12-2026 | Todos | **Usuario objetivo con teléfono básico** (como mucho Redmi Note 8): presupuesto de recursos (RNF2-7), sin efectos caros en el teléfono (`docs/design-system.md` §7) y medición final en un equipo real (RNF2-2) | Aclaración de Pablo: la variedad de teléfonos en Villarrica hace que el equipo promedio sea básico | Medir solo con la simulación de Chrome |
| S2-D30 | 17-12-2026 | 2.0 | La referencia visual pasa de prop13 a **prop14** (`docs/mockup_final.html`), refinada según las decisiones del plan (`docs/refinamiento_mockup_final.md`); capturas regeneradas | prop14 ya refleja D-1 a D-13 (sin tonos, sin grabado, 6 tipos, códigos, Elegir en 3 pasos); sus estilos base no cambian | Seguir comparando con prop13 |

| S2-D31 | 17-12-2026 | 2.1 | Colores de **error y éxito** propios (`#ffb4a8`, `#9fe0b8`), que el mockup no define | Los formularios del slice 1 los necesitan; medidos ≥ 6,6:1 sobre grafito | Mantener los del sitio anterior (pensados para fondo claro) |
| S2-D32 | 17-12-2026 | 2.1 | Migración del slice 1 **por equivalencias** de clases y ajuste manual de los componentes base, sin rediseñar las pantallas | Las pantallas de cuenta y dashboard se rehacen en el slice 11; aquí solo deben verse coherentes y legibles | Rediseñar cada pantalla ahora |

### 6.2 Bloqueos

| ID | Fecha | Sub-slice | Bloqueo | Responsable | Desbloqueo esperado | Resuelto |
|---|---|---|---|---|---|---|
| S2-B01 | 16-12-2026 | 2.0 | Aprobación de `slice2.md` | Pablo / negocio | Al cerrar 2.0 | ✅ 17-12-2026, con cambios (S2-D28, S2-D29) |
| S2-B02 | 16-12-2026 | 2.3 | Tipos de joya definitivos (plan D-1) | Negocio | Antes del slice 8 | ✅ 16-12-2026: 6 tipos, sin «Dijes» (S2-D23) |
| S2-B03 | 17-12-2026 | 2.3 | Origen de las imágenes de ejemplo de las joyas (P-09) | Pablo | Antes de 2.3 | ⬜ |
| S2-B04 | 17-12-2026 | 2.8 | Teléfono de bajos recursos para medir RNF2-2 (P-08) | Pablo | Antes de 2.8 | ⬜ |

---

## 7. Registro de sesiones

**Cómo usarlo:** una entrada por sesión de trabajo, la más reciente **arriba**. Copiar la plantilla, completar los campos y actualizar el tablero (§5) si cambió el estado de un sub-slice.

### Plantilla

```markdown
### AAAA-MM-DD HH:MM · Sub-slice 2.X · Título corto

| Campo | Valor |
|---|---|
| Autor | |
| Duración | |
| Objetivo de la sesión | |
| Qué se hizo | |
| Archivos / commits | |
| Comandos ejecutados | |
| Resultado y evidencia | |
| Comparación con el mockup | |
| Tests / E2E | |
| Problemas encontrados | |
| Cómo se resolvieron | |
| Pendiente / próximo paso | |
| Estado del sub-slice al cerrar | ⬜ / 🟨 / 🟥 / ✅ |
```

### Entradas

<!-- Agregar nuevas entradas justo debajo de esta línea -->

### 2026-12-17 02:40 · Sub-slice 2.1 · Sistema de diseño plata

| Campo | Valor |
|---|---|
| Autor | Claude |
| Duración | ~40 min |
| Objetivo de la sesión | Aplicar la aprobación de la spec y completar 2.1 |
| Qué se hizo | 1) Spec, bitácora, constitución (regla 17), sistema de diseño (§7) y plan general (v3.3, §4.8) con los cambios de la aprobación: imágenes en vez de arte SVG (S2-D28), usuario objetivo con teléfono básico (S2-D29) y mockup prop14 (S2-D30, capturas regeneradas). 2) `app.css` con los tokens, la superficie plata, el fondo en capa fija, componentes `.btn-metal`, `.metal-text`, `.jp-logo` y movimiento reducido. 3) Fuentes por `@fontsource`. 4) Logo WebP. 5) `motion.ts` y `use-prefers-reduced-motion.ts` con pruebas. 6) Migración de la paleta en 28 archivos. 7) DD-40 |
| Archivos / commits | `resources/css/app.css`, `resources/js/main.tsx`, `resources/js/lib/{motion,use-prefers-reduced-motion}.ts` (+ pruebas), `public/images/logo-jp.webp`, `components/ui/*`, `components/layout/*`, `features/**`, `package.json`, `package-lock.json`, `DESARROLLO.md` (sin commit) |
| Comandos ejecutados | `npm i @fontsource/gilda-display@5.3.1 @fontsource-variable/urbanist@5.3.1`, `npm run check`, `npx vite build` (máquina virtual); capturas con la SPA compilada y la API simulada (entorno de Claude) |
| Resultado y evidencia | `npm run check`: 19 pruebas en verde, sin errores de tipos. Build: CSS 49 KB (9,3 KB comprimido), JS principal sin cambios (131 KB comprimido), fuentes 48 KB en latín |
| Comparación con el mockup | Paleta, tipografías, botón metálico y textura cepillada iguales al mockup; la barra antigua sigue hasta 2.7 |
| Tests / E2E | Vitest 19 ✅. Playwright y PHPUnit no se ejecutaron: la máquina virtual no tiene PHP ni navegadores; correrlos en el equipo de Pablo |
| Problemas encontrados | 1) En `jsdom`, `import.meta.url` no es una ruta de archivo. 2) En `/`, la barra antigua marca como activos Inicio, Presentación y Quién soy a la vez (ya ocurría antes; la barra se reemplaza en 2.7) |
| Cómo se resolvieron | 1) La prueba lee `app.css` desde `process.cwd()`. 2) Sin cambios |
| Pendiente / próximo paso | `npm run e2e` y `php artisan test` en el equipo de Pablo; 2.2 |
| Estado del sub-slice al cerrar | ✅ |

### 2026-12-17 01:45 · Sub-slice 2.0 · Método de slices, spec del slice y capturas

| Campo | Valor |
|---|---|
| Autor | Claude (Pablo: constitución inicial, carpetas `slices/` y `devdocs/`, mockup en `docs/`) |
| Duración | ~50 min |
| Objetivo de la sesión | Orientar la constitución a slices verticales, separar las bitácoras y completar 2.0 |
| Qué se hizo | 1) Constitución reescrita: método Goal Driven + Spec Driven por slices, documentos y su rol, ciclo de un slice, estructura de `sliceN.md` y de la bitácora, identificadores y reglas técnicas (S2-D27). 2) Bitácora conjunta separada en `bitacora_slice2.md` y `slices/slice3-hud-barras-ui/bitacora_slice3.md` (la conjunta queda como respaldo en `devdocs/`). 3) `slice2.md` con F2-01 a F2-12. 4) `slice3.md` en borrador. 5) `docs/design-system.md`. 6) Capturas del mockup y su script. 7) `npm run check`. 8) `/docs` fuera del `.gitignore`. 9) Plan general v3.2 con las rutas nuevas |
| Archivos / commits | `docs/constitution.md`, `docs/design-system.md`, `docs/capturas-mockup/*`, `slices/slice2-pagina-principal/{slice2,bitacora_slice2}.md`, `slices/slice3-hud-barras-ui/{slice3,bitacora_slice3}.md`, `slices/plan_implementacion_mockup_final.{md,html}`, `jpjoyas/e2e/tools/mockup-captures.mjs`, `jpjoyas/package.json`, `.gitignore` (sin commit) |
| Comandos ejecutados | `node e2e/tools/mockup-captures.mjs` (entorno de Claude); `npm run check` en la máquina virtual |
| Resultado y evidencia | Capturas en `docs/capturas-mockup/`; `npm run check` en verde |
| Comparación con el mockup | — |
| Tests / E2E | Vitest 11 ✅; tipos sin errores |
| Problemas encontrados | 1) Al retirar la barra anterior en 2.7 se perdía el acceso al login y al dashboard hasta el slice 3. 2) La máquina virtual no tiene navegadores de Playwright |
| Cómo se resolvieron | 1) S2-D26: acceso a la cuenta en la barra del slice 2 y sin buscador. 2) Capturas generadas en el entorno de Claude con el mismo script |
| Pendiente / próximo paso | Aprobación de `slice2.md` (S2-B01) y 2.1 |
| Estado del sub-slice al cerrar | 🟨 (falta la aprobación) |

### 2026-12-17 00:45 · Preparación · Estado del repositorio y bitácora única

| Campo | Valor |
|---|---|
| Autor | Claude (a pedido de Pablo) |
| Duración | ~15 min |
| Objetivo de la sesión | Registrar el estado del repositorio antes del slice 2 y dejar una sola bitácora para los slices 2 y 3 |
| Qué se hizo | Resumen del estado del repositorio (§2). Se descartó una bitácora aparte para el slice 2: esta ya tiene casillas, tablero y registro |
| Archivos / commits | `docs/bitacora_slices2-3.md`, `docs/plan_implementacion_mockup_final.md` (+ `.html`) (sin commit) |
| Comandos ejecutados | Solo lectura: `git status`, `git log`, `git branch -vv`, revisión de `resources/js`, `resources/css`, `public/`, `app.blade.php`, `SpaController`, `SecurityHeaders` y `e2e/` |
| Resultado y evidencia | Rama al día con `origin` (`9ea9328`); 40 PHPUnit, 11 Vitest y 14 Playwright; 4 pruebas E2E dependen del inicio actual (E2E-01, E2E-02, E2E-06 y axe del inicio) |
| Comparación con el mockup | — |
| Tests / E2E | — |
| Problemas encontrados | Restos del sitio anterior versionados en `public/` (excluidos del paquete por `build.sh`) |
| Cómo se resolvieron | Limpieza opcional en 2.7 |
| Pendiente / próximo paso | 2.0: constitución, spec `010-pagina-principal` y capturas del mockup |
| Estado del sub-slice al cerrar | ⬜ |

### 2026-12-17 00:10 · Planificación · Decisiones del negocio sobre el mockup

| Campo | Valor |
|---|---|
| Autor | Claude (decisiones de Pablo) |
| Duración | ~20 min |
| Objetivo de la sesión | Incorporar las respuestas a las diferencias entre el mockup y el negocio |
| Qué se hizo | 1) Tipos: sin «Dijes», los dijes son colgantes; se usan los 6 tipos confirmados (S2-D23). 2) Tono: no es parte del negocio y se retira; las variantes de modelo quedan por consultar con el cliente (S2-D22). 3) Grabado: descartado, propuesto como mejora (S2-D24). 4) «Más pedido» y «Nuevo»: los marca el admin en un dashboard nuevo con base en el de TiendaDCC, agregado al plan como slice 11 (S2-D25). 5) WhatsApp: se aborda al llegar a 3.8 y 3.10. 6) Plan v3.1 |
| Archivos / commits | `docs/plan_implementacion_mockup_final.md` (+ `.html`), `docs/bitacora_slices2-3.md` (sin commit) |
| Comandos ejecutados | Solo lectura del repositorio y de la spec 013 de TiendaDCC |
| Resultado y evidencia | Plan con 14 slices; Elegir queda en 3 pasos (plan D-13) |
| Comparación con el mockup | Diferencias intencionales: sin tonos, sin grabado, sin tipo «Dijes», Elegir en 3 pasos |
| Tests / E2E | E2E-66, E2E-80 y E2E-81 reescritos sin tono |
| Problemas encontrados | E2E-06 mira «Quién soy» en `/#historia`, que en el slice 2 será un marcador de posición |
| Cómo se resolvieron | En 2.7, E2E-06 comprueba el cambio por la API y en *Actividad* hasta el slice 5 |
| Pendiente / próximo paso | 2.0: constitución, spec `010-pagina-principal` y capturas del mockup |
| Estado del sub-slice al cerrar | ⬜ |

### 2026-12-16 23:30 · Planificación · Plan v3 y bitácora de los slices 2 y 3

| Campo | Valor |
|---|---|
| Autor | Claude (a pedido de Pablo) |
| Duración | ~1 h |
| Objetivo de la sesión | Evaluar los planes anteriores frente al mockup final y planificar los slices de frontend |
| Qué se hizo | 1) Lectura completa del mockup final (estructura, estilos y los dos scripts: datos, arte SVG, gema, recorrido, menú, Mi lista, vista rápida, buscador, Vitrina, Elegir, Datos e Historia). 2) Revisión de `plan_arch_inicial_remake.md`, `jpjoyas-remake-plan.md` y `bitacora_slice1.md`. 3) Revisión del frontend actual de `jpjoyas/` (router, layouts, home, estilos, CSP, `SpaController`, E2E) y de la base de TiendaDCC (constitución, spec del sistema de diseño, `cartStore`, `cartStorage`, `CartDrawer`, `productRepository`, `motionTokens`, `heroTimeline`, `catalogQuery`). 4) Plan `docs/plan_implementacion_mockup_final.md` (+ `.html`) con 13 slices. 5) Esta bitácora con los pasos de los slices 2 y 3, los patrones y las decisiones |
| Archivos / commits | `docs/plan_implementacion_mockup_final.md`, `docs/plan_implementacion_mockup_final.html`, `docs/bitacora_slices2-3.md` (sin commit) |
| Comandos ejecutados | Solo lectura; medición de contrastes de la paleta del mockup (sección 11.1) |
| Resultado y evidencia | Inventario `UI-01` a `UI-28`; diferencias mockup/negocio D-1 a D-11; todos los pares de color del mockup cumplen AA (el más justo: texto secundario sobre plata oscura, 4,67:1) |
| Comparación con el mockup | — |
| Tests / E2E | — |
| Problemas encontrados | 1) El mockup usa «Dijes» como tipo y el negocio confirmó «Pulseras de hilo rojo» (`PHR`). 2) El mockup no trae códigos de joya; la búsqueda por código del plan v2 los necesita. 3) El encabezado de Vitrina habla de filtrar por tono, pero el mockup no dibuja esa fila |
| Cómo se resolvieron | 1) Se usa `DIJ` provisorio y se deja como pendiente del negocio (S23-B01). 2) Los datos de ejemplo agregan código y *slug* (2.3). 3) Pendiente de diseño D-8, para el slice 7 |
| Pendiente / próximo paso | 2.0: constitución, spec `010-pagina-principal` y capturas del mockup |
| Estado del sub-slice al cerrar | ⬜ |

---

## 8. Trazabilidad con el código

Rutas relativas a `jpjoyas/`. Es el código **previsto**; se corrige al implementar.

| Sub-slice | Código principal | Pruebas que lo cubren |
|---|---|---|
| 2.0 | `../docs/constitution.md`, `../docs/design-system.md`, `../docs/mockup_final.html`, `../docs/capturas-mockup/*`, `../slices/slice2-pagina-principal/slice2.md`, `e2e/tools/mockup-captures.mjs`, `package.json` (`check`) | — |
| 2.1 | `resources/css/app.css`, `resources/js/lib/motion.ts`, `public/images/logo-jp.webp`, `resources/js/main.tsx` | `lib/motion.test.ts` |
| 2.2 | `components/ui/{button,chip,icon,icon-sprite,dialog,drawer,skeleton}.tsx` | `components/ui/*.test.tsx` |
| 2.3 | `lib/catalog/{schemas,source,queries,make-jewel}.ts`, `lib/catalog/fixtures/*.json`, `public/images/ejemplos/*.webp`, `components/{jewel-image,brilliant-svg}.tsx` | `lib/catalog/fixtures.test.ts`, `components/brilliant-svg.test.tsx`, `components/jewel-image.test.tsx` |
| 2.4 | `features/tour/{sections.ts,chapter.tsx,section-placeholder.tsx,chapter-next.tsx,loop-end.tsx}`, `lib/use-reveal.ts`, `components/layout/site-footer.tsx` | `e2e/tour.spec.ts` (E2E-54) |
| 2.5 | `features/tour/logic/gem-math.ts`, `features/tour/gem/{use-gem-rotation.ts,gem.tsx,gem-loupe.tsx}`, `features/tour/hero.tsx`, `resources/css/tour.css` | `gem-math.test.ts`, `gem.test.tsx`, E2E-50, E2E-51 |
| 2.6 | `features/tour/logic/tour.ts`, `stores/tour.ts`, `features/tour/{tour-page.tsx,use-tour-navigation.ts}` | `tour.test.ts`, E2E-52, E2E-53 |
| 2.7 | `app/{tour-layout,page-layout,router}.tsx`, `resources/views/app.blade.php` | `e2e/public.spec.ts` (E2E-01, E2E-02), `SpaRoutingTest` |

---

## 9. Referencias: mapa del mockup

Los contrastes medidos están en `docs/design-system.md` §6.

| En el mockup | Qué hace | En React | Sub-slice |
|---|---|---|---|
| `CATS`, `PRODUCTS`, `POSTS`, `SERVICES`, `MILESTONES`, `QUIEN_SOY` | Datos de ejemplo | `lib/catalog/fixtures/*.json` + esquemas (dijes → colgantes, más `PHR`) | 2.3 |
| `MAT`, `[data-pd-tone]`, `.jp-engrave` | Tonos y grabado | No se implementan (S2-D22, S2-D24) | — |
| `metal`, `gem`, `pathPoints`, `at`, `links`, `star`, `charmShape`, `jewel` | Arte SVG de joyas | No se implementa: cada joya usa su imagen (`JewelImage`, S2-D28) | 2.3 |
| `brilliantSVG` | Brillante facetado | `BrilliantSvg` | 2.3 |
| `OPTS`, `EXPLORE` | Secciones | `features/tour/sections.ts` | 2.4 |
| `.chap`, `reveal`, `IntersectionObserver` | Capítulos y aparición | `Chapter`, `useReveal` | 2.4 |
| `.loop-end`, `reorder()` (pastillas y orden) | Fin del recorrido | `LoopEnd` | 2.4 |
| `Gem()` (`setItems`, `go`, `setFloat`, `setOff`, `lens`, gestos) | Gema | `gem-math.ts`, `useGemRotation`, `Gem`, `GemLoupe` | 2.5, 3.3 |
| `setCopy` | Texto del botón de la portada | `Hero` | 2.5 |
| `select`, `reorder`, `goChap`, `goHome`, `inOrder`, `anchor` | Recorrido | `tour.ts`, `stores/tour.ts`, `useTourNavigation` | 2.6 |
| Lectura de `location.hash` | Enlaces directos | `useTourNavigation` | 2.6 |
| `.jp-notes`, `notes()` | Notas de la propuesta | No se implementa | — |
