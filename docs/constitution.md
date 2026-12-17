# Constitución — JP Joyas

Reglas del proyecto para planificar, especificar, construir y cerrar el trabajo. Rigen sobre cualquier otro documento; si un slice necesita romper una regla, primero se cambia esta constitución.



## 1. Método: slices verticales

El desarrollo combina **Goal Driven Development** (cada slice persigue un objetivo que el negocio puede ver y aprobar) con **Spec Driven Development** (cada slice se especifica antes de programarse, con criterios de aceptación verificables). La unidad de trabajo no es una spec completa de una funcionalidad, sino un **slice**: un incremento vertical que agrupa varias funcionalidades alrededor de un objetivo y deja el sitio funcionando y publicable.

### 1.1 Documentos y su rol

| Documento | Rol |
|---|---|
| `slices/plan_implementacion_mockup_final.md` (+ `.html`) | **Plan general.** Orden de los slices, alcance de cada uno y dependencias. Es un mapa, no un contrato: se ajusta cuando un slice descubre algo |
| `slices/sliceN-nombre/sliceN.md` | **Spec del slice.** Objetivo, alcance, funcionalidades con criterios de aceptación, sub-slices con lo que entregan, pruebas y definición de terminado |
| `slices/sliceN-nombre/bitacora_sliceN.md` | **Ejecución del slice.** Estado inicial del repositorio, pasos con casillas (la lista de tareas), tablero, patrones, decisiones, bloqueos, registro de sesiones y trazabilidad. Reemplaza a `plan.md` y `tasks.md` |
| `docs/constitution.md` | Este documento |
| `docs/design-system.md` | Sistema de diseño: tokens, tipografías, contrastes y movimiento. Transversal a todos los slices |
| `docs/mockup_final.html` y `docs/capturas-mockup/` | Referencia visual y de interacción (ver regla 7) |
| `DESARROLLO.md` | Decisiones técnicas duraderas (`DD-xx`) |
| `README.md` | Cómo instalar, probar y desplegar |
| `devdocs/` | Documentación de trabajo local y respaldos (fuera de Git) |

### 1.2 Reglas del proceso

1. **Objetivo antes que tareas.** Cada slice parte de un objetivo observable («al abrir `/` se ve…») y termina con un resultado publicado en `react.jpjoyas.cl` que el negocio revisa. Un slice está terminado cuando se cumple su objetivo y su definición de terminado, no cuando se marcaron todas las casillas.

2. **Slice especificado antes que código.** No se escribe código de un slice sin su `sliceN.md` aprobado. Cada funcionalidad tiene criterios de aceptación «Cuando…, deberá…» verificables con pruebas o con una revisión concreta. El detalle es proporcional al riesgo: lo complejo se especifica con precisión; lo evidente, en una línea.

3. **Vertical e incremental.** Cada slice atraviesa las capas que su objetivo necesita (interfaz, lógica, datos o API, pruebas y despliegue) y deja el sitio en un estado publicable. No quedan pantallas rotas ni código sin usar entre un slice y el siguiente.

4. **Iterar dentro del slice.** El plan general divide el trabajo de antemano y puede equivocarse. Si durante un slice aparece algo **necesario para su objetivo** que el plan no incluyó o asignó a otro slice, se incorpora al slice actual: se agrega a `sliceN.md`, se registra la decisión en la bitácora (`SN-Dxx`) y, si se mueve alcance entre slices, se ajusta el plan general. Lo que **no es necesario** para el objetivo no se agrega: se anota como pendiente en el slice que corresponde o en el plan.

5. **La bitácora es la lista de tareas.** Los pasos de cada sub-slice, con casillas, viven en `bitacora_sliceN.md`. No se crean `plan.md` ni `tasks.md` por slice.

6. **Las decisiones quedan escritas.** Toda decisión que cambie alcance, diseño o comportamiento se registra en la bitácora con su motivo y las alternativas descartadas. Las técnicas y duraderas también van a `DESARROLLO.md`.

7. **El mockup es una idea.** Sirve de referencia visual y de interacción; los requisitos los define el negocio. Lo que el mockup muestra y el negocio no pide no se implementa, y toda diferencia intencional se registra como decisión.

### 1.3 Ciclo de un slice

1. Leer el plan general, esta constitución y la bitácora del slice anterior.
2. Crear `slices/sliceN-nombre/` con `sliceN.md` y `bitacora_sliceN.md` (estado inicial del repositorio y pasos).
3. Aprobar `sliceN.md` (Pablo o el negocio) y anotarlo en el registro de la bitácora.
4. Implementar por sub-slices, en orden. Cada sub-slice termina con sus pruebas en verde, la bitácora al día y uno o más commits.
5. Iterar según la regla 4 cuando haga falta.
6. Cerrar el slice: Playwright y axe en verde, pull request a `produccion`, publicación en `react.jpjoyas.cl`, `@smoke` contra el subdominio, revisión con el negocio y definición de terminado marcada.
7. Si el slice cambió el alcance de los siguientes, actualizar el plan general.

### 1.4 Estructura de los documentos de un slice

**`sliceN.md`:** encabezado (estado de aprobación) · 1. Objetivo · 2. Alcance (incluye / no incluye) · 3. Funcionalidades (`FN-xx`, cada una con su comportamiento y criterios de aceptación) · 4. Requisitos no funcionales · 5. Sub-slices (qué entrega cada uno y cuándo está hecho) · 6. Pruebas · 7. Definición de terminado · 8. Cambios respecto del plan general.

**`bitacora_sliceN.md`:** encabezado (estado del slice) · 1. Cómo usarla · 2. Prerrequisitos y estado inicial del repositorio · 3. Pasos por sub-slice · 4. Patrones de diseño aplicados · 5. Tablero de avance · 6. Decisiones y bloqueos · 7. Registro de sesiones · 8. Trazabilidad con el código · 9. Referencias.

### 1.5 Identificadores

| Prefijo | Qué identifica | Dónde vive |
|---|---|---|
| `FN-xx` | Funcionalidad del slice N | `sliceN.md` |
| `UI-xx` | Elemento del mockup | Plan general §3 |
| `E2E-xx` | Caso de Playwright | Plan general §6 y `sliceN.md` |
| `SN-Dxx` | Decisión del slice N | Bitácora del slice |
| `SN-Bxx` | Bloqueo del slice N | Bitácora del slice |
| `D-xx` | Diferencia entre el mockup y el negocio | Plan general §2.4 |
| `DD-xx` | Decisión técnica duradera | `DESARROLLO.md` |

## 2. Reglas técnicas

8. **Simplicidad del stack.** Backend: Laravel 13 (PHP 8.3) y MySQL 5.7. Frontend: React 19, Vite, React Router, TanStack Query (datos del servidor), Zustand (estado de interfaz), Tailwind v4 con componentes al estilo shadcn en `components/ui/`, react-hook-form y Zod. Pruebas: PHPUnit, Vitest y Playwright (`jpjoyas/e2e/`) con axe. Toda dependencia nueva se anota en `sliceN.md` y en `DESARROLLO.md §11` antes de instalarla.

9. **Lógica separada de la interfaz.** Los componentes de React solo presentan y manejan estado de interfaz. Las reglas (cálculos, filtros, orden, normalización, mensajes) y el intercambio con la API viven en funciones y hooks puros, reutilizables y con pruebas.

10. **Contrato antes que origen.** Toda lectura de datos pasa por un repositorio con un esquema Zod. La fuente (datos de ejemplo o API) puede cambiar sin tocar los componentes.

11. **Política de pruebas.** Toda lógica tiene pruebas; la presentación pura no las exige. `npm run check` (tipos y Vitest) debe pasar al cerrar cada sub-slice, y `php artisan test` si se tocó PHP. Cada slice agrega sus casos de Playwright y cierra con la suite y axe en verde.

12. **Persistencia en el servidor.** Toda lectura y escritura de datos pasa por la API de Laravel y sus modelos Eloquent. El frontend nunca accede a la base de datos, y la validación definitiva está en el servidor (Form Requests). En el navegador solo se guarda estado de interfaz (por ejemplo, Mi lista de un visitante), siempre validado al leerlo.

13. **El diseño tiene una sola fuente.** Colores, tipografías, radios, curvas y duraciones son tokens definidos en `docs/design-system.md` y en `resources/css/app.css`. Los componentes no usan valores sueltos.

14. **Accesible y quieto si se pide.** Contraste WCAG 2.1 AA, uso completo con teclado, foco visible, nombres accesibles y una versión sin animación para `prefers-reduced-motion`.

15. **Seguro por defecto.** Ningún secreto en el repositorio; HTML del servidor saneado; cabeceras de seguridad y CSP vigentes; nada de rutas de mantenimiento públicas.

16. **Idioma.** Código, identificadores y variables en inglés. Textos para el usuario, en español.

17. **Liviano para el teléfono del cliente.** El usuario objetivo tiene un teléfono básico (como mucho un Redmi Note 8) y conexión móvil. Todo slice con interfaz respeta el presupuesto de recursos del plan general (§4.8) y de `docs/design-system.md` §7, y se revisa en un equipo real de esa gama antes de cerrarse.

## 3. Convenciones

- **Commits** con Conventional Commits: `tipo(ámbito): Descripción breve.`, sin líneas `Co-Authored-By`.
- **Ramas** (S1-D18): se trabaja en `jpjoyas-react-remake`; cada slice termina con un pull request a `produccion` (con *Create a merge commit*), y el workflow publica el paquete `deploy-react`.
- **Estados** en bitácoras y tableros: ⬜ no iniciado · 🟨 en curso · 🟥 bloqueado · ✅ terminado.
