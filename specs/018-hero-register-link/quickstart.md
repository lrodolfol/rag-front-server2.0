# Quickstart: validar o botão "cadastrar meu negócio"

## Pré-requisitos

- Dependências instaladas (`npm ci`).

## Testes automatizados

```bash
npm test
```

Esperado:
- `hero-section.spec.ts`: o link "cadastrar meu negócio" tem `href` `/register`, continua
  `mat-flat-button` com ícone `add_business`; "testar o chat online" continua em `/chatbot`.
- `app.routes.spec.ts` passa sem alteração (cobre `/register` com/sem sessão e `/cadastrar-negocio`).

## Validação manual

```bash
npm start   # http://localhost:4200
```

1. **Sem sessão** (aba anônima ou `sessionStorage` limpo): abrir `/`, clicar em "cadastrar meu
   negócio" → URL `/register`, tela de cadastro de conta. Clicar em "voltar" → retorna a `/`.
2. **Nova aba**: botão do meio / Ctrl+clique no botão → abre `/register`.
3. **Com sessão** (fazer login antes): voltar a `/`, clicar no botão → URL `/dashboard`.
4. **Regressão**: em `/chatbot`, clicar em "cadastrar" do menu → sem sessão vai a `/login`; com
   sessão vai a `/dashboard/new` (comportamento inalterado).
5. **Visual**: botão com o mesmo texto, ícone e posição de antes em desktop e smartphone.

Contrato completo: [contracts/hero-navigation.md](./contracts/hero-navigation.md).
