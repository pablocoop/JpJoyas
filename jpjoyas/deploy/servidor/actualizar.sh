#!/usr/bin/env bash
#
# Despliegue automático. Pensado para un cron de cPanel cada 5 minutos:
#
#   */5 * * * * /bin/bash $HOME/repositories/JpJoyas/_deploy/actualizar.sh
#
# (la ruta es la del clon en Git Version Control; el script calcula la suya)
#
# Consulta en GitHub la rama del paquete. Si trae un paquete que aún no se
# instaló, actualiza la copia del repositorio en el servidor y ejecuta
# desplegar.sh. Si no hay nada nuevo, termina sin escribir nada.
#
# El detalle queda en ~/despliegue-jpjoyas/registro.log. Por la salida
# estándar (que cPanel envía por correo si el cron tiene uno configurado) solo
# se informa cuando se instaló un paquete o cuando algo falló.
#
# Si un paquete falla, no se reintenta en cada ejecución: se espera a un
# paquete nuevo. Para reintentar el mismo, borrar ~/despliegue-jpjoyas/fallido
# o usar Deploy HEAD Commit en cPanel.
#
set -euo pipefail

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
HOME="${HOME:-$(getent passwd "$(id -un)" | cut -d: -f6)}"
# shellcheck source=/dev/null
source "$REPO/_deploy/entorno.sh"

mkdir -p "$STATE_DIR"
REGISTRO="$STATE_DIR/registro.log"
# Registro acotado: si pasa de 1 MB se conserva solo la última parte.
if [ -f "$REGISTRO" ] && [ "$(wc -c < "$REGISTRO")" -gt 1048576 ]; then
  tail -c 262144 "$REGISTRO" > "$REGISTRO.tmp" && mv -f "$REGISTRO.tmp" "$REGISTRO"
fi
exec 3>&1 >>"$REGISTRO" 2>&1
export JPJOYAS_REGISTRO="$REGISTRO"
log() { printf '[%s] %s\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$*"; }
avisar() { log "$*"; printf '%s\n' "$*" >&3; }

# Si otra ejecución sigue en curso, esta no hace nada.
exec 8>"$STATE_DIR/actualizar.lock"
if command -v flock >/dev/null 2>&1; then
  flock -n 8 || exit 0
fi

GIT="$(command -v git || true)"
[ -n "$GIT" ] || GIT=/usr/local/cpanel/3rdparty/bin/git
[ -x "$GIT" ] || { avisar "ERROR: no se encontró git en el servidor"; exit 1; }

cd "$REPO"
if ! "$GIT" fetch --quiet origin "+refs/heads/$BRANCH:refs/remotes/origin/$BRANCH"; then
  avisar "ERROR: no se pudo consultar $BRANCH en GitHub"
  exit 1
fi

NUEVO="$("$GIT" rev-parse "origin/$BRANCH")"
[ "$NUEVO" = "$(cat "$STATE_DIR/desplegado" 2>/dev/null || true)" ] && exit 0
[ "$NUEVO" = "$(cat "$STATE_DIR/fallido" 2>/dev/null || true)" ] && exit 0

log "Paquete nuevo en $BRANCH: ${NUEVO:0:7}"
"$GIT" checkout --quiet -B "$BRANCH" "origin/$BRANCH"
"$GIT" reset --quiet --hard "origin/$BRANCH"
"$GIT" clean --quiet -fd

# Se ejecuta la versión de desplegar.sh que trae el paquete nuevo.
if /bin/bash "$REPO/_deploy/desplegar.sh"; then
  avisar "${SITIO:-jpjoyas.cl} actualizado a $(cat "$REPO/REVISION") (paquete ${NUEVO:0:7})."
  "$GIT" gc --auto --quiet || true
else
  echo "$NUEVO" > "$STATE_DIR/fallido"
  avisar "ERROR: falló el despliegue del paquete ${NUEVO:0:7}. El sitio quedó en mantenimiento. Detalle en $REGISTRO"
  exit 1
fi
