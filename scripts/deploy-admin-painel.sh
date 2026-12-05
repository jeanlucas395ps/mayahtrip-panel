#!/usr/bin/env bash
# Deploy atómico deste repo (Angular SPA) em https://admin-painel.mayahtrip.com
#
# KAN-133: releases versionadas + symlink current (troca atómica), reload
# condicional do Apache (no máximo 1x por deploy), cabeçalhos de cache só se
# mod_headers já estiver activo, preflight antes de qualquer mudança.
# /var/www/admin-painel (DocumentRoot antigo) permanece intocado.
#
# Uso: ./scripts/deploy-admin-painel.sh
set -euo pipefail

PANEL_DIR="$(cd "$(dirname "$0")/.." && pwd)"
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
# KAN-104: deploy diário como utilizador dedicado; root só em bootstrap explícito.
SSH_HOST="${DEPLOY_SSH_HOST:-deploy@72.62.138.110}"
BOOTSTRAP_HOST="${DEPLOY_BOOTSTRAP_HOST:-}"
SSH_OPTS=(-o StrictHostKeyChecking=yes)
# DocumentRoot vivo antigo permanece intocado para rollback pelo vhost antigo.
LEGACY_WEB_DIR="${DEPLOY_TARGET_DIR:-/var/www/admin-painel}"
# Nova raiz de releases atómicas (KAN-133).
RELEASES_BASE="${DEPLOY_RELEASES_BASE:-/var/www/admin-painel-releases}"
DOMAIN="${DEPLOY_TARGET_DOMAIN:-admin-painel.mayahtrip.com}"
PANEL_SRC="${DEPLOY_PANEL_SRC:-/var/www/src/mayahtrip-panel}"
API_BASE="${DEPLOY_API_BASE:-https://api-v2.mayahtrip.com}"
KEEP_RELEASES="${DEPLOY_KEEP_RELEASES:-5}"
VHOST_HTTP="/etc/apache2/sites-available/${DOMAIN}.conf"
VHOST_SSL="/etc/apache2/sites-available/${DOMAIN}-le-ssl.conf"

ssh_teste() { ssh "${SSH_OPTS[@]}" "$SSH_HOST" "$@"; }
ssh_bootstrap() { ssh "${SSH_OPTS[@]}" "$BOOTSTRAP_HOST" "$@"; }
rsync_teste() { rsync -e "ssh -o StrictHostKeyChecking=yes" "$@"; }
info() { printf '\n==> %s\n' "$*"; }
die() { printf 'ERRO: %s\n' "$*" >&2; exit 1; }

# ---------------------------------------------------------------------------
# Preflight remoto: aborta ANTES de qualquer mudança se faltar ferramenta,
# permissão de escrita ou sudo para o Apache.
# ---------------------------------------------------------------------------
info "0/5 Preflight na VPS ($SSH_HOST)"
ssh_teste env \
  "RELEASES_BASE=$RELEASES_BASE" \
  "LEGACY_WEB_DIR=$LEGACY_WEB_DIR" \
  "PANEL_SRC=$PANEL_SRC" \
  bash -s <<'PREFLIGHT'
set -euo pipefail
falhas=()

precisa_cmd() {
  local c="$1"
  if ! command -v "$c" >/dev/null 2>&1; then
    falhas+=("comando em falta: $c")
  fi
}

precisa_cmd rsync
precisa_cmd ln
precisa_cmd mv
precisa_cmd cmp
precisa_cmd apache2ctl
precisa_cmd systemctl
precisa_cmd mkdir
precisa_cmd date
precisa_cmd npm

if [[ -e "$RELEASES_BASE" ]]; then
  [[ -w "$RELEASES_BASE" ]] || falhas+=("sem permissão de escrita em $RELEASES_BASE")
else
  pai="$(dirname "$RELEASES_BASE")"
  if [[ ! -d "$pai" ]]; then
    falhas+=("pasta pai inexistente: $pai")
  elif [[ ! -w "$pai" ]]; then
    falhas+=("sem permissão de escrita em $pai")
  fi
fi

if [[ -e "$PANEL_SRC" ]]; then
  [[ -w "$PANEL_SRC" ]] || falhas+=("sem permissão de escrita em $PANEL_SRC")
else
  src_pai="$(dirname "$PANEL_SRC")"
  if [[ ! -d "$src_pai" ]]; then
    falhas+=("pasta pai do código inexistente: $src_pai")
  elif [[ ! -w "$src_pai" ]]; then
    falhas+=("sem permissão de escrita em $src_pai")
  fi
fi

# KAN-104: sudo por allowlist; `sudo -n true` não é permitido de propósito.
if ! sudo -n apache2ctl -M >/dev/null 2>&1; then
  falhas+=("sudo apache2ctl indisponível (allowlist KAN-104)")
fi

if (( ${#falhas[@]} > 0 )); then
  printf 'Preflight falhou — nenhuma alteração feita:\n' >&2
  for f in "${falhas[@]}"; do printf '  - %s\n' "$f" >&2; done
  exit 1
fi

mkdir -p "$RELEASES_BASE/releases"
mkdir -p "$LEGACY_WEB_DIR"
mkdir -p "$PANEL_SRC"
printf 'Preflight OK (BASE=%s SRC=%s)\n' "$RELEASES_BASE" "$PANEL_SRC"
PREFLIGHT

# KAN-104: instalar Node exige root — ação pontual, não parte do deploy diário.
if [[ "${DEPLOY_BOOTSTRAP:-0}" == "1" ]]; then
  [[ -n "$BOOTSTRAP_HOST" ]] || die "DEPLOY_BOOTSTRAP=1 exige DEPLOY_BOOTSTRAP_HOST (ex.: root@host)."
  info "1/5 Bootstrap Node como root ($BOOTSTRAP_HOST)"
  ssh_bootstrap "bash -s" <<BOOT
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive
NODE_MAJOR="\$(node -v 2>/dev/null | sed -n 's/^v\\([0-9]*\\).*/\\1/p' || true)"
if [[ "\${NODE_MAJOR:-0}" -lt 26 ]]; then
  curl -fsSL https://deb.nodesource.com/setup_26.x | bash -
  apt-get install -y nodejs
fi
# NÃO corre a2enmod: headers/rewrite só se já estiverem activos no Apache.
printf 'Node: %s\n' "\$(node -v)"
BOOT
else
  info "1/5 Bootstrap Node ignorado (use DEPLOY_BOOTSTRAP=1 para ações root pontuais)"
fi

info "2/5 Sincronizando código → $PANEL_SRC"
# --delete no source tree (não no DocumentRoot vivo).
rsync_teste -az --delete \
  --exclude '.git' \
  --exclude 'node_modules' \
  --exclude 'dist' \
  --exclude '.angular' \
  "$PANEL_DIR/" "$SSH_HOST:$PANEL_SRC/"

BUILD_ID="$(date -u +%Y%m%d%H%M%S)-$(head -c 8 /dev/urandom | xxd -p 2>/dev/null || openssl rand -hex 4)"
RELEASE_DIR="$RELEASES_BASE/releases/$BUILD_ID"
CURRENT_LINK="$RELEASES_BASE/current"

info "3/5 Build e publicação atómica $RELEASE_DIR"
ssh_teste env \
  "PANEL_SRC=$PANEL_SRC" \
  "RELEASE_DIR=$RELEASE_DIR" \
  "API_BASE=$API_BASE" \
  bash -s <<'EOF'
set -euo pipefail
cd "$PANEL_SRC"
npm ci
npm run build
SRC_BUILD="$PANEL_SRC/dist/browser"
if [[ ! -d "$SRC_BUILD" ]]; then
  SRC_BUILD="$PANEL_SRC/dist"
fi
test -f "$SRC_BUILD/index.html"
mkdir -p "$RELEASE_DIR"
# NUNCA rsync --delete no DocumentRoot vivo. Copia para pasta nova.
rsync -a "$SRC_BUILD/" "$RELEASE_DIR/"
cat > "$RELEASE_DIR/config.js" <<CFG
window.__MAYAHTRIP_API_BASE__ = '$API_BASE';
CFG
# KAN-104: sem chown para www-data; deploy:www-data já é dono e o Apache lê.
chmod -R u+rwX,go+rX "$RELEASE_DIR"
test -f "$RELEASE_DIR/index.html"
printf 'release pronta: %s\n' "$RELEASE_DIR"
EOF

info "4/5 Trocando symlink current (retenção=$KEEP_RELEASES) + vhost"
ssh_teste env \
  "RELEASES_BASE=$RELEASES_BASE" \
  "RELEASE_DIR=$RELEASE_DIR" \
  "KEEP_RELEASES=$KEEP_RELEASES" \
  "DOMAIN=$DOMAIN" \
  "VHOST_HTTP=$VHOST_HTTP" \
  "VHOST_SSL=$VHOST_SSL" \
  "LEGACY_WEB_DIR=$LEGACY_WEB_DIR" \
  "CURRENT_LINK=$CURRENT_LINK" \
  bash -s <<REMOTE
set -euo pipefail
$(cat "$SCRIPT_DIR/lib/web-release.sh")

CSP_HASHES=\$(web_release_csp_script_hashes "\$RELEASE_DIR/index.html")
web_release_swap_current "\$RELEASES_BASE" "\$RELEASE_DIR" "\$KEEP_RELEASES"

tmp_http=\$(mktemp)
tmp_ssl=\$(mktemp)
trap 'rm -f "\$tmp_http" "\$tmp_ssl"' EXIT

web_release_write_vhost_http "\$tmp_http" "\$DOMAIN"
web_release_sudo a2ensite "\${DOMAIN}.conf" >/dev/null 2>&1 || true

# UMA configtest + UMA reload no máximo, mesmo se HTTP e SSL mudarem.
if [[ -f /etc/letsencrypt/live/\${DOMAIN}/fullchain.pem ]]; then
  web_release_write_vhost_ssl "\$tmp_ssl" "\$DOMAIN" "\$CURRENT_LINK" "\$CSP_HASHES"
  web_release_sudo a2ensite "\${DOMAIN}-le-ssl.conf" >/dev/null 2>&1 || true
  web_release_apply_vhosts_once "\$VHOST_HTTP" "\$tmp_http" "\$VHOST_SSL" "\$tmp_ssl"
else
  web_release_apply_vhosts_once "\$VHOST_HTTP" "\$tmp_http"
  # KAN-106 (QA 10557): como utilizador sem root (KAN-104) o certificado em /etc/letsencrypt/live não é
  # legível, então este teste dá falso e o vhost SSL deixava de ser sincronizado em silêncio.
  printf 'AVISO: certificado ilegível para %s: vhost SSL NÃO sincronizado (CSP/headers do vhost ficam como estão). O X-Robots-Tag vai no .htaccess do build.\\n' "\$DOMAIN" >&2
fi

printf 'Nota: %s permanece intocado (rollback pelo vhost antigo).\\n' "\$LEGACY_WEB_DIR"
REMOTE

info "5/5 Checagem"
sleep 1
curl -sS -o /dev/null -w "https_home=%{http_code}\n" "https://$DOMAIN/" || true
curl -sS -D- -o /dev/null "https://$DOMAIN/" 2>/dev/null | grep -iE 'HTTP/|Cache-Control|Last-Modified' || true
curl -sS "https://$DOMAIN/config.js" || true
echo
info "Deploy admin-painel OK → https://$DOMAIN (API $API_BASE, current=$CURRENT_LINK)"
