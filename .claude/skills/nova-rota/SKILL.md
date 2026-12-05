---
name: nova-rota
description: Use ao criar um novo endpoint, rota ou recurso na API Express deste projeto (adicionar ou estender arquivos em routes/). Não use para apenas explicar, revisar ou depurar rotas existentes.
---

# Criar uma rota

Use `routes/users.js` como modelo.

## Rota
1. Um arquivo por recurso em `routes/<recurso>.js`, exportando um `express.Router()`. Se o recurso já existe, estenda o arquivo dele.
2. Monte o router novo em `server.js` sob o caminho base (`app.use('/<recurso>', <recurso>Router)`).
3. Todo acesso a dados passa por `db/store.js`; a rota nunca guarda estado. Adicione lá os helpers que faltarem e inclua os dados novos em `seed()`, para que `reset()` os restaure.
4. Valide a entrada na rota: `400` se for inválida, `404` se o registro não existir.
5. Erros sempre em JSON: `{ "error": "mensagem" }`.
6. Criação bem-sucedida responde `201`.
7. Coloque um comentário curto acima de cada handler, como `// GET /users — list all users.`
8. O projeto usa Express 4 e CommonJS: em handlers `async`, capture os erros e repasse com `next(err)`.

## Testes
9. Crie ou estenda `tests/<recurso>.test.js` com `node:test`, `node:assert` e `supertest`, chamando `store.reset()` em `test.beforeEach`.
10. Cubra o caso de sucesso e cada resposta `400` e `404`.

## Verificação
11. Atualize `docs/api.md` com os endpoints novos.
12. Rode `npm test` e `npm run lint`.
