# Quickstart: validar a saudação com o primeiro nome

## Pré-requisitos

- `npm install` feito em `rag-front-server2.0/`.
- Para validação manual: `rag-auth` rodando localmente (`dotnet run --project src/RagAuth.Api`,
  porta 5170) com PostgreSQL, e uma conta confirmada cujo nome seja conhecido (ex.: "Maria Silva").

## Testes automatizados

```bash
npm test
```

Esperado (todos verdes), cobrindo:

- `client-greeting.mapper.spec.ts`: tabela de [data-model.md](./data-model.md) (nome composto,
  espaços extras, acentos, palavra de 150 chars, vazio/ausente/não-texto/envelope inválido → `null`;
  `toGreeting` com e sem nome).
- `dashboard.store.spec.ts`: `clientFirstName` preenchido em sucesso com e sem negócio, `null` em
  erro/timeout, limpo ao recarregar, atualizado na verificação pós-exclusão.
- `dashboard-page.spec.ts`: `.greeting` ausente em carregando/erro; "Olá, Maria!" com/sem negócio;
  "Olá!" sem nome; aparece após retry bem-sucedido.

## Validação manual

1. `npm start` e abrir `http://localhost:4200/login`; entrar com a conta "Maria Silva".
2. Em `/dashboard`, ver "Olá, Maria!" acima de "Meus negócios" (com e sem negócio cadastrado).
3. DevTools → Network → throttling "Slow 3G" e recarregar: durante o spinner, nenhuma saudação.
4. Parar o `rag-auth` e recarregar: mensagem de erro, sem saudação; subir de novo e "Tentar
   novamente": saudação aparece.
5. Excluir o negócio: a saudação continua "Olá, Maria!".
6. Responsivo (DevTools, 320 px / 768 px / 1280 px): sem rolagem horizontal; testar um nome de uma
   palavra muito longa (conta de teste) e conferir quebra de linha.
7. DevTools → Application → Session Storage `achalocal.auth-session`: não contém o nome.
8. "Sair" e entrar com outra conta: a saudação mostra o primeiro nome da nova conta.

Contratos: [client-summary-api.md](./contracts/client-summary-api.md),
[dashboard-greeting-ui.md](./contracts/dashboard-greeting-ui.md).
