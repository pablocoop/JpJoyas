# Slice 3 — HUD, barras y UI de la página principal

| | |
|---|---|
| **Proyecto** | JpJoyas remake (rama `jpjoyas-react-remake`) |
| **Slice** | 3 de 14 · HUD, barras y UI de la página principal |
| **Plan general** | `slices/plan_implementacion_mockup_final.md` v3.2 §5 (Slice 3) |
| **Bitácora** | `slices/slice3-hud-barras-ui/bitacora_slice3.md` |
| **Referencias** | `docs/constitution.md` · `docs/design-system.md` · `docs/mockup_final.html` · `docs/capturas-mockup/` |
| **Estado** | ⬜ **Borrador**: se revisa con lo aprendido en el slice 2 y se aprueba al iniciar este slice |

---

## 1. Objetivo

La página principal se comporta como el mockup de punta a punta: la gema se acopla a la barra al bajar y gira con el recorrido; la barra controla las secciones; y funcionan el menú de la cuenta, el perfil, Mi lista, el buscador y la vista rápida de una joya, con los datos de ejemplo del slice 2.

**Cómo se comprueba:** en un teléfono, bajar desde la portada y ver la gema acoplarse; cambiar de sección con las flechas y con la lista; guardar dos joyas y enviarlas por WhatsApp; buscar «pul1» y abrir la vista rápida; volver atrás con el botón del navegador.

---

## 2. Alcance

**Incluye:** acople de la gema, giro con el recorrido, tira de secciones, lista de secciones y aviso, carrusel animado, menú de la cuenta con la sesión real, diálogo de perfil, Mi lista local, buscador de la barra, tarjeta de joya y vista rápida con URL propia.

**No incluye:** contenido real de los capítulos (slices 4 a 7); campos nuevos del perfil y Mi lista en la cuenta (slice 10); metadatos para compartir una joya (slice 10); tonos, grabado y cambio de tono en la ficha (plan §2.4).

---

## 3. Funcionalidades (borrador)

Los criterios se precisan al aprobar el slice. Los pasos y valores del mockup están en `bitacora_slice3.md` §3.

| ID | Funcionalidad | Criterios principales | UI |
|---|---|---|---|
| F3-01 | Acople de la gema | Al bajar, la gema se encoge, gira 90° y se ubica en la esquina de la barra según el desplazamiento; al cruzar el umbral se asienta con un vaivén (sin vaivén con movimiento reducido); en la esquina, tocarla vuelve a la portada | UI-05 |
| F3-02 | La gema sigue el recorrido | Al bajar entre capítulos la gema gira de forma continua y la barra cambia de nombre una vez por capítulo | UI-10 |
| F3-03 | Tira de secciones | Flechas, nombre (corto en teléfonos angostos), puntos, ▾, pestañas e «Inicio» desde 900 px, barra de progreso; nombre accesible «Sección 0N de 04: …» | UI-06 |
| F3-04 | Lista de secciones y aviso | «Inicio» y las cuatro secciones con «Estás aquí»; Escape devuelve el foco; aviso la primera vez que la gema se acopla (× o 4 s) | UI-07, UI-08 |
| F3-05 | Carrusel animado | Al cambiar de sección con la gema acoplada, el contenido se desliza en la dirección del cambio; sin animación con movimiento reducido | UI-09 |
| F3-06 | Menú de la cuenta | Con la sesión real: cuenta o «Ingresar», Volver al inicio, Mi perfil, Mi lista (contador), WhatsApp y Cerrar sesión; reemplaza el acceso a la cuenta del slice 2 | UI-14 |
| F3-07 | Perfil | Diálogo con nombre y correo editables; teléfono, comuna, talla de anillo y avisos visibles pero deshabilitados hasta el slice 10; seguridad de la cuenta en `/profile` | UI-15 |
| F3-08 | Mi lista | Guardar y quitar con el corazón y aviso breve; persiste al recargar; panel con filas, total y «Enviar mi lista por WhatsApp» (mensaje con códigos cuando exista el número, S3-B01) | UI-16, UI-17 |
| F3-09 | Buscador | Resultados mientras se escribe, sin tildes ni mayúsculas, por nombre, modelo, tipo y código (`pul1` → `PUL001`); hasta 6; teclado completo; a todo el ancho en el teléfono | UI-18 |
| F3-10 | Tarjeta y vista rápida | Tarjeta con etiqueta, tipo y modelo, precio y corazón; `/joyas/{slug}` abre la ficha encima del recorrido y «atrás» la cierra; enlace directo como página; *slug* inexistente → 404 | UI-19, UI-20 |
| F3-11 | Accesibilidad y teclado | Roles y estados correctos; la sección activa se anuncia una vez; axe sin violaciones críticas | UI-27 |

---

## 4. Requisitos no funcionales (borrador)

- Rendimiento: el acople no genera tareas de más de 50 ms por fotograma en Pixel 7 simulado con CPU 4×; CLS < 0,1.
- Sin dependencias nuevas.
- Único cambio de PHP: `SpaController::ROUTES` con `/joyas/{slug}`.

---

## 5. Sub-slices

3.1 Controlador de desplazamiento · 3.2 Gema acoplada · 3.3 La gema sigue el recorrido · 3.4 Tira de secciones · 3.5 Lista de secciones y aviso · 3.6 Carrusel animado · 3.7 Menú de la cuenta y perfil · 3.8 Mi lista · 3.9 Buscador · 3.10 Tarjeta y vista rápida · 3.11 Accesibilidad y teclado · 3.12 Cierre.

---

## 6. Pruebas

E2E-60 a E2E-68 (plan general §6), más las pruebas Vitest de `dock`, `favorites`, `favorites-storage`, `search` y `tour` (`directionTo`).

---

## 7. Definición de terminado

- [ ] F3-01 a F3-11 cumplen sus criterios.
- [ ] `npm run check`, `php artisan test` y `npm run e2e` en verde; axe sin violaciones críticas.
- [ ] Publicado en `react.jpjoyas.cl`, `@smoke` en verde y navegación aprobada en un teléfono.

---

## 8. Cambios respecto del plan general

*Se completa al aprobar el slice.*
