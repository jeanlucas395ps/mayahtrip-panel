#!/usr/bin/env bash
# Rollback atómico do admin-painel (mayahtrip-panel): aponta current para a release anterior.
# KAN-133 — Uso: ./scripts/rollback-admin-painel.sh
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
SSH_HOST="${DEPLOY_SSH_HOST:-root@72.62.138.110}"
RELEASES_BASE="${DEPLOY_RELEASES_BASE:-/var/www/admin-painel-releases}"

ssh_teste() { ssh -o StrictHostKeyChecking=accept-new "$SSH_HOST" "$@"; }
info() { printf '\n==> %s\n' "$*"; }

info "Rollback admin-painel em $RELEASES_BASE"
ssh_teste env "RELEASES_BASE=$RELEASES_BASE" bash -s <<REMOTE
set -euo pipefail
$(cat "$SCRIPT_DIR/lib/web-release.sh")
web_release_rollback "\$RELEASES_BASE"
REMOTE

info "Rollback concluído"
