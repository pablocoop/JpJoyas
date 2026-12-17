# Slice 2 — Página principal

| | |
|---|---|
| **Proyecto** | JpJoyas remake (rama `jpjoyas-react-remake`) |
| **Slice** | 2 de 14 · Página principal (portada con la gema y capítulos con marcadores de posición) |
| **Plan general** | `slices/plan_implementacion_mockup_final.md` v3.1 §5 (Slice 2) |
| **Bitácora** | `slices/slice2-pagina-principal/bitacora_slice2.md` |
| **Referencias** | `docs/constitution.md` · `docs/design-system.md` · `docs/mockup_final.html` · `docs/capturas-mockup/` |
| **Estado** | 🟨 Pendiente de aprobación (S2-B01) |

---

## 1. Objetivo

Al abrir `/` se ve la portada del mockup con la gema girable y, al bajar, los cuatro capítulos (Vitrina, Elegir mi joya, Datos y Mi historia) con su cabecera y un marcador de posición, en el orden que dicta la gema, hasta el fin del recorrido. El resto del sitio (login, registro, perfil, blog y dashboard) sigue funcionando y se ve con el nuevo sistema de diseño.

**Cómo se comprueba:** en un teléfono, abrir `react.jpjoyas.cl`, girar la gema con el dedo, tocar el botón de la portada y recorrer los cuatro capítulos hasta «Volver al inicio»; luego iniciar sesión y entrar al dashboard.

---

## 2. Alcance

**Incluye:**

- Sistema de diseño plata para todo el sitio (tokens, fuentes, logo, movimiento).
- Primitivas de interfaz que usan este slice y el siguiente.
- Datos de ejemplo con forma definitiva y arte SVG de las joyas.
- Portada con la gema (girable por todos los medios) y la lupa.
- Capítulos con cabecera y marcador de posición, orden del recorrido, fin del recorrido y pie.
- Barra superior estática con marca, WhatsApp y acceso a la cuenta.
- Enlaces directos a cada sección y teclado global.

**No incluye** (plan general): acople de la gema, tira de secciones, lista de secciones, carrusel animado, menú de la cuenta, perfil en diálogo, Mi lista, buscador, tarjeta y vista rápida (slice 3); contenido real de los capítulos (slices 4 a 7). Tampoco tonos, grabado ni tipo «Dijes» (plan §2.4, D-1, D-2 y D-6).

---

## 3. Funcionalidades

### F2-01 Sistema de diseño plata

Todo el sitio usa la paleta, las tipografías y el movimiento del mockup, definidos en `docs/design-system.md`.

- Cuando se inspeccione `resources/css/app.css`, deberá declarar los tokens de `docs/design-system.md` y ningún componente deberá usar colores literales ni la paleta anterior (`silver-*`, `accent`, foto de fondo).
- Cuando un elemento esté dentro de una superficie plata (`data-surface="silver"`), deberá tomar los colores de texto, líneas y botones de esa superficie sin cambiar sus clases.
- Cuando se mida cada par de color de `docs/design-system.md`, deberá cumplir WCAG 2.1 AA (4,5:1 texto; 3:1 foco y bordes de campos).
- Cuando la página cargue sin conexión a servicios externos, Gilda Display, Urbanist y Dragonwick deberán mostrarse (fuentes empaquetadas por Vite).
- Cuando el sistema pida `prefers-reduced-motion: reduce`, las animaciones y transiciones deberán quedar en ≤ 0,01 s y el desplazamiento deberá ser instantáneo.
- Cuando se comparen `lib/motion.ts` y `app.css`, duraciones y curvas deberán coincidir (prueba automática).

### F2-02 Barra superior

Barra pegada arriba, translúcida, de 3,75 rem en el teléfono y 4,5 rem desde 900 px.

- Deberá mostrar el logo (máscara metálica) y «JP Joyas» (con «Joyería de plata · Villarrica» desde 900 px); tocarlos lleva a la portada.
- Deberá mostrar un botón de WhatsApp (ícono; ícono y texto desde 900 px) que abre el enlace vigente en una pestaña nueva.
- Deberá mostrar un acceso a la cuenta: sin sesión, «Ingresar» (lleva a `/login`); con sesión, las iniciales del usuario, que llevan a `/profile` (y al dashboard en el caso del admin, desde `/profile`). El menú completo llega en el slice 3 (S2-D26).
- No deberá mostrar el buscador hasta el slice 3 (S2-D26).

### F2-03 Portada

- Cuando se abra `/`, la portada deberá ocupar `100dvh` menos la barra, con la gema centrada y del mayor tamaño que quepa: `min(100vw − 1,5 rem, 100dvh − barra − 11 rem, 52 rem)` en el teléfono y `min(100dvh − barra − 12,5 rem, 90vw, 60 rem)` desde 900 px.
- Bajo la gema deberá haber un botón metálico con el texto de la sección elegida («Entrar a la vitrina», «Elegir mi joya», «Leer los datos», «Conocer mi historia») y una flecha que rebota; el botón queda a medio camino entre el borde inferior de la gema y el fin de la portada.
- Cuando cambie la sección elegida, el texto del botón deberá cambiar con un desvanecimiento de 180 ms y anunciarse (`aria-live="polite"`).
- Cuando se toque el botón, la página deberá bajar al primer capítulo del recorrido.

### F2-04 Gema giratoria

Brillante facetado con las cuatro secciones alrededor; la opción activa queda arriba, bajo la lupa.

- Cuando se haga clic en una opción que no es la activa, la gema deberá girar hasta ella por el camino más corto (0,85 s, curva con rebote).
- Cuando se arrastre con el mouse, la gema deberá seguir el ángulo del puntero y, al soltar, asentarse en la opción más cercana.
- Cuando se deslice el dedo de lado, la gema deberá girar como una rueda: sobre el centro, hacia la derecha gira en sentido horario; bajo el centro, al revés. Si el gesto es vertical, se deberá abandonar para no impedir el desplazamiento de la página (umbral de 8 px antes de decidir).
- Durante el arrastre, la lupa y el botón de la portada deberán mostrar la opción que quedaría elegida, y el teléfono deberá vibrar brevemente (6 ms) al pasar de una a otra, si lo admite.
- Con el foco en la gema: → y ↓ deberán ir a la siguiente; ← y ↑, a la anterior; Inicio y Fin, a la primera y la última; Enter o espacio sobre la activa, entrar a esa sección.
- Las opciones deberán tener `role="tab"` dentro de un `role="tablist"`, con `aria-selected` y foco móvil (`tabIndex` 0 solo en la activa).
- Cuando se toque la opción activa, deberá bajar al primer capítulo (igual que el botón).

### F2-05 Lupa

- Deberá mostrarse sobre la opción activa con aumento real (2,1 veces) de las facetas que tiene debajo.
- Deberá mostrar el número («01 / 04»), el arte de la sección, su nombre y «Toca para explorar».
- Cuando cambie la opción, el arte deberá entrar con una animación de 0,45 s (sin animación con movimiento reducido).
- Cuando se toque la lupa, deberá bajar al primer capítulo. Su nombre accesible deberá ser «Toca para explorar: {sección}».

### F2-06 Capítulos con marcador de posición

- Cada sección deberá tener un capítulo con su número (01 a 04) en texto metálico, título, bajada y cuerpo. Vitrina y Datos van sobre superficie plata; Elegir y Mi historia, sobre grafito.
- El cuerpo de cada capítulo deberá ser un marcador de posición con un esqueleto que anticipe su contenido (Vitrina: 7 fichas de tipo y 8 tarjetas; Elegir: vista previa y 3 pasos; Datos: 4 tarjetas; Mi historia: línea de 4 hitos y dos columnas) y el texto «Esta sección se está construyendo».
- Cuando un capítulo entre en pantalla, su cabecera y su cuerpo deberán aparecer con un desplazamiento suave hacia arriba (0,7 s), una sola vez.
- Al final de cada capítulo deberá haber un botón «Sigue: {siguiente}» o, en el último del recorrido, «Fin del recorrido».
- Títulos y bajadas: Vitrina «Joyas de plata hechas en Villarrica» / «Filtra por tipo, ordena por precio y toca cualquier joya para verla de cerca.»; Elegir «Encuentra tu joya en tres pasos» / «Responde lo que sepas; la joya se arma mientras eliges.»; Datos «Lo que conviene saber de la plata» / «Los artículos se leen aquí mismo.»; Mi historia «Joyero en Villarrica desde 2017» / «De revender joyas italianas a diseñar y fabricar las mías, en plata pura.»

### F2-07 Orden del recorrido

- La sección elegida en la gema deberá quedar como primer capítulo bajo la portada y las demás deberán seguir en el orden de la gema (si se elige Datos: Datos, Mi historia, Vitrina, Elegir).
- Cuando se elija otra sección desde la portada y se entre, los capítulos deberán reordenarse antes de bajar.
- El botón «Sigue: …» de cada capítulo deberá llevar al siguiente del recorrido.

### F2-08 Fin del recorrido

- Tras el último capítulo deberá haber un cierre con el brillante girando (16 s por vuelta; quieto con movimiento reducido), «Fin del recorrido», «Ya viste las cuatro secciones» y «Tu recorrido: {orden}».
- «Volver al inicio» deberá subir a la portada.
- Deberá haber un acceso por sección («o recorre de nuevo desde»): elegir uno deberá dejar esa sección primera y bajar a ella.

### F2-09 Pie

- Deberá mostrar el logo y los enlaces a WhatsApp, Instagram y Facebook con sus íconos, que abren en una pestaña nueva.

### F2-10 Datos de ejemplo y arte de las joyas

- Los datos de ejemplo deberán cumplir sus esquemas Zod: 6 tipos (`PUL`, `ARO`, `ANI`, `COL`, `CAD`, `PHR`) con sus modelos, joyas con código único cuyo prefijo coincide con el tipo, *slug*, precio y `highlight` (`best_seller`, `new` o nulo); artículos, hitos, servicios y enlaces.
- `JewelArt` deberá dibujar cada tipo y modelo con la paleta plateada, de forma determinista (mismos datos, mismo SVG) y sin repetir ids entre dos instancias en la misma página. Un modelo desconocido deberá dibujarse como el primero del tipo.
- Las pulseras de hilo rojo (`PHR`), que el mockup no trae, deberán tener un arte propio con el mismo estilo.
- `BrilliantSvg` deberá dibujar el brillante (mesa, estrellas, cometas y filetín) sombreado según una luz arriba a la izquierda.

### F2-11 Enlaces directos y teclado global

- Cuando se abra `/#vitrina`, `/#elegir`, `/#datos` o `/#historia`, la gema deberá tener esa sección elegida (sin animación) y su capítulo deberá quedar primero.
- Cuando se abra `/#presentacion` (enlace del sitio anterior), deberá comportarse como `/#historia`.
- Cuando se elija una sección, el *hash* de la URL deberá actualizarse sin crear entradas en el historial.
- Cuando se pulse ← o → con el foco fuera de campos, diálogos y la gema, deberá elegirse la sección anterior o siguiente.

### F2-12 Resto del sitio

- Login, registro, recuperación de contraseña, perfil, blog y dashboard deberán funcionar como en el slice 1, dentro de un *layout* con la misma barra y el mismo pie.
- La página 404 deberá mantenerse (estado 404 desde el servidor).

---

## 4. Requisitos no funcionales

| ID     | Requisito                                                                                                                           |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| RNF2-1 | Accesibilidad: axe sin violaciones críticas en la portada y en un capítulo de cada superficie; «Saltar al contenido» y foco visible |
| RNF2-2 | Rendimiento: girar la gema no debe provocar tareas de más de 50 ms; CLS < 0,1 en la portada                                         |
| RNF2-3 | Dependencias: solo se agregan `@fontsource/gilda-display` y `@fontsource-variable/urbanist`                                         |
| RNF2-4 | Seguridad: sin cambios en la CSP; ningún recurso externo nuevo                                                                      |
| RNF2-5 | Responsivo: desde 360 px sin desplazamiento horizontal                                                                              |
| RNF2-6 | El sitio publicado en `react.jpjoyas.cl` sigue funcionando al cerrar cada sub-slice que se publique                                 |

---

## 5. Sub-slices

| Sub-slice | Entrega | Hecho cuando |
|---|---|---|
| **2.0 Preparación** | Constitución, esta spec, mockup y capturas de referencia; script `npm run check` | Spec aprobada |
| **2.1 Sistema de diseño plata** | F2-01 | Login, perfil, blog y dashboard con los tokens nuevos; prueba de `motion` en verde |
| **2.2 Primitivas** | `Button`, `Chip`, `Icon` + sprite, `Dialog`, `Drawer`, `Skeleton` | Pruebas de las primitivas en verde |
| **2.3 Datos de ejemplo y arte** | F2-10 | Pruebas de datos y arte en verde; `/_dev/arte` revisado contra el mockup |
| **2.4 Registro de secciones y capítulos** | F2-06, F2-08 (sin navegación), F2-09 | Capítulos, fin del recorrido y pie visibles en `/_dev/recorrido` en ambos tamaños |
| **2.5 Portada y gema** | F2-03, F2-04, F2-05 | E2E-50 y E2E-51 en verde |
| **2.6 Recorrido básico** | F2-07, F2-08 (navegación), F2-11 | E2E-52, E2E-53 y E2E-54 en verde |
| **2.7 Integración en la aplicación** | F2-02, F2-12 | Suite completa de Playwright en verde |
| **2.8 Cierre** | Publicación y revisión | Definición de terminado completa |

---

## 6. Pruebas

| Prueba | Qué comprueba |
|---|---|
| Vitest | `motion`, primitivas, esquemas y datos de ejemplo, `JewelArt`, `gem-math`, `useGemRotation`/`Gem`, `tour` |
| E2E-50 `@smoke` | Portada con gema y botón, sin errores en consola |
| E2E-51 | Girar con clic, teclado y dedo |
| E2E-52 | Entrar a una sección y orden del recorrido |
| E2E-53 `@smoke` | Enlace directo `/#datos` |
| E2E-54 | Fin del recorrido y recorrer de nuevo |
| E2E-01, E2E-02, E2E-06 | Actualizadas al inicio nuevo (E2E-06 comprueba «Quién soy» por la API y en *Actividad* hasta el slice 5) |
| axe | Portada y capítulos de ambas superficies |

---

## 7. Definición de terminado

- [ ] F2-01 a F2-12 cumplen sus criterios.
- [ ] `npm run check`, `php artisan test` y `npm run e2e` en verde (`desktop-chromium` y `mobile-chrome`).
- [ ] axe sin violaciones críticas.
- [ ] Publicado en `react.jpjoyas.cl` y `@smoke` en verde contra el subdominio.
- [ ] Portada revisada en un teléfono y aprobada.
- [ ] Bitácora al día; decisiones técnicas en `DESARROLLO.md` (DD-40 en adelante).

---

## 8. Cambios respecto del plan general

| Cambio | Motivo |
|---|---|
| La constitución está en `docs/constitution.md`; las specs de cada slice en `slices/sliceN-*/sliceN.md`; no hay `plan.md` ni `tasks.md` | Método de slices verticales (constitución §1) |
| El sistema de diseño se especifica en `docs/design-system.md`, no en una spec `000-design-system` | Es transversal a todos los slices |
| La barra del slice 2 incluye un acceso a la cuenta y no muestra el buscador (S2-D26) | Al retirar la barra anterior se perdía el acceso al login y al dashboard; un buscador deshabilitado confunde |
| Elegir se anuncia «en tres pasos» y Vitrina «Filtra por tipo, ordena por precio…» | Plan §2.4, D-8 y D-13 |
