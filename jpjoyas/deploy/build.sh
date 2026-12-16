#!/usr/bin/env bash
#
# Construye el paquete desplegable de la aplicación y lo deja en una rama de
# artefactos que cPanel (Git Version Control) clona y despliega con .cpanel.yml.
#
# El servidor no tiene Node.js ni terminal: todo lo que requiere compilación
# (dependencias de Composer y la SPA) llega listo en el paquete.
#
# Uso:
#   deploy/build.sh <entorno> [--push] [--skip-tests]
#
#   entorno       beta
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

case "$ENVIRONMENT" in
  beta)
    DEPLOY_PATH="/home1/jpjoyas/beta-app"
    BRANCH="deploy-beta"
    ;;
  *)
    echo "Uso: deploy/build.sh beta [--push] [--skip-tests]" >&2
    echo "El despliegue a producción aún no está configurado." >&2
    exit 2
    ;;
esac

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
(cd "$PKG" && composer install --no-dev --optimize-autoloader --no-interaction --no-progress --no-scripts)

echo "==> Compilando la SPA"
(cd "$PKG" && npm ci --no-audit --no-fund && npm run build && rm -rf node_modules)

# Archivos que no deben llegar al servidor.
rm -rf "$PKG/tests" "$PKG/e2e" "$PKG/deploy" "$PKG/.env" "$PKG"/*.zip "$PKG/public"/*.zip

echo "==> Generando .cpanel.yml"
sed -e "s#__DEPLOY_PATH__#$DEPLOY_PATH#g" -e "s#__PHP_BIN__#$PHP_BIN#g" \
  "$APP_DIR/deploy/cpanel.yml.template" > "$PKG/.cpanel.yml"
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
git -C "$WORK_DIR/branch" add -A -f
if git -C "$WORK_DIR/branch" diff --cached --quiet; then
  echo "Sin cambios respecto del último paquete."
else
  git -C "$WORK_DIR/branch" commit --quiet -m "Paquete $ENVIRONMENT desde $SOURCE_SHA"
  echo "Commit creado en $BRANCH."
fi

if [ "$PUSH" = true ]; then
  git -C "$WORK_DIR/branch" push --quiet origin "$BRANCH"
  echo "Rama $BRANCH publicada. En cPanel: Git Version Control → Update from Remote → Deploy HEAD Commit."
fi
