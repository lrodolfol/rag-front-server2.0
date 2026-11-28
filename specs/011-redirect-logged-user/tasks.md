---

description: "Task list for feature 011 — Redirecionar Cliente Já Logado (/login e /register)"
---

# Tasks: Redirecionar Cliente Já Logado (/login e /register)

**Input**: Design documents from `/specs/011-redirect-logged-user/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/routes.md, quickstart.md

**Tests**: INCLUÍDOS — exigidos pela constitution (Princípio VI: toda regra de acesso tem teste
unitário; fluxo crítico login ↔ dashboard tem teste de integração) e listados no plan/research R-05.

**Organization**: Tasks agrupadas por user story. US1 e US2 são ambas P1; US1 entrega o guard e o
redirect, US2 confirma (e trava por teste) que quem não tem sessão segue normalmente.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Pode rodar em paralelo (arquivos diferentes, sem dependência de tarefa incompleta)
- **[Story]**: User story da tarefa (US1, US2)

## Path Conventions

SPA Angular única: código em `src/app/`, specs `*.spec.ts` ao lado do arquivo testado.
Arquivos tocados: `src/app/core/auth/guest.guard.ts` (novo), `src/app/core/auth/guest.guard.spec.ts`
(novo), `src/app/app.routes.ts`, `src/app/app.routes.spec.ts`. Nenhum componente, `AppPaths`, texto,
token ou dependência novos.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Garantir uma base verde antes de mexer nas rotas

- [X] T001 Rodar `npm test` na raiz do repositório e confirmar que a suíte atual (incluindo `src/app/app.routes.spec.ts` e `src/app/core/auth/auth.guard.spec.ts`) está verde e sem saída no console; registrar qualquer falha pré-existente antes de prosseguir

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Esqueleto do spec do guard, compartilhado pelos testes de US1 e US2

**⚠️ CRITICAL**: As tarefas de teste de US1 e US2 em `guest.guard.spec.ts` dependem deste esqueleto

- [X] T002 Criar `src/app/core/auth/guest.guard.spec.ts` espelhando a estrutura de `src/app/core/auth/auth.guard.spec.ts`: `describe('guestGuard', ...)`, stubs `@Component` `GuestOnlyStub` (template `<p>login</p>`, com contador de instâncias `guestOnlyInstances` incrementado no construtor) e `DashboardStub` (template `<p>dashboard</p>`); `provideRouter([{ path: 'dashboard', component: DashboardStub }, { path: 'login', component: GuestOnlyStub, canActivate: [guestGuard] }])`, `provideHttpClient()`, `provideHttpClientTesting()`; constante `VALID_SESSION` (`accessToken: 'eyJhbGciOi.token.assinatura'`, `tokenType: 'Bearer'`, `expiresAt: '2999-01-01T00:00:00Z'`, `clientId: 42`); `beforeEach` com `sessionStorage.clear()`, zerar contador, spies em `console.error/warn/log` e `RouterTestingHarness.create()`; `afterEach` verificando que nenhum spy foi chamado, `httpTesting.verify()` e `sessionStorage.clear()`; helper `open()` que navega para `/login` e retorna `TestBed.inject(Router).url`. Importar `guestGuard` de `./guest.guard` (o arquivo será criado em T005; o spec não compila até lá — esperado)

**Checkpoint**: Esqueleto pronto — testes das stories podem ser escritos

---

## Phase 3: User Story 1 - Cliente logado é levado à área do cliente (Priority: P1) 🎯 MVP

**Goal**: Com sessão ativa, abrir `/login` ou `/register` leva direto a `/dashboard`, sem criar a
página e sem deixar a página no histórico (FR-001, FR-002, FR-003, FR-005, FR-006).

**Independent Test**: Com sessão válida no `sessionStorage`, navegar para `/login` e `/register`;
URL final `/dashboard`, `app-dashboard-page` renderizada, `app-login-page`/`app-register-page`
ausentes; "voltar" retorna à página anterior ao `/login`, não ao formulário.

### Tests for User Story 1 ⚠️

> **NOTE: Escrever estes testes PRIMEIRO e confirmar que FALHAM antes da implementação**

- [X] T003 [US1] Em `src/app/core/auth/guest.guard.spec.ts`, adicionar o teste `it('should redirect to /dashboard with a valid session and never create the page', ...)`: gravar `JSON.stringify(VALID_SESSION)` em `sessionStorage` sob `AUTH_SESSION_STORAGE_KEY` (de `./auth-session.service`), chamar `open()`, esperar URL `/dashboard`, `guestOnlyInstances === 0` e a sessão ainda presente no storage
- [X] T004 [P] [US1] Em `src/app/app.routes.spec.ts`, adicionar `describe('guest-only routes (/login, /register) with a valid session', ...)` com: (a) laço sobre `['/login', 'app-login-page']` e `['/register', 'app-register-page']` gerando `it('should send <path> to /dashboard with a valid session (FR-001–003)')` — `saveValidSession()`, `harness.navigateByUrl(path)`, esperar `currentUrl() === '/dashboard'`, `routeTag() === 'app-dashboard-page'` e `querySelector(<tag>)` nulo em `harness.fixture.nativeElement`; (b) `it('should not reopen the form with the back button after the redirect (FR-006)')` — `TestBed.inject(Router).setUpLocationChangeListener()`, navegar para `/chatbot`, `saveValidSession()`, navegar para `/login` (→ `/dashboard`), `(TestBed.inject(Location) as SpyLocation).back()`, aguardar com o mesmo padrão `settleNavigation()` do describe "critical flow" (`setTimeout` + `harness.fixture.whenStable()`), esperar `currentUrl() === '/chatbot'` e nenhum `app-login-page` no DOM

### Implementation for User Story 1

- [X] T005 [US1] Criar `src/app/core/auth/guest.guard.ts` exportando `export const guestGuard: CanActivateFn`, síncrono, sem HTTP e sem `console`, espelho de `src/app/core/auth/auth.guard.ts`: `inject(AuthSessionService).read() === null` → `true`; caso contrário retornar `new RedirectCommand(router.parseUrl(toRouterLink(AppPaths.dashboard)), { replaceUrl: true })` com `router = inject(Router)` (`RedirectCommand`, `CanActivateFn`, `Router` de `@angular/router`; `AppPaths`, `toRouterLink` de `../routing/app-paths`). JSDoc curto em português citando `contracts/routes.md` e que o critério é o mesmo do `authGuard` (FR-005, sem laço). Sem `any`. Depois disso T003 deve passar. **Revisado na implementação**: `UrlTree` via `router.createUrlTree` sem `replaceUrl` (research R-03) — `replaceUrl` apagava a página anterior do histórico
- [X] T006 [US1] Em `src/app/app.routes.ts`, importar `guestGuard` de `./core/auth/guest.guard` e adicionar `canActivate: [guestGuard]` às rotas `AppPaths.register` e `AppPaths.login` (manter `title`, `loadComponent` e caminhos inalterados; nenhuma outra rota muda — FR-007). Depois disso T004 deve passar

**Checkpoint**: US1 funcional — cliente logado nunca vê login/cadastro

---

## Phase 4: User Story 2 - Visitante sem sessão segue normalmente (Priority: P1)

**Goal**: Sem sessão, ou com sessão expirada/malformada, `/login` e `/register` abrem como hoje; a
sessão inválida é removida e não há laço com `/dashboard` (FR-004, FR-005, FR-007, SC-002, SC-003).

**Independent Test**: Com `sessionStorage` vazio, com sessão de `expiresAt` passado e com JSON
inválido, navegar para `/login` e `/register`: página exibida, URL inalterada, chave
`AUTH_SESSION_STORAGE_KEY` ausente ao final.

### Tests for User Story 2 ⚠️

- [X] T007 [US2] Em `src/app/core/auth/guest.guard.spec.ts`, adicionar três testes espelhando os de `auth.guard.spec.ts`: `it('should activate the route without a session')` (URL `/login`, `guestOnlyInstances === 1`); `it('should activate the route and drop an expired session')` (gravar sessão com `expiresAt: '2000-01-01T00:00:00Z'`, esperar URL `/login`, instância criada e `sessionStorage.getItem(AUTH_SESSION_STORAGE_KEY)` nulo); `it('should activate the route and drop a malformed session')` (gravar `'{não é json'`, mesmas expectativas)
- [X] T008 [P] [US2] Em `src/app/app.routes.spec.ts`, adicionar `describe('guest-only routes (/login, /register) without an active session', ...)` reaproveitando a lista `deniedSessions` (sem sessão / expirada / malformada — extrair para o escopo do `describe('app routes')` se necessário, sem alterar os testes existentes): para cada sessão × `['/login', 'app-login-page']`, `['/register', 'app-register-page']`, `it('should open <path> <label> (FR-004)')` esperando `currentUrl() === path`, `routeTag() === tag` e chave de sessão ausente no storage; mais `it('should not loop between /login and /dashboard with an expired session (SC-003)')` — gravar sessão expirada, navegar para `/dashboard` (→ `/login`), esperar `currentUrl() === '/login'` e `routeTag() === 'app-login-page'`
- [X] T009 [US2] Confirmar que os testes existentes em `src/app/app.routes.spec.ts` que abrem `/login` e `/register` sem sessão (lazy load, links "registrar"/"login" da landing, "início") e o fluxo "critical flow: login → dashboard → sign out" continuam verdes sem alteração; se algum falhar, corrigir a causa no guard/rotas, não o teste

### Implementation for User Story 2

- [X] T010 [US2] Nenhum código novo esperado (o ramo `read() === null → true` foi entregue em T005). Rodar `npm test` e, se algum teste de T007/T008 falhar, ajustar apenas `src/app/core/auth/guest.guard.ts` para que sessão inexistente/expirada/malformada libere a rota

**Checkpoint**: US1 e US2 verdes — estados complementares com o `authGuard`, sem laço

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Validação final e conformidade

- [X] T011 Rodar `npm test` completo e confirmar suíte verde e zero saída no console (Constraints do plan.md)
- [X] T012 [P] Rodar o Prettier sobre `src/app/core/auth/guest.guard.ts`, `src/app/core/auth/guest.guard.spec.ts`, `src/app/app.routes.ts` e `src/app/app.routes.spec.ts` (`npx prettier --write <arquivos>`) e `npm run build` (ou `ng build`) sem erros de tipo
- [ ] T013 Executar a validação manual de `specs/011-redirect-logged-user/quickstart.md` (passos 1–7, incluindo "voltar", "Sair", sessão expirada via DevTools e `/` e `/chatbot` inalterados)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: sem dependências
- **Foundational (Phase 2)**: depende de T001 — bloqueia T003 e T007 (mesmo arquivo de spec)
- **US1 (Phase 3)**: depende de T002. Ordem: T003, T004 (testes, falhando) → T005 → T006
- **US2 (Phase 4)**: depende de T002 para T007; T008 independe do guard para ser escrito, mas só fica verde com T005+T006 (a maioria dos casos já passa hoje — trava de regressão). T009/T010 após T006
- **Polish (Phase 5)**: depois de US1 e US2

### User Story Dependencies

- **US1**: independente; entrega o guard e a ligação nas rotas
- **US2**: os testes podem ser escritos em paralelo com US1, mas a validação completa (T009, T010) usa o guard de T005/T006

### Within Each User Story

- Testes escritos e falhando antes da implementação
- Guard (T005) antes da ligação nas rotas (T006)
- `guest.guard.spec.ts` e `app.routes.spec.ts` são arquivos diferentes ⇒ tarefas nesses dois arquivos podem rodar em paralelo; tarefas no mesmo arquivo são sequenciais

### Parallel Opportunities

- T003 ∥ T004 (spec do guard vs. spec de rotas)
- T007 ∥ T008 (idem)
- T012 ∥ T013

---

## Parallel Example: User Story 1

```bash
# Escrever os testes de US1 juntos (arquivos diferentes):
Task: "T003 teste de redirect com sessão válida em src/app/core/auth/guest.guard.spec.ts"
Task: "T004 testes de /login e /register → /dashboard e de 'voltar' em src/app/app.routes.spec.ts"
```

## Parallel Example: User Story 2

```bash
Task: "T007 testes sem sessão / expirada / malformada em src/app/core/auth/guest.guard.spec.ts"
Task: "T008 testes de rota sem sessão ativa e ausência de laço em src/app/app.routes.spec.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1)

1. T001 (base verde) → T002 (esqueleto do spec)
2. T003–T006 → redirect funcionando
3. **STOP and VALIDATE**: passos 2–4 do quickstart

### Incremental Delivery

1. Setup + Foundational
2. US1 → cliente logado vai a `/dashboard` (MVP)
3. US2 → cobertura de "sem sessão / expirada / malformada" e ausência de laço
4. Polish → suíte completa, Prettier, build, quickstart manual

---

## Notes

- Nenhuma dependência nova (Princípio VII); nenhum texto exibido novo
- Guard em `core/auth/`, ao lado do `authGuard` (Princípio II); nomes em inglês
- Commitar após cada fase ou grupo lógico
