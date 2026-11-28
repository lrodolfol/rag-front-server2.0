# Research: Edição do negócio do cliente

Sem itens `NEEDS CLARIFICATION` no Technical Context: o endereço/formato do PUT veio do input do
usuário (`.mine/update-business/plan.md`) e a dúvida de comportamento (`descricao` opcional) foi
resolvida na spec (Clarifications, 2026-11-28). Abaixo, as decisões técnicas.

## R-01 — Endereço e chamada do PUT

- **Decision**: `PUT {API_BASE_URL}/{clientId}/business` (`{env-api-auth}/api/v1/{clientId}/business`
  do input = `environment.apiBaseUrl` + `/{clientId}/business`; dev
  `http://localhost:5170/api/v1/{clientId}/business`). Novo método
  `BusinessApiService.updateClientBusiness(clientId: number, request: BusinessRequestDto):
  Observable<ApiResponseDto<BusinessResponseDataDto>>`, reutilizando o `businessUrl(clientId)`
  privado. `clientId` lido da sessão (`AuthSessionService.read()`).
- **Rationale**: mesmo recurso do GET/POST/DELETE; a URL fica sob `API_BASE_URL`, então o
  `authTokenInterceptor` inclui `Authorization` e trata 401 sem mudança.
- **Alternatives considered**: `PATCH` só com campos alterados (o backend expõe `PUT` com corpo
  completo; spec, Assumptions "Envio completo"); `clientId` fixo `1` como no exemplo (errado).

## R-02 — Corpo do PUT = corpo do POST

- **Decision**: o corpo é idêntico ao do cadastro (feature 008): `name`, `descricao`, `email`,
  `address`, `telephone`, `detalhes`; opcionais vazios → `null`; telefone só com dígitos (o exemplo
  `"35 9 95678901"` do input é aceito pelo backend, mas enviamos dígitos como no POST). O DTO
  `RegisterBusinessRequestDto` é movido para `core/business/business-request.dto.ts` como
  `BusinessRequestDto` e o mapper `toRegisterBusinessRequestDto` vira `toBusinessRequestDto`
  (em `features/business-form/services/business-form-input.mapper.ts`).
- **Rationale**: um único contrato para o mesmo recurso; o serviço em `core/` deixa de importar
  tipo de `features/` (dependência invertida existente).
- **Alternatives considered**: DTO duplicado `UpdateBusinessRequestDto` (mesmas chaves — duplicação
  sem ganho).

## R-03 — Resultado do PUT

- **Decision**: mapper `features/business-edit/services/business-edit-error.mapper.ts` +
  verificação de envelope no store (padrão do cadastro):
  - 2xx com `success !== false` → sucesso;
  - 2xx com `success === false` → `generic`;
  - `HttpErrorResponse` 400 ou 422 → `invalid-data` (nenhum campo destacado; corpo não lido);
  - `HttpErrorResponse` 404 → `not-found` (FR-017);
  - rede, 5xx, outros status, `TimeoutError` (30 s) → `generic`;
  - 401 nunca chega ao mapper (interceptor completa com `EMPTY` e redireciona; `finalize` libera a
    trava).
- **Rationale**: espelha `mapBusinessRegistrationError`; a mensagem do servidor nunca chega à tela
  (FR-016).
- **Pendência de backend**: o input não traz exemplo de 404 para o PUT; assume-se o mesmo
  significado do DELETE ("Não há negócio cadastrado para este cliente."). Se o backend responder
  outro status para "negócio inexistente", só o mapper muda.
- **Alternatives considered**: mapear `error.errors` do 400 para os campos (spec US5-2 veda destacar
  campos com base no serviço).

## R-04 — Origem dos dados de pré-preenchimento

- **Decision**: a página sempre consulta `GET {API_BASE_URL}/{clientId}/business` ao abrir
  (`BusinessEditStore` provido pela página: um por visita, inclusive URL digitada, F5 e
  voltar/avançar). Sem reaproveitar o estado do `DashboardStore`.
- **Rationale**: o `Business` do dashboard só tem `name` e o `DashboardStore` morre com a página;
  compartilhar estado exigiria store em `root` + invalidação. Uma consulta extra (< 3 s) é
  irrelevante e garante dados atuais. A spec permite ("podem ser reaproveitados").
- **Alternatives considered**: `router` state com o negócio (some no F5 e exige o GET de qualquer
  forma); ampliar `Business`/`toBusinessLoadResult` para todos os campos (muda o modelo do
  dashboard sem necessidade).

## R-05 — Mapeamento GET → valores do formulário

- **Decision**: `toBusinessEditLoadResult(response)` em
  `features/business-edit/services/business-edit-load.mapper.ts`, defensivo (`unknown` +
  `isRecord`), mesmas regras de forma de `toBusinessLoadResult`:
  - envelope inválido / `success === false` / `data` não objeto → `invalid`;
  - `data.business === null` → `not-found`;
  - `business.name` sem texto legível → `invalid`;
  - caso contrário `found` com `BusinessFormValue`: `name`, `description`, `details`, `address`,
    `email` = string recebida **sem trim** (US2-5: "exibidos como estão") ou `''` se ausente/`null`
    /não string; `telephone` = `formatPhone(extractDigits(valor))` ou `''`.
  Erros (404 → `not-found`; demais → `invalid`) reutilizam `errorToBusinessLoadResult` mapeado
  para o tipo da edição.
- **Rationale**: FR-007 e US1-3 (nada de "null"/"undefined"); telefone com a máscara de exibição
  (US1-2, edge case `35995678901` → `(35) 99567-8901`).
- **Alternatives considered**: `trim` na carga (alteraria o valor original e marcaria alteração
  ao salvar sem o cliente mexer — a comparação já faz trim dos dois lados, R-07).

## R-06 — Estratégia de reaproveitamento do formulário do cadastro

- **Decision**: extrair da feature 007, sem mudança de comportamento:
  - `core/forms/`: `trimmedMinLength`, `brazilianPhoneValidator`, `extractDigits`/`formatPhone`;
  - `features/business-form/`: textos comuns (`business-form-content.ts`), `BusinessFormField` +
    `FIELD_ORDER`, `BusinessFormValue`, `BusinessFormInput`, `businessFieldMessage`,
    `toBusinessFormInput`/`toBusinessRequestDto`, `createBusinessForm(formBuilder)` (FormGroup com
    os validadores atuais) e o componente `BusinessFormFields` (os 3 `mat-card` com campos,
    contadores, dica, máscara do telefone e `focusFirstInvalidField()`; recebe o `FormGroup` por
    `input.required`), além do `DiscardChangesDialog` (MOVIDO).
  - `BusinessRegistrationForm` e o novo `BusinessEditForm` ficam só com o que é próprio de cada
    tela: "← Voltar", barra fixa de envio, mensagem de falha, regra de descarte e de envio.
- **Rationale**: FR-006/FR-008 pedem regras idênticas; com 2 consumidores a extração é justificada
  (Princípio VII); a spec pede tela separada, sem transformar o cadastro em edição.
- **Alternatives considered**: `BusinessRegistrationForm` com `mode`/`initialValue` (condicionais de
  texto, descarte e envio espalhadas num componente só); copiar template/validações (divergência);
  importar da pasta `business-registration/` direto (edição dependeria da implementação interna do
  cadastro, e o componente de campos não existe isolado hoje).

## R-07 — O que conta como "alteração"

- **Decision**: função pura `hasBusinessChanges(current: BusinessFormValue, initial:
  BusinessFormValue): boolean` em `features/business-form/services/business-form-changes.ts`:
  normaliza os dois lados com `toBusinessFormInput` (trim, vazio → `null`, telefone só dígitos) e
  compara campo a campo. No `BusinessEditForm`: `formValue = toSignal(form.valueChanges →
  getRawValue())` e `hasChanges = computed(() => hasBusinessChanges(formValue(), initialValue()))`.
  `hasChanges` controla o `disabled` de "Salvar alterações" (FR-010), a guarda do `submit()`
  (SC-007) e a confirmação do "← Voltar" (FR-012).
- **Rationale**: cobre os edge cases da spec: espaços nas pontas não contam (FR-009), voltar ao
  valor original não conta (US3-3), apagar um opcional conta (vira `null`), telefone com outra
  formatação e mesmos dígitos não conta.
- **Alternatives considered**: `form.dirty`/`pristine` (não volta a `pristine` ao desfazer a
  alteração, nem ignora espaços); comparação crua sem normalizar (falso positivo com espaços e
  máscara).

## R-08 — Rotas e `AppPaths`

- **Decision**: `AppPaths.editBusiness` passa a `'dashboard/edit'` (o link do `BusinessCard` muda
  sozinho); nova chave `AppPaths.legacyEditBusiness = 'editar-negocio'` com `pathMatch: 'full'`,
  `redirectTo: AppPaths.editBusiness` (o destino aplica o `authGuard`). Rota
  `dashboard/edit` irmã de `dashboard` (não filha), lazy, título `'Editar negócio — AchaLocal'`
  (FR-020). Com isso `loadComingSoonPage` e `features/coming-soon/` ficam sem uso e são removidos
  (testes de rota que esperavam `app-coming-soon-page` são reescritos).
- **Rationale**: consistência com `/dashboard/new` (feature 007, research R-04 da 007) e com o
  redirect de `/cadastrar-negocio`; FR-001/FR-002.
- **Alternatives considered**: manter `/editar-negocio` como endereço principal (inconsistente com
  `/dashboard/new`); rota filha de `dashboard` (transformaria a página em layout).

## R-09 — Sucesso e "negócio não encontrado"

- **Decision**: o store navega para `/dashboard` com `replaceUrl: true` e abre o snackbar pelo
  `FeedbackSnackbarService` (5 s, ação "Fechar", `polite` no sucesso, `assertive` no aviso):
  sucesso → "Negócio atualizado com sucesso." (`success`); 404 → "Seu negócio não foi encontrado."
  (`warning`). O dashboard recarrega o negócio ao abrir (feature 006), exibindo os dados novos.
  O carregamento inicial com `not-found` navega para `/dashboard` sem snackbar (US4-2).
- **Rationale**: mesmo padrão do cadastro (FR-015 "mesmo padrão de aviso"); `replaceUrl` evita
  voltar à edição pelo botão voltar; snackbar não persiste, logo não reaparece no F5.
- **Alternatives considered**: mensagem na própria tela de edição (a spec pede ida imediata ao
  dashboard).

## R-10 — Diálogo de descarte

- **Decision**: `DiscardChangesDialog` movido para `features/business-form/discard-changes-dialog/`
  e passa a receber `{ title: string }` por `MAT_DIALOG_DATA`; ações "Continuar editando"
  (`cdkFocusInitial`, fecha com `false`) e "Descartar" (fecha com `true`) inalteradas. Cadastro
  abre com "Descartar os dados preenchidos?"; edição com "Descartar as alterações?". O
  `ariaLabelledBy` aponta para o título.
- **Rationale**: único texto diferente entre os usos; o resto (a11y, foco, teclado) já está
  validado na 007.
- **Alternatives considered**: segundo diálogo idêntico (duplicação).

## R-11 — Concorrência, timeout e saída durante o envio

- **Decision**: `BusinessEditStore` replica a trava do cadastro: `requestInFlight` +
  conjuntos de status permitidos (`load` só em `loading`/`load-failed`; `submit` só em
  `ready`/`submit-failed`); `timeout(30_000)`; `finalize` libera a trava (inclusive 401 sem
  emissão); `takeUntilDestroyed` cancela a assinatura se a página for destruída. O formulário
  é desabilitado durante `submitting` (efeito `disable()`/`enable()`, preservando valores).
- **Rationale**: FR-014, SC-005, SC-007 e edge case "sai da página durante o envio" (nenhum erro
  visível; o servidor pode ou não ter concluído — o dashboard reflete o estado real ao abrir).
- **Alternatives considered**: `exhaustMap` sobre um `Subject` de envios (mais indireção para o
  mesmo efeito; o padrão do projeto é a trava explícita).

## R-12 — `descricao` opcional apesar do exemplo de 400

- **Decision**: "Descrição rápida" segue opcional (até 150), vazio → `null` (Clarifications). Se o
  backend rejeitar, o 400 cai em `invalid-data` (US5-2).
- **Rationale**: decisão de negócio já tomada na spec; o front não antecipa regra do backend.
- **Alternatives considered**: tornar obrigatória só na edição (divergiria do cadastro, FR-006).
