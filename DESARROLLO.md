# Desarrollo: decisiones de diseño y arquitectura

Este documento registra las decisiones técnicas del código: qué se eligió, por qué y qué se descartó. Sirve para entender el proyecto antes de modificarlo y para revisar decisiones cuando cambien las condiciones.

Cada decisión tiene un identificador (`DD-xx`) para citarla en commits, issues o revisiones.

## Contenido

1. [Contexto y restricciones](#1-contexto-y-restricciones)
2. [Arquitectura general](#2-arquitectura-general)
3. [Rutas y entrega de la SPA](#3-rutas-y-entrega-de-la-spa)
4. [Autenticación y autorización](#4-autenticación-y-autorización)
5. [Contenido HTML y blog](#5-contenido-html-y-blog)
6. [Auditoría](#6-auditoría)
7. [Seguridad](#7-seguridad)
8. [Frontend](#8-frontend)
9. [Pruebas](#9-pruebas)
10. [Despliegue](#despliegue)
11. [Dependencias y versiones](#11-dependencias-y-versiones)
12. [Deuda técnica conocida](#12-deuda-técnica-conocida)

---

## 1. Contexto y restricciones

El sitio corre en un **cPanel compartido** (cuenta `jpjoyas`, revendedor razamixta / ProDNS). Estas restricciones condicionan casi todas las decisiones:

| Restricción | Consecuencia en el código |
|---|---|
| Sin Node.js ni terminal (SSH) | La SPA y `vendor/` se compilan fuera del servidor. Nada en el código asume que se puede ejecutar `npm` o `composer` en producción |
| PHP 8.3 por defecto | `composer.json` fija `config.platform.php = 8.3.0`: Composer nunca elige una versión que el servidor no pueda ejecutar |
| MySQL 5.7 | Migraciones y consultas sin funciones exclusivas de MySQL 8 (CTE, funciones de ventana, índices funcionales) |
| Procesos de cron limitados a 120 s de CPU | Colas con `--stop-when-empty --max-time=50`; tareas largas en lotes |
| Cuota de 1 GB | Sin copias redundantes de archivos; imágenes subidas con límite de tamaño |
| La raíz web del dominio es fija (`public_html`) | La aplicación vive en `laravel/` y `public_html` solo tiene los archivos públicos (DD-37) |
| Un único administrador | Autorización por un flag `is_admin`, sin sistema de roles |

---

## 2. Arquitectura general

```mermaid
flowchart LR
  B["Navegador<br/>SPA React"] -->|"GET cualquier página"| S["Laravel<br/>SpaController → app.blade.php"]
  B -->|"fetch JSON + cookie de sesión"| A["Laravel<br/>/api/* (routes/api.php)"]
  B -->|"login, registro, 2FA"| F["Laravel Fortify<br/>/login, /register, /user/*"]
  A --> DB[("MySQL")]
  F --> DB
  A --> ST["storage/app/public<br/>imágenes"]
```

**DD-01 · Un solo proyecto Laravel con la SPA dentro.** React vive en `resources/js` y Vite lo compila con `laravel-vite-plugin`. Laravel entrega una única vista (`app.blade.php`) que monta la SPA, y además expone la API.

- *Por qué:* hay un solo artefacto que desplegar en un hosting sin terminal, se mantiene la base de datos y los usuarios actuales, y la SPA y la API comparten dominio (sesión con cookies, sin CORS).
- *Descartado:* monorepo con `apps/web` y `apps/api` separados (dos despliegues y configuración de CORS sin beneficio real con un único servidor), e Inertia.js (acopla cada página a un controlador y dificulta reutilizar la base de TiendaDCC, que usa React Router).

**DD-02 · La API es JSON clásico, sin GraphQL ni BFF.** Las rutas están en `routes/api.php`. Los controladores públicos viven en `App\Http\Controllers\Api` y los del dashboard en `Api\Admin`. Las respuestas usan *API Resources* (`app/Http/Resources`) para fijar su forma y no exponer columnas internas.

---

## 3. Rutas y entrega de la SPA

**DD-03 · Lista blanca de rutas de la SPA para responder 404 reales.** `SpaController` sirve la SPA en todas las páginas, pero compara la ruta con los patrones que conoce el router de React. Responde **200** si la ruta es conocida y **404** si no, con la misma SPA, que muestra "Página no encontrada".

- *Por qué:* un *catch-all* que siempre responde 200 genera "soft 404" para buscadores y hace imposible detectar rutas eliminadas. Las antiguas rutas de mantenimiento, por ejemplo, deben dar 404.
- *Costo:* al agregar una página nueva a la SPA hay que agregar su patrón en `SpaController::ROUTES`. El test `SpaRoutingTest` lo cubre.

**DD-04 · Redirección permanente de las URL antiguas del blog.** `/blog/16` responde 301 hacia `/blog/{slug}` (`LegacyBlogRedirectController`), para no romper enlaces compartidos en redes sociales.

**DD-05 · Sin rutas web de mantenimiento.** Migraciones, limpieza de cachés y enlaces simbólicos se ejecutan en las tareas de despliegue (`.cpanel.yml`) o por cron, nunca desde una URL. El sitio anterior tenía `/run-migrations` (que borraba la base de datos), `/artisan-cache-clear`, `/log-test` y `/crear-symlink` sin autenticación.

---

## 4. Autenticación y autorización

**DD-06 · Sanctum en modo SPA (cookies) + Fortify sin vistas.**

- `bootstrap/app.php` llama a `statefulApi()`: las peticiones de la SPA a `/api` usan la sesión de Laravel y la protección CSRF (cookie `XSRF-TOKEN` → cabecera `X-XSRF-TOKEN`).
- Fortify aporta registro, login, recuperación, verificación de correo, perfil, contraseña y 2FA como endpoints JSON (`'views' => false`). Las pantallas son de React.
- *Por qué:* mismo dominio, sin tokens en `localStorage` (no se exponen a XSS) y con flujos de cuenta probados en lugar de controladores propios.
- *Descartado:* tokens Bearer (exigen guardar el token en el navegador) y mantener Breeze (sus vistas son Blade).

**DD-07 · Verificación en dos pasos obligatoria para el administrador, en dos capas.**

- Servidor: el middleware `admin.2fa` (`EnsureAdminHasTwoFactor`) responde 403 con `code: "two_factor_required"` en toda la API del dashboard si el admin no tiene 2FA confirmada.
- SPA: `AdminLayout` muestra la pantalla "Activa la verificación en dos pasos" y lleva a `/profile#seguridad`.
- La 2FA usa TOTP con confirmación (`confirm: true`) y pide confirmar la contraseña antes de activarla o desactivarla.

**DD-08 · Autorización por flag `is_admin`.** Hay un único administrador. `is_admin` no está en `$fillable`, así que el registro no puede asignarlo; solo se asigna con `forceFill` en seeders o con tinker. El middleware `admin` (`AdminMiddleware`) protege las rutas y las *Form Requests* del dashboard repiten la verificación en `authorize()`.

**DD-09 · El nombre de usuario es obligatorio y único.** La tabla `users` ya tenía `username` único. Las acciones de Fortify (`app/Actions/Fortify`) lo piden en el registro y lo permiten editar en el perfil.

**DD-36 · Interfaz y mensajes del servidor en español.** `APP_LOCALE=es`, con traducciones en `lang/es.json` (mensajes de Fortify y de los correos) y en `lang/es/` (autenticación, contraseñas y las reglas de validación que usa la aplicación). Las reglas sin traducción caen al inglés (`APP_FALLBACK_LOCALE=en`).

**DD-10 · Correos con enlaces a la SPA.** El enlace de recuperación apunta a `/reset-password/{token}?email=…` (configurado en `AppServiceProvider`), una pantalla de React. La verificación de correo usa la ruta firmada de Fortify y luego redirige a `/profile?verified=1`.

---

## 5. Contenido HTML y blog

**DD-11 · Todo HTML escrito por el administrador se sanea al guardar y al leer.** `App\Support\HtmlSanitizer` (basado en `symfony/html-sanitizer`) permite el formato del editor (párrafos, títulos, listas, enlaces, citas, imágenes) y elimina scripts, estilos, atributos de eventos, iframes y esquemas como `javascript:`. A todos los enlaces les fuerza `rel="noopener noreferrer"`.

- Se sanea al guardar, para que lo almacenado sea seguro, y otra vez al entregar por la API, porque hay contenido antiguo que nunca pasó por el sanitizador.
- La SPA muestra ese HTML con `RichContent` (`dangerouslySetInnerHTML`). Solo se usa con HTML que viene de la API.

**DD-12 · Contenido nuevo en `content_html`; el contenido antiguo de Trix se lee sin migrarlo.** Las publicaciones escritas con Trix guardan su cuerpo en la tabla `rich_texts` (paquete `tonysm/rich-text-laravel`). Las nuevas, escritas con Tiptap, guardan HTML saneado en `blog_posts.content_html`. `BlogPost::html()` usa `content_html` si existe y, si no, el contenido de Trix renderizado con `render()`, que convierte los adjuntos (`<rich-text-attachment>`) en `<figure><img>`. `toHtml()` los dejaría crudos y el saneamiento los eliminaría; esto se detectó al probar con la copia de la base de producción. Al editar una publicación antigua, su contenido pasa a `content_html`.

- *Por qué:* evita una migración de datos riesgosa con pocos posts y deja el modelo listo para agregar `content_json` cuando el editor lo necesite.

**DD-13 · Slug único y estable.** El slug se genera del título al crear la publicación (`anillos`, `anillos-2`…) y **no cambia al editar el título**, para no romper enlaces publicados.

**DD-14 · Imágenes del contenido como archivos, nunca en base64.** El editor sube cada imagen a `POST /api/admin/uploads/images` (JPG, PNG, WebP o GIF, hasta 5 MB) y la inserta por URL. Las imágenes quedan en `storage/app/public/content-images`. Las de Trix siguen en `trix-images`. Al borrar una publicación se borran las imágenes de ambas carpetas que aparecen en su contenido.

**DD-15 · Textos institucionales como secciones con nombre.** "Presentación" (`descripcion`) y "Quién soy" (`historia`) viven en `info_contents`. Las secciones válidas están en el enum `App\Enums\ContentSection`; la ruta de edición solo acepta esos valores (404 para otros).

---

## 6. Auditoría

**DD-16 · `spatie/laravel-activitylog` 4.x con descripciones legibles.** Cada acción del dashboard (editar textos, crear, editar o borrar publicaciones, subir imágenes) registra quién la hizo, sobre qué y una descripción en español, por ejemplo `Actualizó "Quién soy"`. El dashboard la muestra en **Actividad**.

- *Por qué la versión 4:* la 5 exige PHP 8.4 y el servidor usa 8.3.
- Se registra explícitamente en los controladores, no con el trait automático de los modelos, para que la descripción hable el idioma del negocio.

---

## 7. Seguridad

| Medida | Dónde |
|---|---|
| CSP con *nonce* para scripts (solo propios y Google Analytics), `frame-ancestors 'none'`, `object-src 'none'` | `SecurityHeaders` |
| HSTS (solo sobre HTTPS), `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` | `SecurityHeaders` |
| Límite de intentos de login (5 por minuto por correo e IP) y de código 2FA | `FortifyServiceProvider` |
| Límites de la API: 120/min general y del dashboard, 30/min de subidas | `AppServiceProvider` |
| Validación de tipo real (MIME) y tamaño de imágenes | `ImageUploadController` |
| Saneamiento de HTML | `HtmlSanitizer` (DD-11) |
| Cookies de sesión solo por HTTPS en producción | `SESSION_SECURE_COOKIE=true` |
| Datos de ejemplo imposibles en producción | `DemoSeeder` falla fuera de `local`, `testing` y `e2e` |

**DD-17 · `style-src` permite `'unsafe-inline'`.** El editor y algunos componentes aplican estilos en línea. Permitir estilos en línea tiene un riesgo bajo comparado con scripts, que sí exigen *nonce*.

**DD-18 · La documentación de la API (`/docs/api`) solo está disponible en local.** Es el comportamiento por defecto de Scramble. Su interfaz carga recursos externos, así que queda fuera de la CSP.

---

## 8. Frontend

**DD-19 · Organización por funcionalidad.** `resources/js/features/<área>` agrupa pantallas, llamadas a la API y componentes propios de cada área (auth, home, blog, admin). `components/` contiene solo lo reutilizable, y `lib/` contiene el cliente API, los tipos y las utilidades.

**DD-20 · Estado del servidor en TanStack Query; Zustand solo para estado de interfaz.**

- Los datos de la API (usuario, contenido, publicaciones) viven en la cache de TanStack Query, con claves por recurso. Las mutaciones invalidan esas claves.
- El usuario actual se consulta con `useMe()` (`GET /api/me`, que devuelve `null` para visitantes).
- Zustand guarda solo los mensajes flash (`stores/flash.ts`). No se duplican datos del servidor en stores.

**DD-21 · Cliente HTTP propio sobre `fetch`.** `lib/api.ts` agrega las cabeceras JSON y el token CSRF, renueva el token una vez si recibe 419 y convierte los errores en `ApiError`, con `fieldErrors` listos para los formularios. Se descartó axios porque `fetch` cubre todo lo necesario y es una dependencia menos.

**DD-22 · Formularios con react-hook-form + Zod; errores del servidor en el mismo campo.** Zod valida en el navegador para dar respuesta inmediata. Los 422 de Laravel se llevan a cada campo con `applyServerErrors`. La validación definitiva siempre está en el servidor.

**DD-23 · Carga diferida de cuentas y dashboard.** Las pantallas de cuenta y todo `/admin` (incluido el editor Tiptap, el paquete más pesado) se cargan con `lazy` de React Router. El visitante del sitio público no descarga ese código.

**DD-35 · Redirección después de iniciar sesión a cargo de la guarda.** Las pantallas de cuenta se cargan de forma diferida, así que navegar desde la página de login compite con la guarda `RequireGuest`, que redirige en cuanto hay usuario. Para evitarlo:

- `useCompleteSignIn(destino)` guarda el destino (`sign-in-destination.ts`) y actualiza el usuario en la cache.
- `RequireGuest` hace la única redirección, hacia ese destino.
- Al cerrar sesión ocurre lo inverso: primero se navega al inicio y después se cierra la sesión. Así una página protegida no alcanza a redirigir al login.

**DD-24 · Componentes al estilo shadcn/ui, escritos en el repositorio.** `Button`, `Input`, `Card`, `Alert` y `FormField` siguen las convenciones de shadcn/ui (variantes con `class-variance-authority`, `cn()` con `tailwind-merge`, `Slot` de Radix para `asChild`). Están en `components/ui` y se modifican libremente.

**DD-25 · Sistema de diseño en `@theme` de Tailwind v4.** *Reemplazada por DD-40 (slice 2).* La paleta (`silver-*`, `ink`, `accent`, `danger`, `success`), las tipografías (Dragonwick para títulos, la del sistema para el texto) y los radios y sombras están definidos como variables en `resources/css/app.css`. Se mantiene la estética del sitio anterior: fondo oscuro con imagen, superficies plateadas translúcidas.

**DD-40 · Sistema de diseño plata (slice 2, `docs/design-system.md`).** Reemplaza a DD-25. Tokens del mockup final en el `@theme` de `resources/css/app.css` (`--color-bg`, `surface`, `surface-2`, `line`, `line-strong`, `text`, `muted`, `metal-hi`, `focus`, `danger`, `success`; radios `card` 8 px y `btn` 4 px; curvas `jewel` y `soft`) y variables en `:root` (degradados `--metal`, `--art-bg`, `--brushed`, `--btn-bg`, forma `--oct`, duraciones, `--top-h`). Decisiones:

- **Superficies por reasignación de tokens.** `[data-surface="silver"]` cambia `--color-text`, `--color-muted`, líneas, foco y botón; las utilidades de Tailwind leen las variables, así que un componente no cambia sus clases según la superficie.
- **Fuentes empaquetadas:** Gilda Display (`@fontsource/gilda-display/400.css`) y Urbanist variable (`@fontsource-variable/urbanist/wght.css`), ≈ 48 KB en latín; Dragonwick queda para la firma. Sin CDN (CSP `font-src 'self'`).
- **Liviano para teléfonos básicos (S2-D29):** el fondo cepillado va en `body::before` fijo (no `background-attachment: fixed`) y la barra y `Surface` no usan `backdrop-filter`.
- **Botones:** `primary` usa `.btn-metal` (degradado `--btn-bg`), `secondary` es un borde sobre transparente y `danger` es salmón con texto oscuro (8:1).
- **Tokens de movimiento** en `resources/js/lib/motion.ts`; `motion.test.ts` verifica que coincidan con `app.css`. `usePrefersReducedMotion()` para lo que anima con JavaScript; la regla CSS global cubre el resto.
- **Migración del slice 1** por equivalencias: `text-silver-900/800` → `text-text`, `text-silver-700/600/400` → `text-muted`, `bg-silver-100/50/white` → `bg-surface`, `bg-silver-200` → `bg-surface-2`, `border-silver-*` → `border-line` o `border-line-strong`; el contenido HTML usa `prose-invert`.

**DD-26 · Accesibilidad como requisito.**

- Enlace "Saltar al contenido".
- Etiquetas asociadas a cada campo con `FormField` (`aria-invalid`, `aria-describedby`).
- Roles `alert` y `status` en mensajes; `aria-current` en la navegación.
- Respeto de `prefers-reduced-motion`.
- Las pruebas E2E ejecutan axe en las vistas clave.

**DD-27 · Íconos genéricos para redes sociales.** lucide-react ya no incluye logos de marcas, así que los enlaces a WhatsApp, Instagram y Facebook usan íconos genéricos con el nombre visible. También es más claro para lectores de pantalla.

---

## 9. Pruebas

**DD-28 · Tres niveles de pruebas.**

| Nivel | Qué cubre |
|---|---|
| PHPUnit (`tests/`) | API, autorización, saneamiento, 2FA, rutas de la SPA, cabeceras |
| Vitest (`resources/js/**/*.test.ts(x)`) | Cliente API, utilidades, guardas del dashboard |
| Playwright (`e2e/`) | Flujos completos en escritorio y móvil; axe para accesibilidad |

**DD-29 · PHPUnit en lugar de Pest.** El proyecto ya usaba PHPUnit y Pest no aporta capacidades que se necesiten. Agregarlo sería solo una dependencia más.

**DD-30 · Entorno `e2e` propio.** Playwright levanta la aplicación con `APP_ENV=e2e`, no `testing`. Con `testing`, Laravel desactiva la verificación CSRF y las pruebas no reflejarían el comportamiento real. La base es SQLite (`database/e2e.sqlite`) y se recrea en cada ejecución con `DemoSeeder`.

**DD-31 · Código TOTP calculado en la prueba y sesiones guardadas.** El admin de ejemplo tiene un secreto TOTP fijo (`DemoSeeder::DEMO_TOTP_SECRET`). `e2e/support.ts` calcula el código igual que una app de autenticación, así que el flujo de 2FA se prueba completo.

- Fortify rechaza reutilizar un código. Por eso `freshAdminCode()` anota la última ventana de 30 s usada y, si hace falta, espera la siguiente.
- El proyecto `setup` (`e2e/auth.setup.ts`) inicia sesión una vez como admin y como cliente y guarda las sesiones en `e2e/.auth/`. El resto de las pruebas las reutiliza con `storageState`. Solo E2E-03 y E2E-04 recorren el login completo.

**DD-32 · `@smoke` es de solo lectura.** Las pruebas marcadas `@smoke` pueden ejecutarse contra producción (`E2E_BASE_URL`) porque no crean ni modifican datos. Con `E2E_BASE_URL` no se ejecuta el inicio de sesión previo (`setup`), porque el servidor no tiene las cuentas de ejemplo. La prueba de rutas eliminadas se salta cuando el destino es producción.

---

## Despliegue

**DD-33 · Rama de artefactos, clon en cPanel y despliegue automático por cron.**

```mermaid
flowchart LR
  PR["pull request<br/>jpjoyas-react-remake → produccion"] --> P["merge en produccion"] --> CI["GitHub Actions<br/>deploy/build.sh produccion --push"]
  CI -->|"tests, npm run build,<br/>composer install --no-dev"| R["rama deploy-produccion<br/>(código + vendor + public/build + _deploy/)"]
  R -->|"cron cada 5 min:<br/>_deploy/actualizar.sh"| D["_deploy/desplegar.sh"]
  B["cPanel: Deploy HEAD Commit<br/>(.cpanel.yml)"] --> D
  D --> A["~/laravel<br/>código, migrate, optimize"]
  D --> W["~/public_html<br/>build/, images/, index.php, .htaccess, enlace storage"]
```

- `deploy/build.sh` arma el paquete con `git archive` (solo archivos versionados). Excluye tests, `e2e/`, `deploy/`, archivos `.zip` y la configuración de herramientas de desarrollo.
- El script instala `vendor/` con `--prefer-dist` y borra cualquier `.git` dentro: un paquete instalado desde git quedaría como submódulo vacío en la rama de artefactos.
- La rama de artefactos lleva `.gitattributes` con `* -text`, para guardar los archivos sin normalizar los finales de línea. Su índice se arma desde cero en cada paquete con `git read-tree --empty`, que también funciona la primera vez, cuando la rama se crea huérfana (`git rm --cached` fallaba en ese caso).
- El paquete trae `_deploy/` con los scripts del servidor (`deploy/servidor/`) y `entorno.sh`, que fija las rutas: `~/laravel`, `~/public_html`, el PHP de línea de comandos (`PHP_BIN`, por defecto `/usr/local/bin/php`, PHP 8.3) y `~/despliegue-jpjoyas` para el registro (entorno `produccion`; las del entorno `react` están en DD-39). Las rutas son relativas a `$HOME`, así que no dependen de en qué disco (`/home1`, `/home3`) esté la cuenta.
- `.cpanel.yml` (copia de `deploy/cpanel.yml`) tiene una sola tarea: ejecutar `_deploy/desplegar.sh`. El botón de cPanel y el cron usan el mismo script.
- El cron (`_deploy/actualizar.sh`) consulta GitHub con `git fetch`. Si el último paquete no es el instalado (`~/despliegue-jpjoyas/desplegado`), actualiza el clon con `git checkout -B` + `reset --hard` y despliega. Solo escribe en la salida estándar, que cPanel envía por correo, cuando instala un paquete o cuando algo falla. Un paquete fallido queda en `~/despliegue-jpjoyas/fallido` y no se reintenta hasta que llega otro, para no reinstalar cada 5 minutos un paquete roto.
- Se eligió un cron que consulta GitHub en lugar de que GitHub Actions llame a la API de cPanel: así no hay que guardar un token de cPanel (que da acceso completo a la cuenta) en los secretos del repositorio. El costo es una demora de hasta 5 minutos.
- El archivo `REVISION` indica qué commit de `produccion` está desplegado.

**DD-37 · Aplicación fuera de la raíz web y `public_html` aparte.** La raíz web del dominio principal (`public_html`) no se puede cambiar en un cPanel compartido. Por eso:

- la aplicación vive en `~/laravel`, fuera de la web;
- `public_html/index.php` es `deploy/servidor/index.php`: carga la aplicación desde la ruta absoluta que escribe `desplegar.sh` (`~/laravel`, o `~/laravel-react` en el entorno `react`, DD-39) y llama a `usePublicPath(__DIR__)`, para que `public_path()` (manifiesto de Vite y enlace `storage`) apunte a `public_html`;
- `public_html/storage` es un enlace a `laravel/storage/app/public`, recreado en cada despliegue con `ln -sfn`.

**DD-38 · Qué hace y qué no toca el despliegue.**

| Paso | Detalle |
|---|---|
| Comprobaciones | Se detiene sin tocar nada si falta `~/laravel/.env` o su `APP_KEY`, si el PHP es anterior a 8.3, si el paquete no trae `vendor/` o si `public_html/storage` es una carpeta en vez de un enlace |
| Mantenimiento | `artisan down --render=errors::503` con la versión anterior: la página 503 queda prerenderizada en `storage/framework` y se sirve aunque el código se esté reemplazando |
| Aplicación | Borra todo `~/laravel` salvo `.env` y `storage/` (así no quedan restos como `node_modules` o archivos sueltos de versiones anteriores), vacía las vistas compiladas y copia la aplicación nueva |
| Web | Borra todo `public_html` salvo `.htaccess`, `.well-known` (renovación del certificado), `cgi-bin`, `storage`, `.user.ini`, `php.ini` y archivos de verificación `google*.html`. Copia `public/` del paquete, `index.php` y el enlace `storage` |
| `.htaccess` | Si no existe, usa el de Laravel. Mantiene al inicio un bloque entre `# BEGIN JPJoyas` y `# END JPJoyas` que redirige `http://` y `www.` a `https://jpjoyas.cl` (301), salvo `/.well-known/`. El resto del archivo, por ejemplo el manejador de PHP que agrega cPanel, no se modifica. `FORCE_HTTPS=false` en `.env` quita el bloque. Se resolvió aquí porque la cuenta no tiene acceso a *Force HTTPS Redirect* en cPanel, y porque `www.` debe redirigirse al dominio principal para que la sesión de Sanctum funcione en un solo dominio |
| Datos | `migrate --force` (sin seeders), `optimize:clear`, `optimize` y `artisan up` |
| Si falla | El sitio queda en mantenimiento y el error queda en `~/despliegue-jpjoyas/registro.log` |
| No toca | `laravel/.env`, `laravel/storage/` (imágenes subidas, registros) ni las partes de `.htaccess` fuera del bloque |

Se probó en un servidor simulado (Apache con `.htaccess`, PHP 8.3, la estructura de la cuenta y la copia real de `laravel/` y `public_html/` del sitio anterior): primera instalación desde el botón de cPanel, despliegue automático por cron, un segundo despliegue (el bloque de `.htaccess` no se duplica), un paquete con una migración que falla, un `.env` ausente y el mantenimiento con `vendor/` ausente.

**DD-39 · Entorno `react` en `react.jpjoyas.cl` (S1-D19).** Antes de reemplazar el sitio actual, la versión nueva se publica en un subdominio con su propia aplicación, raíz web y base de datos, sin tocar `~/laravel` ni `~/public_html`:

- `deploy/build.sh react` publica la rama `deploy-react` con un `entorno.sh` que fija `~/laravel-react`, `~/react.jpjoyas.cl` y `~/despliegue-react`, y `NOINDEX=true`. `deploy/build.sh produccion` sigue igual (`deploy-produccion`).
- El workflow **Produccion** construye `react` con cada push a `produccion`; a mano se puede elegir el entorno. Para reemplazar `jpjoyas.cl` se cambia el valor por defecto de `ENTORNO` a `produccion`.
- `desplegar.sh` escribe en `index.php` la ruta absoluta de la aplicación. Antes era `../laravel` fijo, y desde `~/react.jpjoyas.cl` habría cargado la aplicación del sitio actual.
- Un entorno distinto de `produccion` se detiene, sin tocar nada, si `APP` o `WEB` apuntan a `~/laravel` o `~/public_html`.
- Con `NOINDEX=true`, `.htaccess` lleva un segundo bloque `# BEGIN JPJoyas` con `Header always set X-Robots-Tag "noindex, nofollow"`, para que los buscadores no indexen el subdominio como copia de `jpjoyas.cl`.
- La sesión no se comparte: el `.env` de `react` usa `SESSION_DOMAIN` vacío y `SESSION_COOKIE=jpjoyas_react_session`, y el del sitio actual pasó de `SESSION_DOMAIN=jpjoyas.cl` a vacío. Con el dominio puesto, las cookies del sitio actual llegaban al subdominio y chocaban con las de la SPA (419).
- La base `jpjoyas_react` es una copia de `jpjoyas_db`: las migraciones nuevas no tocan la base real, y lo que se publique desde React (contenido en `content_html`) no aparece vacío en el sitio actual.

Se probó con el build completo del entorno `react` (Composer y npm simulados) y un servidor simulado con el sitio actual al lado: primer despliegue, segundo despliegue (los bloques de `.htaccess` no se duplican), despliegue automático por cron, cron sin paquete nuevo y el bloqueo con `APP` o `WEB` en las carpetas del sitio principal. En todos los casos `~/laravel` y `~/public_html` quedaron idénticos.

**DD-34 · Ejecutar comandos en el servidor sin terminal.** Cuando hace falta un comando puntual (por ejemplo, `php artisan route:list`), se agrega un cron temporal que escribe su salida en un archivo fuera de `public_html`, se lee con el Administrador de archivos y se elimina el cron.

---

## 11. Dependencias y versiones

| Paquete | Versión | Nota |
|---|---|---|
| `laravel/framework` | ^13.0 | Exige PHP 8.3 |
| `laravel/fortify` | ^1.36 (1.45 instalada) | Desde 1.37 depende de `laravel/passkeys`. Las passkeys están desactivadas en `config/fortify.php` y su migración no se incluyó |
| `laravel/sanctum` | ^4.0 | |
| `spatie/laravel-activitylog` | ^4.12 | La 5.x exige PHP 8.4 (DD-16) |
| `symfony/html-sanitizer` | ^7.4 | La 8.x exige PHP 8.4 |
| `tonysm/rich-text-laravel` | ^3.12 | Solo para leer publicaciones antiguas de Trix |
| `dedoc/scramble` | ^0.13 | OpenAPI generado desde el código |
| `bacon/bacon-qr-code` (vía Fortify) | ^3.0 | Requiere la extensión `iconv` de PHP |
| React / React Router | 19 / 8 | |
| `@fontsource/gilda-display` / `@fontsource-variable/urbanist` | 5.3 / 5.3 | Fuentes del sistema de diseño (DD-40) |
| Vite / Tailwind CSS | 8 / 4 | |
| TypeScript | 5.x | `openapi-typescript` aún no admite TypeScript 7 |

`composer.json` fija `config.platform.php = 8.3.0` (ver §1).

---

## 12. Deuda técnica conocida

| Tema | Detalle |
|---|---|
| Tipos de la API | `lib/types.ts` toma `User`, `ContentSection` y `BlogPostSummary` de `lib/api-schema.d.ts`, generado desde OpenAPI (`storage/api-docs/openapi.json`). Siguen escritos a mano los que Scramble no infiere (detalle de publicación, paginación, actividad). Hay que regenerar ambos archivos al cambiar la API |
| Contenido de Trix | Las publicaciones antiguas siguen en `rich_texts`. Al migrarlas a `content_html` se podrá retirar `tonysm/rich-text-laravel` |
| Google Analytics sin consentimiento | La etiqueta se carga como en el sitio anterior. Falta el banner de consentimiento |
| `SpaController::ROUTES` | Hay que mantenerlo sincronizado con `app/router.tsx` (DD-03) |
| Sin entorno de pruebas en el servidor | Los cambios se prueban en local, también con una copia de la base de producción (README) antes de publicar |
| Cola y tareas programadas | `QUEUE_CONNECTION=sync` y sin tareas en `routes/console.php`: aún no se necesita el cron `schedule:run` |
| WebKit en CI | Los perfiles `mobile-webkit` necesitan `npx playwright install webkit` en la máquina que ejecuta las pruebas |
| Código heredado sin formatear | Dos migraciones antiguas y `config/auth.php` no cumplen el estilo de Pint. Se dejaron sin tocar para no mezclar cambios de formato con cambios de comportamiento |
