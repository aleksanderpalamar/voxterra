# CI, Releases e deploy

## Quality Gate

O workflow `.github/workflows/quality-gate.yml` valida todos os PRs, os pushes na
`main` e pode ser acionado manualmente ou por `workflow_call`. O check final tem o
nome estável **Quality Gate** e só passa se todos os jobs anteriores passarem.

| Verificação | Escopo |
|---|---|
| actionlint 1.7.12 | Sintaxe dos workflows, com download verificado por SHA-256 |
| ShellCheck | Scripts de `ci/` e `deploy/` |
| `npm test` | Testes do jogo (`tests/`), das regras de release e do script do servidor (`ci/tests/`) |

Para torná-lo obrigatório, adicione **Quality Gate** como status check exigido na
proteção da branch `main` (Settings → Branches/Rules).

## Releases automáticas

O workflow `.github/workflows/release.yml` roda a cada push na `main`. A versão
publicada vem do campo `version` do `package.json`:

1. **Decidir versão** (`ci/release.js`): compara a versão com as Releases já
   publicadas. Versão já publicada → nada acontece. Versão nova → segue.
   Versão inválida ou menor que uma já publicada → o workflow falha.
2. **Validar commit da versão**: reutiliza o Quality Gate no mesmo commit.
3. **Empacotar** (`ci/bundle.sh`): gera `voxterra.tar.gz` somente com os arquivos
   servidos (`index.html`, `game.js`, `style.css`, `styles/`, `src/`, `LICENSE` e
   `VERSION`), a partir do que está commitado. O pacote é reprodutível.
   Também gera `VERSION` e `SHA256SUMS`.
4. **Publicar** (`ci/publish.sh`): confere os hashes, cria a tag `vX.Y.Z` no
   commit e publica a Release como *latest*, com notas geradas pelo GitHub.

Apenas o job de publicação tem `contents: write`; os demais são somente leitura.
Nenhum segredo é necessário: tudo usa o `GITHUB_TOKEN` do job.

### Lançar uma versão

1. Na branch da mudança, ajuste `version` no `package.json` conforme SemVer
   (PATCH para correção, MINOR para feature, MAJOR para quebra de compatibilidade).
   Mudanças só de CI/documentação não precisam de nova versão.
2. Faça o merge na `main` e envie (`git push origin main`).
3. Em ~1 minuto a Release aparece no GitHub; em até ~5 minutos o servidor a ativa.

Não crie tags de versão à mão: o workflow as cria. Uma tag existente em outro
commit impede a publicação. Se a execução falhar, use *Re-run* — um rascunho
deixado por envio interrompido é refeito, e uma Release já publicada nunca tem
seus arquivos substituídos.

## Deploy

O servidor busca a última Release sozinho; veja [deploy/README.md](../deploy/README.md).

## Execução local

```bash
npm test
shellcheck ci/*.sh deploy/*.sh
bash ci/bundle.sh 1.0.0 /tmp/voxterra-dist
RUNNER_TEMP=/tmp/voxterra-actionlint bash ci/actionlint.sh
```

Os testes do servidor usam URLs `file://` e pastas temporárias; não acessam o
GitHub nem alteram `/opt`.
