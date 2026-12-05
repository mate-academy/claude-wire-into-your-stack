# Notas

## Servidor MCP
Conectei o DeepWiki em escopo de projeto (`.mcp.json`). Ele ajuda a consultar como o Express e o pacote `router` funcionam, sem precisar de chave. A regra em `permissions.allow` libera apenas três ferramentas de leitura: `read_wiki_structure`, `read_wiki_contents` e `ask_wiki_question`. Atenção: o projeto usa Express 4, e o wiki pode descrever o Express 5.

## Skill
`nova-rota` registra como criar um endpoint aqui: um arquivo por recurso em `routes/`, dados via `db/store.js`, respostas `400`/`404`, erros em `{ "error": "mensagem" }`, testes e documentação. A descrição diz para usar ao criar ou estender rotas, e para não usar ao apenas explicar, revisar ou depurar.

## Comando
`/revisar` revisa as mudanças em relação à `main` conforme o `CLAUDE.md`, roda testes e lint e dá um veredito, sem alterar arquivos. Aceita um foco opcional via `$ARGUMENTS`. Vale o atalho porque é a checagem a repetir antes de cada commit.

## Hook
Um hook `PostToolUse` (reage, não previne) com matcher `Edit|Write` roda o ESLint no arquivo `.js` editado (`.claude/hooks/lint.js`). Se houver erro ou aviso, a saída volta para o Claude corrigir. Requer `npm install`.

## Execução headless
Comparei a documentação com o código:

```
claude -p "Compare docs/api.md com as rotas em routes/ e server.js. Liste divergências de caminho, método, status e corpo. Não altere arquivos." --allowedTools "Read,Glob,Grep"
```

Pré-aprovei só leitura e busca, porque a tarefa não precisa editar nem executar nada. `--allowedTools` não remove as outras ferramentas, e regras já existentes nas configurações continuam valendo. Nesta execução, uma tentativa de requisição pelo shell foi recusada e nenhum arquivo mudou.

Resultado: caminhos, métodos e status de sucesso conferem. As divergências são erros em HTML (JSON malformado e rota inexistente) e validação fraca de tipos em `POST` e `PUT /users`. A análise foi só por leitura de código.
