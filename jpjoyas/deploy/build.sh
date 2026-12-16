#!/usr/bin/env bash
#
# Construye el paquete desplegable de la aplicación y lo deja en la rama de
# artefactos deploy-produccion, que el servidor clona con cPanel (Git Version
# Control) e instala con _deploy/desplegar.sh.
#
# El servidor no tiene Node.js ni terminal: todo lo que requiere compilación
# (dependencias de Composer y la SPA) llega listo en el paquete.
#
# Uso:
#   deploy/build.sh produccion [--push] [--skip-tests]
#
#   --push        publica la rama de artefactos en origin
#   --skip-tests  omite la ejecución de tests (solo para pruebas del script)
#
# Variables opcionales:
#   PHP_BIN       ruta del PHP de línea de comandos en el servidor
#                 (por defecto /usr/local/bin/php)
#
set -euo pipefail

ENVIRONMENT="${1:-}"
shift || true
PUSH=false
RUN_TESTS=true
for arg in "$@"; do
  case "$arg" in
    --push) PUSH=true ;;
    --skip-tests) RUN_TESTS=false ;;
    *) echo "Opción desconocida: $arg" >&2; exit 2 ;;
  esac
done

if [ "$ENVIRONMENT" != produccion ]; then
  echo "Uso: deploy/build.sh produccion [--push] [--skip-tests]" >&2
  exit 2
fi
BRANCH="deploy-produccion"

PHP_BIN="${PHP_BIN:-/usr/local/bin/php}"
APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"
REPO_ROOT="$(git -C "$APP_DIR" rev-parse --show-toplevel)"
APP_SUBDIR="$(realpath --relative-to="$REPO_ROOT" "$APP_DIR")"
SOURCE_SHA="$(git -C "$REPO_ROOT" rev-parse --short HEAD)"
WORK_DIR="$(mktemp -d)"
trap 'git -C "$REPO_ROOT" worktree remove --force "$WORK_DIR/branch" >/dev/null 2>&1 || true; rm -rf "$WORK_DIR"' EXIT

echo "==> Construyendo $ENVIRONMENT desde $SOURCE_SHA"

if [ "$RUN_TESTS" = true ]; then
  echo "==> Tests"
  (cd "$APP_DIR" && composer install --no-interaction --no-progress && npm ci --no-audit --no-fund \
    && npm run build && npm run typecheck && npm run test && php artisan test)
fi

echo "==> Copiando el código versionado"
git -C "$REPO_ROOT" archive HEAD "$APP_SUBDIR" | tar -x -C "$WORK_DIR"
PKG="$WORK_DIR/$APP_SUBDIR"

echo "==> Dependencias de producción"
(cd "$PKG" && composer install --no-dev --prefer-dist --optimize-autoloader --no-interaction --no-progress --no-scripts)
# Si algún paquete se instaló desde git, su carpeta .git lo convertiría en un
# submódulo vacío dentro de la rama de artefactos.
find "$PKG/vendor" -name .git -prune -exec rm -rf {} +

echo "==> Compilando la SPA"
(cd "$PKG" && npm ci --no-audit --no-fund && npm run build && rm -rf node_modules)

# Scripts y archivos que se usan en el servidor al instalar el paquete.
mkdir -p "$PKG/_deploy"
cp "$APP_DIR"/deploy/servidor/{desplegar.sh,actualizar.sh,htaccess-https.conf,index.php} "$PKG/_deploy/"
cat > "$PKG/_deploy/entorno.sh" <<ENTORNO
# Rutas del servidor. Lo genera deploy/build.sh.
APP="\${JPJOYAS_APP:-\$HOME/laravel}"
WEB="\${JPJOYAS_WEB:-\$HOME/public_html}"
PHP="\${JPJOYAS_PHP:-$PHP_BIN}"
BRANCH="$BRANCH"
STATE_DIR="\${JPJOYAS_STATE_DIR:-\$HOME/despliegue-jpjoyas}"
ENTORNO
cp "$APP_DIR/deploy/cpanel.yml" "$PKG/.cpanel.yml"

# Archivos que no deben llegar al servidor.
rm -rf "$PKG/tests" "$PKG/e2e" "$PKG/deploy" "$PKG/.env" "$PKG"/*.zip "$PKG/public"/*.zip "$PKG/public/public" \
  "$PKG/public/images/contra.txt" "$PKG/storage" "$PKG/node_modules" \
  "$PKG"/{playwright.config.ts,vite.config.ts,vitest.config.ts,tsconfig.json,docker-compose.yml,phpunit.xml,package.json,package-lock.json}

echo "$SOURCE_SHA" > "$PKG/REVISION"

echo "==> Actualizando la rama $BRANCH"
if git -C "$REPO_ROOT" show-ref --verify --quiet "refs/heads/$BRANCH"; then
  git -C "$REPO_ROOT" worktree add --quiet "$WORK_DIR/branch" "$BRANCH"
elif git -C "$REPO_ROOT" ls-remote --exit-code --heads origin "$BRANCH" >/dev/null 2>&1; then
  git -C "$REPO_ROOT" fetch --quiet origin "$BRANCH:$BRANCH"
  git -C "$REPO_ROOT" worktree add --quiet "$WORK_DIR/branch" "$BRANCH"
else
  git -C "$REPO_ROOT" worktree add --quiet --detach "$WORK_DIR/branch"
  git -C "$WORK_DIR/branch" checkout --quiet --orphan "$BRANCH"
fi

find "$WORK_DIR/branch" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
cp -a "$PKG/." "$WORK_DIR/branch/"
# Los archivos se guardan tal cual (sin normalizar finales de línea).
printf '* -text\n' > "$WORK_DIR/branch/.gitattributes"
# El índice se arma desde cero: con la copia anterior, git podía dar por igual
# un archivo del mismo tamaño escrito en el mismo segundo (por ejemplo REVISION).
git -C "$WORK_DIR/branch" rm -r -q --cached --ignore-unmatch .
git -C "$WORK_DIR/branch" add -A -f
if git -C "$WORK_DIR/branch" diff --cached --quiet; then
  echo "Sin cambios respecto del último paquete."
else
  git -C "$WORK_DIR/branch" commit --quiet -m "build(deploy): Genera el paquete $ENVIRONMENT desde $SOURCE_SHA."
  echo "Commit creado en $BRANCH."
fi

if [ "$PUSH" = true ]; then
  git -C "$WORK_DIR/branch" push --quiet origin "$BRANCH"
  echo "Rama $BRANCH publicada. El servidor la instala con el cron de despliegue (o Deploy HEAD Commit en cPanel)."
fi
