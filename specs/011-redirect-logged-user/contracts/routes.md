# Contract: Rotas `/login` e `/register` com `guestGuard`

## `guestGuard` (`src/app/core/auth/guest.guard.ts`)

- Tipo: `CanActivateFn`, síncrono, sem HTTP, sem saída no console.
- Entrada: nenhuma além do estado de `AuthSessionService.read()`.
- Saída:
  - `read() === null` → `true` (rota segue normalmente).
  - `read() !== null` → `UrlTree` para `/dashboard` (sem `replaceUrl`; ver research R-03).

## Tabela de rotas (`src/app/app.routes.ts`)

| Rota | Antes | Depois |
|------|-------|--------|
| `/login` | `loadComponent` LoginPage | + `canActivate: [guestGuard]` |
| `/register` | `loadComponent` RegisterPage | + `canActivate: [guestGuard]` |
| `/dashboard`, `/dashboard/new`, `/dashboard/edit` | `authGuard` | sem mudança |
| `/`, `/chatbot`, redirects legados | públicas | sem mudança (FR-007) |

Título, lazy loading e caminho (`AppPaths.login`, `AppPaths.register`) permanecem iguais. Nenhum
`AppPaths` novo.

## Comportamento observável

| Ação | Sessão | Resultado |
|------|--------|-----------|
| Abrir `/login` ou `/register` (URL, link, menu) | válida | URL final `/dashboard`; página de login/cadastro não é criada; "voltar" não reabre o formulário |
| Abrir `/login` ou `/register` | inexistente / expirada / malformada | página exibida como hoje; sessão inválida removida do storage |
| 401 numa chamada autenticada | (limpa antes de navegar) | `/login` abre normalmente — sem laço |
| "Sair" e depois abrir `/login` | (limpa) | `/login` abre normalmente |
