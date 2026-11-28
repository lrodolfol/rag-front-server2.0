# Data Model: Redirecionar Cliente Já Logado

Esta feature **não cria nem altera entidades**. Ela apenas lê a sessão existente.

## AuthSession (existente — feature 005, `src/app/core/auth/auth-session.ts`)

| Campo | Tipo | Uso nesta feature |
|-------|------|-------------------|
| `accessToken` | `string` | — |
| `tokenType` | `string` | — |
| `expiresAt` | `string` (ISO 8601) | Sessão é "ativa" só se `Date.parse(expiresAt) > Date.now()` |
| `clientId` | `number` | — |

Acesso exclusivo via `AuthSessionService.read()`: retorna a sessão válida e não expirada ou `null`
(descartando do `sessionStorage` a sessão inválida/expirada).

## Estado derivado: situação de acesso

| Sessão (`read()`) | `/login`, `/register` (`guestGuard`) | `/dashboard*` (`authGuard`) |
|-------------------|--------------------------------------|-----------------------------|
| válida | → `/dashboard` | libera |
| `null` (inexistente, expirada, malformada) | libera | → `/login` |

As colunas são complementares para todo estado de sessão, o que garante a ausência de laço
(FR-005, SC-003).
