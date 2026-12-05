---
description: Revisa as mudanças atuais contra as convenções do projeto e roda testes e lint
argument-hint: "[arquivo ou foco opcional]"
---

Revise as mudanças ainda não integradas à `main`: commits da branch, alterações não commitadas e arquivos novos não rastreados.

Foco pedido (se vazio, revise tudo): $ARGUMENTS

Verifique contra as convenções do `CLAUDE.md`:

- um arquivo por recurso em `routes/`, montado em `server.js`
- acesso a dados somente por `db/store.js`, sem estado nas rotas
- entrada validada na rota: `400` se inválida, `404` se o registro não existir
- erros no formato `{ "error": "mensagem" }`
- testes cobrindo o que mudou
- `docs/api.md` atualizado quando endpoints mudarem

Procure também bugs e segredos versionados.

Rode `npm test` e `npm run lint`.

Não altere nenhum arquivo. Responda com:
1. os problemas encontrados, do mais grave ao menos grave, com `arquivo:linha` e uma sugestão de correção
2. o resultado dos testes e do lint
3. um veredito: pronto para commit ou não

Se não houver mudanças, diga isso.
