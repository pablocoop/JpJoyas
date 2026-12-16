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

## Estructura del repositorio

```text
.
├─ README.md · DESARROLLO.md
├─ .github/workflows/        CI: tests y paquete de despliegue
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
   ├─ deploy/                Script de empaquetado y tareas de cPanel
   └─ docker-compose.yml     MySQL 5.7 local
```

## Puesta en marcha local

Requisitos: PHP 8.3 o superior (con `iconv`, `intl`, `gd`, `zip`, `sodium`, `pdo_sqlite` o `pdo_mysql`), Composer 2, Node.js 22 y, opcionalmente, Docker.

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

Para correr el subconjunto `@smoke` contra un entorno desplegado (solo lectura):

```bash
E2E_BASE_URL=https://beta.jpjoyas.cl npm run e2e:smoke
```

## Despliegue

El hosting es un cPanel compartido sin terminal ni Node.js. Por eso el código se compila fuera del servidor y llega listo a una **rama de artefactos**:

1. Con cada push a `jpjoyas-react-remake`, GitHub Actions ejecuta `jpjoyas/deploy/build.sh beta --push`. El script corre los tests, compila la SPA, instala las dependencias de producción y publica el resultado en la rama `deploy-beta`.
2. En cPanel → **Git Version Control**, presiona *Update from Remote* y luego *Deploy HEAD Commit*.
3. `.cpanel.yml` copia los archivos a `/home1/jpjoyas/beta-app`, ejecuta las migraciones y regenera las cachés. El `.env` y la carpeta `storage/` del servidor no se tocan.

El detalle está en [DESARROLLO.md](DESARROLLO.md#despliegue). El despliegue a producción aún no está configurado.

| Entorno | URL | Rama |
|---|---|---|
| Beta | <https://beta.jpjoyas.cl> | `deploy-beta` |
| Producción | <https://jpjoyas.cl> | Pendiente |

## Variables de entorno

Además de las estándar de Laravel:

| Variable | Descripción |
|---|---|
| `SANCTUM_STATEFUL_DOMAINS` | Dominios desde los que la SPA usa la sesión (p. ej., `beta.jpjoyas.cl`) |
| `SESSION_SECURE_COOKIE` | `true` en beta y producción |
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
