# Sistema de diseño — JP Joyas

Fuente única de colores, tipografías, formas, movimiento y reglas de rendimiento del sitio. Se aplica desde el slice 2 (sub-slice 2.1) y reemplaza a DD-25. Los valores salen del mockup final (`docs/mockup_final.html`, prop14). Si un componente necesita un valor que no está aquí, primero se agrega aquí.

## 1. Principios

1. **Plata cepillada.** Fondo grafito con textura de metal cepillado y secciones de plata pulida que alternan con el grafito.
2. **Un protagonista por vista.** En la página principal, la gema. El resto de la interfaz es sobria.
3. **El color no comunica solo.** Todo estado (activo, error, guardado) se acompaña de texto, ícono o forma.
4. **Quieto si se pide.** Toda animación tiene una versión para `prefers-reduced-motion: reduce`.

## 2. Colores

### 2.1 Superficie grafito (por defecto)

| Token | Valor | Uso |
|---|---|---|
| `--color-bg` | `#2a2e35` | Fondo de página |
| `--color-bg-deep` | `#1c1f24` | Final del degradado del fondo |
| `--color-surface` | `#363b43` | Paneles y menús |
| `--color-surface-2` | `#444a54` | Superficie elevada, puntos inactivos |
| `--color-line` | `rgb(226 232 240 / 0.17)` | Bordes decorativos |
| `--color-line-strong` | `rgb(226 232 240 / 0.34)` | Bordes de controles y al pasar el mouse |
| `--color-text` | `#f2f4f7` | Texto principal |
| `--color-muted` | `#b5bdc7` | Texto secundario |
| `--color-metal-hi` | `#e3e9f0` | Acentos metálicos (hitos, firma) |
| `--color-focus` | `#f4f7fa` | Anillo de foco |
| `--color-danger` | `#ffb4a8` | Errores (siempre con texto o ícono) |
| `--color-success` | `#9fe0b8` | Confirmaciones (siempre con texto o ícono) |

### 2.2 Superficie plata (`data-surface="silver"`)

La superficie reasigna los mismos tokens; los componentes no cambian de clases.

| Token | Valor |
|---|---|
| `--color-text` | `#171b21` |
| `--color-muted` | `#4a535e` |
| `--color-line` | `rgb(23 28 35 / 0.16)` |
| `--color-line-strong` | `rgb(23 28 35 / 0.34)` |
| `--color-metal-hi` | `#2b323b` |
| `--color-focus` | `#171b21` |
| Fondo | `--brushed` + `linear-gradient(175deg, #eef1f4 0%, #d3d9e0 45%, #c2c9d1 100%)` |

### 2.3 Degradados y texturas

| Variable | Valor | Uso |
|---|---|---|
| `--metal` | `linear-gradient(135deg, #ffffff, #d9dfe6 36%, #8e98a4 60%, #f1f4f7)` | Texto metálico (números de capítulo), punto activo, contador |
| `--metal-dark` | `linear-gradient(135deg, #3b434d, #7b8591 45%, #22282f)` | Texto metálico sobre plata |
| `--art-bg` | `radial-gradient(circle at 50% 28%, #6f7884, #3b414a 52%, #22262c)` | Fondo del arte de las joyas |
| `--brushed` | `repeating-linear-gradient(90deg, rgb(255 255 255 / .028) 0 1px, transparent 1px 3px, rgb(0 0 0 / .03) 3px 4px)` | Textura de metal cepillado |
| `--btn-bg` / `--btn-text` | grafito: `linear-gradient(180deg, #ffffff, #c8cfd8)` / `#14181d`; plata: `linear-gradient(180deg, #4d5560, #22272e)` / `#ffffff` | Botón metálico |
| Fondo de página | dos `radial-gradient` claros arriba + `--brushed` + `linear-gradient(180deg, #30353c, --color-bg 40%, --color-bg-deep)`, en una capa fija (`body::before`), no con `background-attachment: fixed` (§7) | `body` |

## 3. Tipografía

| Token | Familia | Uso |
|---|---|---|
| `--font-display` | Gilda Display (`@fontsource/gilda-display`), Georgia, serif | Títulos, nombres de sección, precios destacados |
| `--font-sans` | Urbanist Variable (`@fontsource-variable/urbanist`), system-ui, sans-serif | Texto, controles y formularios |
| `--font-signature` | Dragonwick (`resources/fonts/Dragonwick.ttf`), Gilda Display | Solo la firma de «Quién soy» |

Todas las fuentes se empaquetan con Vite: no se cargan desde servicios externos.

## 4. Formas

| Token | Valor | Uso |
|---|---|---|
| `--radius-card` | `8px` | Tarjetas, arte, paneles |
| `--radius-btn` | `4px` | Botones y campos |
| `--oct` | `polygon(29% 0, 71% 0, 100% 29%, 100% 71%, 71% 100%, 29% 100%, 0 71%, 0 29%)` | Octágono: números de pasos, puntos de la tira, íconos de secciones |
| `--top-h` | `3.75rem` (teléfono) · `4.5rem` (desde 900 px) | Alto de la barra superior |

El logo es `public/images/logo-jp.webp`, usado como máscara (`.jp-logo`) con relleno metálico (`--logo-fill`).

## 5. Movimiento

| Token | Valor | Uso |
|---|---|---|
| `fast` | 160 ms | Cambios de texto, salida del carrusel |
| `base` | 250 ms | Menús, transiciones de controles |
| `slow` | 400 ms | Paneles laterales, entrada del carrusel |
| `gem` | 850 ms | Giro de la gema |
| `reveal` | 700 ms | Aparición de los capítulos |
| `--ease` | `cubic-bezier(.45, 1.3, .4, 1)` | Giro de la gema (con rebote) |
| `--ease-out` | `cubic-bezier(.2, .8, .2, 1)` | Entradas, paneles, aparición |

Los mismos valores están en `resources/js/lib/motion.ts` (para la Web Animations API) y una prueba verifica que coincidan con `app.css`. Con `prefers-reduced-motion: reduce`, animaciones y transiciones duran 0,01 ms y el desplazamiento es instantáneo.

## 6. Contrastes

Medidos con la fórmula de WCAG 2.1 el 16-12-2026. Mínimo AA: 4,5:1 para texto y 3:1 para foco.

| Par | Texto | Fondo | Contraste |
|---|---|---|---|
| Texto sobre fondo grafito | `#f2f4f7` | `#2a2e35` | 12,37:1 |
| Texto sobre fondo profundo | `#f2f4f7` | `#1c1f24` | 15,00:1 |
| Texto secundario sobre grafito | `#b5bdc7` | `#2a2e35` | 7,18:1 |
| Texto secundario sobre `surface` | `#b5bdc7` | `#363b43` | 5,94:1 |
| Texto secundario sobre `surface-2` | `#b5bdc7` | `#444a54` | 4,70:1 |
| Texto sobre plata clara | `#171b21` | `#eef1f4` | 15,24:1 |
| Texto sobre plata media | `#171b21` | `#d3d9e0` | 12,16:1 |
| Texto sobre plata oscura | `#171b21` | `#c2c9d1` | 10,34:1 |
| Texto secundario sobre plata clara | `#4a535e` | `#eef1f4` | 6,89:1 |
| Texto secundario sobre plata oscura | `#4a535e` | `#c2c9d1` | **4,67:1** (el más justo) |
| Botón metálico (grafito) | `#14181d` | `#c8cfd8` | 11,35:1 |
| Botón oscuro (plata), extremo claro | `#ffffff` | `#4d5560` | 7,54:1 |
| Foco sobre grafito | `#f4f7fa` | `#2a2e35` | 12,68:1 |
| Foco sobre plata oscura | `#171b21` | `#c2c9d1` | 10,34:1 |
| Rótulo de la lupa | `#c2ccd7` | `#12161b` | 11,17:1 |
| Etiqueta de opción de la gema | `#12161b` | `#f2f5f8` | 16,60:1 |
| Aviso de la tira | `#14181d` | `#f2f5f8` | 16,29:1 |
| «Cerrar sesión» en el menú | `#ffd9d9` | `#262a30` | 11,11:1 |

| Error sobre grafito | `#ffb4a8` | `#2a2e35` | 8,01:1 |
| Error sobre `surface` | `#ffb4a8` | `#363b43` | 6,63:1 |
| Éxito sobre grafito | `#9fe0b8` | `#2a2e35` | 8,98:1 |
| Éxito sobre `surface` | `#9fe0b8` | `#363b43` | 7,42:1 |

Los colores de error y éxito no están en el mockup; se agregan para los formularios del slice 1 (login, perfil, dashboard), que solo se muestran sobre grafito.

## 7. Rendimiento en teléfonos básicos

El usuario objetivo tiene, como mucho, un Redmi Note 8 (plan general §4.8). Estas reglas mantienen el aspecto del mockup sin saturar ese equipo:

| Regla | Por qué | Cómo |
|---|---|---|
| Fondo fijo en su propia capa | `background-attachment: fixed` obliga a repintar toda la página en cada desplazamiento | `body::before` con `position: fixed; inset: 0; z-index: -1` y el degradado; el navegador lo compone una vez |
| Sin `backdrop-filter` en el teléfono | El desenfoque del fondo es de lo más caro para la GPU de gama baja, sobre todo en la barra pegada arriba | Barra y paneles con fondo casi opaco (`rgb(36 40 46 / .96)`); el desenfoque solo desde 900 px y si el equipo lo soporta (`@supports`) |
| Filtros solo en elementos quietos | `filter: drop-shadow()` sobre algo que se mueve se recalcula en cada fotograma | La sombra de la gema se dibuja una vez en una capa aparte o con `box-shadow`; nunca sobre el anillo que gira |
| Animar `transform` y `opacity` | Son las únicas propiedades que la GPU compone sin recalcular la página | Giro, acople y apariciones con `transform`; cambios de tamaño de la gema con `scale`, no con `width` |
| `will-change` con moderación | Cada capa extra consume memoria (4 GB de RAM compartida con la GPU) | Solo en la gema mientras se arrastra o se acopla |
| Imágenes con tamaño conocido | Evita saltos (CLS) y decodificaciones grandes | `width`/`height` en cada `<img>`, WebP de 600 px en listados, `loading="lazy"` fuera de pantalla |
| Fuentes acotadas | Cada fuente bloquea el primer dibujo del texto | Solo el subconjunto latino, `font-display: swap`, ≤ 120 KB en total |
