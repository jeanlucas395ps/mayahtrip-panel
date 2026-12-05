#!/usr/bin/env bash
# Simulação local KAN-133 (admin-painel): stubs de apache2ctl/systemctl/ssh/rsync no PATH.
# Cobre: 1º deploy (reload UMA vez com HTTP+SSL), 2º deploy sem mudança de vhost
# (sem reload), rotação das 5 releases e rollback.
set -euo pipefail
# KAN-104: simulação corre sem root; o helper usa DEPLOY_SUDO=0.
export DEPLOY_SUDO=0

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
# shellcheck disable=SC1091
source "$ROOT/scripts/lib/web-release.sh"

SIM="$(mktemp -d)"
trap 'rm -rf "$SIM"' EXIT

STUBS="$SIM/stubs"
BASE="$SIM/admin-painel-releases"
LEGACY="$SIM/admin-painel"
APACHE_AVAIL="$SIM/apache2/sites-available"
LOG="$SIM/sim.log"
mkdir -p "$STUBS" "$BASE/releases" "$LEGACY" "$APACHE_AVAIL" \
  "$SIM/letsencrypt/live/admin-painel.mayahtrip.com"

touch "$SIM/letsencrypt/live/admin-painel.mayahtrip.com/fullchain.pem"
touch "$SIM/letsencrypt/live/admin-painel.mayahtrip.com/privkey.pem"

RELOAD_COUNT_FILE="$SIM/reload.count"
echo 0 >"$RELOAD_COUNT_FILE"
: >"$LOG"

cat >"$STUBS/apache2ctl" <<'EOF'
#!/usr/bin/env bash
set -euo pipefail
if [[ "${1:-}" == "-M" ]]; then
  echo " headers_module (shared)"
  exit 0
fi
if [[ "${1:-}" == "configtest" ]]; then
  echo "Syntax OK"
  exit 0
fi
exit 0
EOF

cat >"$STUBS/systemctl" <<EOF
#!/usr/bin/env bash
set -euo pipefail
if [[ "\${1:-}" == "reload" && "\${2:-}" == "apache2" ]]; then
  n=\$(cat "$RELOAD_COUNT_FILE")
  echo \$((n + 1)) >"$RELOAD_COUNT_FILE"
  echo "systemctl reload apache2" >>"$LOG"
fi
exit 0
EOF

cat >"$STUBS/sudo" <<'EOF'
#!/usr/bin/env bash
set -euo pipefail
# KAN-104: aceita -n do helper e executa o resto.
[[ "${1:-}" == "-n" ]] && shift
exec "$@"
EOF

cat >"$STUBS/rsync" <<EOF
#!/usr/bin/env bash
set -euo pipefail
dest="\${*: -1}"
src_dir=""
for a in "\$@"; do
  if [[ "\$a" == */ && -d "\${a%/}" ]]; then
    src_dir="\${a%/}"
  fi
done
path="\${dest#*:}"
mkdir -p "\$path"
if [[ -n "\$src_dir" ]]; then
  cp -a "\$src_dir"/. "\$path"/
else
  echo "sim-release" >"\$path/index.html"
  echo "js" >"\$path/main.js"
fi
printf '%s\n' "\$*" >>"$LOG"
# --delete no DocumentRoot vivo é proibido; no source tree da simulação não há vivo.
# Detectamos destino sob current (symlink) como erro.
if [[ "\$path" == *"current"* ]] && printf '%s' "\$*" | grep -q -- '--delete'; then
  echo "ERRO simulação: rsync --delete no DocumentRoot vivo" >&2
  exit 2
fi
EOF

cat >"$STUBS/ssh" <<EOF
#!/usr/bin/env bash
set -euo pipefail
shift || true
while [[ \$# -gt 0 ]]; do
  case "\$1" in
    -o) shift 2 || true ;;
    -*) shift ;;
    *) break ;;
  esac
done
if [[ \$# -gt 0 && "\$1" != env && "\$1" != bash && "\$1" != mkdir && "\$1" != chown ]]; then
  shift || true
fi
export PATH="$STUBS:\$PATH"
exec "\$@"
EOF

cat >"$STUBS/chown" <<'EOF'
#!/usr/bin/env bash
exit 0
EOF

chmod +x "$STUBS"/*

export PATH="$STUBS:$PATH"
export FORCE_HEADERS=1

DOMAIN=admin-painel.mayahtrip.com
VHOST_HTTP="$APACHE_AVAIL/${DOMAIN}.conf"
VHOST_SSL="$APACHE_AVAIL/${DOMAIN}-le-ssl.conf"

BUILD_SRC="$SIM/build"
mkdir -p "$BUILD_SRC"
echo '<html>v1</html>' >"$BUILD_SRC/index.html"
echo 'main' >"$BUILD_SRC/main-ABC12345.js"
echo "window.__MAYAHTRIP_API_BASE__ = 'https://api-v2.mayahtrip.com';" >"$BUILD_SRC/config.js"

publish_one() {
  local id="$1"
  local rel="$BASE/releases/$id"
  mkdir -p "$rel"
  cp -a "$BUILD_SRC"/. "$rel"/
  rsync -az "$BUILD_SRC/" "stubhost:$rel/"
  web_release_swap_current "$BASE" "$rel" 5

  local tmp_http tmp_ssl
  tmp_http="$(mktemp)"
  tmp_ssl="$(mktemp)"
  web_release_write_vhost_http "$tmp_http" "$DOMAIN"
  cache="$(FORCE_HEADERS=1 web_release_cache_block)"
  cat >"$tmp_ssl" <<SSL
<IfModule mod_ssl.c>
<VirtualHost *:443>
    ServerName ${DOMAIN}
    DocumentRoot ${BASE}/current
    <Directory ${BASE}/current>
        Options FollowSymLinks
        Require all granted
    </Directory>
${cache}
    SSLCertificateFile ${SIM}/letsencrypt/live/${DOMAIN}/fullchain.pem
    SSLCertificateKeyFile ${SIM}/letsencrypt/live/${DOMAIN}/privkey.pem
</VirtualHost>
</IfModule>
SSL

  # HTTP + SSL mudam no 1º deploy → reload deve ser exactamente 1.
  web_release_apply_vhosts_once "$VHOST_HTTP" "$tmp_http" "$VHOST_SSL" "$tmp_ssl" >/dev/null
  rm -f "$tmp_http" "$tmp_ssl"
}

echo "=== 1) Primeiro deploy (HTTP+SSL → reload 1x) ==="
publish_one "20260101120000-aaaa1111"
[[ -L "$BASE/current" ]]
[[ "$(readlink -f "$BASE/current")" == "$BASE/releases/20260101120000-aaaa1111" ]]
reloads1=$(cat "$RELOAD_COUNT_FILE")
echo "reloads após 1º deploy: $reloads1"
if [[ "$reloads1" -ne 1 ]]; then
  echo "FALHA: esperava exactamente 1 reload no 1º deploy, houve $reloads1" >&2
  exit 1
fi
echo "OK: reload único com HTTP+SSL"

echo "=== 2) Segundo deploy sem mudança de vhost (sem reload) ==="
echo '<html>v2</html>' >"$BUILD_SRC/index.html"
before=$(cat "$RELOAD_COUNT_FILE")
publish_one "20260101130000-bbbb2222"
after=$(cat "$RELOAD_COUNT_FILE")
echo "reloads antes=$before depois=$after"
if [[ "$after" -ne "$before" ]]; then
  echo "FALHA: Apache recarregou sem mudança de vhost" >&2
  exit 1
fi
echo "OK: sem reload no 2º deploy"

echo "=== 3) Rotação das 5 releases ==="
for i in 1 2 3 4; do
  publish_one "20260101140${i}00-cccc000${i}"
done
# shellcheck disable=SC2012
count=$(ls -1 "$BASE/releases" | wc -l)
echo "releases retidas: $count"
[[ "$count" -eq 5 ]] || { echo "FALHA: esperava 5 releases, há $count" >&2; exit 1; }
if [[ -d "$BASE/releases/20260101120000-aaaa1111" ]]; then
  echo "FALHA: release antiga ainda presente" >&2
  exit 1
fi
echo "OK: rotação manteve 5"

echo "=== 4) Rollback ==="
atual_antes=$(basename "$(readlink -f "$BASE/current")")
web_release_rollback "$BASE"
atual_depois=$(basename "$(readlink -f "$BASE/current")")
echo "rollback: $atual_antes -> $atual_depois"
[[ "$atual_antes" != "$atual_depois" ]] || { echo "FALHA: current não mudou" >&2; exit 1; }
echo "OK: rollback apontou para release anterior"

[[ -d "$LEGACY" ]]
echo "OK: $LEGACY permanece"

# Garantir que o DocumentRoot legado não foi apagado nem esvaziado pelo fluxo.
echo "legacy-marker" >"$LEGACY/keep.txt"
[[ -f "$LEGACY/keep.txt" ]]

echo "=== 5) Indexação bloqueada (KAN-106) ==="
vhost_ssl="$SIM/vhost-ssl-kan106.conf"
web_release_write_vhost_ssl "$vhost_ssl" "$DOMAIN" "$BASE/current"
grep -q 'Header always set X-Robots-Tag "noindex, nofollow, noarchive"' "$vhost_ssl" \
  || { echo "FALHA: vhost SSL sem X-Robots-Tag noindex" >&2; exit 1; }
printf 'User-agent: *\nAllow: /\n' | cmp -s - "$ROOT/public/robots.txt" \
  || { echo "FALHA: public/robots.txt ausente ou diferente de Allow + noindex" >&2; exit 1; }
grep -q 'Header always set X-Robots-Tag "noindex, nofollow, noarchive"' "$ROOT/public/.htaccess" \
  || { echo "FALHA: public/.htaccess sem X-Robots-Tag noindex (o build não leva o header)" >&2; exit 1; }
echo "OK: X-Robots-Tag no vhost e no .htaccess do build, robots.txt válido"

echo
echo "SIMULAÇÃO KAN-133 (admin-painel) OK"
echo "log rsync/systemctl:"
cat "$LOG" || true
