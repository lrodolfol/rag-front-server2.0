---

description: "Task list for feature 010 — Edição do negócio do cliente (/dashboard/edit)"
---

# Tasks: Edição do negócio do cliente (/dashboard/edit)

**Input**: Design documents from `/specs/010-update-business/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/ (business-update-api.md,
business-edit-ui.md, routes.md), quickstart.md

**Tests**: INCLUÍDOS — a constitution (Princípio VI) e o plan (Constitution Check, linha VI) exigem
specs para serviço, mappers, regra de alteração, store, formulário, página e rotas. Vitest + jsdom
via `ng test`; `HttpTestingController`; `vi.useFakeTimers` para o timeout de 30 s; harnesses do
Material (`MatDialogHarness`, `MatSnackBarHarness`, `MatInputHarness`).

**Organization**: tarefas agrupadas por user story. Ordem de prioridade: US1 (P1), US2 (P1),
US4 (P1), US3 (P2), US5 (P2). Os rótulos `[USn]` seguem a numeração da spec.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: pode rodar em paralelo (arquivos diferentes, sem dependência de tarefa incompleta)
- **[Story]**: user story da spec (US1…US5)
- Caminhos relativos à raiz do repositório (projeto Angular único, código em `src/app/`)

## Convenções obrigatórias (valem para todas as tarefas)

- Standalone + `ChangeDetectionStrategy.OnPush`; `input()`/`output()`; Signals; sem `any`
  (respostas lidas como `unknown` + `isRecord`); nomes em inglês; textos pt-BR só em `*-content.ts`.
- Mover arquivos com `git mv` para preservar histórico; após cada movimento, atualizar todos os
  imports (`grep -rn` pelo caminho antigo deve retornar vazio).
- Nenhuma dependência nova; nenhum hex de cor novo (só tokens existentes); zero saída no console.
- O comportamento do cadastro (`/dashboard/new`, features 007/008) MUST permanecer idêntico; as
  specs existentes do cadastro migram junto e continuam verdes.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: linha de base verde antes da refatoração

- [X] T001 Rodar `npm test`, `npm run lint:colors`, `npm run lint:contrast` e `npm run build` na raiz do repositório e registrar que tudo está verde antes de qualquer alteração (base para detectar regressões da extração da feature 007)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: extrair do cadastro (feature 007) o que passa a ter dois consumidores (research R-02,
R-06, R-10) e adicionar o `PUT` no serviço. **Sem mudança de comportamento no cadastro.**

**⚠️ CRITICAL**: nenhuma user story pode começar antes desta fase terminar.

### Utilitários genéricos → `core/forms/`

- [X] T002 Mover com `git mv` `src/app/features/business-registration/validators/trimmed-min-length.validator.ts` (+ `.spec.ts`), `src/app/features/business-registration/validators/brazilian-phone.validator.ts` (+ `.spec.ts`) e `src/app/features/business-registration/services/phone-mask.ts` (+ `.spec.ts`, exporta `extractDigits` e `formatPhone`) para `src/app/core/forms/` (nomes de arquivo inalterados); atualizar os imports em `src/app/features/business-registration/**` e remover a pasta `validators/` vazia

### DTO do recurso → `core/business/`

- [X] T003 Mover com `git mv` `src/app/features/business-registration/models/register-business-request.dto.ts` para `src/app/core/business/business-request.dto.ts`, renomeando a interface `RegisterBusinessRequestDto` → `BusinessRequestDto` (chaves inalteradas: `name`, `descricao`, `email`, `address`, `telephone`, `detalhes`; `descricao`/`email`/`telephone` `string | null`); atualizar imports em `src/app/core/business/business-api.service.ts`, `src/app/core/business/business-api.service.spec.ts` e no mapper do cadastro (elimina a dependência core → feature)

### Partes comuns do formulário → `features/business-form/`

- [X] T004 Mover com `git mv` `src/app/features/business-registration/models/business-registration-field.ts` → `src/app/features/business-form/models/business-form-field.ts` (tipo renomeado `BusinessFormField` = `'name' | 'description' | 'details' | 'address' | 'email' | 'telephone'`; `FIELD_ORDER` mantido nessa ordem) e `src/app/features/business-registration/models/business-registration-input.ts` → `src/app/features/business-form/models/business-form-input.ts` (interface renomeada `BusinessFormInput`: `name: string`, `description: string | null`, `details: string`, `address: string`, `email: string | null`, `telephone: string | null`, todos `readonly`); atualizar todos os imports do cadastro
- [X] T005 Criar `src/app/features/business-form/models/business-form-value.ts` exportando `export type BusinessFormValue = Readonly<Record<BusinessFormField, string>>;` (valor cru da tela, com espaços e máscara) e substituir o tipo local `BusinessRegistrationFormValue` do mapper do cadastro por ele
- [X] T006 Criar `src/app/features/business-form/business-form-content.ts` movendo de `src/app/features/business-registration/business-registration-content.ts` os textos/limites comuns: `BACK_LABEL`, `PAGE_SUBHEADING`, `BASIC_INFO_SECTION`, `ADDRESS_SECTION`, `CONTACT_SECTION`, todos os `*_LABEL` e `*_PLACEHOLDER` de campo, `DETAILS_HINT`, `DISCARD_DIALOG_KEEP_EDITING`, `DISCARD_DIALOG_CONFIRM`, `REQUIRED_FIELD_TEXT`, `MIN_LENGTH_TEXT`, `MAX_LENGTH_TEXT`, `INVALID_EMAIL_TEXT`, `INVALID_PHONE_TEXT` e os limites `NAME_MIN_LENGTH`(2), `NAME_MAX_LENGTH`(100), `DESCRIPTION_MAX_LENGTH`(150), `DETAILS_MIN_LENGTH`(20), `DETAILS_MAX_LENGTH`(1000), `ADDRESS_MIN_LENGTH`(5), `ADDRESS_MAX_LENGTH`(200), `EMAIL_MAX_LENGTH`(150), `TELEPHONE_MAX_DIGITS`(11); `business-registration-content.ts` fica só com os textos próprios do cadastro (título da aba, `PAGE_HEADING`, checagem, `SUBMIT_LABEL`, `SUBMITTING_LABEL`, `DISCARD_DIALOG_TITLE`, sucesso, já cadastrado, `SNACKBAR_CLOSE_LABEL`, falhas, timeout); atualizar imports
- [X] T007 Mover com `git mv` `src/app/features/business-registration/services/business-field-message.ts` (+ `.spec.ts`) para `src/app/features/business-form/services/business-field-message.ts`, importando as mensagens de `business-form-content.ts`; atualizar imports
- [X] T008 Mover com `git mv` `src/app/features/business-registration/services/business-registration-input.mapper.ts` (+ `.spec.ts`) para `src/app/features/business-form/services/business-form-input.mapper.ts`, renomeando `toBusinessRegistrationInput` → `toBusinessFormInput(value: BusinessFormValue): BusinessFormInput` (regras inalteradas: `trim` em todos; `description`/`email` vazio → `null`; `telephone` só dígitos, sem dígitos → `null`) e `toRegisterBusinessRequestDto` → `toBusinessRequestDto(input: BusinessFormInput): BusinessRequestDto`; atualizar spec e consumidores do cadastro
- [X] T009 [P] Escrever `src/app/features/business-form/services/business-form-changes.spec.ts` cobrindo a tabela §6 do data-model: nada mexido → `false`; só espaços nas pontas → `false`; alterado e devolvido ao original → `false`; telefone `(35) 99567-8901` vs `35995678901` → `false`; opcional com valor apagado → `true`; qualquer caractere interno diferente → `true` (deve falhar antes de T010)
- [X] T010 Implementar `hasBusinessChanges(current: BusinessFormValue, initial: BusinessFormValue): boolean` em `src/app/features/business-form/services/business-form-changes.ts`: normaliza os dois lados com `toBusinessFormInput` e compara campo a campo por `FIELD_ORDER` (research R-07)
- [X] T011 Criar `src/app/features/business-form/business-form.factory.ts` com `createBusinessForm(formBuilder: NonNullableFormBuilder)` e o tipo `BusinessFormGroup`, extraindo do `BusinessRegistrationForm` o `FormGroup` atual com os validadores exatos do data-model §4: `name` = `required`, `notBlank`, `trimmedMinLength(2)`, `maxLength(100)`; `description` = `maxLength(150)`; `details` = `required`, `notBlank`, `trimmedMinLength(20)`, `maxLength(1000)`; `address` = `required`, `notBlank`, `trimmedMinLength(5)`, `maxLength(200)`; `email` = `trimmedEmail`, `maxLength(150)`; `telephone` = `brazilianPhone` (0, 10 ou 11 dígitos); todos com valor inicial `''`; e `src/app/features/business-form/business-form.factory.spec.ts` verificando os validadores de cada campo
- [X] T012 Criar o componente `BusinessFormFields` (`selector: app-business-form-fields`) em `src/app/features/business-form/business-form-fields/business-form-fields.ts`/`.html`/`.scss`, extraindo do template de `src/app/features/business-registration/business-registration-form/business-registration-form.html` os 3 `mat-card` ("Informações básicas", "Endereço", "Contato") com campos, `mat-error` via `businessFieldMessage` (exibidos só após `touched`), contadores, dica, `required` nos obrigatórios, máscara do telefone (handler lendo `event.target`, até `TELEPHONE_MAX_DIGITS`, colagem maior mantida) e layout de contato (1 coluna < 600 px, 2 colunas ≥ 600 px); recebe `form = input.required<BusinessFormGroup>()`; expõe `focusFirstInvalidField()` público usando `viewChildren(MatInput)` + `FIELD_ORDER` (sem acesso direto ao DOM)
- [X] T013 Criar `src/app/features/business-form/business-form-fields/business-form-fields.spec.ts` (rótulos, mensagens após `touched`, máscara, contadores, `focusFirstInvalidField()` foca o primeiro inválido em `FIELD_ORDER`) migrando os casos equivalentes de `business-registration-form.spec.ts`
- [X] T014 Mover com `git mv` `src/app/features/business-registration/discard-changes-dialog/` (`.ts`, `.html`, `.spec.ts`) para `src/app/features/business-form/discard-changes-dialog/`; o diálogo passa a receber `{ title: string }` por `MAT_DIALOG_DATA` (ações "Continuar editando" com `cdkFocusInitial` → fecha `false`, "Descartar" → fecha `true`, inalteradas; título com `id` usado em `ariaLabelledBy`); atualizar a spec para injetar o `title`
- [X] T015 Refatorar `src/app/features/business-registration/business-registration-form/business-registration-form.ts`/`.html` para usar `createBusinessForm`, `<app-business-form-fields [form]="form">`, `toBusinessFormInput` e abrir o `DiscardChangesDialog` com `data: { title: DISCARD_DIALOG_TITLE }` ("Descartar os dados preenchidos?"); chamar `focusFirstInvalidField()` via `viewChild(BusinessFormFields)`; o componente mantém só "← Voltar", barra fixa de envio, mensagem de falha e regras de descarte/envio do cadastro; ajustar `business-registration-form.spec.ts` sem alterar o comportamento verificado
- [X] T016 Atualizar `src/app/features/business-registration/state/business-registration.store.ts` (+ `.spec.ts`) para usar `BusinessFormInput` e `toBusinessRequestDto`; rodar `npm test` e confirmar que TODAS as specs do cadastro (página, formulário, store, mappers, diálogo) continuam verdes e que `grep -rn "business-registration/\(validators\|models/register-business-request\|models/business-registration-field\|models/business-registration-input\|services/phone-mask\|services/business-field-message\|services/business-registration-input\|discard-changes-dialog\)" src` retorna vazio

### Serviço HTTP — `PUT`

- [X] T017 [P] Adicionar em `src/app/core/business/business-api.service.spec.ts` casos para `updateClientBusiness`: faz `PUT {API_BASE_URL}/{clientId}/business` (dev `http://localhost:5170/api/v1/7/business` para `clientId = 7`) com o corpo `BusinessRequestDto` completo (todas as chaves presentes, inclusive `null`) e repassa a resposta tipada (deve falhar antes de T018)
- [X] T018 Implementar `updateClientBusiness(clientId: number, request: BusinessRequestDto): Observable<ApiResponseDto<BusinessResponseDataDto>>` em `src/app/core/business/business-api.service.ts` reutilizando o `businessUrl(clientId)` privado (sem timeout aqui; o timeout de 30 s fica no store; `Authorization` e 401 continuam no `authTokenInterceptor`, sem mudança)

**Checkpoint**: cadastro idêntico ao anterior, `business-form/` pronto para dois consumidores e
`PUT` disponível no serviço.

---

## Phase 3: User Story 1 - Editar os dados do negócio (Priority: P1) 🎯 MVP

**Goal**: "Editar" leva a `/dashboard/edit`, o formulário abre pré-preenchido, o cliente altera e
salva; sucesso → `/dashboard` (`replaceUrl`) + snackbar "Negócio atualizado com sucesso.".

**Independent Test**: login com negócio → `/dashboard` → "Editar" → campos com os dados atuais
(telefone `(35) 99567-8901`, opcionais ausentes vazios) → alterar o nome → "Salvar alterações" →
um único `PUT` com corpo completo → `/dashboard` com o nome novo + snackbar (quickstart #1, #2, #5, #6).

### Tests for User Story 1 ⚠️

> Escrever primeiro e garantir que falham antes da implementação.

- [X] T019 [P] [US1] Escrever `src/app/features/business-edit/services/business-edit-load.mapper.spec.ts` para `toBusinessEditLoadResult`: `data.business` completo → `found` com valores **sem trim**; `email`/`description`/`details`/`address`/`telephone` ausentes, `null` ou não string → `''` (nunca "null"/"undefined"); `telephone` `35995678901` → `(35) 99567-8901`; `data.business === null` → `not-found`; envelope inválido, `success === false`, `data` não objeto ou `name` sem texto legível → `invalid`; `errorToBusinessEditLoadResult`: `HttpErrorResponse` 404 → `not-found`, demais (rede, 5xx, `TimeoutError`) → `invalid`
- [X] T020 [P] [US1] Escrever em `src/app/features/business-edit/state/business-edit.store.spec.ts` os casos do caminho feliz: `load()` chama `GET` com o `clientId` da sessão e vai para `ready` com `initialValue`; `submit(input)` vai para `submitting`, faz um único `PUT` com `toBusinessRequestDto(input)`, e no 2xx com `success !== false` navega para `/dashboard` com `replaceUrl: true` e abre snackbar `success` "Negócio atualizado com sucesso." via `FeedbackSnackbarService`; segundo `submit()` durante `submitting` é ignorado (sem segundo `PUT`)
- [X] T021 [P] [US1] Escrever `src/app/features/business-edit/business-edit-form/business-edit-form.spec.ts` (caminho feliz): abre com os campos iguais a `initialValue`; sem alteração "Salvar alterações" fica `disabled` e `submit()` não emite; após alterar um campo válido, clique emite `submitted` com o `BusinessFormInput` normalizado; com `submitting = true` formulário e "← Voltar" ficam desabilitados, spinner com `aria-label` "Salvando alterações" aparece e duplo clique não emite duas vezes; valores preservados ao reabilitar
- [X] T022 [P] [US1] Escrever `src/app/features/business-edit/business-edit-page.spec.ts` (integração com `HttpTestingController`): spinner `role="status"` enquanto o GET está pendente; após `200` com negócio o `<app-business-edit-form>` aparece pré-preenchido; alterar e salvar dispara um `PUT` e, com `200`, navega para `/dashboard` + snackbar de sucesso
- [X] T023 [P] [US1] Atualizar `src/app/app.routes.spec.ts`: `/dashboard/edit` com sessão válida renderiza `app-business-edit-page` e título `Editar negócio — AchaLocal`; `/editar-negocio` redireciona para `/dashboard/edit`; remover as expectativas de `app-coming-soon-page` e o import de `./features/coming-soon/coming-soon-page`

### Implementation for User Story 1

- [X] T024 [P] [US1] Criar `src/app/features/business-edit/business-edit-content.ts` com exatamente: `BUSINESS_EDIT_PAGE_TITLE = 'Editar negócio — AchaLocal'`, `PAGE_HEADING = 'Editar negócio'`, `LOADING_TEXT = 'Carregando seus dados'`, `LOAD_ERROR_TEXT = 'Não foi possível carregar seus dados agora. Tente novamente em instantes.'`, `RETRY_LABEL = 'Tentar novamente'`, `SUBMIT_LABEL = 'Salvar alterações'`, `SUBMITTING_LABEL = 'Salvando alterações'`, `DISCARD_DIALOG_TITLE = 'Descartar as alterações?'`, `UPDATE_SUCCESS_TEXT = 'Negócio atualizado com sucesso.'`, `NOT_FOUND_TEXT = 'Seu negócio não foi encontrado.'`, `GENERIC_FAILURE_TEXT = 'Não foi possível atualizar seu negócio agora. Tente novamente em instantes.'`, `INVALID_DATA_FAILURE_TEXT = 'Verifique os dados informados e tente novamente.'`, `SNACKBAR_CLOSE_LABEL = 'Fechar'`, `BUSINESS_EDIT_TIMEOUT_MS = 30_000`
- [X] T025 [P] [US1] Criar os modelos em `src/app/features/business-edit/models/`: `business-edit-status.ts` (`'loading' | 'load-failed' | 'ready' | 'submitting' | 'submit-failed'`), `business-edit-load-result.ts` (`{ kind: 'found'; value: BusinessFormValue } | { kind: 'not-found' } | { kind: 'invalid' }`) e `business-edit-failure.ts` (`{ kind: 'generic' } | { kind: 'invalid-data' } | { kind: 'not-found' }`), todos `readonly`
- [X] T026 [US1] Implementar `toBusinessEditLoadResult(response: unknown): BusinessEditLoadResult` e `errorToBusinessEditLoadResult(error: unknown): BusinessEditLoadResult` em `src/app/features/business-edit/services/business-edit-load.mapper.ts` (defensivo com `isRecord`, mesmas regras de forma de `toBusinessLoadResult` em `src/app/core/business/business-response.mapper.ts`; textos sem `trim`; telefone `formatPhone(extractDigits(valor))` de `src/app/core/forms/phone-mask.ts`); depende de T019, T025
- [X] T027 [US1] Implementar `BusinessEditStore` (`@Injectable()`, provido pela página) em `src/app/features/business-edit/state/business-edit.store.ts`: signals `status`, `initialValue: BusinessFormValue | null`, `failureMessage: string | null`; computed `isSubmitting` e `showForm` (`ready | submitting | submit-failed`); `load()` (só em `loading`/`load-failed`) lê `clientId` de `AuthSessionService.read()`, chama `getClientBusiness` com `timeout(BUSINESS_EDIT_TIMEOUT_MS)` e mapeia com T026 (`found` → `ready`); `submit(input: BusinessFormInput)` (só em `ready`/`submit-failed` e sem `requestInFlight`) limpa `failureMessage`, chama `updateClientBusiness(clientId, toBusinessRequestDto(input))` com `timeout(30_000)`; sucesso → `router.navigate(['/dashboard'], { replaceUrl: true })` + `FeedbackSnackbarService` `success` (5 s, "Fechar", `polite`); `finalize` libera a trava; `takeUntilDestroyed`; `initialValue` nunca muda após a carga; métodos ≤ 20 linhas; depende de T020, T024, T026
- [X] T028 [US1] Implementar `BusinessEditForm` (`selector: app-business-edit-form`) em `src/app/features/business-edit/business-edit-form/business-edit-form.ts`/`.html`/`.scss`: inputs `initialValue` (required), `submitting`, `failureMessage`; outputs `submitted: BusinessFormInput` e `back: void`; cria o form com `createBusinessForm` e aplica `initialValue` com `setValue` sem marcar `touched`; `formValue = toSignal(form.valueChanges.pipe(map(() => form.getRawValue())))`, `hasChanges = computed(() => hasBusinessChanges(formValue(), initialValue()))`; "Salvar alterações" `[disabled]="!hasChanges() || submitting()"`; `effect` faz `disable()`/`enable()` conforme `submitting` preservando valores; template: "← Voltar", `ng-content` para h1/subtítulo, `<app-business-form-fields [form]>`, `p.failure role="alert"`, barra fixa com spinner e botão (estilos iguais ao cadastro, só tokens existentes); depende de T021
- [X] T029 [US1] Implementar `BusinessEditPage` em `src/app/features/business-edit/business-edit-page.ts`/`.html`/`.scss`: `providers: [BusinessEditStore]`, chama `store.load()` na criação; `<app-site-header>` com `DASHBOARD_NAVIGATION_ITEMS` ("Testar Chatbot", "Meus negócios", "Sair"); `status = loading` → h1 "Editar negócio" + subtítulo + spinner `role="status"` com texto oculto `LOADING_TEXT`; `showForm()` → `<app-business-edit-form [initialValue] [submitting]="store.isSubmitting()" [failureMessage] (submitted)="store.submit($event)" (back)>` com h1/subtítulo projetados; `back` → `/dashboard`; `overflow-wrap: anywhere`, sem rolagem horizontal 320–1920 px; depende de T022, T027, T028
- [X] T030 [US1] Atualizar `src/app/core/routing/app-paths.ts`: `editBusiness: 'dashboard/edit'` e nova chave `legacyEditBusiness: 'editar-negocio'` (o link "Editar" do `BusinessCard` muda sozinho via `toRouterLink(AppPaths.editBusiness)`)
- [X] T031 [US1] Atualizar `src/app/app.routes.ts`: rota `AppPaths.editBusiness` irmã de `dashboard` com `canActivate: [authGuard]`, `title: BUSINESS_EDIT_PAGE_TITLE`, `loadComponent` lazy → `BusinessEditPage`; rota `AppPaths.legacyEditBusiness` com `pathMatch: 'full'`, `redirectTo: AppPaths.editBusiness`; remover `loadComingSoonPage`; depende de T023, T029, T030
- [X] T032 [US1] Remover `src/app/features/coming-soon/` (`coming-soon-page.ts`, `.html`, `.scss`, `.spec.ts`) com `git rm` após confirmar com `grep -rn "coming-soon\|ComingSoon" src` que não há consumidores; rodar `npm test` e validar quickstart #1, #2, #5, #6, #17

**Checkpoint**: US1 funcional e testável sozinha (MVP).

---

## Phase 4: User Story 2 - Validação dos dados editados (Priority: P1)

**Goal**: mesmas regras e mensagens do cadastro; nada enviado com campo inválido; foco no primeiro
inválido; valores carregados que já violam a regra exibidos como estão.

**Independent Test**: apagar o nome, e-mail `maria@`, telefone `1199` → "Salvar alterações" →
nada enviado, mensagens pt-BR, foco no nome (quickstart #7).

### Tests for User Story 2 ⚠️

- [X] T033 [P] [US2] Adicionar em `src/app/features/business-edit/business-edit-form/business-edit-form.spec.ts`: com alteração e campo inválido, Salvar faz `markAllAsTouched()`, não emite `submitted` e chama `focusFirstInvalidField()` (foco no primeiro inválido por `FIELD_ORDER`); mensagens "Campo obrigatório.", "Informe um e-mail válido.", "Informe um telefone válido com DDD.", "Use no máximo N caracteres." aparecem após `blur` ou tentativa de envio; `initialValue` que já viola regra (ex.: `details` com 10 caracteres) abre sem erro visível e mostra a mensagem após interação/tentativa (US2-5)
- [X] T034 [P] [US2] Adicionar em `src/app/features/business-edit/business-edit-page.spec.ts` um caso de integração: campos inválidos + Salvar → nenhuma requisição `PUT` (`httpTesting.expectNone`)

### Implementation for User Story 2

- [X] T035 [US2] Implementar `submit()` em `src/app/features/business-edit/business-edit-form/business-edit-form.ts`: ignora se `!hasChanges()` ou `submitting()`; se `form.invalid` → `markAllAsTouched()` + `viewChild(BusinessFormFields).focusFirstInvalidField()` e retorna; senão emite `submitted(toBusinessFormInput(form.getRawValue()))`; garantir que o pré-preenchimento não marca `touched` (US2-5); depende de T033

**Checkpoint**: US1 + US2 funcionando.

---

## Phase 5: User Story 4 - Acesso restrito ao dono do negócio (Priority: P1)

**Goal**: sem sessão → `/login`; sem negócio → `/dashboard` (sem snackbar, formulário nunca
exibido); falha de carga/timeout 30 s → mensagem + "Tentar novamente"; 401 → `/login`.

**Independent Test**: abrir `/dashboard/edit` sem sessão, com cliente sem negócio e com o GET sem
responder por 30 s (quickstart #14, #15, #16).

### Tests for User Story 4 ⚠️

- [X] T036 [P] [US4] Adicionar em `src/app/features/business-edit/state/business-edit.store.spec.ts`: GET `data.business: null` ou 404 → navega `/dashboard` com `replaceUrl: true` sem snackbar e `showForm()` permanece `false`; GET 5xx/rede/envelope inválido → `load-failed`; com `vi.useFakeTimers`, GET sem resposta por 30 s → `load-failed`; `load()` em `load-failed` (retry) volta a `loading` e refaz o GET; `load()` em `ready` é ignorado; sessão ausente → `AuthRedirectService` leva a `/login`; 401 (interceptor completa sem emissão) libera a trava via `finalize`
- [X] T037 [P] [US4] Adicionar em `src/app/features/business-edit/business-edit-page.spec.ts`: `load-failed` exibe bloco `role="alert"` com "Não foi possível carregar seus dados agora. Tente novamente em instantes." e botão "Tentar novamente" que refaz o GET; formulário não é exibido em `loading`/`load-failed`
- [X] T038 [P] [US4] Adicionar em `src/app/app.routes.spec.ts`: `/dashboard/edit` sem sessão (ou expirada/corrompida) → `authGuard` descarta a sessão e leva a `/login`; `/editar-negocio` sem sessão termina em `/login`

### Implementation for User Story 4

- [X] T039 [US4] Completar `load()` em `src/app/features/business-edit/state/business-edit.store.ts`: `not-found` → `router.navigate(['/dashboard'], { replaceUrl: true })` sem snackbar; `invalid`/erro/`TimeoutError` → `load-failed`; sem sessão → `AuthRedirectService` para `/login`; depende de T036
- [X] T040 [US4] Adicionar em `src/app/features/business-edit/business-edit-page.html` o estado `load-failed` (h1 + subtítulo + `role="alert"` com `LOAD_ERROR_TEXT` e botão `RETRY_LABEL` → `store.load()`); depende de T037, T039

**Checkpoint**: todas as P1 (US1, US2, US4) funcionando.

---

## Phase 6: User Story 3 - Cancelar a edição sem perder dados por engano (Priority: P2)

**Goal**: "← Voltar" sem alteração → `/dashboard` direto; com alteração → "Descartar as
alterações?" ("Descartar" / "Continuar editando"); alterar e desfazer conta como sem alteração.

**Independent Test**: quickstart #9 e #10.

### Tests for User Story 3 ⚠️

- [X] T041 [P] [US3] Adicionar em `src/app/features/business-edit/business-edit-form/business-edit-form.spec.ts` (com `MatDialogHarness`): sem alteração "← Voltar" emite `back` sem diálogo; alterar e devolver ao original → sem diálogo (US3-3); com alteração abre diálogo com título "Descartar as alterações?", foco inicial em "Continuar editando"; "Descartar" emite `back`; "Continuar editando" ou Esc fecham mantendo as alterações e não emitem `back`

### Implementation for User Story 3

- [X] T042 [US3] Implementar `onBack()` em `src/app/features/business-edit/business-edit-form/business-edit-form.ts`: se `!hasChanges()` emite `back`; senão abre `DiscardChangesDialog` (de `src/app/features/business-form/discard-changes-dialog/`) com `data: { title: DISCARD_DIALOG_TITLE }` e `ariaLabelledBy` do título, emitindo `back` só quando `afterClosed()` retornar `true` (assinatura com `takeUntilDestroyed`); depende de T041

**Checkpoint**: US3 funcional, sem afetar o descarte do cadastro ("Descartar os dados preenchidos?").

---

## Phase 7: User Story 5 - Tratar falha ao salvar as alterações (Priority: P2)

**Goal**: falhas no `PUT` mostram mensagem pt-BR sem detalhes técnicos, preservam as alterações e
permitem tentar de novo; 404 → snackbar `warning` + `/dashboard`.

**Independent Test**: quickstart #11, #12, #13.

### Tests for User Story 5 ⚠️

- [X] T043 [P] [US5] Escrever `src/app/features/business-edit/services/business-edit-error.mapper.spec.ts`: `HttpErrorResponse` 400 e 422 → `invalid-data`; 404 → `not-found`; rede (status 0), 500, 503, outros status e `TimeoutError` → `generic`; `businessEditFailureMessage(failure)` devolve `GENERIC_FAILURE_TEXT`, `INVALID_DATA_FAILURE_TEXT` ou `NOT_FOUND_TEXT` (nunca texto do servidor)
- [X] T044 [P] [US5] Adicionar em `src/app/features/business-edit/state/business-edit.store.spec.ts`: PUT 400/422 → `submit-failed` + `failureMessage` "Verifique os dados informados e tente novamente."; 500/rede → `submit-failed` + "Não foi possível atualizar seu negócio agora. Tente novamente em instantes."; com `vi.useFakeTimers`, PUT sem resposta por 30 s → `generic`; 2xx com `success: false` → `generic`; 404 → navega `/dashboard` (`replaceUrl`) + snackbar `warning` "Seu negócio não foi encontrado." (`assertive`); novo `submit()` em `submit-failed` limpa a mensagem e refaz o `PUT`; 401 libera a trava e não deixa o store preso em `submitting`
- [X] T045 [P] [US5] Adicionar em `src/app/features/business-edit/business-edit-page.spec.ts` (integração): PUT 500 → `role="alert"` com a mensagem genérica, valores alterados preservados no formulário, nenhum campo destacado em 400; salvar de novo envia outro `PUT`

### Implementation for User Story 5

- [X] T046 [US5] Implementar `mapBusinessEditError(error: unknown): BusinessEditFailure` e `businessEditFailureMessage(failure: BusinessEditFailure): string` em `src/app/features/business-edit/services/business-edit-error.mapper.ts` espelhando `mapBusinessRegistrationError` (corpo do erro não é lido; 401 nunca chega aqui); depende de T043
- [X] T047 [US5] Completar `submit()` em `src/app/features/business-edit/state/business-edit.store.ts`: 2xx com `success === false` → `generic`; erro → `mapBusinessEditError`; `not-found` → `/dashboard` (`replaceUrl`) + `FeedbackSnackbarService` `warning` com `NOT_FOUND_TEXT`; `generic`/`invalid-data` → `status = submit-failed` e `failureMessage = businessEditFailureMessage(...)`; depende de T044, T046
- [X] T048 [US5] Garantir em `src/app/features/business-edit/business-edit-form/business-edit-form.html`/`.ts` que `failureMessage` aparece em `p.failure role="alert"` e que o `enable()` após `submitting` preserva os valores digitados; depende de T045, T047

**Checkpoint**: todas as user stories funcionais e testáveis de forma independente.

---

## Phase 8: Polish & Cross-Cutting Concerns

- [X] T049 [P] Revisar acessibilidade e responsividade em `src/app/features/business-edit/business-edit-page.scss` e `src/app/features/business-edit/business-edit-form/business-edit-form.scss`: 320–1920 px sem rolagem horizontal, barra "Salvar alterações" fixa e sempre visível, foco visível, contraste com tokens existentes (contracts/business-edit-ui.md §5)
- [X] T050 [P] Verificar ausência de `console.*`, `any` e acesso direto ao DOM em `src/app/features/business-edit/` e `src/app/features/business-form/` (`grep -rn "console\.\|: any\|document\.\|nativeElement" ...` sem ocorrências em código de produção)
- [X] T051 Rodar `npm test`, `npm run lint:colors`, `npm run lint:contrast` e `npm run build` na raiz; tudo verde e sem saída no console durante os testes
- [ ] T052 Executar a validação manual de `specs/010-update-business/quickstart.md` (#1–#21), incluindo a regressão do cadastro (#18) e o console limpo (#21); registrar a pendência de backend sobre a forma da resposta 404 do `PUT` (research R-03) se não confirmada

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: sem dependências.
- **Foundational (Phase 2)**: depende de T001 — BLOQUEIA todas as user stories. Ordem interna:
  T002 → T003 → T004 → T005 → T006 → T007 → T008 → (T009 → T010) → T011 → T012 → T013 → T014 →
  T015 → T016; T017 → T018 em paralelo após T003.
- **US1 (Phase 3)**: depende da Phase 2. MVP.
- **US2 (Phase 4)**: depende de US1 (estende `BusinessEditForm` e a página).
- **US4 (Phase 5)**: depende de US1 (estende `BusinessEditStore` e a página); independente de US2.
- **US3 (Phase 6)**: depende de US1 (`BusinessEditForm`) e de T014 (diálogo movido); independente
  de US2/US4.
- **US5 (Phase 7)**: depende de US1 (store e formulário); independente de US2/US3/US4.
- **Polish (Phase 8)**: depende das stories desejadas.

### User Story Dependencies

- **US1 (P1)**: após Foundational — base da página, formulário, store e rotas.
- **US2 (P1)**, **US4 (P1)**, **US3 (P2)**, **US5 (P2)**: após US1; entre si só compartilham
  arquivos (`business-edit-form.ts`, `business-edit.store.ts`, specs), então rodam em sequência
  quando tocam o mesmo arquivo: US2 e US3 mexem no formulário; US4 e US5 mexem no store.
  Pares paralelizáveis: (US2 ‖ US4) e (US3 ‖ US5).

### Within Each User Story

- Specs escritas primeiro e falhando → modelos → mappers → store → componentes → rotas.
- Commit ao fim de cada tarefa ou grupo lógico.

### Parallel Opportunities

- Phase 2: T009 (spec da regra de alteração) e T017 (spec do PUT) em paralelo com a extração.
- US1: T019, T020, T021, T022, T023 (specs) em paralelo; T024 e T025 em paralelo.
- US2: T033 ‖ T034. US4: T036 ‖ T037 ‖ T038. US3: T041. US5: T043 ‖ T044 ‖ T045.
- Polish: T049 ‖ T050.

---

## Parallel Example: User Story 1

```bash
# Specs da US1 juntas (devem falhar):
Task: "T019 business-edit-load.mapper.spec.ts"
Task: "T020 business-edit.store.spec.ts (caminho feliz)"
Task: "T021 business-edit-form.spec.ts (caminho feliz)"
Task: "T022 business-edit-page.spec.ts (integração)"
Task: "T023 app.routes.spec.ts (/dashboard/edit e redirect)"

# Conteúdo e modelos juntos:
Task: "T024 business-edit-content.ts"
Task: "T025 models/ (status, load-result, failure)"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1 (T001) — linha de base verde.
2. Phase 2 (T002–T018) — extração sem regressão do cadastro + `PUT`.
3. Phase 3 (T019–T032) — edição com pré-preenchimento e salvamento.
4. **STOP and VALIDATE**: quickstart #1, #2, #5, #6, #17, #18.

### Incremental Delivery

1. Setup + Foundational → cadastro idêntico, base pronta.
2. US1 → MVP (editar e salvar).
3. US2 + US4 → validação e acesso (completa as P1).
4. US3 + US5 → descarte e falhas de envio (P2).
5. Polish → quickstart completo.

---

## Notes

- [P] = arquivos diferentes, sem dependência de tarefa incompleta.
- `BusinessCard` não muda: o link "Editar" já usa `toRouterLink(AppPaths.editBusiness)`.
- Pendência de backend: forma da resposta 404 do `PUT` assumida igual à do DELETE (R-03); se
  diferir, só `business-edit-error.mapper.ts` muda.
- CORS do backend precisa liberar `PUT` com `Authorization` e `Content-Type` a partir de
  `http://localhost:4200`.
