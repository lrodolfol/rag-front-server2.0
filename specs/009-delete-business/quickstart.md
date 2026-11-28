# Quickstart: validar a exclusão do negócio

## Pré-requisitos

- `npm install` feito; backend de autenticação/negócio em `http://localhost:5170` com CORS para
  `DELETE` + `Authorization` a partir de `http://localhost:4200` (ver
  [contracts/business-deletion-api.md](./contracts/business-deletion-api.md)).
- Um cliente cadastrado **com** negócio (cadastre em `/dashboard/new` se preciso).

## Testes automatizados

```bash
npm test                 # Vitest: serviço, mapper, store, diálogo, cartão, página, rotas
npm run lint:colors      # sem hex fora dos tokens
npm run lint:contrast
npm run build
```

Esperado: tudo verde, sem saída no console durante os testes.

## Validação manual (`npm start` → http://localhost:4200)

| # | Passos | Resultado esperado | Referência |
|---|--------|--------------------|-----------|
| 1 | Login → `/dashboard` → lixeira | URL continua `/dashboard`; diálogo "Remover o negócio "<nome>"?" com aviso, "Cancelar" focado | US1-1, FR-002/003 |
| 2 | No diálogo: "Cancelar"; repetir com Esc; repetir com clique fora | Diálogo fecha, cartão continua, aba Network sem `DELETE` | US2, SC-003 |
| 3 | Lixeira → "Remover" | Botões desabilitados + spinner; Esc/clique fora sem efeito; um único `DELETE .../{clientId}/business`, depois `GET` do mesmo endereço; estado vazio + "Novo negócio" + snackbar "Negócio removido com sucesso." (some em 5 s; "Fechar" dispensa antes) | US1-2/3, FR-006/007/008/018 |
| 4 | Recarregar `/dashboard` | Estado vazio continua | US1-4 |
| 5 | Com negócio, parar o backend → lixeira → "Remover" | Diálogo fecha; cartão continua; snackbar de falha | US3-1, FR-010 |
| 6 | DevTools → throttling/bloqueio para o `DELETE` não responder | Após 30 s: mesmo resultado do #5 | FR-010, SC-004 |
| 7 | Com diálogo aberto, apagar a sessão (`sessionStorage`) ou expirar o token → "Remover" | Ida a `/login`; nada excluído | US3-3, FR-013 |
| 8 | Excluir em outra aba; na primeira, lixeira → "Remover" (`DELETE` → 404) | Tratado como sucesso: estado vazio + snackbar de sucesso | FR-009 |
| 9 | Acessar `/excluir-negocio` | Redireciona para `/dashboard` | [contracts/routes.md](./contracts/routes.md) |
| 10 | Largura 320 px com nome de negócio muito longo | Diálogo cabe na tela, título quebra, sem rolagem horizontal | SC-006 |
| 11 | Só teclado: Tab até a lixeira, Enter, Tab entre botões, Esc | Diálogo operável; ao fechar, foco na lixeira (cancelou/falhou), em "Cadastrar agora" (excluído) ou em "Tentar novamente" (verificação falhou) | FR-016 |
| 12 | Console do navegador durante todos os passos | Nenhuma mensagem | FR-015 |

Os cenários "negócio ainda existe após o DELETE" (US3-2) e "consulta falha após o DELETE" (US3-4)
são cobertos pelos testes do `DashboardStore`/página com `HttpTestingController`.
