#!/usr/bin/env bash
#
# Instala en el servidor el paquete que contiene este directorio.
#
# Lo ejecutan:
#   - cPanel, desde .cpanel.yml (Git Version Control → Deploy HEAD Commit);
#   - actualizar.sh, el cron que instala cada paquete nuevo de forma automática.
#
# Qué hace:
#   1. Pone el sitio en mantenimiento (página 503 que no depende del código).
#   2. Borra por completo la aplicación anterior en $APP, salvo .env y storage/.
#   3. Copia la aplicación nueva.
#   4. Deja en $WEB solo los archivos públicos del paquete, más lo que el
#      servidor necesita (.htaccess, .well-known, cgi-bin y el enlace storage).
#      index.php queda con la ruta absoluta de $APP.
#   5. Mantiene en .htaccess la redirección a https:// (sin www) y, en los
#      entornos de prueba, la cabecera que los deja fuera de los buscadores.
#   6. Corre las migraciones, regenera las cachés y quita el mantenimiento.
#
# $APP, $WEB y el resto de las rutas vienen de _deploy/entorno.sh, que genera
# deploy/build.sh según el entorno (produccion: ~/laravel y ~/public_html;
# react: ~/laravel-react y ~/react.jpjoyas.cl).
#
# Si un paso falla, el sitio queda en mantenimiento y el error queda en el
# registro; el contenido de .env y storage/ nunca se toca.
#
set -euo pipefail

PKG="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
HOME="${HOME:-$(getent passwd "$(id -un)" | cut -d: -f6)}"
# shellcheck source=/dev/null
source "$PKG/_deploy/entorno.sh"
# Valores por defecto para paquetes generados antes de que existieran.
ENTORNO_NOMBRE="${ENTORNO_NOMBRE:-produccion}"
SITIO="${SITIO:-jpjoyas.cl}"
NOINDEX="${NOINDEX:-false}"

mkdir -p "$STATE_DIR"
# Desde el botón de cPanel la salida también queda en el registro del cron.
if [ -z "${JPJOYAS_REGISTRO:-}" ]; then
  export JPJOYAS_REGISTRO="$STATE_DIR/registro.log"
  exec > >(tee -a "$JPJOYAS_REGISTRO") 2>&1
fi
log() { printf '[%s] %s\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$*"; }
falla() { log "ERROR: $*"; exit 1; }

# Un solo despliegue a la vez (botón de cPanel y cron).
exec 9>"$STATE_DIR/desplegar.lock"
if command -v flock >/dev/null 2>&1; then
  flock -w 300 9 || falla "otro despliegue sigue en curso"
fi

PAQUETE="$(git -C "$PKG" rev-parse HEAD 2>/dev/null || cat "$PKG/REVISION")"
log "Desplegando $(cat "$PKG/REVISION") (paquete ${PAQUETE:0:7}) en $SITIO: $APP y $WEB"

# --- Comprobaciones previas: si algo falta, no se toca nada ------------------
[ -f "$PKG/vendor/autoload.php" ] || falla "el paquete no trae vendor/"
# Un entorno que no es produccion nunca escribe en las carpetas del sitio principal.
if [ "$ENTORNO_NOMBRE" != produccion ]; then
  for protegido in "$HOME/laravel" "$HOME/public_html"; do
    for destino in "$APP" "$WEB"; do
      [ "$(realpath -m "$destino")" != "$(realpath -m "$protegido")" ] \
        || falla "el entorno $ENTORNO_NOMBRE no puede escribir en $protegido (sitio principal)"
    done
  done
fi
[ "$(realpath -m "$APP")" != "$(realpath -m "$WEB")" ] || falla "la aplicación y la raíz web no pueden ser la misma carpeta"
[ -d "$WEB" ] || falla "no existe $WEB"
[ -f "$APP/.env" ] || falla "falta $APP/.env (ver deploy/env.produccion.example)"
grep -q '^APP_KEY=base64:' "$APP/.env" || falla "$APP/.env no tiene APP_KEY"
"$PHP" -r 'exit(PHP_VERSION_ID >= 80300 ? 0 : 1);' || falla "$PHP es anterior a PHP 8.3"
if [ -e "$WEB/storage" ] && [ ! -L "$WEB/storage" ]; then
  falla "$WEB/storage es una carpeta y no un enlace: mover su contenido a $APP/storage/app/public"
fi

al_fallar() { log "ERROR en la línea $1. El sitio quedó en mantenimiento; revisar este registro y $APP/storage/logs/laravel.log."; }
trap 'al_fallar $LINENO' ERR

# --- 1. Mantenimiento --------------------------------------------------------
# --render deja una página 503 prerenderizada que se sirve aunque el código se
# esté reemplazando.
if [ -f "$APP/artisan" ] && [ -f "$APP/vendor/autoload.php" ]; then
  "$PHP" "$APP/artisan" down --retry=60 --render="errors::503" >/dev/null 2>&1 \
    || log "Aviso: no se pudo activar el mantenimiento con la versión anterior"
fi

# --- 2. Aplicación anterior ---------------------------------------------------
find "$APP" -mindepth 1 -maxdepth 1 ! -name .env ! -name storage -exec rm -rf {} +
mkdir -p "$APP/storage/app/public" "$APP/storage/app/private" "$APP/storage/framework/cache/data" \
  "$APP/storage/framework/sessions" "$APP/storage/framework/views" "$APP/storage/logs"
find "$APP/storage/framework/views" "$APP/storage/framework/cache/data" -mindepth 1 ! -name .gitignore -exec rm -rf {} +

# --- 3. Aplicación nueva ------------------------------------------------------
cp -R "$PKG"/{app,bootstrap,config,database,lang,resources,routes,vendor,public,artisan,composer.json,composer.lock,REVISION} "$APP/"

# --- 4. Raíz web ----------------------------------------------------------------
find "$WEB" -mindepth 1 -maxdepth 1 \
  ! -name .htaccess ! -name .well-known ! -name cgi-bin ! -name storage \
  ! -name .user.ini ! -name php.ini ! -name 'google*.html' \
  -exec rm -rf {} +
find "$PKG/public" -mindepth 1 -maxdepth 1 ! -name index.php ! -name .htaccess ! -name storage \
  -exec cp -R {} "$WEB/" \;
# index.php carga la aplicación desde la ruta absoluta de $APP.
sed "s|^\$appPath = .*|\$appPath = '$APP';|" "$PKG/_deploy/index.php" > "$WEB/index.php"
grep -qF "\$appPath = '$APP';" "$WEB/index.php" || falla "no se pudo escribir la ruta de la aplicación en index.php"
ln -sfn "$APP/storage/app/public" "$WEB/storage"

# --- 5. .htaccess ---------------------------------------------------------------
# Si no existe se usa el de Laravel. El resto del archivo (por ejemplo el
# manejador de PHP que agrega cPanel) se conserva tal cual; solo se reemplaza
# el bloque entre las marcas de JPJoyas.
[ -f "$WEB/.htaccess" ] || cp "$PKG/public/.htaccess" "$WEB/.htaccess"
FORCE_HTTPS="$(sed -n 's/^FORCE_HTTPS=//p' "$APP/.env" | tail -n 1 | tr -d '"'\''[:space:]')"
TMP_HTACCESS="$(mktemp "$WEB/.htaccess.XXXXXX")"
{
  if [ "${FORCE_HTTPS:-true}" != "false" ]; then
    cat "$PKG/_deploy/htaccess-https.conf"
  fi
  if [ "$NOINDEX" = true ]; then
    cat "$PKG/_deploy/htaccess-noindex.conf"
  fi
  awk '/^# BEGIN JPJoyas/{omitir=1} !omitir{print} /^# END JPJoyas/{omitir=0}' "$WEB/.htaccess"
} > "$TMP_HTACCESS"
chmod 644 "$TMP_HTACCESS"
mv -f "$TMP_HTACCESS" "$WEB/.htaccess"

# --- 6. Base de datos, cachés y fin del mantenimiento ---------------------------
cd "$APP"
"$PHP" artisan migrate --force --no-interaction
"$PHP" artisan optimize:clear >/dev/null
"$PHP" artisan optimize >/dev/null
"$PHP" artisan up >/dev/null

trap - ERR
echo "$PAQUETE" > "$STATE_DIR/desplegado"
rm -f "$STATE_DIR/fallido"
log "Despliegue terminado: $(cat "$APP/REVISION")"
