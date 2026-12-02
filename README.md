# MayahTrip Painel

Painel interno do MayahTrip, em Angular.

A documentação de produto, visual e arquitetura está no repositório [mayahtrip-base](https://github.com/jeanlucas395ps/mayahtrip-base).

```bash
npm test   # Vitest + cobertura; falha se statements/branches/functions/lines ficarem abaixo de 95%
```

## Deploy HML (KAN-133)

`scripts/deploy-admin-painel.sh` publica em `admin-painel.mayahtrip.com` de forma atómica:

- Releases em `/var/www/admin-painel-releases/releases/<id>` + symlink `current` (`ln -sfn` + `mv -T`); DocumentRoot aponta para `current`.
- `/var/www/admin-painel` (DocumentRoot antigo) não é apagado; não há `rsync --delete` no DocumentRoot vivo.
- Apache só faz `configtest` + `reload` se o vhost gerado diferir (`cmp`), no máximo uma vez por deploy.
- Cabeçalhos de cache (`index.html` / `config.js` sem cache; assets com hash com cache longo) só se `mod_headers` já estiver activo — o script nunca corre `a2enmod`.
- Rollback: `./scripts/rollback-admin-painel.sh` (aponta `current` para a release anterior).
- Simulação local: `bash scripts/simulate-deploy-admin-painel.sh`.
