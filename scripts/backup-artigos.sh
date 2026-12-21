#!/usr/bin/env bash
# Baixa uma cópia dos artigos de produção (somente leitura) para guardar
# fora do servidor. Rodar ANTES de qualquer deploy do jobpago.
# Uso: ADMIN_SECRET=<segredo> bash scripts/backup-artigos.sh [pasta-destino]
set -euo pipefail
: "${ADMIN_SECRET:?defina ADMIN_SECRET no ambiente}"
DEST="${1:-$HOME/backups/jobpago-artigos}"
mkdir -p "$DEST"
OUT="$DEST/articles-$(date +%Y%m%d-%H%M%S).json"
curl -fsS -H "x-admin-secret: $ADMIN_SECRET" \
  https://www.jobpago.com.br/api/admin/articles -o "$OUT"
python3 -c 'import json,sys; d=json.load(open(sys.argv[1])); print(len(d), "artigos salvos em", sys.argv[1])' "$OUT"
