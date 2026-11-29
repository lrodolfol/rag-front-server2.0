# Implementation Plan: Confirmação de E-mail do Cliente

**Branch**: `feat/delete-update-business` (feature dir `012-email-confirmation`) | **Date**: 2026-11-28 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/012-email-confirmation/spec.md` + dados da API em
`.mine/pagina-confirmacao-email/plan.md`

## Summary

Página pública `/{clientIdentificationHash}/confirmation-register/{keyHash}`, que é o link gerado pelo
back-end. Ao abrir, ela valida os dois segmentos e chama automaticamente
`GET {API_BASE_URL}/client/{hash}/confirmation-register/{key}` (timeout de 15 s). A página exibe um
de cinco estados: confirmando, confirmado (vai para `/login` em 3 s com `replaceUrl`), já confirmado
(`data.status: "alreadyConfirmed"`), link inválido (4xx) ou indisponível (5xx/rede/timeout, com
"tentar novamente"). Ponto técnico principal: o `authTokenInterceptor` hoje intercepta toda URL sob
`API_BASE_URL` e mandaria o visitante sem sessão para o login. A chamada passa a usar a marca
`PUBLIC_REQUEST` (`HttpContextToken`), que o interceptor respeita. O visual reusa o layout das
telas de auth e os estados de `business-edit-page`, sem cores, ícones ou dependências novas.

## Technical Context

**Language/Version**: TypeScript ~6.0 (`strict: true`)

**Primary Dependencies**: Angular 22.2 (router, `HttpClient`/`HttpContextToken`), Angular Material
(`MatButton`, `MatIcon`, `MatProgressSpinner`), RxJS 7 (`timeout`, `timer`). **Nenhuma dependência
nova.**

**Storage**: nenhum. Nada é gravado no navegador (FR-013).

**Testing**: Vitest + jsdom via `ng test`; `HttpTestingController`; `RouterTestingHarness`; fake
timers para 3 s/15 s

**Target Platform**: navegadores evergreen; desktop, tablet e smartphone

**Project Type**: Web SPA Angular (projeto único)

**Performance Goals**: resultado visível em ≤ 3 s em rede normal (SC-001); página lazy-loaded

**Constraints**: timeout de 15 s; sem `Authorization` na chamada; hashes fora do DOM, do título, do
console e do storage; "voltar" não repete a chamada; uma requisição por vez

**Scale/Scope**: 1 página + 1 store + 2 mappers + 4 modelos/DTO + 1 arquivo de conteúdo; 1 método
em `AuthApiService`; 1 `HttpContextToken`; ajuste de 1 linha no interceptor; 2 rotas e 2
`AppPaths`

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio | Status | Como o plano atende |
|-----------|--------|---------------------|
| I. Angular moderno / TS estrito | PASS | Componente standalone, `OnPush`, Signals no store, `takeUntilDestroyed`; sem `any` (corpo lido como `unknown`). |
| II. Responsabilidade única / por feature | PASS | `features/email-confirmation/` com página (apresentação), store (regras), mappers (link e resultado), models e content; template só com `@switch`. Nomes em inglês. |
| III. HTTP tipado | PASS | Chamada só em `AuthApiService.confirmEmail`; `ApiResponseDto<EmailConfirmationResponseDataDto>`; mapper DTO → `EmailConfirmationResult`. A exclusão do token fica no interceptor (preocupação transversal) via `HttpContextToken`. |
| IV. Segurança (NÃO NEGOCIÁVEL) | PASS (com nota) | Rota pública por definição (FR-001), sem guard, o que é correto porque não é rota autenticada. Rotas autenticadas inalteradas. O token **deixa** de ser enviado a um endpoint público (R-03). Hashes não exibidos, logados nem armazenados (R-08). **Nota**: o segredo trafega no caminho da URL por decisão do back-end; o front não o replica em query string nem em storage. |
| V. UX e identidade visual | PASS | Textos pt-BR centralizados; trata carregamento, sucesso, "já confirmado" e erros; responsivo; Material + tokens existentes; layout igual ao das telas de auth (instrução de design da entrada). |
| VI. Testes | PASS | Specs de mappers, store, serviço (`HttpTestingController`), interceptor, página e rotas (quickstart). |
| VII. Dependências mínimas | PASS | Zero dependências; sem token de URL novo (R-02); sem componente genérico de "tela de resultado" (YAGNI). |
| SDD | PASS | Spec clarificada; contrato "já confirmado" confirmado pelo cliente; nenhuma ambiguidade aberta. |

**Re-check pós-design (Phase 1)**: PASS. O design só adiciona uma marca opcional ao interceptor,
com padrão `false`, então o comportamento das requisições existentes não muda. Não há violações a
justificar.

## Project Structure

### Documentation (this feature)

```text
specs/012-email-confirmation/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── email-confirmation-api.md
│   └── email-confirmation-ui.md
└── tasks.md             # /speckit-tasks (ainda não criado)
```

### Source Code (repository root)

```text
src/app/
├── app.routes.ts                                   # + 2 rotas públicas (lazy)
├── app.routes.spec.ts                              # + casos das rotas/histórico
├── core/
│   ├── auth/
│   │   ├── auth-api.service.ts                     # + confirmEmail(link) com PUBLIC_REQUEST
│   │   ├── auth-api.service.spec.ts                # + casos
│   │   ├── auth-token.interceptor.ts               # ignora PUBLIC_REQUEST
│   │   ├── auth-token.interceptor.spec.ts          # + casos
│   │   └── public-request.context.ts               # NOVO: HttpContextToken<boolean>
│   └── routing/app-paths.ts                        # + emailConfirmation, incompleteEmailConfirmation
└── features/email-confirmation/                    # NOVO
    ├── email-confirmation-content.ts               # textos, título, timeouts (15 s / 3 s)
    ├── email-confirmation-page.ts|html|scss|spec.ts
    ├── models/
    │   ├── confirmation-link.ts
    │   ├── email-confirmation-response-data.dto.ts
    │   ├── email-confirmation-result.ts
    │   └── email-confirmation-status.ts
    ├── services/
    │   ├── confirmation-link.mapper.ts|spec.ts
    │   └── email-confirmation-result.mapper.ts|spec.ts
    └── state/
        └── email-confirmation.store.ts|spec.ts
```

**Structure Decision**: SPA única, organizada por feature, como nas features 004/005/010. HTTP
centralizado em `core/auth/AuthApiService`, que já concentra cadastro e login do cliente. Store
provido pela página (uma instância por visita), seguindo o padrão `RegistrationStore`/`BusinessEditStore`.

## Implementation Notes

1. **Interceptor** (`R-03`): incluir `request.context.get(PUBLIC_REQUEST)` na condição de escopo,
   antes de ler a sessão. Requisições com a marca passam intactas: sem token e sem tratamento de 401.
2. **Serviço**: `confirmEmail({ clientIdentificationHash, keyHash })` monta a URL com
   `encodeURIComponent` nos dois segmentos e chama `http.get(..., { context: new HttpContext().set(PUBLIC_REQUEST, true) })`.
3. **Página**: no construtor, `store.start(toConfirmationLink(route.snapshot.paramMap))`. Templates
   e botões conforme [contracts/email-confirmation-ui.md](./contracts/email-confirmation-ui.md) §3.
4. **Store**: status e mensagem como signals; `confirm()` com guarda, `timeout(15_000)` e
   `catchError` → `errorToEmailConfirmationResult`; em `confirmed`, `timer(3_000)` →
   `goToLogin()`, tudo com `takeUntilDestroyed`.
5. **Rotas**: as duas entradas sem `canActivate`, com `title` fixo, colocadas antes de `...DEV_ROUTES`.

## Complexity Tracking

| Exceção | Por que é necessária | Mitigação |
|---|---|---|
| Segredo (`keyHash`) no caminho da URL (Princípio IV) | Formato do link definido pelo back-end; o front não o controla | Não exibido, logado nem armazenado pelo front (R-08); todas as saídas da página usam `replaceUrl`, exceto o item "início" do `SiteHeader` compartilhado; o link é de uso único |
