---
description: "Task list for feature 018 - Botão 'cadastrar meu negócio' leva ao cadastro de conta"
---

# Tasks: Botão "cadastrar meu negócio" leva ao cadastro de conta

**Input**: Design documents from `/specs/018-hero-register-link/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/hero-navigation.md, quickstart.md

**Tests**: Solicitados pela spec (FR-006) — ajustar o teste do componente hero. O comportamento de
`/register` com/sem sessão e de `/cadastrar-negocio` já está coberto em `src/app/app.routes.spec.ts`
(research R-04); não criar testes duplicados.

**Organization**: Tasks agrupadas por user story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Pode rodar em paralelo (arquivos diferentes, sem dependência pendente)
- **[Story]**: User story da task (US1, US2)

---

## Phase 1: Setup

**Purpose**: Nenhuma — projeto, dependências e rota `/register` já existem. Nenhuma dependência nova (Princípio VII).

---

## Phase 2: Foundational

**Purpose**: Nenhuma — `AppPaths.register` (`src/app/core/routing/app-paths.ts`) e o `guestGuard` já existem e não mudam.

---

## Phase 3: User Story 1 - Visitante novo vai direto para o cadastro (Priority: P1) 🎯 MVP

**Goal**: O botão "cadastrar meu negócio" da seção hero leva o visitante sem sessão a `/register`, sem passar por `/login`.

**Independent Test**: Sem sessão, abrir `/`, clicar em "cadastrar meu negócio" → URL `/register`, tela de cadastro de conta.

### Tests for User Story 1

- [X] T001 [US1] Em `src/app/features/landing/hero-section/hero-section.spec.ts`, no teste `'should link the primary action to business registration'`: renomear para `'should link the primary action to account registration (FR-001)'` e trocar o `href` esperado de `'/cadastrar-negocio'` para `'/register'`; manter as asserções `hasAttribute('mat-flat-button')` e `mat-icon[svgIcon="add_business"]` (FR-004). Rodar `npm test -- hero-section` e confirmar que este teste FALHA antes da T002

### Implementation for User Story 1

- [X] T002 [US1] Em `src/app/features/landing/hero-section/hero-section.ts`, substituir `protected readonly registerBusinessLink = toRouterLink(AppPaths.registerBusiness);` por `protected readonly registerLink = toRouterLink(AppPaths.register);` (research R-02, R-03). Não alterar `chatbotLink`, imports nem o `AppPaths`
- [X] T003 [US1] Em `src/app/features/landing/hero-section/hero-section.html`, trocar `[routerLink]="registerBusinessLink"` por `[routerLink]="registerLink"` no `<a mat-flat-button>`; texto "cadastrar meu negócio", ícone `add_business` e demais atributos inalterados (FR-004)
- [X] T004 [US1] Rodar `npm test -- hero-section` e confirmar que todos os testes de `hero-section.spec.ts` passam (inclusive "testar o chat online" → `/chatbot`)

**Checkpoint**: User Story 1 funcional — visitante sem sessão chega a `/register` com 1 clique.

---

## Phase 4: User Story 2 - Usuário já logado não é bloqueado (Priority: P2)

**Goal**: Com sessão ativa, o clique no botão leva a `/dashboard` (regra existente do `guestGuard`), sem exibir o formulário de cadastro.

**Independent Test**: Com sessão ativa, clicar em "cadastrar meu negócio" em `/` → URL `/dashboard`.

### Implementation for User Story 2

- [X] T005 [US2] Sem alteração de código: confirmar em `src/app/app.routes.spec.ts` que o teste `should send /register to /dashboard with a valid session (FR-001–003)` continua existindo e passando (`npm test -- app.routes`); ele cobre FR-003 desta feature. Não modificar o arquivo

**Checkpoint**: User Stories 1 e 2 funcionam de forma independente.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Regressão e validação final.

- [X] T006 Confirmar, sem alterar, que `AppPaths.registerBusiness` continua sendo usado em `src/app/features/chatbot/chatbot-content.ts` e que os testes `should redirect /cadastrar-negocio to /dashboard/new` e `should send /cadastrar-negocio to /login without a session` em `src/app/app.routes.spec.ts` passam (FR-005); buscar `registerBusinessLink` em `src/` e garantir zero ocorrências
- [X] T007 Rodar a suíte completa `npm test` e `npm run build`; ambos devem passar sem erros nem warnings novos
- [ ] T008 Executar a validação manual de `specs/018-hero-register-link/quickstart.md` (passos 1–5: sem sessão, nova aba, com sessão, regressão do chatbot, visual desktop/smartphone)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup / Foundational**: vazias — começar direto pela Phase 3.
- **US1 (Phase 3)**: T001 → T002 → T003 → T004 (T002 e T003 devem ser feitas juntas: o template depende do nome da propriedade).
- **US2 (Phase 4)**: independente de US1 (apenas verificação de comportamento existente); pode rodar a qualquer momento.
- **Polish (Phase 5)**: após US1 e US2.

### User Story Dependencies

- **US1 (P1)**: nenhuma.
- **US2 (P2)**: nenhuma — depende só do `guestGuard` existente; o efeito ponta a ponta (clique no botão → `/dashboard`) exige US1 concluída.

### Parallel Opportunities

- T005 [US2] pode rodar em paralelo com toda a Phase 3 (arquivo diferente, só leitura/execução).
- Dentro de US1 não há paralelismo útil: T001–T003 tocam os 3 arquivos do mesmo componente em sequência.

---

## Parallel Example: User Story 1

```bash
# Em paralelo com a implementação de US1:
Task: "T005 [US2] Verificar teste de /register com sessão em src/app/app.routes.spec.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. T001 (teste falhando) → T002 + T003 (correção) → T004 (teste passando).
2. **PARAR e VALIDAR**: passo 1 do quickstart (sem sessão → `/register`).
3. Já entregável: resolve o problema relatado.

### Incremental Delivery

1. US1 → valida → entrega (MVP).
2. US2 → verificação do comportamento com sessão.
3. Polish → suíte completa, build e quickstart.

---

## Notes

- Total de arquivos alterados: 3 (`hero-section.ts`, `hero-section.html`, `hero-section.spec.ts`).
- Não alterar: `app.routes.ts`, `app-paths.ts`, guards, `chatbot-content.ts`, `app.routes.spec.ts`.
- O git está em `main` com mudanças não commitadas da feature 017 — não misturar no mesmo commit.
