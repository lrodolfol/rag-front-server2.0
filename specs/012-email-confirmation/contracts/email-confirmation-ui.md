# Contract: Rota e UI da Confirmação de E-mail

## 1. Rotas (`app.routes.ts`, `AppPaths`)

| `AppPaths` | Caminho | Guard | Comportamento |
|---|---|---|---|
| `emailConfirmation` | `:clientIdentificationHash/confirmation-register/:keyHash` | nenhum (público, FR-001) | carrega `EmailConfirmationPage` (lazy) |
| `incompleteEmailConfirmation` | `:clientIdentificationHash/confirmation-register` | nenhum | mesma página; sem `keyHash` → "link inválido", sem chamada (FR-003) |

- `title`: `Confirmar e-mail — AchaLocal` (constante `EMAIL_CONFIRMATION_PAGE_TITLE`), fixo e sem
  dados do link.
- Sem `guestGuard`: o cliente logado também pode confirmar (edge case da spec).
- Rotas existentes continuam iguais.

## 2. Saídas de navegação

| Ação | Destino | Opções |
|---|---|---|
| 3 s após `confirmed` | `/login` | `replaceUrl: true` (FR-007) |
| botão "ir para o login" | `/login` | `replaceUrl: true` |
| link "voltar para o início" | `/` | `routerLink` com `replaceUrl: true` (FR-013) |
| item "início" do `SiteHeader` | `/` | padrão do header |

Cliente logado em `/login`: o `guestGuard` leva a `/dashboard`, e a substituição no histórico é
mantida (research R-05).

## 3. Estados da tela

Layout: `SiteHeader` (`início`), `<main>` com fundo `--app-color-surface` e bloco central de até
420 px com padding de 16 px. Mesmo layout de `register-page`.

| Status | Conteúdo | Ações | Acessibilidade |
|---|---|---|---|
| `confirming` | `mat-progress-spinner` (indeterminado, 40 px) + texto visível "Confirmando seu e-mail…" | nenhuma | `role="status"` |
| `confirmed` | ícone `check` + título "E-mail confirmado" + `message` + aviso "Você será levado ao login em instantes." | `mat-flat-button` "Ir para o login" (ícone `login`) | `role="status"` |
| `already-confirmed` | ícone `mail` + título "E-mail já confirmado" + `message` | "Ir para o login" (flat) + "Voltar para o início" (link) | `role="status"` |
| `invalid-link` | ícone `mail` + título "Link inválido" + `message` | "Ir para o login" (stroked) + "Voltar para o início" (link) | `role="alert"` |
| `unavailable` | ícone `mail` + título "Serviço indisponível" + texto fixo | "Tentar novamente" (flat; substituído pelo spinner durante a tentativa) + "Voltar para o início" (link) | `role="alert"` |

Regras:
- Textos pt-BR centralizados em `email-confirmation-content.ts`. O template não tem lógica além de
  `@switch (store.status())`.
- Cores só via tokens existentes (`--app-color-primary`, `--app-color-on-surface-variant`,
  `--app-color-error-text` no ícone de falha), sem hexadecimais no SCSS.
- Sem novos ícones SVG: `check`, `mail`, `login` e `home` já estão em `APP_ICON_NAMES`.
- Responsivo: o bloco ocupa 100% da largura abaixo de 420 px e os botões quebram em coluna em telas
  estreitas.
- Toda tela de falha tem saída (FR-012, SC-003).
- Nenhum dado do link aparece no DOM, no título ou no console (FR-013).
