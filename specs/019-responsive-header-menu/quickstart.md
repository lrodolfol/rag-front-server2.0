# Quickstart: validar o menu responsivo do cabeçalho

## Pré-requisitos

- `npm install` feito; Node compatível com Angular 22.
- Para as páginas logadas: rag-auth-api local (`localhost:5170`) e uma conta confirmada, ou validar
  só pelos testes de componente.

## Testes automatizados

```bash
npm test
```

Esperado (todos verdes), cobrindo:
- `navigation-item-split.spec.ts`: separação fixo × recolhido preserva ordem e todos os itens.
- `site-header.spec.ts`: desktop sem gatilho e com todos os links/ações; celular com marca + fixos +
  gatilho; abrir menu via `MatMenuHarness` lista os itens com ícone/texto e destinos corretos; ação
  emite `actionSelected`; sem itens a recolher → sem gatilho; alternar para desktop com menu aberto
  fecha o menu.
- Specs das páginas logadas: "Sair" aciona `AuthRedirectService.signOut()`.

```bash
npm run build
```

Sem erros de compilação (TS estrito).

## Verificação manual (`npm start`, DevTools → modo dispositivo)

Referência: [contracts/site-header-ui.md](./contracts/site-header-ui.md).

1. **360 px, `/`**: uma linha com "AchaLocal", "login" e ícone de menu, sem sobreposição
   (comparar com `.mine/menu-responsivo/menu.png`).
2. Tocar no ícone → "testar chatbot" e "registrar", um por linha; tocar "registrar" → `/register`,
   menu fechado.
3. Reabrir; tocar fora → fecha sem navegar. Reabrir; Esc → fecha, foco no ícone.
4. Tocar "login" na barra → `/login` em 1 toque.
5. **320 px**: mesma linha cabe sem quebra (SC-001).
6. **Teclado**: Tab até o ícone, Enter abre, setas percorrem, Enter navega (SC-005).
7. **1280 px**: links lado a lado como antes, sem ícone (SC-003). Com o menu aberto em 360 px,
   alargar para > 600 px → menu some, links lado a lado.
8. Logado em `/dashboard` a 360 px: menu com "Testar Chatbot", "Meus negócios", "Sair"; "Sair"
   encerra a sessão como hoje.
9. `/login`, `/register`, `/chatbot` e confirmação de e-mail a 360 px: sem sobreposição; links
   acessíveis pelo menu.
