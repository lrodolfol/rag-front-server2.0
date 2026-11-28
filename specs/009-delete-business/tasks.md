---

description: "Lista de tarefas — Exclusão do negócio pelo cliente (/dashboard)"
---

# Tasks: Exclusão do negócio pelo cliente (/dashboard)

**Input**: Documentos de design em `/specs/009-delete-business/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/ (`business-deletion-api.md`, `business-deletion-ui.md`, `routes.md`), quickstart.md

**Tests**: INCLUÍDOS — exigidos pela constitution (Princípio VI: regra de negócio com testes unitários,
HTTP com `HttpTestingController`, componentes com testes de interação, fluxo crítico com integração) e
listados no plano (Constitution Check, VI). Escrever os testes de cada etapa antes da implementação e
vê-los falhar.

**Organization**: Tarefas agrupadas por user story para implementação e teste independentes.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Pode rodar em paralelo (arquivos diferentes, sem dependência de tarefa incompleta)
- **[Story]**: User story da tarefa (US1, US2, US3)
- Caminhos relativos à raiz do repositório (SPA Angular, projeto único em `src/app/`)

## Convenções obrigatórias (valem para todas as tarefas)

- Standalone + `ChangeDetectionStrategy.OnPush`; Signals; `input()`/`output()`; sem `any` (respostas
  lidas como `unknown` e estreitadas com `isRecord`, como em `core/business/business-response.mapper.ts`).
- Zero `console.*` (FR-015); textos pt-BR somente via `src/app/features/dashboard/dashboard-content.ts`.
- Cores só por tokens (`--app-color-error-text`); nenhum hex em SCSS de componente (`npm run lint:colors`).
- Timeout de 30 s por requisição: `timeout(DASHBOARD_TIMEOUT_MS)` (já existe em `dashboard-content.ts`).
- Nenhuma dependência nova; nenhum ícone ou token de cor novo.
- Nomes de código em inglês; métodos com até ~20 linhas.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Garantir uma linha de base verde antes das mudanças.

- [X] T001 Rodar `npm test`, `npm run lint:colors`, `npm run lint:contrast` e `npm run build` na raiz e registrar que tudo passa antes de alterar código (nenhum arquivo alterado; se algo já falhar, anotar na descrição do PR como pré-existente)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Tipos, textos, chamada HTTP e mapper usados por todas as stories.

**⚠️ CRITICAL**: Nenhuma user story começa antes desta fase terminar.

- [X] T002 [P] Criar `src/app/features/dashboard/models/business-deletion-status.ts` exportando `export type BusinessDeletionStatus = 'idle' | 'confirming' | 'deleting';` (data-model.md: *inativa* = `idle`, *confirmando* = `confirming`, *em andamento* = `deleting`)
- [X] T003 [P] Criar `src/app/features/dashboard/models/business-deletion-result.ts` exportando `export type BusinessDeletionResult = 'deleted' | 'failed';` (401 nunca vira resultado — o interceptor redireciona e a stream completa vazia). Mapeamento para os estados da spec (Key Entities): *concluída* = resultado `'deleted'` + GET sem negócio; *com falha* = resultado `'failed'` ou GET com negócio/erro; ao término o status sempre volta a `idle`
- [X] T004 [P] Adicionar em `src/app/features/dashboard/dashboard-content.ts` as constantes de `contracts/business-deletion-ui.md`, mantendo `DELETE_ARIA_LABEL = 'Excluir negócio'`: `DELETE_DIALOG_TITLE = (name: string) => \`Remover o negócio "${name}"?\``, `DELETE_DIALOG_WARNING = 'Esta ação não pode ser desfeita.'`, `DELETE_DIALOG_CANCEL_LABEL = 'Cancelar'`, `DELETE_DIALOG_CONFIRM_LABEL = 'Remover'`, `DELETE_IN_PROGRESS_TEXT = 'Removendo negócio'`, `DELETE_SUCCESS_MESSAGE = 'Negócio removido com sucesso.'`, `DELETE_FAILURE_MESSAGE = 'Não foi possível remover o negócio agora. Tente novamente em instantes.'`, `SNACKBAR_CLOSE_LABEL = 'Fechar'` (constante local do dashboard; não importar da feature `business-registration`)
- [X] T005 [P] Escrever testes de `deleteClientBusiness` em `src/app/core/business/business-api.service.spec.ts` com `HttpTestingController`: método `DELETE`, URL `${API_BASE_URL}/{clientId}/business` (ex.: clientId `7` → `.../7/business`), corpo `null`, e a resposta 200 `{ statusCode: 200, success: true, message: 'Negócio removido com sucesso.', data: null, error: null }` repassada sem transformação; seguir o padrão dos testes existentes de `getClientBusiness`
- [X] T006 Implementar `deleteClientBusiness(clientId: number): Observable<ApiResponseDto<null>>` em `src/app/core/business/business-api.service.ts` usando `this.http.delete<ApiResponseDto<null>>(this.businessUrl(clientId))` (reusar o `businessUrl` privado; sem corpo; o `authTokenInterceptor` já inclui `Authorization` e trata 401 — não alterar o interceptor) (depende de T005)
- [X] T007 [P] Escrever `src/app/features/dashboard/services/business-deletion-result.mapper.spec.ts` cobrindo (research R-02 / `contracts/business-deletion-api.md`, tabela "Mapeamento"): `toBusinessDeletionResult` → `'deleted'` para corpo objeto com `success: true` e com `success` ausente; `'failed'` para `success: false`, `null`, string e número; `errorToBusinessDeletionResult` → `'deleted'` para `HttpErrorResponse` status 404 (corpo do contrato 404); `'failed'` para status 0 (rede/CORS), 400, 500, 503, `TimeoutError` do RxJS e um `Error` genérico
- [X] T008 Implementar `src/app/features/dashboard/services/business-deletion-result.mapper.ts` exportando `toBusinessDeletionResult(response: unknown): BusinessDeletionResult` e `errorToBusinessDeletionResult(error: unknown): BusinessDeletionResult` conforme T007; reutilizar `isRecord` exportado por `src/app/core/api/api-response-body.ts` (já usado por `core/business/business-response.mapper.ts`); nunca ler/expor `message`, `detail` ou `correlationId` (depende de T003, T007)
- [X] T009 Refatorar `src/app/features/dashboard/state/dashboard.store.ts` extraindo do `load()` um método privado `fetchBusiness(clientId: number): Observable<BusinessLoadResult>` com `getClientBusiness` + `map(toBusinessLoadResult)` + `timeout(DASHBOARD_TIMEOUT_MS)` + `catchError(→ of(errorToBusinessLoadResult(error)))`; `load()` passa a usá-lo mantendo exatamente o comportamento atual (`requestInFlight`, `finalize`, `takeUntilDestroyed`, `apply`); `src/app/features/dashboard/state/dashboard.store.spec.ts` existente deve continuar verde sem alteração

**Checkpoint**: `npm test` verde; tipos, textos, HTTP e mapper prontos.

---

## Phase 3: User Story 1 - Excluir o negócio com confirmação (Priority: P1) 🎯 MVP

**Goal**: Lixeira abre o diálogo em `/dashboard`; "Remover" envia um único `DELETE`, mantém o
diálogo travado com spinner, faz o `GET` de verificação e, sem negócio, mostra o estado vazio + snackbar
"Negócio removido com sucesso.".

**Independent Test**: Logado com negócio → lixeira → diálogo "Remover o negócio "<nome>"?" → "Remover"
→ um `DELETE .../{clientId}/business` seguido de `GET` do mesmo endereço → estado vazio ("Nenhum negócio
ainda", "Cadastrar agora", "Novo negócio") + snackbar de sucesso; recarregar mantém o estado vazio
(quickstart #1, #3, #4, #9).

### Tests for User Story 1 ⚠️

> Escrever primeiro e confirmar que falham.

- [X] T010 [P] [US1] Em `src/app/features/dashboard/state/dashboard.store.spec.ts` adicionar testes (com `HttpTestingController`, `AuthSessionService` com sessão de clientId fixo e `FeedbackSnackbarService` espionado): `deletionStatus()` inicia `'idle'`; `requestDeletion()` com `status 'loaded'` + negócio → `'confirming'`; `requestDeletion()` ignorado em `'loading'`, `'empty'` e `'failed'`; `confirmDeletion()` em `'confirming'` → `'deleting'` e exatamente 1 `DELETE`; segundo `confirmDeletion()` e `requestDeletion()` durante `'deleting'` não geram nova requisição (SC-005); 200 no DELETE → 1 `GET` do mesmo endereço, sem `status` virar `'loading'` durante a verificação; GET "sem negócio" (`data.business: null` e também 404) → `status 'empty'`, `business null`, `deletionStatus 'idle'`, `snackbar.open('Negócio removido com sucesso.', 'success', 'Fechar')`; DELETE 404 → segue para o GET e, com GET sem negócio, mesmo desfecho de sucesso (FR-009)
- [X] T011 [P] [US1] Atualizar `src/app/features/dashboard/business-card/business-card.spec.ts`: substituir o teste "should link the delete icon button to /excluir-negocio..." por testes de que a lixeira é `<button type="button">` com `aria-label="Excluir negócio"`, `aria-haspopup="dialog"`, ícone `delete`, sem `href`, e que o clique emite `deleteRequested` uma vez sem navegar; que `focusDeleteAction()` deixa a lixeira como `document.activeElement`; manter o teste do "Editar" → `/editar-negocio`
- [X] T012 [P] [US1] Criar `src/app/features/dashboard/delete-business-dialog/delete-business-dialog.spec.ts` (store falso com `deletionStatus` em `signal` e `confirmDeletion`/`cancelDeletion` espionados, `MAT_DIALOG_DATA = { businessName: 'Padaria do Zé' }`, `MatDialogRef` falso): título `Remover o negócio "Padaria do Zé"?` com `id` usado em `aria-labelledby`; aviso "Esta ação não pode ser desfeita."; botões "Cancelar" (com `cdkFocusInitial`) e "Remover"; clique em "Remover" em `'confirming'` chama `confirmDeletion()` uma vez; em `'deleting'` ambos `disabled`, spinner visível, texto oculto "Removendo negócio" e `aria-busy="true"` no conteúdo; o diálogo nunca chama `dialogRef.close()`
- [X] T013 [P] [US1] Em `src/app/app.routes.spec.ts` remover `'/excluir-negocio'` da tabela de páginas "em breve" (linha ~108) e adicionar teste de que navegar (autenticado) para `/excluir-negocio` termina em `/dashboard`; manter o caso `/editar-negocio`
- [X] T039 [P] [US1] Em `src/app/features/dashboard/business-empty-state/business-empty-state.spec.ts` adicionar teste de que `focusRegisterAction()` deixa o link "Cadastrar agora" como `document.activeElement` (FR-016)
- [X] T014 [US1] Em `src/app/features/dashboard/dashboard-page.spec.ts` adicionar teste de integração com `HttpTestingController` + `MatDialogHarness` + `MatSnackBarHarness`: GET inicial com negócio → clicar na lixeira → diálogo aberto, URL continua `/dashboard` → clicar "Remover" → responder `DELETE` 200 → responder `GET` sem negócio → diálogo fechado, `app-business-empty-state` exibido, botão "Novo negócio" visível, snackbar "Negócio removido com sucesso." com ação "Fechar", foco em "Cadastrar agora" (`document.activeElement`, FR-016); verificar `httpTesting.verify()` sem requisições extras

### Implementation for User Story 1

- [X] T015 [US1] Em `src/app/features/dashboard/state/dashboard.store.ts` adicionar: `private readonly deletionStatusState = signal<BusinessDeletionStatus>('idle')`, `readonly deletionStatus = this.deletionStatusState.asReadonly()`, `inject(FeedbackSnackbarService)`; `requestDeletion()` (só se `deletionStatus === 'idle'`, `status === 'loaded'` e `business !== null` → `'confirming'`); `confirmDeletion()` (só em `'confirming'`; lê `session.read()`; sessão ausente → `deletionStatus 'idle'` + `authRedirect.redirectToLogin()`; presente → `'deleting'` e chama `deleteBusiness(clientId)`) (depende de T002, T004, T006, T008, T009, T010)
- [X] T016 [US1] No mesmo `src/app/features/dashboard/state/dashboard.store.ts` implementar o pipeline privado `deleteBusiness(clientId)`: `api.deleteClientBusiness(clientId).pipe(map(toBusinessDeletionResult), timeout(DASHBOARD_TIMEOUT_MS), catchError(→ of(errorToBusinessDeletionResult(error))), switchMap(result => result === 'deleted' ? this.fetchBusiness(clientId).pipe(map(load => ({ deletion: result, load }))) : of({ deletion: result, load: null })), finalize(() => this.deletionStatusState.set('idle')), takeUntilDestroyed(this.destroyRef))` e um método privado `applyDeletionOutcome(...)` que, para `load.kind === 'not-found'`, aplica `apply(load)` (→ `empty`/`null`) e abre `snackbar.open(DELETE_SUCCESS_MESSAGE, 'success', SNACKBAR_CLOSE_LABEL)`; deixar os demais desfechos com um ramo explícito a ser completado em US3 (sem `console.*`). Garantir que a página **não** passa por `'loading'` durante a verificação (depende de T015)
- [X] T017 [P] [US1] Converter a lixeira em `src/app/features/dashboard/business-card/business-card.html` para `<button mat-icon-button type="button" class="delete" [attr.aria-label]="deleteAriaLabel" aria-haspopup="dialog" (click)="deleteRequested.emit()">` com `<mat-icon svgIcon="delete" aria-hidden="true" />`; em `src/app/features/dashboard/business-card/business-card.ts` adicionar `readonly deleteRequested = output<void>()` e remover `deleteLink` (manter `RouterLink` para o "Editar"); adicionar `private readonly deleteButton = viewChild.required(MatIconButton)` e `focusDeleteAction(): void { this.deleteButton().focus('program'); }` (sem acesso direto ao DOM); conferir que `business-card.scss` continua estilizando `.delete` para `button` (depende de T011)
- [X] T018 [P] [US1] Criar `src/app/features/dashboard/delete-business-dialog/delete-business-dialog.ts` (selector `app-delete-business-dialog`, standalone, OnPush, imports `MatDialogTitle`, `MatDialogContent`, `MatDialogActions`, `MatButton`, `MatProgressSpinner`, `CdkFocusInitial` se necessário): exportar `interface DeleteBusinessDialogData { businessName: string }`; `inject(MAT_DIALOG_DATA)` tipado; `inject(DashboardStore)` (resolve pelo `viewContainerRef` da página); `protected readonly isDeleting = computed(() => this.store.deletionStatus() === 'deleting')`; `title = DELETE_DIALOG_TITLE(data.businessName)`; `titleId` estável (ex.: `'delete-business-dialog-title'`); `confirm()` → `store.confirmDeletion()`; expor como propriedades `protected readonly` todos os textos usados no template (`warning = DELETE_DIALOG_WARNING`, `cancelLabel = DELETE_DIALOG_CANCEL_LABEL`, `confirmLabel = DELETE_DIALOG_CONFIRM_LABEL`, `inProgressText = DELETE_IN_PROGRESS_TEXT`) a partir de `dashboard-content.ts` (depende de T004, T012, T015)
- [X] T019 [P] [US1] Criar `src/app/features/dashboard/delete-business-dialog/delete-business-dialog.html` conforme o wireframe de `contracts/business-deletion-ui.md`: `<h2 mat-dialog-title [id]="titleId">{{ title }}</h2>`; `<mat-dialog-content [attr.aria-busy]="isDeleting()">` com `{{ warning }}` e, quando `isDeleting()`, `<span class="visually-hidden">{{ inProgressText }}</span>`; `<mat-dialog-actions align="end">` com `<button mat-button type="button" cdkFocusInitial [disabled]="isDeleting()">{{ cancelLabel }}</button>` e `<button mat-flat-button type="button" class="confirm" [disabled]="isDeleting()" (click)="confirm()">` contendo `<mat-progress-spinner mode="indeterminate" diameter="20" aria-hidden="true" />` quando `isDeleting()` + `{{ confirmLabel }}`; **nenhum texto fixo no HTML** (handler do "Cancelar" é ligado em US2) (depende de T018)
- [X] T020 [P] [US1] Criar `src/app/features/dashboard/delete-business-dialog/delete-business-dialog.scss`: título com `overflow-wrap: anywhere` (nome longo quebra sem rolagem horizontal); `.confirm` com **fundo** `var(--app-color-error-text)` e **rótulo** `var(--app-color-surface)` (preferir os tokens do `mat-flat-button` — `--mat-button-filled-container-color` / `--mat-button-filled-label-text-color` — em vez de sobrescrever classes internas; par já validado em 4,5:1 pelo `lint:contrast`; sem hex); estado `disabled` mantém o padrão do Material; spinner alinhado ao texto do botão com `gap` (depende de T018)
- [X] T040 [P] [US1] Em `src/app/features/dashboard/business-empty-state/business-empty-state.ts` adicionar `private readonly registerAction = viewChild.required(MatAnchor)` (ou `MatButton`, conforme o tipo que o Material 22 associa a `<a mat-flat-button>`) e `focusRegisterAction(): void { this.registerAction().focus('program'); }` (depende de T039)
- [X] T021 [US1] Em `src/app/features/dashboard/dashboard-page.ts` injetar `MatDialog` e `ViewContainerRef`; adicionar `effect` (no construtor) que lê `store.deletionStatus()`: se `!== 'idle'` e não há `dialogRef` aberto → ler `untracked(() => this.store.business())` (sair se `null`; sem non-null assertion) e chamar `this.dialog.open(DeleteBusinessDialog, { data: { businessName: business.name }, disableClose: true, viewContainerRef: this.viewContainerRef, width: '440px', maxWidth: 'calc(100vw - 32px)', ariaLabelledBy: 'delete-business-dialog-title', restoreFocus: false })`; se `=== 'idle'` e há `dialogRef` → `close()` e zerar a referência. Foco pós-fechamento (FR-016): assinar `dialogRef.afterClosed().pipe(takeUntilDestroyed(this.destroyRef))` e chamar `focusAfterDeletion()`, que conforme `store.status()` faz `'loaded'` → `businessCard()?.focusDeleteAction()`, `'empty'` → `emptyState()?.focusRegisterAction()`, `'failed'` → `retryButton()?.focus('program')` (`viewChild(BusinessCard)`, `viewChild(BusinessEmptyState)`, `viewChild(MatButton)` no bloco `.failure`); essas são as únicas assinaturas manuais, justificadas no Complexity Tracking do plano (depende de T015, T017, T018, T040)
- [X] T022 [US1] Em `src/app/features/dashboard/dashboard-page.html` trocar `<app-business-card [business]="business" />` por `<app-business-card [business]="business" (deleteRequested)="store.requestDeletion()" />` (depende de T017, T021)
- [X] T023 [P] [US1] Em `src/app/app.routes.ts` substituir a rota `AppPaths.deleteBusiness` (title/data/canActivate/loadComponent) por `{ path: AppPaths.deleteBusiness, pathMatch: 'full', redirectTo: AppPaths.dashboard }`; manter `AppPaths.deleteBusiness` em `src/app/core/routing/app-paths.ts` e a rota de `editBusiness` com `loadComingSoonPage` inalterada (depende de T013)
- [X] T024 [US1] Rodar `npm test` e garantir T010–T014 e T039 verdes (depende de T015–T023, T040)

**Checkpoint**: MVP — exclusão de ponta a ponta funcionando em `/dashboard`.

---

## Phase 4: User Story 2 - Desistir da exclusão (Priority: P1)

**Goal**: "Cancelar", Esc e clique fora fecham o diálogo sem nenhuma requisição enquanto "Remover" não
foi acionado; durante `deleting` esses três são ignorados.

**Independent Test**: Lixeira → "Cancelar" (repetir com Esc e com clique fora) → diálogo fecha, cartão
continua, nenhum `DELETE` na aba Network / no `HttpTestingController` (quickstart #2, #11).

### Tests for User Story 2 ⚠️

- [X] T025 [P] [US2] Em `src/app/features/dashboard/state/dashboard.store.spec.ts` adicionar: `cancelDeletion()` em `'confirming'` → `'idle'`, `status` e `business` inalterados, `httpTesting.expectNone` para `DELETE`; `cancelDeletion()` em `'deleting'` não altera o estado nem cancela a requisição pendente; `cancelDeletion()` em `'idle'` não faz nada
- [X] T026 [P] [US2] Em `src/app/features/dashboard/delete-business-dialog/delete-business-dialog.spec.ts` adicionar (com `MatDialogRef` falso expondo `backdropClick()` e `keydownEvents()` como `Subject`s): clique em "Cancelar", `KeyboardEvent('keydown', { key: 'Escape' })` e emissão de `backdropClick` chamam `store.cancelDeletion()` (o diálogo sempre repassa a intenção; ignorar em `'deleting'` é regra do store, coberta em T025); em `'deleting'` o botão "Cancelar" está `disabled`; outras teclas (ex.: `Enter`) não chamam `cancelDeletion()`
- [X] T027 [US2] Em `src/app/features/dashboard/dashboard-page.spec.ts` adicionar testes de integração: GET inicial com negócio → lixeira → "Cancelar" → diálogo fechado (`MatDialogHarness` ausente), `app-business-card` ainda exibido, foco de volta na lixeira (FR-016), `httpTesting.expectNone({ method: 'DELETE' })`; repetir com Esc via `MatDialogHarness.close()`/evento de teclado e com clique no backdrop; durante `deleting` (DELETE pendente), Esc/backdrop não fecham o diálogo

### Implementation for User Story 2

- [X] T028 [US2] Em `src/app/features/dashboard/state/dashboard.store.ts` adicionar `cancelDeletion(): void` que só age em `'confirming'` (→ `'idle'`, sem requisição) (depende de T025)
- [X] T029 [US2] Em `src/app/features/dashboard/delete-business-dialog/delete-business-dialog.ts` injetar `MatDialogRef` e, no construtor, assinar `dialogRef.backdropClick()` e `dialogRef.keydownEvents().pipe(filter(event => event.key === 'Escape'))` com `takeUntilDestroyed()`, chamando `cancel()`; `cancel()` apenas chama `store.cancelDeletion()`, sem guarda própria (a regra de ignorar em `'deleting'` fica só no store — Princípio II); em `delete-business-dialog.html` ligar `(click)="cancel()"` no botão "Cancelar" (depende de T026, T028)
- [X] T030 [US2] Rodar `npm test` e garantir T025–T027 verdes e T010–T014/T039 ainda verdes

**Checkpoint**: US1 e US2 funcionam de forma independente; desistência segura garantida (SC-003).

---

## Phase 5: User Story 3 - Tratar falha na exclusão (Priority: P2)

**Goal**: Falhas de exclusão mantêm o cartão e mostram "Não foi possível remover o negócio agora. Tente
novamente em instantes."; negócio ainda existente → cartão atualizado + mesma mensagem; verificação
falhou → estado de erro existente; 401 → `/login`; página nunca fica presa em andamento (SC-004).

**Independent Test**: Backend parado (ou DELETE 500 / sem resposta em 30 s) → lixeira → "Remover" →
diálogo fecha, cartão continua, snackbar de falha; é possível tentar de novo (quickstart #5, #6, #7).

### Tests for User Story 3 ⚠️

- [X] T031 [P] [US3] Em `src/app/features/dashboard/state/dashboard.store.spec.ts` adicionar os desfechos da tabela "Desfechos ao término de `deleting`" de data-model.md: DELETE 500 / status 0 → nenhum GET, `status 'loaded'` e `business` inalterados, `deletionStatus 'idle'`, `snackbar.open(DELETE_FAILURE_MESSAGE, 'error', 'Fechar')`; DELETE 200 com `success: false` → mesmo desfecho de falha; DELETE sem resposta → `vi.useFakeTimers()` + `vi.advanceTimersByTime(30_000)` → falha, sem GET; DELETE 200 + GET com negócio → `status 'loaded'` com o negócio **retornado pelo GET** (nome diferente do original) + snackbar de falha (FR-011); DELETE 200 + GET 500 / timeout 30 s / dados inválidos → `status 'failed'`, `business null`, nenhum snackbar (FR-012); stream que completa sem emitir (simula o 401 tratado pelo interceptor: `vi.spyOn(api, 'deleteClientBusiness').mockReturnValue(EMPTY)` e, em outro caso, o mesmo para `getClientBusiness` após DELETE 200) → `deletionStatus 'idle'`, `status`/`business` inalterados, nenhum snackbar (o 401 real com o `authTokenInterceptor` é coberto em T032); `confirmDeletion()` sem sessão → `redirectToLogin`, nenhum `DELETE`, `'idle'`; após uma falha, `requestDeletion()` + `confirmDeletion()` enviam um novo DELETE (repetição possível); destruir o store (`TestBed.resetTestingModule`/`DestroyRef`) com DELETE pendente não gera erro nem snackbar
- [X] T032 [US3] Em `src/app/features/dashboard/dashboard-page.spec.ts` adicionar testes de integração: DELETE 500 → diálogo fechado, `app-business-card` exibido, snackbar "Não foi possível remover o negócio agora. Tente novamente em instantes." com "Fechar"; DELETE 200 + GET 500 → diálogo fechado, bloco `.failure` com "Não foi possível carregar seus dados agora. Tente novamente em instantes." e "Tentar novamente", com o foco em "Tentar novamente" (FR-016); após DELETE 500 o foco volta à lixeira; DELETE 401 e DELETE 200 + GET 401 com o `authTokenInterceptor` real (como já faz o spec da página) → sessão descartada, navegação para `/login`, nenhum snackbar; espionar `console.error`/`console.warn`/`console.log` e garantir zero chamadas (FR-015)

### Implementation for User Story 3

- [X] T033 [US3] Completar `applyDeletionOutcome` em `src/app/features/dashboard/state/dashboard.store.ts` (método curto, ≤ 20 linhas, de preferência com um mapa/switch por desfecho): `deletion === 'failed'` → não altera `status`/`business`, `snackbar.open(DELETE_FAILURE_MESSAGE, 'error', SNACKBAR_CLOSE_LABEL)`; `load.kind === 'found'` → `apply(load)` (cartão com dados retornados) + snackbar de falha; `load.kind === 'invalid'` → `apply(load)` (→ `'failed'`, estado de erro existente) sem snackbar; confirmar que `finalize` devolve `'idle'` também quando o interceptor completa sem emitir (401) e na destruição (depende de T016, T031)
- [X] T034 [US3] Rodar `npm test` e garantir T031–T032 verdes e todos os testes de US1/US2 ainda verdes

**Checkpoint**: Todas as user stories funcionam de forma independente.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Qualidade, conformidade com a constitution e validação manual.

- [X] T035 [P] Revisar com `grep` que não há `console.` nem `any` em `src/app/features/dashboard/**` e `src/app/core/business/business-api.service.ts`, e que `src/app/features/dashboard/delete-business-dialog/delete-business-dialog.scss` não contém hex
- [X] T036 [P] Remover código morto: imports não usados em `src/app/features/dashboard/business-card/business-card.ts` e, se `loadComingSoonPage` continuar usado só por `editBusiness`, mantê-lo em `src/app/app.routes.ts` (não remover `ComingSoonPage`)
- [X] T037 Rodar `npm test`, `npm run lint:colors`, `npm run lint:contrast` e `npm run build` — tudo verde, sem saída no console durante os testes
- [ ] T038 Executar a validação manual de `specs/009-delete-business/quickstart.md` (passos #1–#12, incluindo 320 px com nome longo, uso só por teclado com o foco indo para lixeira / "Cadastrar agora" / "Tentar novamente" conforme o desfecho, e a medição na aba Network do tempo entre "Remover" e o estado vazio — deve ser ≤ 3 s, SC-002) com backend em `http://localhost:5170` aceitando CORS de `DELETE` + `Authorization`; registrar qualquer divergência como nova tarefa

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: sem dependências.
- **Foundational (Phase 2)**: depende de T001 — BLOQUEIA todas as stories.
- **US1 (Phase 3)**: depende da Phase 2.
- **US2 (Phase 4)**: depende da Phase 2 e do diálogo/efeito da página de US1 (T018, T021) — o
  diálogo precisa existir para ser cancelado. `cancelDeletion()` (T028) é independente de US1.
- **US3 (Phase 5)**: depende de US1 (pipeline T016); independente de US2.
- **Polish (Phase 6)**: depende das stories desejadas.

### User Story Dependencies

```text
Phase 2 ──► US1 (P1, MVP) ──┬──► US2 (P1)
                            └──► US3 (P2)
US2 e US3 podem seguir em paralelo após US1 (tocam os mesmos arquivos de store/spec: coordenar commits).
```

### Within Each User Story

- Testes primeiro (devem falhar) → store → componentes → página/rotas → rodar a suíte.
- Arquivos compartilhados entre tarefas da mesma story (`dashboard.store.ts`, `dashboard.store.spec.ts`,
  `dashboard-page.spec.ts`) são editados em sequência, nunca em paralelo.

### Parallel Opportunities

- Phase 2: T002, T003, T004, T005, T007 em paralelo; depois T006 e T008 em paralelo; T009 por último.
- US1 testes: T010, T011, T012, T013, T039 em paralelo (arquivos distintos); T014 depois.
- US1 implementação: T017, T018, T023, T040 em paralelo após T015; T019 e T020 em paralelo após T018; T021 após T017, T018 e T040.
- US2: T025 e T026 em paralelo.

---

## Parallel Example: User Story 1

```bash
# Testes de US1 (arquivos distintos):
Task: "T010 Testes de requestDeletion/confirmDeletion/sucesso em src/app/features/dashboard/state/dashboard.store.spec.ts"
Task: "T011 Testes da lixeira como botão + output em src/app/features/dashboard/business-card/business-card.spec.ts"
Task: "T012 Testes do diálogo em src/app/features/dashboard/delete-business-dialog/delete-business-dialog.spec.ts"
Task: "T013 Teste do redirect /excluir-negocio em src/app/app.routes.spec.ts"

# Implementação de US1 após T015:
Task: "T017 Lixeira <button> + deleteRequested em src/app/features/dashboard/business-card/"
Task: "T018 DeleteBusinessDialog em src/app/features/dashboard/delete-business-dialog/delete-business-dialog.ts"
Task: "T023 Redirect em src/app/app.routes.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1)

1. Phase 1 (T001) → Phase 2 (T002–T009).
2. Phase 3 (T010–T024, T039, T040).
3. **PARAR e VALIDAR**: quickstart #1, #3, #4, #9.

### Incremental Delivery

1. Setup + Foundational → base pronta.
2. US1 → exclusão real (MVP).
3. US2 → desistência por Cancelar/Esc/clique fora.
4. US3 → todas as falhas tratadas (necessário antes de liberar para produção: SC-004).
5. Polish → lint, build e validação manual completa.

---

## Notes

- [P] = arquivos diferentes, sem dependência pendente.
- O diálogo nunca fecha a si mesmo: quem fecha é a página quando `deletionStatus` volta a `idle`.
- 200 **ou** 404 no DELETE contam como "excluído"; a palavra final é sempre do `GET` de verificação.
- Commit após cada tarefa ou grupo lógico; parar em cada checkpoint para validar a story.
