# Implementation Plan: Redirecionar Cliente Já Logado (/login e /register)

**Branch**: `feat/delete-update-business` (feature dir `011-redirect-logged-user`) | **Date**: 2026-11-28 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/011-redirect-logged-user/spec.md`

## Summary

Criar um `guestGuard` (`CanActivateFn`) em `core/auth/`, espelho do `authGuard`: com
`AuthSessionService.read() !== null` retorna um `UrlTree` para `/dashboard` (sem `replaceUrl`,
research R-03); sem sessão ativa libera a rota. Aplicá-lo via `canActivate` às rotas existentes
`/login` e `/register`. Mesmo critério de sessão dos dois guards ⇒ estados complementares, sem laço.
Síncrono, sem HTTP, sem estado de carregamento. **Nenhuma dependência nova.**

## Technical Context

**Language/Version**: TypeScript ~6.0 (`strict: true`)

**Primary Dependencies**: Angular 22.2 (`@angular/router`: `CanActivateFn`,
`Router.createUrlTree`). **Nenhuma dependência nova.**

**Storage**: nenhum novo. Leitura da sessão existente em `sessionStorage` via `AuthSessionService`
(feature 005).

**Testing**: Vitest + jsdom via `ng test`; `RouterTestingHarness` (guard e `app.routes.spec.ts`)

**Target Platform**: Navegadores evergreen; desktop, tablet e smartphone

**Project Type**: Web SPA Angular (projeto único)

**Performance Goals**: redirecionamento imediato — guard síncrono, executado antes do lazy load da
página (SC-004)

**Constraints**: zero saída no console; nenhum laço de redirecionamento (SC-003); "voltar" não
reabre o formulário (FR-006); rotas públicas restantes inalteradas (FR-007)

**Scale/Scope**: 1 guard novo + spec; 2 rotas recebem `canActivate`; 0 componentes, 0 rotas, 0
`AppPaths`, 0 textos e 0 tokens novos

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio | Status | Como o plano atende |
|-----------|--------|---------------------|
| I. Angular moderno / TS estrito | PASS | `CanActivateFn` funcional com `inject()`; sem `any`; nada de NgModule. |
| II. Responsabilidade única / por feature | PASS | Regra de acesso num arquivo próprio em `core/auth/`, junto do `authGuard`; páginas de login/cadastro não mudam. Nome em inglês (`guestGuard`). |
| III. HTTP tipado | PASS (N/A) | Nenhuma chamada HTTP. |
| IV. Segurança (NÃO NEGOCIÁVEL) | PASS | Controle de acesso feito por Route Guard; reusa `AuthSessionService.read()` (descarta sessão expirada/inválida); nenhum dado novo armazenado; rotas autenticadas mantêm `authGuard`. |
| V. UX e identidade visual | PASS | Sem UI nova; redirect sem tela intermediária. Nenhum texto/cor novo. |
| VI. Testes | PASS | `guest.guard.spec.ts` (sem sessão, expirada, malformada, válida, console limpo) + casos em `app.routes.spec.ts` (redirect, histórico, ausência de laço). |
| VII. Dependências mínimas | PASS | Zero dependências; dois guards de uma linha em vez de uma fábrica genérica (research R-01). |
| SDD | PASS | Spec sem ambiguidades abertas; `/registrar` → `/register` registrado na spec; decisões de mecanismo em research. |

**Re-check pós-design (Phase 1)**: PASS — o contrato só adiciona `canActivate` a duas rotas
públicas existentes; nenhuma dependência, armazenamento, texto ou token novo.

## Project Structure

### Documentation (this feature)

```text
specs/011-redirect-logged-user/
├── plan.md              # Este arquivo
├── research.md          # Phase 0
├── data-model.md        # Phase 1 (sem entidades novas; tabela de estados)
├── quickstart.md        # Phase 1
├── contracts/
│   └── routes.md        # guestGuard + /login e /register
├── checklists/requirements.md
└── tasks.md             # Phase 2 (/speckit-tasks — NÃO criado aqui)
```

### Source Code (repository root)

```text
src/app/
├── app.routes.ts / app.routes.spec.ts   # login e register: + canActivate: [guestGuard]; novos casos de rota
└── core/auth/
    ├── guest.guard.ts                   # NOVO — sessão ativa → UrlTree('/dashboard')
    └── guest.guard.spec.ts              # NOVO — espelha auth.guard.spec.ts
```

**Structure Decision**: SPA Angular única. O guard fica em `src/app/core/auth/` ao lado de
`auth.guard.ts` e `auth-session.service.ts`, que ele reutiliza; nenhuma pasta de feature é tocada.

## Complexity Tracking

Sem violações da constitution — seção não aplicável.
