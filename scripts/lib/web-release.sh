#!/usr/bin/env bash
# shellcheck disable=SC2012
# Funções partilhadas de publicação atómica / vhost (KAN-133) — mayahtrip-panel.
# Destinado a ser sourced no remoto ou na simulação local.
# Variáveis esperadas: RELEASES_BASE, KEEP_RELEASES, WEB_DOMAIN,
#   VHOST_HTTP, VHOST_SSL, RELEASE_DIR (caminho absoluto da nova release).
# Opcionais: FORCE_HEADERS=0|1
#
# Reload do Apache: use web_release_apply_vhosts_once para copiar HTTP+SSL
# e fazer configtest + reload UMA vez por deploy.

web_release_swap_current() {
  local base="$1" rel="$2" keep="${3:-5}"
  local tmp="$base/current.tmp"
  mkdir -p "$base/releases"
  ln -sfn "$rel" "$tmp"
  mv -T "$tmp" "$base/current"
  local -a all=()
  # Ordenação lexicográfica = cronológica para AAAAMMDDHHMMSS-sha
  while IFS= read -r line; do
    all+=("$line")
  done < <(ls -1 "$base/releases" 2>/dev/null | sort)
  local count=${#all[@]}
  if (( count > keep )); then
    local drop=$(( count - keep ))
    local i
    for ((i = 0; i < drop; i++)); do
      local old="$base/releases/${all[i]}"
      if ! rm -rf "$old"; then
        echo "::warning::Falha ao apagar release antiga: $old"
      fi
    done
  fi
  printf 'current -> %s (releases=%s)\n' "$(readlink -f "$base/current")" "$(ls -1 "$base/releases" | wc -l)"
}

web_release_rollback() {
  local base="$1"
  local current="$base/current"
  local releases="$base/releases"
  [[ -d "$releases" ]] || { echo "ERRO: releases inexistente: $releases" >&2; return 1; }
  local -a all=()
  while IFS= read -r line; do
    all+=("$line")
  done < <(ls -1 "$releases" | sort)
  if (( ${#all[@]} < 2 )); then
    echo "ERRO: precisam de pelo menos 2 releases (há ${#all[@]})" >&2
    return 1
  fi
  local atual
  if [[ -L "$current" ]]; then
    atual="$(basename "$(readlink -f "$current")")"
  else
    atual="${all[-1]}"
  fi
  local anterior="" i
  for ((i = ${#all[@]} - 1; i >= 0; i--)); do
    if [[ "${all[i]}" != "$atual" ]]; then
      anterior="${all[i]}"
      break
    fi
  done
  [[ -n "$anterior" ]] || { echo "ERRO: release anterior não encontrada" >&2; return 1; }
  local alvo="$releases/$anterior"
  local tmp="$base/current.tmp"
  ln -sfn "$alvo" "$tmp"
  mv -T "$tmp" "$current"
  echo "Rollback OK: current -> $alvo (antes: $atual)"
}

web_release_headers_active() {
  if [[ "${FORCE_HEADERS:-}" == "1" ]]; then
    return 0
  fi
  if [[ "${FORCE_HEADERS:-}" == "0" ]]; then
    return 1
  fi
  apache2ctl -M 2>/dev/null | grep -q 'headers_module'
}

web_release_cache_block() {
  if web_release_headers_active; then
    cat <<'CACHE'
    # Angular SPA: index/config sem cache; assets com hash com cache longo.
    <FilesMatch "^(index\.html|config\.js)$">
        Header set Cache-Control "no-cache, no-store, must-revalidate"
        Header set Pragma "no-cache"
        Header set Expires "0"
    </FilesMatch>
    <FilesMatch "\.[a-f0-9]{8,}\.(js|css|woff2?|ttf|png|jpg|jpeg|webp|svg)$">
        Header set Cache-Control "public, max-age=31536000, immutable"
    </FilesMatch>
CACHE
  else
    echo "AVISO: mod_headers não está activo — seguindo sem Header set Cache-Control." >&2
    echo ""
  fi
}

web_release_write_vhost_http() {
  local dest="$1" domain="$2"
  cat >"$dest" <<HTTP
<VirtualHost *:80>
    ServerName ${domain}
    ServerAlias www.${domain}
    RewriteEngine on
    RewriteCond %{SERVER_NAME} =www.${domain} [OR]
    RewriteCond %{SERVER_NAME} =${domain}
    RewriteRule ^ https://%{SERVER_NAME}%{REQUEST_URI} [END,NE,R=permanent]
</VirtualHost>
HTTP
}

# KAN-98: hashes CSP dos <script> inline do index.html (Angular/Flutter geram
# scripts inline). Devolve "'sha256-...' 'sha256-...'" para o script-src.
# Ignora comentários HTML (o build do Flutter duplica o bootstrap num comentário)
# e scripts com src. Sem node, falha antes de trocar a release.
web_release_csp_script_hashes() {
  local index_html="${1:-}"
  [[ -f "$index_html" ]] || return 0
  command -v node >/dev/null 2>&1 || {
    printf 'ERRO: node em falta para calcular hashes CSP\n' >&2
    return 1
  }
  node - "$index_html" <<'NODE'
const fs = require('fs');
const crypto = require('crypto');
const html = fs.readFileSync(process.argv[2], 'utf8');
const lower = html.toLowerCase();
const hashes = [];
let i = 0;
while (i < html.length) {
  const lt = html.indexOf('<', i);
  if (lt === -1) break;
  if (lower.startsWith('<!--', lt)) {
    const end = lower.indexOf('-->', lt + 4);
    i = end === -1 ? html.length : end + 3;
    continue;
  }
  if (lower.startsWith('<script', lt)) {
    const gt = html.indexOf('>', lt);
    if (gt === -1) break;
    const tag = html.slice(lt, gt + 1);
    const close = lower.indexOf('</script>', gt + 1);
    if (close === -1) break;
    const content = html.slice(gt + 1, close);
    if (!/\bsrc\s*=/.test(tag) && content.trim()) {
      const digest = crypto.createHash('sha256').update(content, 'utf8').digest('base64');
      hashes.push(`'sha256-${digest}'`);
    }
    i = close + '</script>'.length;
    continue;
  }
  i = lt + 1;
}
process.stdout.write([...new Set(hashes)].join(' '));
NODE
}

web_release_write_vhost_ssl() {
  local dest="$1" domain="$2" docroot="$3"
  local hashes="${4:-}"
  local script_src="'self'"
  [[ -n "$hashes" ]] && script_src="'self' ${hashes}"
  local cache
  cache="$(web_release_cache_block)"
  cat >"$dest" <<SSL
<IfModule mod_ssl.c>
<VirtualHost *:443>
    ServerName ${domain}
    ServerAlias www.${domain}
    DocumentRoot ${docroot}
    <Directory ${docroot}>
        Options FollowSymLinks
        AllowOverride All
        Require all granted
        RewriteEngine On
        RewriteBase /
        RewriteRule ^index\.html\$ - [L]
        RewriteCond %{REQUEST_FILENAME} !-f
        RewriteCond %{REQUEST_FILENAME} !-d
        RewriteRule . /index.html [L]
    </Directory>
${cache}
    # KAN-98: CSP enforce (defesa em profundidade; HSTS/nosniff ficam na KAN-74).
    # Angular: scripts do próprio host, estilos inline do runtime, Google Fonts,
    # imagens https (bandeiras/flagcdn) e API v2. frame-ancestors fecha iframes.
    # Os hashes cobrem apenas os <script> inline gerados no index.html.
    Header always set Content-Security-Policy "default-src 'self'; script-src ${script_src}; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https://api-v2.mayahtrip.com; frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'"
    # KAN-106: área autenticada fora dos buscadores. O robots.txt fica com
    # Allow para o Google conseguir ler o noindex.
    Header always set X-Robots-Tag "noindex, nofollow, noarchive"
    ErrorLog \${APACHE_LOG_DIR}/${domain}-error.log
    CustomLog \${APACHE_LOG_DIR}/${domain}-access.log combined
    SSLCertificateFile /etc/letsencrypt/live/${domain}/fullchain.pem
    SSLCertificateKeyFile /etc/letsencrypt/live/${domain}/privkey.pem
    Include /etc/letsencrypt/options-ssl-apache.conf
</VirtualHost>
</IfModule>
SSL
}

# KAN-104: operações de root passam por sudo allowlist (-n). Nas simulações
# locais, DEPLOY_SUDO=0 executa o comando diretamente.
web_release_sudo() {
  if [[ "${DEPLOY_SUDO:-1}" == "0" ]]; then
    "$@"
  else
    sudo -n "$@"
  fi
}

# Copia vhost se diferente. Não faz configtest nem reload.
# Echoa "changed" ou "skip". Guarda backup em $3 (path var name via stdout bak=).
web_release_install_vhost() {
  local dest="$1" src="$2"
  if [[ -f "$dest" ]] && cmp -s "$src" "$dest"; then
    echo "vhost inalterado: $dest"
    echo "skip"
    return 0
  fi
  local bak=""
  if [[ -f "$dest" ]]; then
    bak="$(mktemp)"
    cp "$dest" "$bak"
    chmod 644 "$bak"
  fi
  web_release_sudo cp "$src" "$dest"
  echo "vhost preparado: $dest"
  echo "bak=${bak}"
  echo "changed"
}

# Após instalar 0..N vhosts: se need_reload=1, configtest UMA vez + reload UMA vez.
# bak_paths: lista de "dest|bak" separados por newline (bak vazio = ficheiro novo).
web_release_finalize_apache() {
  local need_reload="$1"
  local bak_map="$2"
  if [[ "$need_reload" != "1" ]]; then
    echo "Apache: sem reload (vhosts idênticos)"
    echo "skip"
    return 0
  fi
  local cfg_ok=0
  if web_release_sudo apache2ctl configtest; then
    cfg_ok=1
  else
    cfg_ok=0
  fi
  if [[ "$cfg_ok" -ne 1 ]]; then
    echo "configtest FALHOU — restaurando vhosts anteriores" >&2
    while IFS= read -r line; do
      [[ -z "$line" ]] && continue
      local dest="${line%%|*}"
      local bak="${line#*|}"
      if [[ -n "$bak" && -f "$bak" ]]; then
        web_release_sudo cp "$bak" "$dest"
        rm -f "$bak"
      else
        web_release_sudo rm -f "$dest"
      fi
    done <<<"$bak_map"
    return 1
  fi
  while IFS= read -r line; do
    [[ -z "$line" ]] && continue
    local bak="${line#*|}"
    [[ -n "$bak" && -f "$bak" ]] && rm -f "$bak"
  done <<<"$bak_map"
  web_release_sudo systemctl reload apache2
  echo "vhosts actualizados e Apache recarregado (1x)"
  echo "reload"
}

# Aplica HTTP e opcionalmente SSL; configtest + reload no máximo uma vez.
# Args: vhost_http tmp_http [vhost_ssl tmp_ssl]
# Se só passar o par HTTP, SSL é ignorado.
web_release_apply_vhosts_once() {
  local dest_http="$1" src_http="$2"
  local dest_ssl="${3:-}" src_ssl="${4:-}"
  local need=0
  local bak_map=""
  local out bak

  out="$(web_release_install_vhost "$dest_http" "$src_http")"
  printf '%s\n' "$out"
  if echo "$out" | grep -qx 'changed'; then
    need=1
    bak="$(echo "$out" | sed -n 's/^bak=//p' | tail -1)"
    bak_map+="${dest_http}|${bak}"$'\n'
  fi

  if [[ -n "$dest_ssl" && -n "$src_ssl" ]]; then
    out="$(web_release_install_vhost "$dest_ssl" "$src_ssl")"
    printf '%s\n' "$out"
    if echo "$out" | grep -qx 'changed'; then
      need=1
      bak="$(echo "$out" | sed -n 's/^bak=//p' | tail -1)"
      bak_map+="${dest_ssl}|${bak}"$'\n'
    fi
  fi

  web_release_finalize_apache "$need" "$bak_map"
}
