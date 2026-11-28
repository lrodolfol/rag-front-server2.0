# Implementation Plan: Edição do negócio do cliente (/dashboard/edit)

**Branch**: `feat/delete-update-business` (feature dir `010-update-business`) | **Date**: 2026-11-28 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/010-update-business/spec.md` + contrato do backend de
`.mine/update-business/plan.md`

## Summary

Criar a tela própria de edição do negócio em `/dashboard/edit` (rota irmã de `/dashboard` e
`/dashboard/new`, com `authGuard`). O "Editar" do `BusinessCard` passa a apontar para ela trocando
apenas o valor de `AppPaths.editBusiness`; o endereço antigo `/editar-negocio` vira `redirectTo`.
Ao abrir, o `BusinessEditStore` (um por visita) faz a mesma consulta
`GET {API_BASE_URL}/{clientId}/business` da feature 006 e um mapper próprio converte o negócio em
valores de formulário (telefone com máscara, ausentes → `''`). Sem negócio → `/dashboard`; falha →
mensagem + "Tentar novamente". O formulário de edição reaproveita os campos, validações, máscara e
diálogo de descarte do cadastro, **extraídos** da feature 007 para `features/business-form/` (sem
mudar o comportamento do cadastro). "Salvar alterações" fica desabilitado enquanto os valores
normalizados forem iguais aos carregados; ao salvar, `PUT {API_BASE_URL}/{clientId}/business` (dev
`http://localhost:5170/api/v1/{clientId}/business`) com o **mesmo corpo do POST** (`name`,
`descricao`, `email`, `address`, `telephone`, `detalhes`). 2xx → `/dashboard` (`replaceUrl`) +
snackbar "Negócio atualizado com sucesso."; 404 → `/dashboard` + "Seu negócio não foi encontrado.";
400/422 → "Verifique os dados informados…"; demais/timeout 30 s → mensagem genérica; 401 →
interceptor existente leva a `/login`. **Nenhuma dependência nova.**

## Technical Context

**Language/Version**: TypeScript ~6.0 (`strict: true`), SCSS, templates Angular

**Primary Dependencies**: Angular 22.2 (standalone, Signals, `toSignal`, Reactive Forms
`NonNullableFormBuilder`, `HttpClient` + `withInterceptors`, `Router`), Angular Material/CDK 22.2
(`MatFormField`, `MatInput`, `MatCard`, `MatButton`, `MatProgressSpinner`, `MatDialog`,
`MatSnackBar` via `FeedbackSnackbarService`, `CdkTextareaAutosize`), RxJS 7.8 (`timeout`,
`catchError`, `finalize`, `takeUntilDestroyed`). **Nenhuma dependência nova.**

**Storage**: nenhum. Sessão continua em `sessionStorage` via `AuthSessionService` (feature 005).

**Testing**: Vitest + jsdom via `ng test`; `HttpTestingController` (serviço, store, integração da
página); `vi.useFakeTimers` (timeout 30 s); `MatDialogHarness`/`MatSnackBarHarness`/
`MatInputHarness`; `npm run lint:colors` e `npm run lint:contrast`

**Target Platform**: Navegadores evergreen; desktop, tablet e smartphone (320–1920 px)

**Project Type**: Web SPA Angular (projeto único)

**Performance Goals**: dados atualizados visíveis em `/dashboard` em ≤ 3 s após salvar em rede
normal (SC-006) — `PUT` + `GET` do dashboard; edição completa em < 1 min (SC-001)

**Constraints**: zero saída no console (FR-023); textos pt-BR; cores só via tokens existentes;
timeout 30 s por requisição; token só no cabeçalho via interceptor (FR-022); nenhum envio sem
alteração e um único envio por clique (SC-007); WCAG 2.1 AA; o cadastro (007/008) MUST continuar
idêntico após a extração; backend precisa aceitar CORS para `PUT` com `Authorization` e
`Content-Type: application/json` a partir de `http://localhost:4200`

**Scale/Scope**: 1 método HTTP novo; 1 página + 1 formulário + 1 store + 2 mappers novos
(`features/business-edit/`); 1 componente de campos compartilhado e ~10 arquivos movidos da 007
para `features/business-form/` e `core/forms/`; 1 DTO movido para `core/business/`; 1 rota nova e
1 convertida em redirect; `ComingSoonPage` removida (sem consumidores); 0 ícones e 0 tokens novos

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio | Status | Como o plano atende |
|-----------|--------|---------------------|
| I. Angular moderno / TS estrito | PASS | Standalone, OnPush, Signals no store (`status`, `initialValue`, `failureMessage`) e no formulário (`formValue` via `toSignal(valueChanges)`, `hasChanges` via `computed`); `input()`/`output()`. Sem `any`: a resposta do GET é lida como `unknown` + `isRecord`. Store assina com `takeUntilDestroyed`, igual aos stores existentes. |
| II. Responsabilidade única / por feature | PASS | Regras (o que conta como alteração, normalização, mapeamento GET → formulário, erro → falha, transições) em funções puras e no store; página só escolhe o que exibir; formulário só apresenta e emite intenções. Campos compartilhados num componente próprio (`BusinessFormFields`); nenhum componente acumula cadastro + edição. Nomes em inglês. |
| III. HTTP tipado | PASS | Só `BusinessApiService` faz HTTP (`updateClientBusiness` → `ApiResponseDto<BusinessResponseDataDto>`). `BusinessRequestDto` (corpo do POST/PUT) separado de `BusinessFormInput` (domínio) com mapper. O DTO sai de `features/` para `core/business/`, eliminando a dependência invertida core → feature. 401 e token continuam no `authTokenInterceptor` (sem mudança). |
| IV. Segurança (NÃO NEGOCIÁVEL) | PASS | `/dashboard/edit` com `authGuard`; `/editar-negocio` redireciona (o destino aplica o guard). Formulário só aparece após o GET confirmar negócio (FR-004). `clientId` vem da sessão, nunca da URL. Sem acesso direto ao DOM: foco via `MatInput.focus()` (`viewChildren`); máscara lê `event.target` como hoje no cadastro. |
| V. UX e identidade visual | PASS | Textos pt-BR centralizados em `*-content.ts`; 100% Material; estados carregando/erro/sem dados (redirect)/formulário/enviando/falha tratados; Reactive Forms com as mesmas validações e mensagens do cadastro; layout e barra fixa iguais aos do cadastro; nenhum hex novo. |
| VI. Testes | PASS | Specs para `updateClientBusiness` (`HttpTestingController`), mappers (GET → formulário, erro → falha), regra de alteração, store (load/submit, 404, 400, 401, timeout, duplo envio), formulário (pré-preenchimento, botão desabilitado sem alteração, descarte, foco), página (integração) e rotas. Specs existentes do cadastro migram junto com os arquivos e continuam verdes. |
| VII. Dependências mínimas | PASS | Zero dependências. Extração para `features/business-form/` só agora, com 2 consumidores reais (cadastro e edição). Reuso de `toBusinessFormInput`, validadores, máscara, `FeedbackSnackbarService`, `authTokenInterceptor`, `AuthRedirectService`, `SiteHeader`, `DASHBOARD_NAVIGATION_ITEMS`. |
| SDD | PASS | Spec clarificada (1 pergunta: `descricao` opcional). Endereço/formato do PUT vindos do input do usuário. Decisões que a spec deixou ao plano (endereço da tela, origem dos dados, envio completo) registradas em research. |

**Re-check pós-design (Phase 1)**: PASS — contratos e data model não adicionam dependências,
tokens de cor nem armazenamento. A única rota autenticada nova tem `authGuard`. Pendência de
backend: forma da resposta 404 do PUT não veio no input (assumida como a do DELETE; R-03).

## Project Structure

### Documentation (this feature)

```text
specs/010-update-business/
├── plan.md              # Este arquivo
├── research.md          # Phase 0
├── data-model.md        # Phase 1
├── quickstart.md        # Phase 1
├── contracts/
│   ├── business-update-api.md   # GET de pré-preenchimento + PUT /{clientId}/business → resultados
│   ├── business-edit-ui.md      # textos, estados, formulário, descarte, snackbars, a11y
│   └── routes.md                # /dashboard/edit; /editar-negocio → redirect
├── checklists/requirements.md
└── tasks.md             # Phase 2 (/speckit-tasks — NÃO criado aqui)
```

### Source Code (repository root)

```text
src/app/
├── app.routes.ts / app.routes.spec.ts        # + dashboard/edit (authGuard, lazy); editar-negocio → redirectTo; − loadComingSoonPage
├── core/
│   ├── routing/app-paths.ts                  # editBusiness: 'dashboard/edit'; + legacyEditBusiness: 'editar-negocio'
│   ├── business/
│   │   ├── business-api.service.ts/.spec.ts  # + updateClientBusiness(clientId, request) → PUT
│   │   └── business-request.dto.ts           # MOVIDO de business-registration/models/register-business-request.dto.ts (renomeado BusinessRequestDto)
│   └── forms/                                # + validadores/máscara genéricos MOVIDOS da 007
│       ├── trimmed-min-length.validator.ts/.spec.ts
│       ├── brazilian-phone.validator.ts/.spec.ts
│       └── phone-mask.ts/.spec.ts
├── features/
│   ├── business-form/                        # NOVO — partes comuns a cadastro e edição
│   │   ├── business-form-content.ts          # seções, rótulos, placeholders, dica, limites, mensagens de validação, subtítulo, "Voltar", descarte
│   │   ├── business-form.factory.ts/.spec.ts # createBusinessForm(formBuilder) + BusinessFormGroup
│   │   ├── business-form-fields/             # 3 cartões + campos + contadores + máscara + focusFirstInvalidField()
│   │   ├── discard-changes-dialog/           # MOVIDO; título via MAT_DIALOG_DATA
│   │   ├── models/
│   │   │   ├── business-form-field.ts        # MOVIDO (era BusinessRegistrationField + FIELD_ORDER)
│   │   │   ├── business-form-value.ts        # NOVO Record<BusinessFormField, string> (valor cru da tela)
│   │   │   └── business-form-input.ts        # MOVIDO (era BusinessRegistrationInput)
│   │   └── services/
│   │       ├── business-field-message.ts/.spec.ts
│   │       ├── business-form-input.mapper.ts/.spec.ts   # toBusinessFormInput, toBusinessRequestDto
│   │       └── business-form-changes.ts/.spec.ts        # NOVO hasBusinessChanges(current, initial)
│   ├── business-registration/                # consome business-form; comportamento inalterado
│   │   ├── business-registration-content.ts  # só textos próprios do cadastro (título, envio, sucesso, falhas)
│   │   └── business-registration-form/       # usa <app-business-form-fields>; abre o descarte com o título do cadastro
│   ├── business-edit/                        # NOVO
│   │   ├── business-edit-content.ts
│   │   ├── business-edit-page.ts/.html/.scss/.spec.ts
│   │   ├── business-edit-form/business-edit-form.ts/.html/.scss/.spec.ts
│   │   ├── models/
│   │   │   ├── business-edit-status.ts       # 'loading' | 'load-failed' | 'ready' | 'submitting' | 'submit-failed'
│   │   │   ├── business-edit-load-result.ts  # found(value) | not-found | invalid
│   │   │   └── business-edit-failure.ts      # generic | invalid-data | not-found
│   │   ├── services/
│   │   │   ├── business-edit-load.mapper.ts/.spec.ts    # resposta do GET → BusinessFormValue
│   │   │   └── business-edit-error.mapper.ts/.spec.ts   # erro do PUT → falha + texto
│   │   └── state/business-edit.store.ts/.spec.ts
│   └── coming-soon/                          # REMOVIDO (sem consumidores após esta feature)
```

`BusinessCard` não muda: o link "Editar" já usa `toRouterLink(AppPaths.editBusiness)`.

**Structure Decision**: Nova feature `features/business-edit/` seguindo o padrão das features
006/007 (página + subcomponente por pasta, `models/`, `services/`, `state/`, `*-content.ts`). O
que passa a ter dois consumidores reais sai de `features/business-registration/`: validadores e
máscara genéricos para `core/forms/` (onde já estão `notBlankValidator` e `trimmedEmailValidator`),
o DTO do recurso para `core/business/` (onde está o serviço que o usa) e o restante específico do
formulário de negócio para `features/business-form/`.

## Complexity Tracking

| Exceção | Por que é necessária | Alternativa mais simples rejeitada porque |
|---------|----------------------|-------------------------------------------|
| Refatoração da feature 007 (mover ~10 arquivos e extrair `BusinessFormFields`) dentro de uma feature de edição | Os campos, validações, máscara e diálogo passam a ter 2 consumidores; FR-006/FR-008 exigem regras idênticas | Duplicar template (~100 linhas), validações e mensagens cria divergência garantida; um "modo edição" no `BusinessRegistrationForm` transformaria a tela de cadastro em tela de edição (vedado pela spec, Assumptions) |
| Remoção de `features/coming-soon/` | Após esta feature nenhuma rota a usa (009 tirou a exclusão, 010 tira a edição) | Manter código morto contraria o Princípio VII; reintroduzir é trivial se surgir nova página "em breve" |
