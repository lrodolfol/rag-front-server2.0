# Quickstart: validar a edição do negócio

## Pré-requisitos

- `npm install` feito; backend em `http://localhost:5170` com CORS para `PUT` + `Authorization` +
  `Content-Type` a partir de `http://localhost:4200` (ver
  [contracts/business-update-api.md](./contracts/business-update-api.md)).
- Um cliente cadastrado **com** negócio (cadastre em `/dashboard/new` se preciso) e outro **sem**.

## Testes automatizados

```bash
npm test                 # Vitest: serviço, mappers, regra de alteração, store, formulário, página, rotas + specs do cadastro migradas
npm run lint:colors      # sem hex fora dos tokens
npm run lint:contrast
npm run build
```

Esperado: tudo verde (inclusive as specs da feature 007 após a extração para `business-form/`), sem
saída no console durante os testes.

## Validação manual (`npm start` → http://localhost:4200)

| # | Passos | Resultado esperado | Referência |
|---|--------|--------------------|-----------|
| 1 | Login (com negócio) → `/dashboard` → "Editar" | URL `/dashboard/edit`; aba "Editar negócio — AchaLocal"; spinner e depois formulário com todos os campos atuais; telefone `(35) 99567-8901` | US1-1/2, FR-001/002/007/020 |
| 2 | Negócio com e-mail/telefone/descrição rápida vazios → abrir edição | Campos vazios, sem "null"/"undefined" | US1-3 |
| 3 | Sem mexer em nada | "Salvar alterações" desabilitado; aba Network sem `PUT` | FR-010, SC-007 |
| 4 | Adicionar só espaços no fim do nome; depois alterar e desfazer uma letra | Botão continua desabilitado | FR-009, US3-3 |
| 5 | Alterar o nome → "Salvar alterações" (duplo clique) | Spinner, formulário travado; um único `PUT .../{clientId}/business` com corpo completo (`descricao`/`detalhes`, telefone só dígitos); `/dashboard` com o nome novo + snackbar "Negócio atualizado com sucesso." (some em 5 s; "Fechar" dispensa) | US1-4/5, FR-013–015 |
| 6 | Voltar do navegador após #5; recarregar `/dashboard` | Não volta à edição; snackbar não reaparece | FR-015 |
| 7 | Apagar o nome, e-mail `maria@`, telefone `1199` → Salvar | Nada enviado; mensagens pt-BR; foco no nome | US2-1/2/3 |
| 8 | Apagar o e-mail (tinha valor) → Salvar | `PUT` com `"email": null` | edge case, FR-006 |
| 9 | Alterar algo → "← Voltar" → "Continuar editando"; de novo → "Descartar" | 1º: fica com as alterações; 2º: `/dashboard` sem `PUT` | US3-2, FR-012 |
| 10 | Sem alterar → "← Voltar" | `/dashboard` sem diálogo | US3-1 |
| 11 | Parar o backend → alterar → Salvar | "Não foi possível atualizar seu negócio agora…"; alterações mantidas; salvar de novo funciona | US5-1 |
| 12 | Forçar 400 (ex.: backend exigindo `descricao`, enviar descrição vazia) | "Verifique os dados informados e tente novamente."; nenhum campo destacado | US5-2 |
| 13 | Abrir edição; excluir o negócio em outra aba; salvar na primeira | Snackbar "Seu negócio não foi encontrado." + `/dashboard` (estado vazio) | US5-3, FR-017 |
| 14 | Throttling/bloqueio para o GET não responder | Após 30 s: mensagem de erro + "Tentar novamente"; tentar de novo recarrega | US4-4 |
| 15 | Login com cliente **sem** negócio → abrir `/dashboard/edit` pela URL | Vai para `/dashboard`, formulário nunca aparece | US4-2, FR-004 |
| 16 | Sem sessão (apagar `sessionStorage`) → `/dashboard/edit`; e com formulário aberto → apagar sessão → Salvar | `/login` nos dois casos | US4-1/5, FR-018 |
| 17 | Acessar `/editar-negocio` | Redireciona para `/dashboard/edit` | [contracts/routes.md](./contracts/routes.md) |
| 18 | Abrir `/dashboard/new` (cliente sem negócio) e repetir os passos de validação/descarte da feature 007 | Cadastro idêntico ao anterior (título do descarte "Descartar os dados preenchidos?") | regressão R-06 |
| 19 | Larguras 320 px e 1920 px, textos longos | Sem rolagem horizontal; barra "Salvar alterações" sempre visível | FR-011/021, SC-008 |
| 20 | Só teclado: Tab pelos campos, Enter em Salvar, diálogo com Esc | Tudo operável; foco visível | FR-024 |
| 21 | Console do navegador durante todos os passos | Nenhuma mensagem | FR-023 |
