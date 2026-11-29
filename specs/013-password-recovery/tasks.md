---

description: "Tarefas da feature Recuperação de Senha do Cliente"
---

# Tasks: Recuperação de Senha do Cliente

**Input**: documentos em `specs/013-password-recovery/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md),
[data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Tests**: incluídos, porque a constitution (Princípio VI) os exige e o plano os lista. Vitest +
jsdom (`npm test -- --watch=false`), com globais (`describe`, `it`, `vi`).

**Organization**: tarefas agrupadas por user story.

## Convenções (valem para todas as tarefas)

- Abreviações de caminho: `APP` = `src/app`, `PR` = `src/app/features/password-recovery`.
- Componentes standalone, `ChangeDetectionStrategy.OnPush`, Signals, novo control flow, sem `any`,
  sem `subscribe()` em componentes. Nomes em inglês, textos ao usuário em português.
- Textos, tempos e limites vêm de `PR/password-recovery-content.ts` (T005) ou de
  `APP/core/forms/password-rules.ts` (T003). Não escrever textos soltos nos templates.
- Cores só por tokens `var(--app-color-*)`. Nenhuma dependência nem ícone novo.
- A grafia `pass-recuvery` e `recuvery` vem do back-end e **deve ser mantida**.
- Senhas e dados do link nunca vão para storage, log, console ou mensagem (FR-016).
- Todas as propriedades de DTOs e models são `readonly`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: pode rodar em paralelo (arquivos diferentes, sem depender de tarefa incompleta)
- **[Story]**: US1, US2 ou US3

---

## Phase 1: Setup

- [X] T001 Rodar `npm test -- --watch=false` e `npm run build` na raiz do repositório (definida em `package.json`) e anotar o estado de partida; se algo já falhar, informar antes de alterar código

---

## Phase 2: Foundational (bloqueia todas as stories)

**Purpose**: caminhos, extrações para `core/` sem mudança de comportamento, textos e estilos.

- [X] T002 [P] Em `APP/core/routing/app-paths.ts`, acrescentar a `AppPaths`: `forgotPassword: 'forgot-password'`, `resetPassword: 'reset-password'`, `passwordResetLink: ':clientIdentificationHash/pass-recuvery/:keyHash'`, `incompletePasswordResetLink: ':clientIdentificationHash/pass-recuvery'`
- [X] T003 Extrair as regras de senha: criar `APP/core/forms/password-rules.ts` com `PASSWORD_MIN_LENGTH = 8`, `PASSWORD_MAX_LENGTH = 64`, `PASSWORD_HINT_TEXT`, `PASSWORD_TOO_SHORT_TEXT`, `PASSWORD_MISSING_LETTER_TEXT`, `PASSWORD_MISSING_NUMBER_TEXT` (mesmos valores de `APP/features/register/register-content.ts`) e removê-los de `register-content.ts`; mover com `git mv` `APP/features/register/validators/password-strength.validator.ts` e `.spec.ts` para `APP/core/forms/`, importando o limite de `./password-rules`; atualizar os imports em `APP/features/register/register-form/register-form.ts`, `APP/features/register/services/registration-field-message.ts` e `registration-field-message.spec.ts`. Não alterar o `PASSWORD_MAX_LENGTH` próprio de `APP/features/login/login-content.ts`
- [X] T004 Extrair os dados do link: criar `APP/core/routing/secret-link.ts` com `interface SecretLink { readonly clientIdentificationHash: string; readonly keyHash: string }` (documentar que são sigilosos); mover com `git mv` `APP/features/email-confirmation/services/confirmation-link.mapper.ts` e `.spec.ts` para `APP/core/routing/secret-link.mapper.ts` e `.spec.ts`, renomeando `toConfirmationLink` para `toSecretLink` e mantendo o padrão `^[A-Za-z0-9_-]+$` (retorna `null` se algum faltar ou estiver malformado); apagar `APP/features/email-confirmation/models/confirmation-link.ts`; atualizar `ConfirmationLink`/`toConfirmationLink` em `APP/core/auth/auth-api.service.ts`, `APP/features/email-confirmation/email-confirmation-page.ts` e `APP/features/email-confirmation/state/email-confirmation.store.ts`
- [X] T005 [P] Criar `PR/password-recovery-content.ts` (modelo: `APP/features/email-confirmation/email-confirmation-content.ts`) com: `PASSWORD_RECOVERY_PAGE_TITLE = 'Recuperar senha — AchaLocal'`, `PASSWORD_RESET_PAGE_TITLE = 'Redefinir senha — AchaLocal'`, `PASSWORD_REQUEST_TIMEOUT_MS = 15_000` (usado nas duas telas), `PASSWORD_RESET_REDIRECT_DELAY_MS = 3_000`, `EMAIL_MAX_LENGTH = 254`, `PASSWORD_RECOVERY_NAVIGATION_ITEMS` (`{ label: 'início', icon: 'home', path: AppPaths.home }`) e o objeto `PASSWORD_RECOVERY_CONTENT` (`as const`) com todos os textos abaixo.
  Comuns: "Campo obrigatório", "Informe um e-mail válido", "voltar ao login", "Muitas tentativas. Aguarde alguns minutos e tente novamente.", "Mostrar senha", "Ocultar senha".
  Pedido: título "Recuperar senha", subtítulo "Informe o e-mail cadastrado para receber o link.", rótulo "E-mail", botão "enviar link", spinner "Enviando pedido", aceite padrão "Se o e-mail estiver cadastrado, enviaremos um link para redefinir a senha em instantes.", "enviar para outro e-mail ou tentar de novo", indisponível "Não foi possível enviar o pedido agora. Tente novamente em instantes."
  Redefinição: título "Redefinir senha", rótulos "nova senha" e "confirmar nova senha", botão "redefinir senha", spinner "Redefinindo senha", "As senhas não são iguais.", título de sucesso "Senha redefinida", sucesso padrão "Senha redefinida com sucesso! Entre com a nova senha.", "Você será levado ao login em instantes.", "ir para o login", título "Link inválido", link ausente "Link de redefinição inválido. Abra novamente o link do e-mail ou peça um novo.", link recusado "Este link de redefinição é inválido ou expirou.", "pedir um novo link", indisponível "Não foi possível redefinir sua senha agora. Tente novamente em instantes."
- [X] T006 [P] Criar `src/styles/_auth-form.scss` com os estilos de `APP/features/register/register-form/register-form.scss` (`:host`, `.form`, `.heading`, `.heading-icon`, `.title`, `.subtitle`, `.field`, `.notice`, `.notice--error`, `.actions`), acrescentando `flex-wrap: wrap` em `.actions`. Nesta extração, não alterar os estilos de login nem de cadastro (o ajuste no login é o de T021)
- [X] T007 Rodar `npm test -- --watch=false` e `npm run build` (scripts de `package.json`): as extrações de T003 e T004 não podem quebrar nenhum teste

**Checkpoint**: suíte verde; as stories podem começar.

---

## Phase 3: User Story 1 - Pedir o link de redefinição (Priority: P1) 🎯 MVP

**Goal**: link "Esqueci minha senha" no login e tela `/forgot-password` que envia o pedido.

**Independent Test**: em `/login`, seguir o link, enviar um e-mail válido e ver um único `POST` sem
`Authorization` e a confirmação no lugar do formulário (quickstart 1–4, 10, 12).

### Implementação

- [X] T008 [P] [US1] Criar em `PR/request/models/`: `password-recovery-request.dto.ts` (`PasswordRecoveryRequestDto { email: string }`), `password-recovery-status.ts` (`'idle' | 'submitting' | 'sent' | 'failed'`), `password-recovery-failure.ts` (`PasswordRecoveryFailure { message: string | null; emailError: string | null }`) e `password-recovery-result.ts` (`{ kind: 'sent'; message: string } | { kind: 'failed'; failure: PasswordRecoveryFailure }`)
- [X] T009 [US1] Em `APP/core/auth/auth-api.service.ts`, adicionar `requestPasswordRecovery(request: PasswordRecoveryRequestDto): Observable<ApiResponseDto<null>>` fazendo `POST ${apiBaseUrl}/client/new-pass-recuvery-request` com `context: new HttpContext().set(PUBLIC_REQUEST, true)`, sem tratar erros
- [X] T010 [US1] Em `APP/core/auth/auth-api.service.spec.ts`, testar `requestPasswordRecovery`: método, URL exata, corpo, `context.get(PUBLIC_REQUEST) === true` e erro repassado sem tratamento
- [X] T011 [P] [US1] Criar `PR/request/services/password-recovery-result.mapper.ts` com `toPasswordRecoveryResult(response: unknown)` e `errorToPasswordRecoveryResult(error: unknown)`, usando `parseApiResponseBody`/`readableMessage` de `APP/core/api/api-response-body.ts` (modelo: `APP/features/email-confirmation/services/email-confirmation-result.mapper.ts`). Regras: 2xx com `success !== false` → `sent` com `message` do corpo ou o texto padrão (ignorar `statusCode` do corpo); HTTP 400 com `error.errors.email` (chave sem diferenciar maiúsculas) → `emailError` = 1ª mensagem, `message: null`; 429 → texto de muitas tentativas; outro 4xx (exceto 408) ou 2xx com `success: false` → `message` / `error.detail`, senão indisponibilidade; 408, 5xx, status 0, timeout ou erro não-HTTP → indisponibilidade. Nunca expor `instance` nem `correlationId`
- [X] T012 [US1] Criar `PR/request/services/password-recovery-result.mapper.spec.ts` cobrindo cada regra de T011, incluindo corpo de erro como string JSON (exemplos em `specs/013-password-recovery/contracts/password-recovery-api.md` §1)
- [X] T013 [P] [US1] Criar `PR/request/services/password-recovery-field-message.ts` e `.spec.ts`: de `ValidationErrors | null` para mensagem, na prioridade `server` (texto do serviço) → `required`/`blank` ("Campo obrigatório") → `email` ("Informe um e-mail válido") → `null`
- [X] T014 [US1] Criar `PR/request/state/password-recovery.store.ts` (`@Injectable()`, modelo: `APP/features/register/state/registration.store.ts`) com signals somente leitura `status`, `message`, `failure`, computeds `isSubmitting` e `formErrorMessage`, e os métodos `submit(email: string)` (ignora se já enviando; envia `{ email: email.trim() }`; `timeout(PASSWORD_REQUEST_TIMEOUT_MS)`, `map`/`catchError` para o mapper de T011, `takeUntilDestroyed`) e `reset()` (volta a `idle`, limpa `message` e `failure`)
- [X] T015 [US1] Criar `PR/request/state/password-recovery.store.spec.ts`: transições `idle → submitting → sent → idle` e `failed → submitting`, trim do e-mail, uma só requisição com envio repetido, timeout de 15 s com fake timers
- [X] T016 [US1] Criar `PR/request/password-recovery-form/password-recovery-form.ts|html|scss` (`app-password-recovery-form`, modelo: `APP/features/register/register-form/`): cabeçalho com `mat-icon svgIcon="mail"`, título e subtítulo; campo `outline` `type="email"` `autocomplete="email"` `formControlName="email"` com `[maxlength]` 254 e validadores `Validators.required`, `notBlankValidator`, `trimmedEmailValidator` (ambos de `APP/core/forms/`), `Validators.maxLength(EMAIL_MAX_LENGTH)`; aviso `role="alert"` com `store.formErrorMessage()`; `.actions` com spinner, link "voltar ao login" (`routerLink` para `AppPaths.login`) e botão "enviar link". `effect` sobre `store.status()`: `submitting` desabilita o form; `failed` chama `enable()` e **depois** aplica `setErrors({ server: emailError })` + `markAsTouched()`, sem limpar o campo. Formulário inválido: `markAllAsTouched()`, foco no campo, sem envio. SCSS: `@use '../../../../../styles/auth-form';`
- [X] T017 [US1] Criar `PR/request/password-recovery-form/password-recovery-form.spec.ts` (modelo: `APP/features/login/login-form/login-form.spec.ts`): vazio e `abc` não enviam e mostram a mensagem; envio válido uma vez; campo e botão bloqueados com spinner; erro do serviço no campo; aviso de falha com o e-mail mantido
- [X] T018 [US1] Criar `PR/request/password-recovery-page.ts|html|scss` (`app-password-recovery-page`, `providers: [PasswordRecoveryStore]`): `SiteHeader` com `PASSWORD_RECOVERY_NAVIGATION_ITEMS`, bloco de até 420 px (copiar o layout de `APP/features/email-confirmation/email-confirmation-page.scss`, incluindo `.state`, `.state-icon`, `.actions`). Se `status() === 'sent'`: bloco `.state` `role="status"` com ícone `check`, `store.message()`, link "voltar ao login" e botão `type="button"` "enviar para outro e-mail ou tentar de novo" que chama `store.reset()`; senão, `<app-password-recovery-form />`
- [X] T019 [US1] Criar `PR/request/password-recovery-page.spec.ts`: mostra o formulário; no aceite mostra a mensagem do serviço (e o texto padrão sem `message`) no lugar do formulário; "enviar para outro e-mail" reabre o formulário vazio
- [X] T020 [US1] Em `APP/app.routes.ts`, adicionar antes de `...DEV_ROUTES` a rota `AppPaths.forgotPassword` com `title: PASSWORD_RECOVERY_PAGE_TITLE`, `canActivate: [guestGuard]` e `loadComponent` de `./features/password-recovery/request/password-recovery-page`
- [X] T021 [US1] Em `APP/features/login/login-form/login-form.html|ts|scss`, colocar dentro de `.actions`, ao lado do botão "entrar", `<a mat-button [routerLink]="forgotPasswordLink">` com o texto "Esqueci minha senha" (constante `FORGOT_PASSWORD_LABEL` em `APP/features/login/login-content.ts`; link por `toRouterLink(AppPaths.forgotPassword)`); importar `RouterLink`; adicionar `flex-wrap: wrap` a `.actions`. O link não envia nem valida o formulário
- [X] T022 [US1] Em `APP/features/login/login-form/login-form.spec.ts`, testar que o link existe em `.actions` com `href="/forgot-password"` e que clicar nele não chama `store.submit` nem exibe erros de validação; conferir que `APP/features/login/login-page.spec.ts` continua passando (adicionar `provideRouter([])` se faltar)
- [X] T023 [US1] Em `APP/app.routes.spec.ts`: pré-carregar a página no `beforeAll`; testar que `/forgot-password` abre sem sessão com o título certo, que com sessão vai para `/dashboard`, e que o clique em "Esqueci minha senha" no `/login` leva a `/forgot-password`

**Checkpoint**: US1 funciona e pode ser validada sozinha.

---

## Phase 4: User Story 2 - Definir a nova senha pelo link (Priority: P1) 🎯 MVP

**Goal**: o link do e-mail abre `/reset-password`, a senha é trocada e o cliente chega ao login.

**Independent Test**: abrir `/{hash}/pass-recuvery/{key}`, informar duas senhas válidas iguais e ver
um único `PUT`, o sucesso e `/login` após 3 s (quickstart 5–7, 11).

### Implementação

- [X] T024 [P] [US2] Criar em `PR/reset/models/`: `password-reset-request.dto.ts` (`PasswordResetRequestDto { newPassword: string; newPasswordConfirmation: string }`), `password-reset-status.ts` (`'idle' | 'submitting' | 'succeeded' | 'failed' | 'invalid-link'`), `password-reset-failure.ts` (união: `{ kind: 'link-rejected'; message: string }` | `{ kind: 'invalid-fields'; message: string; fieldErrors: Partial<Record<'newPassword' | 'newPasswordConfirmation', string>> }` | `{ kind: 'rate-limited' | 'unavailable'; message: string }`) e `password-reset-result.ts` (`{ kind: 'succeeded'; message: string } | PasswordResetFailure`)
- [X] T025 [US2] Em `APP/core/auth/auth-api.service.ts`, adicionar `resetPassword(link: SecretLink, request: PasswordResetRequestDto): Observable<ApiResponseDto<null>>` fazendo `PUT ${apiBaseUrl}/client/{encodeURIComponent(clientIdentificationHash)}/pass-recuvery/{encodeURIComponent(keyHash)}` com `PUBLIC_REQUEST` ligado, sem tratar erros
- [X] T026 [US2] Em `APP/core/auth/auth-api.service.spec.ts`, testar `resetPassword`: `PUT`, URL exata, corpo, `PUBLIC_REQUEST === true`, codificação dos dois segmentos (`a/b`, `c?d`) e erro repassado
- [X] T027 [P] [US2] Criar `PR/reset/services/password-reset-link.holder.ts` (`@Injectable({ providedIn: 'root' })`, só memória) com `set(link: SecretLink | null)` e `take(): SecretLink | null` (devolve e apaga), e `password-reset-link.holder.spec.ts`
- [X] T028 [US2] Criar `PR/reset/guards/password-reset-link.guard.ts` (`passwordResetLinkGuard: CanActivateFn`): grava `toSecretLink(route.paramMap)` no holder e devolve `inject(Router).createUrlTree([toRouterLink(AppPaths.resetPassword)])`; sem `replaceUrl` explícito e sem `history.state` (research R-03). Criar `password-reset-link.guard.spec.ts` para link completo, malformado e sem `keyHash`
- [X] T029 [P] [US2] Criar `PR/reset/validators/passwords-match.validator.ts` e `.spec.ts`: validador de `FormGroup` que devolve `{ passwordsMismatch: true }` quando `newPassword` e `newPasswordConfirmation` estão preenchidos e são diferentes (comparação exata, sem trim)
- [X] T030 [P] [US2] Criar `PR/reset/services/password-reset-field-message.ts` e `.spec.ts`: de `ValidationErrors | null` para mensagem, na prioridade `server` → `required` → `minLength` → `missingLetter` → `missingNumber` → `passwordsMismatch` ("As senhas não são iguais.") → `null`, com os textos de `APP/core/forms/password-rules.ts`
- [X] T031 [P] [US2] Criar `PR/reset/services/password-reset-result.mapper.ts` e `.spec.ts` com `toPasswordResetResult(response: unknown)` (2xx com `success !== false` → `succeeded` com `message` ou o texto padrão; `statusCode` do corpo ignorado) e `errorToPasswordResetResult(error: unknown)`, que nesta fase devolve sempre `unavailable` (as demais classes entram em T041)
- [X] T032 [US2] Criar `PR/reset/state/password-reset.store.ts` (`@Injectable()`): signals somente leitura `status`, `message`, `failure`, computed `isSubmitting`; `start(link: SecretLink | null)` (guarda em campo privado; `null` → `invalid-link` com o texto de link ausente); `submit(request: PasswordResetRequestDto)` (ignora sem link ou já enviando; senhas como digitadas; `timeout(PASSWORD_REQUEST_TIMEOUT_MS)`, mapper de T031, `takeUntilDestroyed`); falha → `failed`, mantendo o link para reenvio. No sucesso: `AuthSessionService.clear()` imediatamente, descarta o link, `succeeded` e `timer(PASSWORD_RESET_REDIRECT_DELAY_MS)` → `goToLogin()`; `goToLogin()` navega para `/login` com `replaceUrl: true`
- [X] T033 [US2] Criar `PR/reset/state/password-reset.store.spec.ts`: um só `PUT` com envio repetido; sessão apagada no aceite e nunca em falha; navegação após 3 s (fake timers) e por `goToLogin()`; timeout de 15 s; nenhum envio sem link
- [X] T034 [US2] Criar `PR/reset/password-reset-form/password-reset-form.ts|html|scss` (`app-password-reset-form`, modelo: `APP/features/register/register-form/`): cabeçalho com `mat-icon svgIcon="login"` e título "Redefinir senha"; campos `outline` `newPassword` (obrigatório, `passwordStrengthValidator`, máx. 64, com `mat-hint` das regras) e `newPasswordConfirmation` (obrigatório, máx. 64), ambos com `autocomplete="new-password"`, `[maxlength]="64"`, ocultos por padrão e cada um com seu botão mostrar/ocultar (`visibility`/`visibility_off`, `aria-label`, `aria-pressed`); `passwordsMatchValidator` no grupo; `ErrorStateMatcher` no campo de confirmação para o `mat-error` refletir o erro do grupo após `touched` ou envio (research R-09). Botão "redefinir senha" e spinner; `submitting` bloqueia campos e botões; `failed` reabilita **sem limpar os campos** e mostra aviso `role="alert"` com `failure().message`. Inválido: `markAllAsTouched()`, foco no 1º campo inválido, sem envio. SCSS: `@use '../../../../../styles/auth-form';`
- [X] T035 [US2] Criar `PR/reset/password-reset-form/password-reset-form.spec.ts`: senhas diferentes mostram "As senhas não são iguais." sem envio; a mensagem some ao corrigir qualquer um dos campos; senha fraca informa a regra; envio válido uma vez; bloqueio durante o envio; campos mantidos na falha; mostrar/ocultar independentes
- [X] T036 [US2] Criar `PR/reset/password-reset-page.ts|html|scss` (`app-password-reset-page`, `providers: [PasswordResetStore]`): no construtor, `store.start(inject(PasswordResetLinkHolder).take())` (uma única vez, sem guardar o link no componente); mesmo layout da página de T018; `@switch (store.status())`: `succeeded` → `.state` `role="status"` com ícone `check`, "Senha redefinida", `store.message()`, aviso de redirecionamento e botão "ir para o login"; `@default` → `<app-password-reset-form />` (a mesma instância em `idle`, `submitting` e `failed`)
- [X] T037 [US2] Criar `PR/reset/password-reset-page.spec.ts`: com link no holder mostra o formulário; no aceite mostra o sucesso, some o formulário e o botão leva ao login
- [X] T038 [US2] Em `APP/app.routes.ts`, adicionar antes de `...DEV_ROUTES`: `AppPaths.passwordResetLink` e `AppPaths.incompletePasswordResetLink`, cada uma com `canActivate: [passwordResetLinkGuard]` e `children: []` (o Angular exige `component`, `children` ou `redirectTo`); e `AppPaths.resetPassword` com `title: PASSWORD_RESET_PAGE_TITLE`, sem guard, com `loadComponent` de `./features/password-recovery/reset/password-reset-page`
- [X] T039 [US2] Em `APP/app.routes.spec.ts`: pré-carregar a página no `beforeAll`; abrir o link completo sem e com sessão e conferir `/reset-password`, o título e a sessão intacta antes do envio; testar o primeiro carregamento pelo link (`SpyLocation.setInitialPath(link)` e `Router.initialNavigation()`, sem `navigateByUrl`) e conferir que `location.path()` e `urlChanges` não contêm os hashes; na navegação interna, com `setUpLocationChangeListener`, conferir o mesmo e que "voltar" leva à página anterior; fluxo completo até `/login` com `PUT` sem `Authorization`, sessão encerrada e "voltar" sem reenvio nem formulário preenchido

**Checkpoint**: US1 + US2 formam o mínimo utilizável da feature.

---

## Phase 5: User Story 3 - Entender quando a redefinição não é possível (Priority: P2)

**Goal**: mensagem específica e próxima ação para link ausente ou recusado, senha recusada, excesso
de tentativas e indisponibilidade.

**Independent Test**: abrir link incompleto e simular 400 sem `errors`, 410, 400 com `errors`, 429 e
503, conferindo mensagem e ação de cada caso (quickstart 8–10).

### Implementação

- [X] T040 [P] [US3] Em `PR/reset/password-reset-page.html|ts`, adicionar `@case ('invalid-link')`: `.state` `role="alert"` com `mat-icon svgIcon="mail"` classe `is-error`, título "Link inválido", `store.message()` e link `mat-flat-button` "pedir um novo link" para `/forgot-password`; o formulário não é renderizado. Cobrir em `password-reset-page.spec.ts`, incluindo holder vazio sem nenhuma requisição
- [X] T041 [P] [US3] Completar `errorToPasswordResetResult` em `PR/reset/services/password-reset-result.mapper.ts`: HTTP 400 com `error.errors.newPassword` e/ou `.newPasswordConfirmation` (chaves sem diferenciar maiúsculas) → `invalid-fields` com a 1ª mensagem de cada; 429 → `rate-limited` com o texto fixo; outro 4xx (inclusive 400 sem `errors` e 410, exceto 408) → `link-rejected` com `message` / `error.detail` ou o texto padrão; 408, 5xx, status 0, timeout, erro não-HTTP → `unavailable` com o texto fixo. Em `toPasswordResetResult`, 2xx com `success: false` → `link-rejected`. Aceitar corpo como string JSON (`parseApiResponseBody`). Atualizar `password-reset-result.mapper.spec.ts` com os exemplos de `specs/013-password-recovery/contracts/password-recovery-api.md` §2
- [X] T042 [US3] Em `PR/reset/state/password-reset.store.ts`, tratar `link-rejected` como estado final: `invalid-link`, `message` do resultado e link descartado, sem tocar na sessão; `invalid-fields`, `rate-limited` e `unavailable` continuam em `failed` com o link mantido. Cobrir em `password-reset.store.spec.ts`
- [X] T043 [US3] Em `PR/reset/password-reset-form/password-reset-form.ts|html`, aplicar os erros de `invalid-fields` **depois** do `enable()` com `setErrors({ server })` + `markAsTouched()` e foco no 1º campo com erro (como `applyServerErrors` em `APP/features/register/register-form/register-form.ts`); o aviso `role="alert"` aparece só em `rate-limited` e `unavailable`; o botão segue disponível, sem contagem regressiva. O `ErrorStateMatcher` e o `mat-error` da confirmação também devem exibir o erro `server`. Cobrir em `password-reset-form.spec.ts`
- [X] T044 [US3] Em `APP/app.routes.spec.ts`: `/x/pass-recuvery`, link malformado e acesso direto a `/reset-password` mostram "Link inválido" sem requisição; 410 mostra a mensagem do serviço, mantém a sessão e "pedir um novo link" leva a `/forgot-password` (com sessão, a `/dashboard`)

**Checkpoint**: as três stories funcionam.

---

## Phase 6: Polish & Cross-Cutting

- [X] T045 Rodar `npm test -- --watch=false`, `npm run build` (sem erros nem avisos de orçamento), `npm run lint:colors`, `npm run lint:contrast` e `npx prettier --check src` (scripts de `package.json`), corrigindo o que falhar nos arquivos desta feature
- [X] T046 Revisar `src/app/features/password-recovery/` e `src/app/core/` contra FR-016 e a constitution: nenhum `console.*`, storage ou texto com senha, hashes, `instance` ou `correlationId`; nenhum `any`; nenhum import entre `features/register`, `features/login` e `features/password-recovery`
- [ ] T047 Executar os cenários 1–13 de `specs/013-password-recovery/quickstart.md` com o back-end em `http://localhost:5170`, incluindo 320 px, 768 px e desktop; se o back-end não estiver disponível, registrar quais cenários ficaram sem validação
  - Validados em 2026-11-29 (Edge headless): 1, 2, 4, 6, 9, 12 e 13. No 10, a falha de rede foi simulada bloqueando as requisições no navegador. No 5, só o endereço virar `/reset-password`, com um link fictício.
  - Sem validação, porque exigem o link recebido por e-mail: 3 (e-mail cadastrado), 5 (link real e botão "voltar"), 7, 8 (link já usado; só um link fictício foi recusado) e 11.

---

## Dependencies & Execution Order

### Fases

```text
Setup (T001) → Foundational (T002–T007) → US1 (T008–T023)
                                        → US2 (T024–T039) → US3 (T040–T044)
US1 + US2 + US3 → Polish (T045–T047)
```

- **US1** e **US2** dependem só da Foundational e são independentes entre si.
- **US3** depende de US2. Seu botão "pedir um novo link" aponta para a rota criada em US1 (T020).
- T009/T025, T010/T026, T020/T038 e T023/T039/T044 editam os mesmos arquivos: se US1 e US2
  correrem em paralelo, fazer essas tarefas uma de cada vez.

### Dentro de cada story

- US1: T008 → T009 → T010; T008 → T011 → T012; T009 + T011 → T014 → T015;
  T013 + T014 → T016 → T017 → T018 → T019 → T020 → T021 → T022 → T023.
- US2: T024 → T025 → T026; T027 → T028; T029, T030, T031 após T024;
  T025 + T031 → T032 → T033; T029 + T030 + T032 → T034 → T035 → T036 → T037;
  T028 + T036 → T038 → T039.
- US3: T040 e T041 em paralelo; T041 → T042 → T043; T040 + T042 + T043 → T044.

### Parallel Opportunities

- Foundational: T002, T005 e T006. T003 e T004 podem ser feitas por pessoas diferentes, mas ambas
  precisam estar prontas antes de T007.
- US1: T008, T013; depois T011 junto com T009.
- US2: T024 e T027; depois T029, T030 e T031.
- US3: T040 e T041.

## Parallel Example: User Story 2

```text
T029 validador de senhas iguais   (PR/reset/validators/)
T030 mensagens dos campos         (PR/reset/services/password-reset-field-message.ts)
T031 mapper da resposta           (PR/reset/services/password-reset-result.mapper.ts)
```

## Implementation Strategy

- **MVP**: Setup + Foundational + US1 + US2. US1 sozinha pode ser demonstrada, mas não devolve o
  acesso ao cliente; por isso o mínimo publicável inclui US2.
- **Incremento**: US3 acrescenta a orientação para os casos de falha. Até ela, qualquer falha da
  troca aparece como indisponibilidade, então **não publicar sem US3** em produção (SC-005).
- Parar em cada checkpoint para rodar os testes da story.
