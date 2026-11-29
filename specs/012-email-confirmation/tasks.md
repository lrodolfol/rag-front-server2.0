---

description: "Task list for feature 012 — Confirmação de E-mail do Cliente"
---

# Tasks: Confirmação de E-mail do Cliente

**Input**: Design documents from `/specs/012-email-confirmation/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/email-confirmation-api.md,
contracts/email-confirmation-ui.md, quickstart.md

**Tests**: INCLUÍDOS — exigidos pela constitution (Princípio VI: regra de negócio com teste unitário,
serviço HTTP com `HttpTestingController`, componente com testes de comportamento) e listados no
quickstart.md. Em cada fase, os specs vêm antes da implementação e devem falhar primeiro.

**Organization**: Tasks agrupadas por user story. A base compartilhada (marca `PUBLIC_REQUEST`,
interceptor, chamada HTTP, modelos, textos e mappers) fica na Phase 2. US1 (P1) entrega o caminho
feliz até o login; US2 (P2) entrega os estados de falha e a rota de link cortado.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Pode rodar em paralelo (arquivos diferentes, sem dependência de tarefa incompleta)
- **[Story]**: User story da tarefa (US1, US2)

## Path Conventions

SPA Angular única: código em `src/app/`, specs `*.spec.ts` ao lado do arquivo testado. Feature nova
em `src/app/features/email-confirmation/`. Nenhuma dependência, ícone ou token de cor novo.

**Fixtures de teste** (usar em todos os specs): `CLIENT_HASH = 'Uk3zq5g0UsLHl7rhilhDbw'`,
`KEY_HASH = 'CH-TY4Xpckx0xu_7__zOzSt4y-uAcAPyxrx7-MUbu7s'` (exemplos do research R-01).

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Garantir base verde antes de mexer no interceptor e nas rotas

- [X] T001 Rodar `npm test -- --watch=false` na raiz e confirmar que a suíte atual (em especial `src/app/core/auth/auth-token.interceptor.spec.ts`, `src/app/core/auth/auth-api.service.spec.ts` e `src/app/app.routes.spec.ts`) está verde e sem saída no console; registrar qualquer falha pré-existente antes de prosseguir

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Marca de requisição pública, interceptor, chamada HTTP, modelos, textos e mappers usados
pelas duas stories

**⚠️ CRITICAL**: Nenhuma tarefa de US1/US2 começa antes desta fase terminar

### Requisição pública (research R-03)

- [X] T002 [P] Criar `src/app/core/auth/public-request.context.ts` exportando `export const PUBLIC_REQUEST = new HttpContextToken<boolean>(() => false);` com JSDoc em pt-BR explicando que requisições marcadas passam pelo `authTokenInterceptor` sem `Authorization` e sem tratamento de sessão/401
- [X] T003 Adicionar casos em `src/app/core/auth/auth-token.interceptor.spec.ts` (seguindo a estrutura existente do arquivo): requisição a `${API_BASE_URL}/client/x/confirmation-register/y` com `context: new HttpContext().set(PUBLIC_REQUEST, true)` (a) sem sessão: é enviada (`httpTesting.expectOne`), sem cabeçalho `Authorization`, sem redirecionar ao login; (b) com sessão válida: enviada sem `Authorization`; (c) resposta 401 nela: erro propagado ao assinante, sessão continua no `sessionStorage` e sem redirecionamento; (d) mesma URL **sem** a marca continua recebendo `Authorization` (regressão). Os casos (a)–(c) devem falhar antes de T004
- [X] T004 Alterar `src/app/core/auth/auth-token.interceptor.ts`: importar `PUBLIC_REQUEST` de `./public-request.context` e incluir `!request.context.get(PUBLIC_REQUEST)` na condição `inScope`, antes de ler a sessão; atualizar o JSDoc citando a marca. Nenhuma outra mudança de comportamento (depende de T002, T003)

### Modelos e textos (data-model §1–§4)

- [X] T005 [P] Criar `src/app/features/email-confirmation/models/confirmation-link.ts` com `export interface ConfirmationLink { readonly clientIdentificationHash: string; readonly keyHash: string; }` — ambos "obrigatório; `^[A-Za-z0-9_-]+$`"; comentário de sigilo (FR-013: nunca exibido, logado nem armazenado)
- [X] T006 [P] Criar `src/app/features/email-confirmation/models/email-confirmation-response-data.dto.ts` com `export type EmailConfirmationStatusDto = 'confirmed' | 'alreadyConfirmed';` e `export interface EmailConfirmationResponseDataDto { readonly status: EmailConfirmationStatusDto | string; }`
- [X] T007 [P] Criar `src/app/features/email-confirmation/models/email-confirmation-result.ts` com a união discriminada `EmailConfirmationResult` de `kind: 'confirmed' | 'already-confirmed' | 'invalid-link' | 'unavailable'`, cada variante com `readonly message: string` (exatamente como data-model §3)
- [X] T008 [P] Criar `src/app/features/email-confirmation/models/email-confirmation-status.ts` com `export type EmailConfirmationStatus = 'confirming' | 'confirmed' | 'already-confirmed' | 'invalid-link' | 'unavailable';`
- [X] T009 [P] Criar `src/app/features/email-confirmation/email-confirmation-content.ts` (seguir o estilo de `src/app/features/business-edit/business-edit-content.ts`) com: `EMAIL_CONFIRMATION_PAGE_TITLE = 'Confirmar e-mail — AchaLocal'`; `EMAIL_CONFIRMATION_TIMEOUT_MS = 15_000`; `EMAIL_CONFIRMATION_REDIRECT_DELAY_MS = 3_000`; objeto `EMAIL_CONFIRMATION_CONTENT` (`as const`) com os textos padrão — confirmed: "E-mail confirmado com sucesso! Você já pode entrar na sua conta."; alreadyConfirmed: "Seu e-mail já foi confirmado. Você já pode entrar na sua conta."; invalidLink (recusa): "Este link de confirmação é inválido ou expirou."; incompleteLink (sem chamada): "Link de confirmação inválido. Verifique se você copiou o link completo do e-mail."; unavailable (fixo): "Não foi possível confirmar seu e-mail agora. Tente novamente em instantes."; confirming: "Confirmando seu e-mail…"; títulos "E-mail confirmado", "E-mail já confirmado", "Link inválido", "Serviço indisponível"; aviso "Você será levado ao login em instantes."; botões "Ir para o login", "Tentar novamente", "Voltar para o início"

### Chamada HTTP (contracts/email-confirmation-api.md)

- [X] T010 Adicionar casos em `src/app/core/auth/auth-api.service.spec.ts` para `confirmEmail({ clientIdentificationHash: CLIENT_HASH, keyHash: KEY_HASH })`: método `GET`; URL exata `${API_BASE_URL}/client/${CLIENT_HASH}/confirmation-register/${KEY_HASH}` (usar o valor de `API_BASE_URL` provido no spec); corpo `null`; `req.request.context.get(PUBLIC_REQUEST) === true`; um segmento com caractere especial (ex.: `'a/b'`) sai codificado (`a%2Fb`); resposta 200 repassada como veio; erro 400 propagado ao assinante sem tratamento (depende de T002, T005, T006)
- [X] T011 Implementar `confirmEmail(link: ConfirmationLink): Observable<ApiResponseDto<EmailConfirmationResponseDataDto>>` em `src/app/core/auth/auth-api.service.ts`: injetar `API_BASE_URL` (`../config/api-base-url.token`) num campo `apiBaseUrl`; montar `${apiBaseUrl}/client/${encodeURIComponent(link.clientIdentificationHash)}/confirmation-register/${encodeURIComponent(link.keyHash)}`; `this.http.get<...>(url, { context: new HttpContext().set(PUBLIC_REQUEST, true) })`; sem `pipe`, sem log; atualizar o JSDoc da classe para incluir a confirmação de e-mail (depende de T010)

### Mappers (research R-04, R-07)

- [X] T012 [P] Criar `src/app/features/email-confirmation/services/confirmation-link.mapper.spec.ts` cobrindo `toConfirmationLink(paramMap)` (usar `convertToParamMap` de `@angular/router`): link completo → `{ clientIdentificationHash, keyHash }`; sem `keyHash` → `null`; sem `clientIdentificationHash` → `null`; valores vazios → `null`; valor com espaço (`' abc'`, `'a b'`) → `null`; caracteres fora de `^[A-Za-z0-9_-]+$` (`'abc%20'`, `'a.b'`, `'a/b'`) → `null`
- [X] T013 Implementar `src/app/features/email-confirmation/services/confirmation-link.mapper.ts` com `export function toConfirmationLink(paramMap: ParamMap): ConfirmationLink | null`, lendo `clientIdentificationHash` e `keyHash` e validando cada um com `/^[A-Za-z0-9_-]+$/` (sem `trim`: espaço invalida); sem log (depende de T005, T012)
- [X] T014 [P] Criar `src/app/features/email-confirmation/services/email-confirmation-result.mapper.spec.ts` cobrindo todas as linhas de research R-04 com os corpos de contracts/email-confirmation-api.md: `toEmailConfirmationResult` — 200 `data.status: "confirmed"` → `confirmed` com `message` do serviço; `"alreadyConfirmed"` → `already-confirmed`; `success: true` com status desconhecido ou `data: null` → `confirmed`; `success: false` → `invalid-link`; `message` ausente/vazia/só espaços → texto padrão do kind; `message` com espaços nas pontas → `trim`. `errorToEmailConfirmationResult` — `HttpErrorResponse` 400 com o corpo do contrato → `invalid-link` com `message`; 400 sem `message` mas com `error.detail` → usa `detail`; 404/410/422/401 sem corpo → `invalid-link` com "Este link de confirmação é inválido ou expirou."; corpo como string JSON → lido via `parseApiResponseBody`; status 0, 500, 503 → `unavailable` com texto fixo (mesmo com `message` no corpo); `new TimeoutError()` (rxjs) → `unavailable`; `HttpErrorResponse` status 200 (corpo não-JSON) → `unavailable`; `new Error('x')` e `'x'` → `unavailable`. Verificar em todos que `message` nunca contém `correlationId`, `instance`, `title` técnico ou `statusCode`
- [X] T015 Implementar `src/app/features/email-confirmation/services/email-confirmation-result.mapper.ts` com `toEmailConfirmationResult(response: unknown): EmailConfirmationResult` e `errorToEmailConfirmationResult(error: unknown): EmailConfirmationResult`, lendo o corpo como `unknown` via `parseApiResponseBody` (`src/app/core/api/api-response-body.ts`, seguir o padrão do mapper de cadastro em `src/app/features/register/`); mensagem = `message` do envelope ou `error.detail`, com `trim`, senão texto padrão de `EMAIL_CONFIRMATION_CONTENT`; `unavailable` sempre com o texto fixo; sem `any`; funções ≤ 20 linhas (extrair helpers `readServiceMessage`, `isUnavailableError`) (depende de T006, T007, T009, T014)

### Rotas (contracts/email-confirmation-ui.md §1)

- [X] T016 [P] Adicionar em `src/app/core/routing/app-paths.ts`: `emailConfirmation: ':clientIdentificationHash/confirmation-register/:keyHash'` e `incompleteEmailConfirmation: ':clientIdentificationHash/confirmation-register'`

**Checkpoint**: `npm test -- --watch=false` verde; interceptor respeita `PUBLIC_REQUEST`; mappers e serviço testados — stories podem começar

---

## Phase 3: User Story 1 - Cliente confirma o e-mail e segue para o login (Priority: P1) 🎯 MVP

**Goal**: Abrir o link válido mostra "Confirmando seu e-mail…", confirma automaticamente, exibe a
mensagem de sucesso e leva a `/login` em 3 s (ou na hora pelo botão), substituindo a página no
histórico (FR-001, FR-002, FR-004–FR-007, FR-011, FR-013, FR-014).

**Independent Test**: Navegar para `/${CLIENT_HASH}/confirmation-register/${KEY_HASH}` sem sessão,
responder 200 `{ status: "confirmed" }` no `HttpTestingController`; spinner visível antes da
resposta, mensagem do serviço depois; após 3 s (fake timers) a URL é `/login`; "voltar" não gera
nova requisição; hashes ausentes do DOM, do título e do console.

### Tests for User Story 1 ⚠️

> Escrever primeiro; devem falhar antes da implementação

- [X] T017 [P] [US1] Criar `src/app/features/email-confirmation/state/email-confirmation.store.spec.ts` (TestBed com `EmailConfirmationStore` provido, `provideHttpClient()`, `provideHttpClientTesting()`, `provideRouter([])`, spy em `Router.navigateByUrl`, `vi.useFakeTimers()`): `start(link)` → status `confirming`, `message()` `null`, `isConfirming()` `true` e **uma** requisição; 200 `confirmed` → status `confirmed` com a mensagem do serviço; após `EMAIL_CONFIRMATION_REDIRECT_DELAY_MS` → `navigateByUrl('/login', { replaceUrl: true })` chamado uma vez; antes de 3 s não chamado; `goToLogin()` manual chama com `replaceUrl: true` e rejeição de `navigateByUrl` não chega ao console; `confirm()` chamado de novo durante `confirming` não cria segunda requisição (FR-011); destruir o injector antes de 3 s cancela o timer (nenhuma navegação); 200 `alreadyConfirmed` **não** agenda navegação
- [X] T018 [P] [US1] Criar `src/app/features/email-confirmation/email-confirmation-page.spec.ts` (seguir `src/app/features/business-edit/business-edit-page.spec.ts`; `RouterTestingHarness` com rota de teste `AppPaths.emailConfirmation` → `EmailConfirmationPage` e `login` → stub; spies em `console.error/warn/log` verificados no `afterEach`; `httpTesting.verify()`): ao abrir, uma requisição GET para a URL de confirmação e `role="status"` com "Confirmando seu e-mail…" + `mat-progress-spinner`; após 200 `confirmed`: título "E-mail confirmado", mensagem do serviço, aviso "Você será levado ao login em instantes." e botão "Ir para o login"; clicar no botão leva a `/login` na hora e avançar 3 s não navega de novo; `harness.routeNativeElement.textContent` e `document.title` não contêm `CLIENT_HASH` nem `KEY_HASH`

### Implementation for User Story 1

- [X] T019 [US1] Implementar `src/app/features/email-confirmation/state/email-confirmation.store.ts` (`@Injectable()`, seguir `src/app/features/register/state/registration.store.ts`): injetar `AuthApiService`, `Router`, `DestroyRef`; signals privados `status` (inicial `'confirming'`) e `message` (`string | null`) expostos como `asReadonly()`; `isConfirming = computed(() => status() === 'confirming')`; `canRetry = computed(() => status() === 'unavailable')`; campo privado `link: ConfirmationLink | null`; `start(link)` — se `null`: status `invalid-link` e mensagem `incompleteLink`, sem chamada; senão guarda o link e chama `confirm()`; `confirm()` — sai se não há link ou se já há requisição em andamento (flag interna, para que a 1ª chamada a partir do estado inicial `confirming` funcione), define `confirming`/`null`, `api.confirmEmail(link).pipe(timeout(EMAIL_CONFIRMATION_TIMEOUT_MS), map(toEmailConfirmationResult), catchError((e) => of(errorToEmailConfirmationResult(e))), takeUntilDestroyed(destroyRef))`, aplica `kind`/`message`; se `confirmed`, `timer(EMAIL_CONFIRMATION_REDIRECT_DELAY_MS).pipe(takeUntilDestroyed(destroyRef)).subscribe(() => goToLogin())`; `goToLogin()` → `router.navigateByUrl('/' + AppPaths.login, { replaceUrl: true }).catch(() => undefined)`. Nenhum `console`, nenhum storage; métodos ≤ 20 linhas (depende de T011, T013, T015, T017)
- [X] T020 [US1] Criar `src/app/features/email-confirmation/email-confirmation-page.ts`: componente standalone `app-email-confirmation-page`, `ChangeDetectionStrategy.OnPush`, `providers: [EmailConfirmationStore]`, imports `SiteHeader` (mesmo uso de `src/app/features/register/register-page.ts`), `MatButton`, `MatIcon`, `MatProgressSpinner`, `RouterLink`; no construtor `store.start(toConfirmationLink(inject(ActivatedRoute).snapshot.paramMap))`; expor `store`, `content = EMAIL_CONFIRMATION_CONTENT` e `homeLink = toRouterLink(AppPaths.home)`; não guardar os hashes em nenhum campo do componente (depende de T019)
- [X] T021 [US1] Criar `src/app/features/email-confirmation/email-confirmation-page.html`: `SiteHeader` com item "início" (como em `register-page.html`), `<main>` com bloco central e `@switch (store.status())` contendo os casos `confirming` (`<div role="status">` com `<mat-progress-spinner mode="indeterminate" diameter="40">` + texto `content.confirming`) e `confirmed` (`<div role="status">`, `<mat-icon>check</mat-icon>`, `<h1>` "E-mail confirmado", `<p>{{ store.message() }}</p>`, aviso de redirecionamento, `<button mat-flat-button (click)="store.goToLogin()"><mat-icon>login</mat-icon> Ir para o login</button>`); sem lógica além do `@switch`; nenhum binding com dados do link (depende de T020)
- [X] T022 [P] [US1] Criar `src/app/features/email-confirmation/email-confirmation-page.scss` reproduzindo o layout de `src/app/features/register/register-page.scss`: fundo `var(--app-color-surface)`, bloco central `max-width: 420px`, `padding: 16px`, `width: 100%` abaixo de 420 px; conteúdo centralizado; ícone de sucesso em `var(--app-color-primary)`, texto secundário em `var(--app-color-on-surface-variant)`, ícone de falha (`.is-error`) em `var(--app-color-error-text)`; grupo de ações com `flex-wrap` que vira coluna em telas estreitas; **nenhum** valor hexadecimal
- [X] T023 [US1] Adicionar em `src/app/app.routes.ts`, antes de `...DEV_ROUTES`, a rota `{ path: AppPaths.emailConfirmation, title: EMAIL_CONFIRMATION_PAGE_TITLE, loadComponent: () => import('./features/email-confirmation/email-confirmation-page').then((module) => module.EmailConfirmationPage) }`, **sem** `canActivate`, com comentário citando o link gerado pelo back-end (research R-01) (depende de T016, T020)
- [X] T024 [US1] Adicionar casos em `src/app/app.routes.spec.ts` usando as `routes` reais: sem sessão, navegar para `/${CLIENT_HASH}/confirmation-register/${KEY_HASH}` renderiza `app-email-confirmation-page` (sem redirecionar ao login) e título `Confirmar e-mail — AchaLocal`; requisição de confirmação sem `Authorization`; após 200 `confirmed` e 3 s, URL `/login`; `Location.back()` (ou `history.back` do harness) não volta para a confirmação e não gera nova requisição (`httpTesting.expectNone`); com sessão válida, o fluxo termina em `/dashboard` (guestGuard) mantendo o `replaceUrl` (depende de T023)

**Checkpoint**: US1 completa — link válido confirma e leva ao login; testável isoladamente (MVP)

---

## Phase 4: User Story 2 - Cliente entende quando a confirmação não é possível (Priority: P2)

**Goal**: Link cortado/malformado, link inválido/expirado, e-mail já confirmado e serviço
indisponível mostram mensagem específica e sempre uma saída; "tentar novamente" só no indisponível
e desabilitado durante a tentativa (FR-003, FR-008–FR-012, SC-003).

**Independent Test**: Abrir `/${CLIENT_HASH}/confirmation-register` (nenhuma requisição, texto de
link incompleto); com link completo, responder 400, 200 `alreadyConfirmed`, 503, erro de rede e
deixar passar 15 s; verificar mensagem, `role` e ações de cada caso; clicar "Tentar novamente" faz
exatamente uma nova requisição e depois mostra o resultado.

### Tests for User Story 2 ⚠️

- [X] T025 [P] [US2] Adicionar casos em `src/app/features/email-confirmation/state/email-confirmation.store.spec.ts`: `start(null)` → `invalid-link` com "Link de confirmação inválido. Verifique se você copiou o link completo do e-mail." e `httpTesting.expectNone`; 400 com corpo do contrato → `invalid-link` com a mensagem do serviço, `canRetry()` `false`, sem navegação após 3 s; 200 `alreadyConfirmed` → `already-confirmed` com a mensagem do serviço; 503 e `error(new ProgressEvent('error'))` (status 0) → `unavailable` com texto fixo e `canRetry()` `true`; sem resposta por 15 s (`vi.advanceTimersByTime(15_000)`) → `unavailable` e requisição cancelada; `confirm()` em `unavailable` → `confirming`, `isConfirming()` `true`, uma nova requisição; segundo `confirm()` durante essa tentativa → nenhuma requisição extra; sucesso na nova tentativa → `confirmed` + redirecionamento
- [X] T026 [P] [US2] Adicionar casos em `src/app/features/email-confirmation/email-confirmation-page.spec.ts`: rota `AppPaths.incompleteEmailConfirmation` → texto de link incompleto, `role="alert"`, nenhuma requisição; 400 → `role="alert"`, título "Link inválido", mensagem do serviço, botão "Ir para o login" (stroked) e link "Voltar para o início" para `/`, **sem** "Tentar novamente"; 200 `alreadyConfirmed` → `role="status"`, título "E-mail já confirmado", "Ir para o login" + "Voltar para o início", sem navegação após 3 s; 503 → `role="alert"`, título "Serviço indisponível", texto fixo, "Tentar novamente" + "Voltar para o início"; clicar "Tentar novamente" → exatamente uma requisição, spinner e "Confirmando seu e-mail…" visíveis e botão "Tentar novamente" ausente do DOM até a resposta (FR-011 garantido pela troca de estado e pela flag do store); nenhum estado contém os hashes no DOM nem nada no console

### Implementation for User Story 2

- [X] T027 [US2] Ajustar `src/app/features/email-confirmation/state/email-confirmation.store.ts` para passar T025 (cobrir os ramos de falha, `canRetry`, retry e cancelamento no timeout) caso algum caso falhe com a implementação de T019; manter `confirm()` como única porta de envio e o redirecionamento só em `confirmed` (depende de T025)
- [X] T028 [US2] Completar o `@switch` em `src/app/features/email-confirmation/email-confirmation-page.html` com os casos: `already-confirmed` (`role="status"`, `<mat-icon>mail</mat-icon>`, `<h1>` "E-mail já confirmado", mensagem, `mat-flat-button` "Ir para o login" com ícone `login`, link `<a [routerLink]="homeLink" [replaceUrl]="true">` "Voltar para o início" com ícone `home`); `invalid-link` (`role="alert"`, ícone `mail` com classe `is-error`, `<h1>` "Link inválido", mensagem, `mat-stroked-button` "Ir para o login", link "Voltar para o início"); `unavailable` (`role="alert"`, ícone `mail` `is-error`, `<h1>` "Serviço indisponível", mensagem, `<button mat-flat-button (click)="store.confirm()">Tentar novamente</button>` (o bloco some ao entrar em `confirming`; a proteção contra envio duplo fica no store, T019/T025), link "Voltar para o início"); todos os textos de `content`; todos os links "Voltar para o início" usam `[replaceUrl]="true"` (FR-013: a URL com o segredo sai do histórico também nas saídas de falha) (depende de T021, T026)
- [X] T029 [US2] Adicionar em `src/app/app.routes.ts`, logo após a rota de T023, `{ path: AppPaths.incompleteEmailConfirmation, title: EMAIL_CONFIRMATION_PAGE_TITLE, loadComponent: <mesmo import de EmailConfirmationPage> }`, sem `canActivate`, com comentário "link cortado sem o segredo → mostra link inválido sem chamar a API (FR-003)" (depende de T023)
- [X] T030 [US2] Adicionar casos em `src/app/app.routes.spec.ts`: navegar para `/${CLIENT_HASH}/confirmation-register` renderiza `app-email-confirmation-page` com o texto de link incompleto e `httpTesting.expectNone` para qualquer URL de confirmação; rotas existentes (`/login`, `/register`, `/dashboard`, `/dashboard/new`, `/dashboard/edit`) continuam resolvendo para as mesmas páginas (regressão do segmento dinâmico); com link completo e resposta 400, clicar "Voltar para o início" leva a `/` e `Location.back()` não volta para a URL de confirmação nem gera nova requisição (`httpTesting.expectNone`) (depende de T029)

**Checkpoint**: US1 e US2 completas e independentes — todos os estados da tela cobertos

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Qualidade, sigilo e validação final

- [X] T031 [P] Rodar `npx prettier --write` nos arquivos criados/alterados (`src/app/core/auth/`, `src/app/core/routing/app-paths.ts`, `src/app/app.routes*.ts`, `src/app/features/email-confirmation/`) e corrigir avisos de lint/compilação
- [X] T032 [P] Auditoria de sigilo (FR-013, R-08): buscar em `src/app/features/email-confirmation/` e `src/app/core/auth/auth-api.service.ts` por `console.`, `localStorage`, `sessionStorage`, `keyHash` em template/título e confirmar que os hashes só aparecem no mapper do link, no store (memória) e na montagem da URL
- [X] T033 [P] Auditoria de estilo (Princípio V, contracts/email-confirmation-ui.md §3): `email-confirmation-page.scss` sem hexadecimal; ícones usados (`check`, `mail`, `login`, `home`) presentes em `APP_ICON_NAMES` de `src/app/core/icons/app-icon-name.ts`; nenhum arquivo de ícone novo
- [X] T034 Rodar `npm test -- --watch=false` e `npm run build`; suíte inteira verde, console limpo e `email-confirmation-page` gerada como chunk lazy
- [ ] T035 Executar a validação manual de `specs/012-email-confirmation/quickstart.md` (cenários 1–12) com `npm start -- --port 1010` e o back-end em `http://localhost:5170`; registrar resultados e desvios
  - **Parcial (2026-11-28, Edge headless a 360 px)**: OK os cenários 5, 6, 8 (três cliques, uma requisição), 10 (sem `Authorization`, sem sessão), 11 (texto, título e storage) e 12; 7 simulado bloqueando a requisição no navegador. Pendentes por exigirem o link real do e-mail: 1–4, 9 e o sucesso após o retry de 7.
  - **Desvio**: o back-end em `:5170` libera CORS para `http://localhost:4200`, mas não para `http://localhost:1010` (porta do link); em `:1010` a página mostra "Serviço indisponível".

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: sem dependências
- **Foundational (Phase 2)**: depende do Setup — BLOQUEIA as stories
- **US1 (Phase 3)**: depende da Phase 2
- **US2 (Phase 4)**: depende da Phase 2; reaproveita store, página e rota criados em US1 (T019–T023), mas seus testes validam comportamentos próprios
- **Polish (Phase 5)**: depende de US1 e US2

### Dentro da Phase 2

- T002 → T003 → T004 (marca → testes do interceptor → interceptor)
- T005, T006 → T010 → T011 (modelos → spec do serviço → serviço)
- T005 + T012 → T013; T006 + T007 + T009 + T014 → T015
- T016 independente

### User Story Dependencies

- **US1 (P1)**: T017, T018 (testes) → T019 (store) → T020 → T021; T022 em paralelo; T016 + T020 → T023 → T024
- **US2 (P2)**: T025, T026 (testes) → T027 (store) e T028 (template, após T021); T023 → T029 → T030

### Parallel Opportunities

- Phase 2: T002, T005, T006, T007, T008, T009, T012, T014 e T016 em paralelo (arquivos distintos)
- US1: T017 e T018 juntos; T022 junto com T019–T021
- US2: T025 e T026 juntos
- Polish: T031, T032, T033 juntos

---

## Parallel Example: Phase 2

```text
Task: "T002 Criar PUBLIC_REQUEST em src/app/core/auth/public-request.context.ts"
Task: "T005 Criar ConfirmationLink em src/app/features/email-confirmation/models/confirmation-link.ts"
Task: "T006 Criar DTO em src/app/features/email-confirmation/models/email-confirmation-response-data.dto.ts"
Task: "T007 Criar EmailConfirmationResult em .../models/email-confirmation-result.ts"
Task: "T008 Criar EmailConfirmationStatus em .../models/email-confirmation-status.ts"
Task: "T009 Criar textos em src/app/features/email-confirmation/email-confirmation-content.ts"
Task: "T012 Spec do link mapper em .../services/confirmation-link.mapper.spec.ts"
Task: "T014 Spec do result mapper em .../services/email-confirmation-result.mapper.spec.ts"
Task: "T016 Adicionar AppPaths em src/app/core/routing/app-paths.ts"
```

## Parallel Example: User Story 1

```text
Task: "T017 Spec do store em src/app/features/email-confirmation/state/email-confirmation.store.spec.ts"
Task: "T018 Spec da página em src/app/features/email-confirmation/email-confirmation-page.spec.ts"
# depois:
Task: "T019 Store em .../state/email-confirmation.store.ts"
Task: "T022 SCSS em .../email-confirmation-page.scss"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1: Setup
2. Phase 2: Foundational (inclui a correção do interceptor, sem a qual o visitante sem sessão é
   mandado ao login)
3. Phase 3: US1
4. **PARAR e VALIDAR**: cenários 1, 2, 3, 9, 10 e 11 do quickstart
5. Demonstrar se pronto

### Incremental Delivery

1. Setup + Foundational → base pronta
2. US1 → link válido confirma e leva ao login (MVP)
3. US2 → todos os estados de falha e link cortado
4. Polish → auditorias, build e quickstart completo

---

## Notes

- [P] = arquivos diferentes, sem dependência de tarefa incompleta
- Os hashes do link nunca vão para template, título, console, mensagens ou storage (FR-013)
- `confirm()` é a única porta de envio; o redirecionamento automático só acontece em `confirmed`
- Commitar ao fim de cada fase ou grupo lógico
