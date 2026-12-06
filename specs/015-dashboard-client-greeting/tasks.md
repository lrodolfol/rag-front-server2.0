---

description: "Task list for feature 015 — saudação com o primeiro nome do cliente no /dashboard"
---

# Tasks: Saudação com o primeiro nome do cliente (/dashboard)

**Input**: Design documents from `/specs/015-dashboard-client-greeting/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: incluídos — exigidos pela constitution (Princípio VI: regra de negócio com teste unitário,
componentes com testes dos principais comportamentos). Ferramenta: Vitest + jsdom (`npm test`).

**Organization**: tarefas agrupadas por user story para implementação e teste independentes.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: pode rodar em paralelo (arquivos diferentes, sem dependência pendente)
- **[Story]**: user story da tarefa (US1, US2)
- Caminhos relativos à raiz `rag-front-server2.0/`

## Convenções do projeto (valem para todas as tarefas)

- TypeScript `strict`, sem `any`; nomes de código em inglês, textos ao usuário em português.
- Textos da página ficam em `src/app/features/dashboard/dashboard-content.ts`.
- Validação defensiva com `isRecord` de `src/app/core/api/api-response-body.ts` (mesmo estilo de
  `src/app/core/business/business-response.mapper.ts`).
- Estilos só com tokens `var(--app-color-*)` — nenhum hexadecimal.
- **Não** alterar `src/app/core/business/business-load-result.ts` nem
  `src/app/core/business/business-response.mapper.ts` (usados também por
  `business-registration.store.ts`).

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: nada a inicializar — projeto, dependências e estrutura da feature `dashboard` já
existem. Nenhuma dependência nova (plan.md, Princípio VII).

- [X] T001 Rodar `npm test` na raiz `rag-front-server2.0/` e confirmar que a suíte atual está verde antes de qualquer mudança (linha de base)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: textos e mapper puro usados pelas duas user stories.

**⚠️ CRITICAL**: US1 e US2 dependem desta fase.

- [X] T002 [P] Em `src/app/features/dashboard/dashboard-content.ts`, acrescentar após `DASHBOARD_SUBHEADING`: `export const GREETING_FALLBACK = 'Olá!';` e `export function greetingWithName(firstName: string): string { return \`Olá, ${firstName}!\`; }` (formato exato "Olá, {primeiro nome}!" — FR-001/FR-005)
- [X] T003 [P] Atualizar o comentário de `BusinessOwnerClientDto` em `src/app/core/business/business-response-data.dto.ts`: trocar "Não é lido." por "Só `name` é lido (saudação da área do cliente, feature 015)." — sem mudar a forma do tipo
- [X] T004 Escrever os testes (devem falhar antes de T005) em `src/app/features/dashboard/services/client-greeting.mapper.spec.ts` para `toClientFirstName(response)`, montando envelopes `{ statusCode: 200, success: true, message: '…', data: { client: { id: 42, name }, business: null }, error: null }`, cobrindo a tabela de `data-model.md`: `"Maria Silva"` → `"Maria"`; `"  Ana   Paula Souza "` → `"Ana"`; `"João"` → `"João"`; `"Ângela D'Ávila"` → `"Ângela"` (grafia e caixa preservadas); palavra única de 150 caracteres (`'A'.repeat(150)`) → a palavra inteira; nome com tab/quebra de linha entre palavras → primeira palavra; `""`, `"   "`, `name` ausente, `null`, número → `null`; `client` ausente, `client: null`, `client` não-objeto → `null`; `data` não-objeto e `success: false` → `null`; corpo não-objeto → `null`. Para `toGreeting(firstName)`: `"Maria"` → `"Olá, Maria!"`; `null` → `"Olá!"` (usar `GREETING_FALLBACK`)
- [X] T005 Criar `src/app/features/dashboard/services/client-greeting.mapper.ts` com `export function toClientFirstName(response: ApiResponseDto<ClientBusinessResponseDataDto>): string | null` (tratar `response` como `unknown`; exigir `isRecord(body)`, `body['success'] !== false`, `isRecord(data)`, `isRecord(data['client'])`, `typeof name === 'string'`; retornar `name.trim().split(/\s+/)[0]` só se não vazio, senão `null`) e `export function toGreeting(firstName: string | null): string` (`firstName === null ? GREETING_FALLBACK : greetingWithName(firstName)`); JSDoc em português citando research R-02. Fazer T004 passar

**Checkpoint**: `npm test` verde com o mapper novo; nada visível mudou ainda.

---

## Phase 3: User Story 1 - Ver a saudação com o próprio nome ao abrir a área do cliente (Priority: P1) 🎯 MVP

**Goal**: com os dados carregados (com ou sem negócio), `/dashboard` mostra "Olá, {primeiro nome}!"
acima de "Meus negócios", e o nome acompanha recargas/verificação pós-exclusão.

**Independent Test**: login com conta "Maria Silva" → `/dashboard` mostra "Olá, Maria!" com e sem
negócio; após excluir o negócio continua "Olá, Maria!" (quickstart.md, passos 1, 2 e 5).

### Tests for User Story 1 ⚠️

> Escrever primeiro e confirmar que falham antes da implementação.

- [X] T006 [P] [US1] Em `src/app/features/dashboard/state/dashboard.store.spec.ts`, adicionar `describe('client first name', …)` com fixtures que incluam `client: { id: 42, name: 'Maria Silva' }` (sem alterar `FOUND_BODY`/`NO_BUSINESS_BODY` existentes): `clientFirstName()` começa `null`; vira `'Maria'` após 200 com negócio; vira `'Maria'` após 200 com `business: null`; após a exclusão (DELETE 200 + GET de verificação com `business: null` e o mesmo cliente) continua `'Maria'`
- [X] T007 [P] [US1] Em `src/app/features/dashboard/dashboard-page.spec.ts`, adicionar `describe('greeting', …)` usando os helpers `open()`/`respond()` existentes e fixtures com `client: { id: 42, name: 'Maria Silva' }`: `.greeting` com texto exato `"Olá, Maria!"` quando o negócio é encontrado e quando `business: null`; `.greeting` aparece antes do `<h1>` dentro de `.titles` e o `<h1>` continua "Meus negócios"; nome `"  Ana   Paula Souza "` → `"Olá, Ana!"`

### Implementation for User Story 1

- [X] T008 [US1] Em `src/app/features/dashboard/state/dashboard.store.ts`: adicionar `private readonly clientFirstNameState = signal<string | null>(null);` e `readonly clientFirstName = this.clientFirstNameState.asReadonly();`; criar o tipo interno `interface DashboardLoad { readonly load: BusinessLoadResult; readonly clientFirstName: string | null; }`; mudar `fetchBusiness` para `Observable<DashboardLoad>` com `map((response) => ({ load: toBusinessLoadResult(response), clientFirstName: toClientFirstName(response) }))` e `catchError` → `{ load: errorToBusinessLoadResult(error), clientFirstName: null }`; `apply(result: DashboardLoad)` grava `businessState`, `clientFirstNameState` e `statusState` (a partir de `result.load`); ajustar `DeletionOutcome` (`load: DashboardLoad`), `verifyDeletion` e `applyDeletionOutcome` (usar `outcome.load.load.kind` em `FEEDBACK_BY_VERIFICATION`, ou renomear para clareza); em `load()`, junto de `businessState.set(null)`, fazer `clientFirstNameState.set(null)`. Fazer T006 passar sem quebrar os testes existentes
- [X] T009 [US1] Em `src/app/features/dashboard/dashboard-page.ts`: importar `toGreeting` e adicionar `protected readonly greeting = computed(() => { const status = this.store.status(); return status === 'loaded' || status === 'empty' ? toGreeting(this.store.clientFirstName()) : null; });` (FR-003/FR-004; regra de visibilidade em `contracts/dashboard-greeting-ui.md`)
- [X] T010 [US1] Em `src/app/features/dashboard/dashboard-page.html`, dentro de `<div class="titles">` e antes do `<h1>`: `@if (greeting(); as greetingText) { <p class="greeting">{{ greetingText }}</p> }` — somente interpolação, nunca `innerHTML` (FR-006)
- [X] T011 [US1] Em `src/app/features/dashboard/dashboard-page.scss`, adicionar `.greeting { margin: 0 0 4px; font-size: 1.125rem; font-weight: 500; color: var(--app-color-primary); overflow-wrap: anywhere; }` — token já existente em `src/styles/_tokens.scss` (nenhum hexadecimal); confirmar que `.titles { min-width: 0; }` continua presente (FR-007/FR-010). Fazer T007 passar

**Checkpoint**: US1 funcional e testável isoladamente — MVP entregue.

---

## Phase 4: User Story 2 - Página continua utilizável quando o nome não está disponível (Priority: P2)

**Goal**: sem saudação durante carregamento e erro; "Olá!" quando o nome vier inválido; nunca
"Olá, !", "null" ou "undefined"; nome nunca vaza para outra conta nem para storage.

**Independent Test**: throttling lento, `rag-auth` parado + "Tentar novamente", resposta sem nome
(quickstart.md, passos 3, 4, 7 e 8).

### Tests for User Story 2 ⚠️

- [X] T012 [P] [US2] Em `src/app/features/dashboard/state/dashboard.store.spec.ts` (mesmo `describe('client first name')`): `clientFirstName()` fica `null` em HTTP 500, erro de rede e timeout de `DASHBOARD_TIMEOUT_MS`; após um carregamento com `'Maria'`, chamar `load()` de novo zera para `null` enquanto `status()` é `loading`; resposta 200 com `client` sem `name` → `status()` `loaded`/`empty` e `clientFirstName()` `null` (nome inválido não torna a resposta inválida)
- [X] T013 [P] [US2] Em `src/app/features/dashboard/dashboard-page.spec.ts` (mesmo `describe('greeting')`): sem `.greeting` enquanto a requisição está pendente (spinner visível); sem `.greeting` com a mensagem de erro (HTTP 500); após "Tentar novamente" com 200 e nome, `.greeting` = `"Olá, Maria!"`; fixtures atuais sem `name` (`FOUND_BODY`) → `.greeting` = `"Olá!"`; com `name: '   '` → `"Olá!"`; o texto da página nunca contém `"Olá, !"`, `"null"` nem `"undefined"`; `sessionStorage.getItem('achalocal.auth-session')` não contém `"Maria"` após o carregamento (FR-009)

### Implementation for User Story 2

- [X] T014 [US2] Rodar `npm test` e corrigir em `src/app/features/dashboard/state/dashboard.store.ts`, `src/app/features/dashboard/dashboard-page.ts` ou `src/app/features/dashboard/services/client-greeting.mapper.ts` qualquer caso de T012/T013 que não passe (o desenho de US1 já deve cobri-los; não acrescentar lógica além da necessária). Confirmar que nenhum código grava o nome em `sessionStorage`/`localStorage` ou chama `console.*` com ele (`grep -rn "clientFirstName\|client.name" src/app`)

**Checkpoint**: US1 e US2 funcionando e verdes.

---

## Phase 5: Polish & Cross-Cutting Concerns

- [X] T015 Rodar `npm test` e `npm run build` em `rag-front-server2.0/` — ambos sem erros nem warnings novos
- [X] T016 Rodar Prettier nos arquivos alterados (`npx prettier --write src/app/features/dashboard src/app/core/business/business-response-data.dto.ts`)
- [ ] T017 Validação manual conforme `specs/015-dashboard-client-greeting/quickstart.md` (passos 1–8), incluindo 320 px / 768 px / 1280 px sem rolagem horizontal com nome de uma palavra longa (SC-003)
- [X] T018 [P] Atualizar o mapeamento em `specs/006-client-dashboard/contracts/business-api.md` com uma nota apontando para `specs/015-dashboard-client-greeting/contracts/client-summary-api.md` (o 200 agora traz `data.client` + `data.business`, e `client.name` é lido)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (T001)** → **Foundational (T002–T005)** → **US1 (T006–T011)** → **US2 (T012–T014)** → **Polish (T015–T018)**
- US2 reaproveita o signal e o `computed` criados em US1 (só acrescenta testes e eventuais ajustes); não é independente na implementação, mas é independente na validação.

### Within phases

- T002 e T003 em paralelo; T004 depende de T002 (usa `GREETING_FALLBACK`); T005 depende de T004.
- T006 e T007 em paralelo (arquivos diferentes); T008 → T009 → T010 → T011 (T009 depende do signal de T008; T010 do `computed`; T011 fecha o visual).
- T012 e T013 em paralelo; T014 depois deles.
- T018 pode ser feito a qualquer momento após T005.

### Parallel Example: User Story 1

```text
T006 [US1] testes do store em dashboard.store.spec.ts
T007 [US1] testes da página em dashboard-page.spec.ts
```

### Parallel Example: User Story 2

```text
T012 [US2] testes do store (erro, timeout, reload, nome inválido)
T013 [US2] testes da página (carregando, erro, retry, "Olá!", sessionStorage)
```

---

## Implementation Strategy

### MVP First (User Story 1)

1. T001 (linha de base) → T002–T005 (textos + mapper).
2. T006–T011 → **parar e validar**: "Olá, Maria!" com e sem negócio.

### Incremental Delivery

1. MVP (US1) → validar → pode ir para revisão.
2. US2 → testes de robustez (carregando/erro/sem nome/privacidade) → validar.
3. Polish → build, Prettier, validação manual, nota no contrato da 006.

### Notes

- Uma requisição alimenta negócio e nome: zero chamadas novas (FR-002/SC-002).
- Fora do escopo: saudação no `SiteHeader`, saudação por horário, edição de nome.
