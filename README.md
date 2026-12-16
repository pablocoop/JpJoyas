# JP Joyas

Sitio web de **JP Joyas**, joyería de plata de Villarrica ([jpjoyas.cl](https://jpjoyas.cl)).

Es una aplicación web reactiva: una SPA en **React** servida por **Laravel**, que también expone la API. Este README describe el proyecto y cómo trabajar en él. Las decisiones de diseño y arquitectura están en [DESARROLLO.md](DESARROLLO.md).

## Contenido

- [Funcionalidades](#funcionalidades)
- [Stack](#stack)
- [Estructura del repositorio](#estructura-del-repositorio)
- [Puesta en marcha local](#puesta-en-marcha-local)
- [Comandos](#comandos)
- [Pruebas](#pruebas)
- [Convención de commits](#convención-de-commits)
- [Despliegue](#despliegue)
- [Variables de entorno](#variables-de-entorno)
- [Catálogo e inventario](#catálogo-e-inventario)
- [Integraciones](#integraciones)

## Funcionalidades

| Área | Estado | Descripción |
|---|---|---|
| Sitio público | ✅ | Inicio con servicios, presentación, historia y publicaciones; blog ("Datos") con direcciones legibles (`/blog/mi-publicacion`) |
| Cuentas | ✅ | Registro, inicio de sesión, recuperación de contraseña, verificación de correo, perfil y eliminación de cuenta |
| Verificación en dos pasos | ✅ | TOTP (Google Authenticator, 1Password…) con códigos de recuperación; obligatoria para el administrador |
| Dashboard | ✅ | Edición de "Presentación" y "Quién soy", publicaciones con editor enriquecido e imágenes, registro de actividad |
| Seguridad | ✅ | Cabeceras CSP/HSTS, saneamiento de HTML, límites de intentos y de subida, sin rutas de mantenimiento públicas |
| Catálogo e inventario | ⏳ | Ver [Catálogo e inventario](#catálogo-e-inventario) |
| Descubrimiento móvil | ⏳ | Pendiente |
| Bloques editables del sitio | ⏳ | Pendiente |
| Reseñas | ⏳ | Pendiente |
| Estadísticas | ⏳ | Pendiente |
| Instagram | ⏳ | Pendiente |
| Pagos (Webpay Plus) | ⏳ | Pendiente |

## Stack

| Capa | Tecnología |
|---|---|
| Backend | Laravel 13 (PHP 8.3), MySQL 5.7 en producción |
| Autenticación | Laravel Fortify (sin vistas) + Laravel Sanctum (sesión para la SPA) |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4 |
| Datos y navegación | TanStack Query, React Router, Zustand |
| Formularios | react-hook-form + Zod |
| Editor | Tiptap |
| Auditoría | spatie/laravel-activitylog |
| Documentación de la API | Scramble (OpenAPI) |
| Pruebas | PHPUnit, Vitest + Testing Library, Playwright + axe |
| Despliegue | GitHub Actions + rama de artefactos + Git Version Control de cPanel |

## Estructura del repositorio

```text
.
├─ README.md · DESARROLLO.md
├─ .github/workflows/        CI: tests y paquete de despliegue (produccion.yml)
└─ jpjoyas/                  Aplicación Laravel
   ├─ app/
   │  ├─ Enums/              Valores cerrados del dominio (secciones de contenido)
   │  ├─ Http/
   │  │  ├─ Controllers/Api/ API JSON (pública y Admin/)
   │  │  ├─ Middleware/      Admin, 2FA obligatoria, cabeceras de seguridad
   │  │  ├─ Requests/        Validación de entrada
   │  │  └─ Resources/       Forma de las respuestas JSON
   │  ├─ Actions/Fortify/    Registro, perfil y contraseñas
   │  ├─ Models/
   │  └─ Support/            Saneamiento de HTML
   ├─ database/              Migraciones, factories y seeders
   ├─ resources/
   │  ├─ views/app.blade.php Única vista: monta la SPA
   │  ├─ css/app.css         Tailwind y sistema de diseño
   │  └─ js/                 SPA de React
   │     ├─ app/             Router y layouts
   │     ├─ components/      UI reutilizable
   │     ├─ features/        auth, home, blog, admin
   │     ├─ lib/             Cliente API, tipos, utilidades
   │     └─ stores/          Estado de interfaz (Zustand)
   ├─ routes/                web.php (SPA) y api.php
   ├─ tests/                 PHPUnit
   ├─ e2e/                   Playwright
   ├─ deploy/                Script de empaquetado, tareas de cPanel, index.php de public_html y variables de producción
   └─ docker-compose.yml     MySQL 5.7 local
```

## Puesta en marcha local

Requisitos: PHP 8.3 o superior, Composer 2, Node.js 22 y, opcionalmente, Docker. Extensiones de PHP: `iconv`, `intl`, `gd`, `zip`, `sodium`, `pdo_sqlite` (desarrollo y pruebas) y `pdo_mysql` (copia de la base de producción). Con `php -m` se ven las activas; si falta una, se activa su línea `extension=` en el `php.ini` (`php --ini` muestra cuál es) o, según la distribución, se instala su paquete (en Arch: `php-gd`, `php-sqlite`).

```bash
cd jpjoyas
composer install
npm ci
cp .env.example .env
php artisan key:generate
touch database/database.sqlite
php artisan migrate --seed       # crea textos del sitio y datos de ejemplo
php artisan storage:link
composer run dev                 # servidor PHP, cola, logs y Vite
```

Abre <http://localhost:8000>.

Para usar la misma base de datos que el hosting (MySQL 5.7), ejecuta `docker compose up -d` y cambia las variables `DB_*` del `.env` según los comentarios de `.env.example`.

### Probar con una copia de la base de producción

Sirve para revisar un cambio con los datos reales antes de publicarlo, por ejemplo una migración nueva. Parte de la instalación anterior y de una exportación de la base hecha con phpMyAdmin (`jpjoyas_db.sql`, que no se versiona):

```bash
cd jpjoyas
docker compose up -d                       # MySQL 5.7 en el puerto 3307
# En .env: comentar DB_CONNECTION=sqlite y descomentar las líneas DB_* de MySQL
php artisan db:wipe --force                # solo la base local de Docker
docker compose exec -T mysql mysql -ujpjoyas -psecret jpjoyas < ruta/a/jpjoyas_db.sql
php artisan migrate                        # aplica solo las migraciones que la copia aún no tiene
npm run build
php artisan serve
```

Las cuentas de esa copia son las reales y sus contraseñas funcionan. La verificación en dos pasos no: sus secretos están cifrados con la `APP_KEY` de producción, así que una cuenta que la tenga activa no puede entrar en la copia local.

### Cuentas de ejemplo (solo local y pruebas)

`DemoSeeder` las crea. Contraseña: `password`.

| Correo | Rol | Verificación en dos pasos |
|---|---|---|
| `admin@jpjoyas.test` | Administrador | Activa. Secreto TOTP: `JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP` (agrégalo a tu app de autenticación) |
| `cliente@jpjoyas.test` | Cliente | No |

## Comandos

Todos se ejecutan dentro de `jpjoyas/`.

| Comando | Para qué |
|---|---|
| `composer run dev` | Desarrollo con recarga en caliente |
| `php artisan test` | Tests de backend (PHPUnit) |
| `npm run test` | Tests de frontend (Vitest) |
| `npm run typecheck` | Revisión de tipos de TypeScript |
| `npm run build` | Compila la SPA en `public/build` |
| `npm run e2e` | Pruebas end-to-end (requiere `npm run build`) |
| `npm run e2e:smoke` | Solo las pruebas `@smoke` |
| `php artisan scramble:export` y `npm run api:types` | Exporta la especificación OpenAPI y regenera los tipos de TypeScript |
| `vendor/bin/pint` | Formato del código PHP |

La documentación interactiva de la API está en `/docs/api` (solo en entorno local).

## Pruebas

| Nivel | Herramienta | Dónde |
|---|---|---|
| Backend | PHPUnit | `jpjoyas/tests` (base SQLite en memoria) |
| Frontend | Vitest + Testing Library | `jpjoyas/resources/js/**/*.test.ts(x)` |
| End-to-end | Playwright + axe | `jpjoyas/e2e` |

Las pruebas end-to-end levantan la aplicación con el servidor embebido de PHP y una base SQLite propia (`database/e2e.sqlite`). Esa base se recrea con `DemoSeeder` en cada ejecución. Corren en tres perfiles: escritorio (Chromium), Pixel 7 y iPhone 14.

```bash
npm run build
npx playwright install chromium webkit   # solo la primera vez
npm run e2e
```

Para correr el subconjunto `@smoke` contra un entorno desplegado (solo lectura; no necesita cuentas de ejemplo), ver [Despliegue](#despliegue).

## Convención de commits

Los mensajes siguen el formato de [Conventional Commits](https://www.conventionalcommits.org/es/v1.0.0/):

```
tipo(scope): Descripción breve del cambio.

Cuerpo opcional: qué cambia y por qué. Si son varios puntos, en viñetas.
```

- **Tipo:** `feat` (funcionalidad nueva), `fix` (corrección), `docs`, `style`, `refactor`, `perf`, `test`, `build` (compilación y despliegue), `ci` o `chore`.
- **Scope:** la parte del proyecto afectada, en minúsculas; por ejemplo `blog`, `auth`, `admin`, `api`, `spa`, `deploy`, `security` o `readme`.
- **Descripción:** en español y en presente ("Agrega…", "Corrige…"), con mayúscula inicial y punto final. La primera línea completa no debería pasar de unos 72 caracteres.
- Cada commit agrupa un cambio coherente; si cuesta resumirlo en una línea, conviene dividirlo.
- Los mensajes no incluyen líneas `Co-Authored-By` de asistentes de IA.

Los commits automáticos de las ramas de paquetes (`deploy-react`, `deploy-produccion`) usan el mismo formato: `build(deploy): Genera el paquete <entorno> desde <commit>.`

## Despliegue

El hosting es un cPanel compartido sin terminal ni Node.js. El código se compila fuera del servidor y llega listo en una **rama de artefactos**:

| Rama | Contenido |
|---|---|
| `jpjoyas-react-remake` | Rama de desarrollo. Los cambios se hacen aquí y llegan a producción por pull request |
| `produccion` | Código fuente de lo que se publica. Solo recibe merges de pull requests desde `jpjoyas-react-remake`; no se hacen commits directos |
| `deploy-react` | Paquete compilado para `react.jpjoyas.cl` (entorno `react`): código + `vendor/` + `public/build` + `_deploy/` + `.cpanel.yml`. Lo genera el script; no se edita a mano |
| `deploy-produccion` | Paquete compilado para `jpjoyas.cl` (entorno `produccion`). Se usará al reemplazar el sitio actual |

### Entornos

Mientras el sitio nuevo se prueba en el subdominio (decisión S1-D19), cada merge en `produccion` publica el entorno `react`. El sitio actual de `jpjoyas.cl` sigue en `~/laravel` y `~/public_html`, y el despliegue de `react` se niega a escribir en esas carpetas.

| | `react` (vigente) | `produccion` |
|---|---|---|
| Sitio | `https://react.jpjoyas.cl`, fuera de los buscadores (`X-Robots-Tag: noindex`) | `https://jpjoyas.cl` |
| Rama del paquete | `deploy-react` | `deploy-produccion` |
| Aplicación (`.env`, `storage/`) | `~/laravel-react` | `~/laravel` |
| Raíz web | `~/react.jpjoyas.cl` | `~/public_html` |
| Base de datos | `jpjoyas_react` (copia de `jpjoyas_db`) | `jpjoyas_db` |
| Registro del despliegue | `~/despliegue-react` | `~/despliegue-jpjoyas` |
| Variables del `.env` | `jpjoyas/deploy/env.react.example` | `jpjoyas/deploy/env.produccion.example` |

Para reemplazar `jpjoyas.cl` más adelante: cambiar a `produccion` el valor por defecto de `ENTORNO` en `.github/workflows/produccion.yml` y cambiar el clon de cPanel a la rama `deploy-produccion`. El workflow también se puede ejecutar a mano desde *Actions*, eligiendo el entorno.

### Cómo se publica

Abrir en GitHub un pull request de `jpjoyas-react-remake` hacia `produccion` y hacer el merge con *Create a merge commit* (con *Squash* o *Rebase*, las dos ramas quedan con commits distintos para los mismos cambios y los siguientes pull requests generan conflictos).

1. El merge (o cualquier push a `produccion`) ejecuta el workflow **Produccion** de GitHub Actions, que corre `jpjoyas/deploy/build.sh <entorno> --push`: tests, compilación de la SPA, dependencias de producción y publicación en la rama del paquete. También se puede ejecutar el script en local (requiere PHP 8.3+, Composer y Node 22).
2. En el servidor, un cron de cPanel ejecuta cada 5 minutos `_deploy/actualizar.sh` desde el clon (`~/repositories/JpJoyas`, con la rama del paquete). Si hay un paquete nuevo, lo descarga y ejecuta `_deploy/desplegar.sh`. El botón *Deploy HEAD Commit* de cPanel (Git Version Control) ejecuta el mismo script, por ejemplo para el primer despliegue o para reintentar uno.
3. `desplegar.sh` pone el sitio en mantenimiento, borra la aplicación anterior (salvo `.env` y `storage/`), copia la nueva y deja en la raíz web solo los archivos públicos del paquete (conserva `.htaccess`, `.well-known`, `cgi-bin` y el enlace `storage`). Escribe en `index.php` la ruta de la aplicación, mantiene en `.htaccess` la redirección a `https://` sin `www` (y en `react`, la cabecera `noindex`), ejecuta las migraciones, regenera las cachés y vuelve a abrir el sitio.

| Ruta en el servidor | Contenido |
|---|---|
| `~/repositories/JpJoyas` | Clon de la rama del paquete (Git Version Control). Los scripts no dependen de esta ruta: calculan la suya |
| Aplicación | `.env` y `storage/` viven solo aquí y el despliegue no los toca |
| Raíz web | La administra el despliegue: un archivo que deba publicarse va en `jpjoyas/public/` del repositorio |
| Registro | `registro.log` de cada despliegue y el último paquete instalado (`desplegado`) o fallido (`fallido`) |

Si un despliegue falla, el sitio queda en mantenimiento (página 503) y el error queda en `registro.log`. El cron no reintenta el mismo paquete: espera uno nuevo, o se reintenta con *Deploy HEAD Commit*. Si el despliegue no encuentra `.env` (o su `APP_KEY`), se detiene sin tocar nada. Detalle en [DESARROLLO.md](DESARROLLO.md#despliegue).

Pruebas de humo contra un sitio publicado (solo lectura):

```bash
E2E_BASE_URL=https://react.jpjoyas.cl npx playwright test --grep @smoke --project=desktop-chromium --project=mobile-chrome
E2E_BASE_URL=https://jpjoyas.cl npx playwright test --grep @smoke --project=desktop-chromium --project=mobile-chrome
```

## Variables de entorno

Además de las estándar de Laravel:

| Variable | Descripción |
|---|---|
| `SANCTUM_STATEFUL_DOMAINS` | Dominios desde los que la SPA usa la sesión (`jpjoyas.cl,www.jpjoyas.cl`) |
| `SESSION_SECURE_COOKIE` | `true` en producción |
| `GOOGLE_ANALYTICS_ID` | ID de GA4 (vacío desactiva Analytics) |
| `MAIL_*` | Correo saliente (SMTP del cPanel) para verificación y recuperación de contraseña |

## Catálogo e inventario

*Pendiente.* Esta sección se completará con el modelo de inventario (tipos `PUL`, `ARO`, `ANI`, `COL`, `CAD`, `PHR` y códigos de modelo), la carga de fotos y la exploración por características.

## Integraciones

| Servicio | Estado |
|---|---|
| Google Analytics 4 (etiqueta) | ✅ Configurable con `GOOGLE_ANALYTICS_ID` |
| GA4 Data API | ⏳ Pendiente |
| Instagram | ⏳ Pendiente |
| Transbank Webpay Plus | ⏳ Pendiente |
