# Data Model: Exclusão do negócio pelo cliente

Todos os modelos são de apresentação/estado em memória; nada é persistido no front.

## Business (existente — `core/business/business.ts`)

| Campo | Tipo | Regra |
|-------|------|-------|
| `name` | `string` | `trim()`, nunca vazio; usado no título do diálogo |

Relação 1:1 com o cliente. Após a exclusão confirmada, o cliente tem zero negócios (`business = null`).

## BusinessDeletionStatus (novo — `features/dashboard/models/business-deletion-status.ts`)

```ts
type BusinessDeletionStatus = 'idle' | 'confirming' | 'deleting';
```

Corresponde ao "Estado da exclusão" da spec: *inativa* = `idle`, *confirmando* = `confirming`,
*em andamento* = `deleting`; *concluída* e *com falha* são desfechos transitórios que devolvem a
`idle` e se refletem em `DashboardStatus` + snackbar.

## BusinessDeletionResult (novo — `features/dashboard/models/business-deletion-result.ts`)

```ts
type BusinessDeletionResult = 'deleted' | 'failed';
```

Produzido por `toBusinessDeletionResult` / `errorToBusinessDeletionResult` (research R-02).
"Sessão não aceita" (401) não vira resultado: o interceptor redireciona e a stream completa vazia.

## DashboardStore (alterado)

| Membro | Tipo | Novo? |
|--------|------|-------|
| `status` | `Signal<DashboardStatus>` (`loading`/`loaded`/`empty`/`failed`) | existente |
| `business` | `Signal<Business \| null>` | existente |
| `deletionStatus` | `Signal<BusinessDeletionStatus>` | **novo** |
| `requestDeletion()` | `void` | **novo** |
| `cancelDeletion()` | `void` | **novo** |
| `confirmDeletion()` | `void` | **novo** |

### Transições de `deletionStatus`

| De | Evento | Guarda | Para | Efeitos |
|----|--------|--------|------|---------|
| `idle` | `requestDeletion()` | `status === 'loaded'` e `business !== null` | `confirming` | página abre o diálogo |
| `confirming` | `cancelDeletion()` (Cancelar, Esc, clique fora) | — | `idle` | página fecha o diálogo; nenhuma requisição |
| `confirming` | `confirmDeletion()` | sessão presente | `deleting` | `DELETE` enviado (uma vez) |
| `confirming` | `confirmDeletion()` | sessão ausente | `idle` | `redirectToLogin()`; nada excluído |
| `deleting` | `cancelDeletion()` / `confirmDeletion()` / `requestDeletion()` | — | `deleting` | ignorado (FR-006, SC-005) |
| `deleting` | término (qualquer desfecho, inclusive 401 e destruição) | — | `idle` | página fecha o diálogo |

### Desfechos ao término de `deleting`

| DELETE | GET de verificação | `status` / `business` | Snackbar |
|--------|--------------------|-----------------------|----------|
| `failed` | não feito | inalterados (`loaded`) | falha (`error`) |
| `deleted` | `not-found` | `empty` / `null` | sucesso (`success`) |
| `deleted` | `found` | `loaded` / negócio retornado | falha (`error`) |
| `deleted` | `invalid` (erro, timeout, dados inválidos) | `failed` / `null` | nenhum (estado de erro existente) |
| 401 (qualquer etapa) | — | inalterados | nenhum (ida a `/login`) |

## DeleteBusinessDialogData (novo — junto do diálogo)

| Campo | Tipo | Regra |
|-------|------|-------|
| `businessName` | `string` | nome do negócio no momento da abertura |
