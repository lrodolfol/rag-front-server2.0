# Research: Exclusão do negócio pelo cliente

Sem itens `NEEDS CLARIFICATION` no Technical Context: o endereço/formato do DELETE veio do input do
usuário (`.mine/delete-business/plan.md`) e as dúvidas de comportamento foram resolvidas na spec
(Clarifications, 2026-11-28). Abaixo, as decisões técnicas.

## R-01 — Endereço e chamada do DELETE

- **Decision**: `DELETE {API_BASE_URL}/{clientId}/business` (`{env-api-auth}/api/v1/{clientId}/business`
  do input = `environment.apiBaseUrl` + `/{clientId}/business`; dev
  `http://localhost:5170/api/v1/{clientId}/business`). Novo método
  `BusinessApiService.deleteClientBusiness(clientId: number): Observable<ApiResponseDto<null>>`,
  reutilizando o `businessUrl(clientId)` privado. Sem corpo. `clientId` lido da sessão
  (`AuthSessionService.read()`).
- **Rationale**: mesmo recurso do GET/POST existentes; a URL fica sob `API_BASE_URL`, então o
  `authTokenInterceptor` inclui `Authorization` e trata 401 sem mudança.
- **Alternatives considered**: serviço novo só para exclusão (duplica URL e contrato — Princípio VII);
  `clientId` fixo `1`/`2` como nos exemplos (errado: cada cliente tem o seu).

## R-02 — O que conta como "exclusão concluída"

- **Decision**: mapper em `features/dashboard/services/business-deletion-result.mapper.ts`:
  - resposta 2xx com `success !== false` → `'deleted'`;
  - 2xx com `success === false` → `'failed'`;
  - `HttpErrorResponse` 404 → `'deleted'` (FR-009: "Não há negócio cadastrado para este cliente.");
  - qualquer outro erro (rede, 5xx, 400, `TimeoutError`) → `'failed'`;
  - 401 nunca chega ao mapper (interceptor completa com `EMPTY` e redireciona).
- **Rationale**: o 404 do contrato significa exatamente "já não existe" (outra aba/dispositivo); a
  verificação posterior (R-03) confirma de qualquer forma. Ler o corpo como `unknown` + `isRecord`
  segue o padrão de `toBusinessLoadResult`.
- **Alternatives considered**: diferenciar 404 por `error.detail`/`message` (texto do servidor é
  frágil e não muda a ação).

## R-03 — Verificação pós-exclusão

- **Decision**: após `'deleted'`, `switchMap` para a mesma consulta da feature 006
  (`getClientBusiness` + `toBusinessLoadResult` / `errorToBusinessLoadResult`, timeout próprio de
  30 s). Resultado:
  - `not-found` → `status = 'empty'`, `business = null`, snackbar de sucesso;
  - `found` → `status = 'loaded'` com o negócio retornado, snackbar de falha (FR-011);
  - `invalid` → `status = 'failed'` (estado de erro existente com "Tentar novamente", FR-012), sem
    snackbar adicional.
  Durante a verificação a página **não** passa para `loading`: o diálogo continua em `deleting`.
  `'failed'` no DELETE → não consulta; mantém `loaded` + snackbar de falha.
- **Rationale**: atende FR-007/FR-008/FR-011/FR-012 e evita "piscar" o spinner da página com o
  diálogo ainda aberto. Reaproveita o pipeline de carregamento extraindo um método privado
  `fetchBusiness(clientId)` do `load()` atual.
- **Alternatives considered**: chamar `load()` (mostraria `loading` atrás do diálogo e perderia a
  diferença entre "removido" e "ainda existe"); confiar só no 200 do DELETE (contraria a descrição).

## R-04 — Diálogo de confirmação dirigido pelo estado

- **Decision**: `DashboardStore.deletionStatus: Signal<'idle' | 'confirming' | 'deleting'>` é a
  fonte de verdade. `DashboardPage` tem um `effect` que abre o `DeleteBusinessDialog` quando o
  status sai de `idle` (e não há diálogo aberto) e fecha quando volta a `idle`. O diálogo é aberto
  com `disableClose: true`, `viewContainerRef` da página (para injetar o `DashboardStore` da
  página), `data: { businessName }`, `maxWidth: 'calc(100vw - 32px)'`, `width: '440px'`,
  `ariaLabelledBy` no título. No diálogo: "Cancelar" → `store.cancelDeletion()`;
  `backdropClick()` e `keydownEvents()` (Escape) → `store.cancelDeletion()`; "Remover" →
  `store.confirmDeletion()`. `cancelDeletion()` só age em `confirming`; `confirmDeletion()` só em
  `confirming` (bloqueia duplicidade — SC-005).
- **Rationale**: FR-006 exige diálogo aberto e travado até o término; com `disableClose` fixo e a
  regra no store, o componente não decide nada e os testes do store cobrem as transições.
- **Alternatives considered**: `afterClosed() === true` → excluir (fecha antes — viola FR-006);
  alternar `dialogRef.disableClose` no componente (regra espalhada); diálogo genérico em `core/`
  (um único consumidor — YAGNI). Reusar `DiscardChangesDialog` (textos e semântica diferentes).

## R-05 — Mensagens breves (sucesso/falha)

- **Decision**: `FeedbackSnackbarService.open(message, type, 'Fechar')` — já tem duração 5 s,
  `politeness` (`polite` para sucesso, `assertive` para erro) e ação de dispensa; mesmo padrão do
  `BusinessRegistrationStore` (`SNACKBAR_CLOSE_LABEL`). Chamado pelo store, como na feature 007.
- **Rationale**: FR-016 e FR-018 já atendidos pelo serviço; zero código novo de feedback.
- **Alternatives considered**: mensagem inline no dashboard (exige timer e estado próprios).

## R-06 — Destino da página "em breve" `/excluir-negocio`

- **Decision**: rota vira `{ path: AppPaths.deleteBusiness, pathMatch: 'full', redirectTo: AppPaths.dashboard }`.
  `AppPaths.deleteBusiness` continua existindo só para essa rota.
- **Rationale**: o cartão deixa de linkar a página (FR-002), mas links/abas antigos não devem cair
  em rota inexistente (o app não tem rota curinga; erro de navegação iria ao console — FR-015).
  Mesmo padrão de `cadastrar-negocio → dashboard/new` (feature 007). O destino passa pelo `authGuard`.
- **Alternatives considered**: manter o "em breve" (contradiz a feature); remover a rota (quebra
  links antigos com erro de navegação).

## R-07 — Lixeira e foco

- **Decision**: no `BusinessCard`, `<a mat-icon-button [routerLink]>` vira
  `<button mat-icon-button type="button" (click)="deleteRequested.emit()">` com o mesmo
  `aria-label` "Excluir negócio" e `aria-haspopup="dialog"`. Foco inicial do diálogo em "Cancelar"
  (`cdkFocusInitial`, ação segura). O diálogo abre com `restoreFocus: false`; em `afterClosed()` a
  página foca, conforme `status`: lixeira (`loaded`), "Cadastrar agora" (`empty`) ou "Tentar
  novamente" (`failed`) — FR-016 — usando `focus('program')` de `MatButton`/`MatIconButton`/
  `MatAnchor` obtidos por `viewChild` (sem acesso direto ao DOM). O snackbar (live region) anuncia o
  resultado.
- **Rationale**: ação que não navega deve ser `button` (a11y); focar "Remover" por padrão tornaria
  fácil excluir com Enter por engano. Após sucesso ou erro de verificação a lixeira deixa de existir;
  sem destino explícito o foco cairia no `body`.
- **Alternatives considered**: deixar o `MatDialog` restaurar o foco (falha quando a lixeira some);
  `restoreFocus` com seletor (o novo elemento ainda não foi renderizado no momento do fechamento);
  `ElementRef.nativeElement.focus()` (acesso direto ao DOM — Princípio IV).

## R-08 — Timeout, cancelamento e console

- **Decision**: `timeout(DASHBOARD_TIMEOUT_MS)` (30 s) em cada requisição; `catchError` converte
  tudo em resultado; `finalize` devolve `deletionStatus` a `idle` (inclusive quando o interceptor
  completa sem emitir no 401); `takeUntilDestroyed` cancela ao sair da página sem erro visível.
  Nenhum `console.*`.
- **Rationale**: mesmo padrão do `load()` atual; garante SC-004 (nunca preso em andamento).
