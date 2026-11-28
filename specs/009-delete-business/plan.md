# Implementation Plan: Exclusão do negócio pelo cliente (/dashboard)

**Branch**: `feat/delete-update-business` (feature dir `009-delete-business`) | **Date**: 2026-11-28 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/009-delete-business/spec.md` + contrato do backend de
`.mine/delete-business/plan.md`

## Summary

Tornar real a exclusão do negócio na área do cliente. A lixeira do `BusinessCard` deixa de ser link
para `/excluir-negocio` e passa a emitir `deleteRequested`; o `DashboardStore` ganha um estado de
exclusão (`idle` → `confirming` → `deleting` → `idle`) que é a única fonte de verdade. A
`DashboardPage` abre/fecha um `MatDialog` (`DeleteBusinessDialog`, sempre `disableClose: true`)
conforme esse estado; o diálogo trata Esc/clique fora como "Cancelar" apenas fora de `deleting`.
"Remover" faz `DELETE {API_BASE_URL}/{clientId}/business` (dev
`http://localhost:5170/api/v1/{clientId}/business`) via novo `BusinessApiService.deleteClientBusiness`;
200 ou 404 ("não há negócio") contam como exclusão concluída e disparam a **mesma** consulta
`GET {API_BASE_URL}/{clientId}/business` da feature 006, sem passar a página para `loading`. Sem
negócio → estado vazio + snackbar "Negócio removido com sucesso."; negócio ainda existe → cartão
atualizado + snackbar de falha; consulta falhou → estado de erro existente; 401 → interceptor
existente leva a `/login`. Snackbars pelo `FeedbackSnackbarService` (5 s + "Fechar"; `polite` no
sucesso e `assertive` na falha já embutidos no serviço). Ao fechar o diálogo (`restoreFocus: false`), a
página move o foco conforme o `status`: lixeira, "Cadastrar agora" ou "Tentar novamente" (FR-016). A rota
`/excluir-negocio` vira `redirectTo: dashboard`. **Nenhuma dependência nova.**

## Technical Context

**Language/Version**: TypeScript ~6.0 (`strict: true`), SCSS, templates Angular

**Primary Dependencies**: Angular 22.2 (standalone, Signals, `effect`, `HttpClient` +
`withInterceptors`, `Router`), Angular Material/CDK 22.2 (`MatDialog`, `MatButton`, `MatIconButton`,
`MatProgressSpinner`, `MatSnackBar` via `FeedbackSnackbarService`, `focus()` dos botões Material), RxJS 7.8 (`timeout`,
`catchError`, `switchMap`, `finalize`, `takeUntilDestroyed`). **Nenhuma dependência nova.**

**Storage**: nenhum. Sessão continua em `sessionStorage` via `AuthSessionService` (feature 005).

**Testing**: Vitest + jsdom via `ng test`; `HttpTestingController` (serviço, store, integração da
página); `vi.useFakeTimers` (timeout 30 s); `MatDialogHarness`/`MatSnackBarHarness`;
`npm run lint:colors` e `npm run lint:contrast`

**Target Platform**: Navegadores evergreen; desktop, tablet e smartphone (320–1920 px)

**Project Type**: Web SPA Angular (projeto único)

**Performance Goals**: estado vazio visível em ≤ 3 s após "Remover" em rede normal (SC-002) — duas
requisições em sequência (DELETE + GET)

**Constraints**: zero saída no console (FR-015); textos pt-BR; cores só via tokens existentes
(`--app-color-error-text`); timeout 30 s por requisição; token só no cabeçalho via interceptor
(FR-014); uma única solicitação de exclusão por confirmação (SC-005); WCAG 2.1 AA; backend precisa
aceitar CORS para o método `DELETE` com `Authorization` a partir de `http://localhost:4200`

**Scale/Scope**: 1 método HTTP novo; 1 componente novo (diálogo); 1 mapper novo; 2 tipos novos;
`DashboardStore`, `DashboardPage`, `BusinessCard`, `BusinessEmptyState` e `dashboard-content.ts`
alterados; 1 rota
convertida em redirect; 0 ícones e 0 tokens de cor novos

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio | Status | Como o plano atende |
|-----------|--------|---------------------|
| I. Angular moderno / TS estrito | PASS | Standalone, OnPush, Signals no store (`deletionStatus`), `output()` no cartão, `inject(MAT_DIALOG_DATA)` tipado. Sem `any`: respostas lidas como `unknown` e estreitadas com `isRecord`. Store assina com `takeUntilDestroyed`; diálogo escuta Esc/backdrop e a página escuta `afterClosed()` com `takeUntilDestroyed` — o SHOULD de evitar `subscribe()` é excepcionado porque `MatDialogRef` só expõe esses eventos como `Observable` sem template para `async` pipe (ver Complexity Tracking). |
| II. Responsabilidade única / por feature | PASS | Regras (o que conta como "excluído", transições, decisão pós-consulta) no store e no mapper; a página só traduz `deletionStatus` em abrir/fechar diálogo; o diálogo só apresenta e repassa intenções (sem guardas próprias: o store decide se a intenção vale); o cartão só emite `deleteRequested`. Arquivos novos dentro de `features/dashboard/`. Nomes em inglês. |
| III. HTTP tipado | PASS | Só `BusinessApiService` faz HTTP (`deleteClientBusiness` → `ApiResponseDto<null>`). Mapper `toBusinessDeletionResult`/`errorToBusinessDeletionResult` separa o contrato da API do resultado de domínio. Token e 401 continuam no `authTokenInterceptor` (sem mudança). |
| IV. Segurança (NÃO NEGOCIÁVEL) | PASS | `/dashboard` já protegido por `authGuard`; `/excluir-negocio` redireciona para ele (passa pelo guard). `clientId` vem da sessão, nunca da URL da página. Token só no cabeçalho. Sem acesso direto ao DOM: foco inicial via `cdkFocusInitial`; foco pós-fechamento via `focus()` de `MatButton`/`MatIconButton` obtidos por `viewChild`. Nome do negócio só por interpolação. |
| V. UX e identidade visual | PASS | Textos pt-BR; 100% Material (dialog, button, spinner, snackbar); estados confirmando/em andamento/sucesso/falha tratados; "Remover" com fundo `--app-color-error-text` e rótulo `--app-color-surface` (par já validado em 4,5:1 pelo `lint:contrast`); textos só via `dashboard-content.ts`; foco pós-fechamento definido (FR-016); diálogo responsivo (`maxWidth` + quebra de nome longo). |
| VI. Testes | PASS | Specs para `deleteClientBusiness` (`HttpTestingController`), mapper, transições do store (incl. duplicidade, 404, 401, timeout, negócio ainda existente, consulta falha), diálogo (Cancelar/Esc/backdrop/em andamento), cartão (output) e integração da página (fluxo lixeira → Remover → estado vazio). |
| VII. Dependências mínimas | PASS | Zero dependências. Reuso de `BusinessApiService`, `toBusinessLoadResult`, `isRecord` (`core/api/api-response-body.ts`), `FeedbackSnackbarService` (5 s, ação e `politeness` por tipo já existentes), `authTokenInterceptor`, `AuthRedirectService`, ícone `delete`. Nenhuma abstração genérica de "diálogo de confirmação" (um único consumidor). |
| SDD | PASS | Spec clarificada (2 perguntas). Endereço/formato do DELETE vindos do input do usuário (`.mine/delete-business/plan.md`). Decisão deixada ao plano pela spec (destino de `/excluir-negocio`) registrada em research R-06. |

**Re-check pós-design (Phase 1)**: PASS — contratos e data model não adicionam dependências,
tokens de cor, armazenamento nem rotas autenticadas novas. Pendência herdada: a forma "sem negócio"
do `GET` (risco R-04 da feature 006) já é coberta pelo mapper existente (404 e `business: null`).

## Project Structure

### Documentation (this feature)

```text
specs/009-delete-business/
├── plan.md              # Este arquivo
├── research.md          # Phase 0
├── data-model.md        # Phase 1
├── quickstart.md        # Phase 1
├── contracts/
│   ├── business-deletion-api.md   # DELETE /{clientId}/business + GET de verificação → resultados
│   ├── business-deletion-ui.md    # textos, diálogo, estados, snackbars, a11y, responsividade
│   └── routes.md                  # /excluir-negocio → redirect para /dashboard
├── checklists/requirements.md
└── tasks.md             # Phase 2 (/speckit-tasks — NÃO criado aqui)
```

### Source Code (repository root)

```text
src/app/
├── app.routes.ts / app.routes.spec.ts          # excluir-negocio: loadComingSoonPage → redirectTo dashboard
├── core/business/
│   └── business-api.service.ts/.spec.ts        # + deleteClientBusiness(clientId) → DELETE
└── features/dashboard/
    ├── dashboard-content.ts                    # + textos do diálogo e das mensagens
    ├── dashboard-page.ts/.html/.spec.ts        # (deleteRequested) → store; effect abre/fecha o diálogo
    ├── business-card/
    │   └── business-card.ts/.html/.spec.ts     # lixeira vira <button>; output deleteRequested; focusDeleteAction()
    ├── business-empty-state/
    │   └── business-empty-state.ts/.spec.ts    # + focusRegisterAction()
    ├── delete-business-dialog/                 # NOVO
    │   └── delete-business-dialog.ts/.html/.scss/.spec.ts
    ├── models/
    │   ├── business-deletion-status.ts         # NOVO 'idle' | 'confirming' | 'deleting'
    │   └── business-deletion-result.ts         # NOVO 'deleted' | 'failed'
    ├── services/
    │   └── business-deletion-result.mapper.ts/.spec.ts   # NOVO resposta/erro → resultado
    └── state/
        └── dashboard.store.ts/.spec.ts         # + deletionStatus, requestDeletion, cancelDeletion, confirmDeletion
```

`AppPaths.deleteBusiness` permanece (usado pelo redirect); `AppPaths.editBusiness` e a rota de
edição "em breve" não mudam.

**Structure Decision**: Tudo dentro de `features/dashboard/` (único consumidor), seguindo o padrão
das features 006/007 (subcomponente por pasta, `models/`, `services/`, `state/`, `*-content.ts`).
Somente o método HTTP vai para `core/business/`, onde já mora o serviço do recurso.

## Complexity Tracking

| Exceção | Por que é necessária | Alternativa mais simples rejeitada porque |
|---------|----------------------|-------------------------------------------|
| Diálogo dirigido pelo estado do store (`disableClose: true` sempre; página abre/fecha via `effect`) | FR-006 exige diálogo aberto e travado durante a exclusão e fechamento só ao término | `afterClosed()` → excluir fecha o diálogo antes da exclusão; alternar `disableClose` dentro do diálogo espalharia a regra entre componente e store |
| `subscribe()` em componentes (diálogo: `backdropClick`/`keydownEvents`; página: `afterClosed`), sempre com `takeUntilDestroyed` | `MatDialogRef` expõe esses eventos apenas como `Observable`; não há template onde usar `async` pipe e `toSignal` exigiria um `effect` só para reagir a eventos | `toSignal` + `effect` adiciona indireção sem ganho e perde eventos repetidos de mesmo valor |
| Diálogo injeta o `DashboardStore` (aberto com `viewContainerRef` da página) | Precisa ler `deletionStatus` e acionar `confirmDeletion`/`cancelDeletion` do store da página | Passar callbacks/signals em `MAT_DIALOG_DATA` duplica a API do store e é menos tipável/testável |
