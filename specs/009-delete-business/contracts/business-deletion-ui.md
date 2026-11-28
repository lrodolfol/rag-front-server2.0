# Contract: UI da exclusão do negócio (/dashboard)

## Textos (`features/dashboard/dashboard-content.ts`)

| Constante | Texto |
|-----------|-------|
| `DELETE_ARIA_LABEL` (existente) | `Excluir negócio` |
| `DELETE_DIALOG_TITLE(name)` | `Remover o negócio "<nome>"?` |
| `DELETE_DIALOG_WARNING` | `Esta ação não pode ser desfeita.` |
| `DELETE_DIALOG_CANCEL_LABEL` | `Cancelar` |
| `DELETE_DIALOG_CONFIRM_LABEL` | `Remover` |
| `DELETE_IN_PROGRESS_TEXT` | `Removendo negócio` (só para leitor de tela) |
| `DELETE_SUCCESS_MESSAGE` | `Negócio removido com sucesso.` |
| `DELETE_FAILURE_MESSAGE` | `Não foi possível remover o negócio agora. Tente novamente em instantes.` |
| `SNACKBAR_CLOSE_LABEL` | `Fechar` |

## BusinessCard

- Lixeira: `<button mat-icon-button type="button" class="delete" aria-label="Excluir negócio" aria-haspopup="dialog">` com ícone `delete`.
- `output deleteRequested: void` — emitido no clique. Não navega.
- "Editar" inalterado (continua levando a `/editar-negocio`).
- `focusDeleteAction(): void` — foca a lixeira via `MatIconButton.focus('program')` (`viewChild`), sem acesso direto ao DOM.

## DeleteBusinessDialog (`features/dashboard/delete-business-dialog/`)

Aberto pela `DashboardPage` com `disableClose: true`, `viewContainerRef` da página,
`data: { businessName }`, `width: '440px'`, `maxWidth: 'calc(100vw - 32px)'`, `restoreFocus: false`
(o foco pós-fechamento é decidido pela página — ver DashboardPage).

```text
┌──────────────────────────────────────────┐
│ Remover o negócio "Padaria do Zé"?       │  ← mat-dialog-title (id para aria-labelledby)
│                                          │
│ Esta ação não pode ser desfeita.         │  ← mat-dialog-content
│                                          │
│                  [Cancelar]  [ Remover ] │  ← mat-dialog-actions align="end"
└──────────────────────────────────────────┘
Em andamento:                [Cancelar]  [ ◌ Remover ]   (ambos disabled, spinner 20px)
```

| Estado (`deletionStatus`) | Cancelar | Remover | Esc / clique fora |
|---------------------------|----------|---------|-------------------|
| `confirming` | habilitado (`cdkFocusInitial`) → `cancelDeletion()` | habilitado → `confirmDeletion()` | → `cancelDeletion()` |
| `deleting` | `disabled` | `disabled`, spinner + texto oculto "Removendo negócio", `aria-busy="true"` no conteúdo | ignorados |

- Título com `overflow-wrap: anywhere` (nome longo quebra, sem rolagem horizontal).
- "Remover" com destaque de perigo: **fundo** `var(--app-color-error-text)` e **rótulo**
  `var(--app-color-surface)` (mesmo par já validado em 4,5:1 por `npm run lint:contrast`); sem hex no
  componente.
- Todos os textos do template vêm de propriedades do componente ligadas às constantes acima (nenhum
  texto fixo no HTML).
- O diálogo nunca fecha a si mesmo: a página fecha quando `deletionStatus` volta a `idle`.

## DashboardPage

- `<app-business-card [business]="business" (deleteRequested)="store.requestDeletion()" />`.
- `effect`: `deletionStatus !== 'idle'` e sem diálogo aberto → abre; `=== 'idle'` e diálogo aberto → `close()`.
- Diálogo fechado ao destruir a página (o `MatDialog` com `viewContainerRef` é descartado junto).
- Foco ao fechar (`dialogRef.afterClosed()`, assinado com `takeUntilDestroyed`), conforme `store.status()`:

| `status` após o término | Foco vai para | Como |
|-------------------------|---------------|------|
| `loaded` (cancelou, falhou ou negócio ainda existe) | lixeira | `businessCard().focusDeleteAction()` |
| `empty` (excluído) | "Cadastrar agora" | `emptyState().focusRegisterAction()` |
| `failed` (verificação falhou) | "Tentar novamente" | `viewChild(MatButton)` do bloco `.failure` → `focus('program')` |

## Mensagens breves

Via `FeedbackSnackbarService.open(message, type, 'Fechar')`: 5 s, botão "Fechar" operável por
teclado; sucesso anunciado `polite`, falha `assertive` (FR-016, FR-018). Tudo isso **já é feito** pelo
`FeedbackSnackbarService` existente (`DURATION_IN_MILLISECONDS = 5000`, `POLITENESS_BY_TYPE`) —
nenhuma mudança no serviço; basta passar o `type` correto (`'success'` / `'error'`).

## Responsividade e a11y

- 320–1920 px sem rolagem horizontal (SC-006).
- Diálogo: `role="dialog"` + `aria-modal` (Material), título acessível, foco preso dentro; foco ao
  fechar conforme a tabela da seção DashboardPage (FR-016).
