# Data Model: Menu do cabeçalho responsivo para celulares

Modelos de apresentação apenas (sem API, sem persistência).

## NavigationItem (alterado) — `src/app/core/layout/navigation-item.ts`

| Campo | Tipo | Regra |
|---|---|---|
| `label` | `string` | inalterado |
| `icon` | `AppIconName` | inalterado |
| `path` | `string` | inalterado (vem de `AppPaths`) |
| `alwaysVisible` | `boolean` (opcional) | **novo**. Ausente/`false` = recolhido no celular. `true` = fica na barra no celular. Hoje só `login` em `LANDING_NAVIGATION_ITEMS`. Sem efeito no desktop. |

## HeaderAction (novo) — `src/app/core/layout/header-action.ts`

| Campo | Tipo | Regra |
|---|---|---|
| `id` | `HeaderActionId` (`'sign-out'`) | union fechado; emitido em `actionSelected` |
| `label` | `string` | texto em português (ex.: `SIGN_OUT_LABEL` = "Sair") |
| `icon` | `AppIconName` | ex.: `logout` |

Sem `alwaysVisible`: ações sempre vão para o menu no celular (spec: "sair" é item do menu).

Instância: `SIGN_OUT_HEADER_ACTION` em `src/app/features/dashboard/dashboard-content.ts`, usada por
dashboard, cadastro e edição do negócio.

## NavigationItemSplit (novo, derivado) — `src/app/core/layout/navigation-item-split.ts`

`splitNavigationItems(items: readonly NavigationItem[]): NavigationItemSplit`

| Campo | Tipo | Regra |
|---|---|---|
| `pinned` | `readonly NavigationItem[]` | itens com `alwaysVisible === true`, na ordem original |
| `collapsed` | `readonly NavigationItem[]` | demais itens, na ordem original |

Invariante: `pinned ∪ collapsed` = `items`, sem perder nem duplicar itens (SC-004).

## Estado do SiteHeader (signals)

| Signal | Origem | Uso |
|---|---|---|
| `isCompact` | `toSignal(BreakpointObserver.observe('(max-width: 599.98px)'))` → `matches` | escolhe layout desktop × celular |
| `split` | `computed(splitNavigationItems(navigationItems()))` | links fixos × recolhidos |
| `hasCollapsedEntries` | `computed(split().collapsed.length + actions().length > 0)` | exibe ou não o gatilho (FR-010) |

Estado aberto/fechado do menu: controlado pelo `MatMenuTrigger` (`menuOpen`), não duplicado em signal.

### Transições

```
desktop ──(largura < 600)──► celular, menu fechado
celular, menu fechado ──(toque/Enter no ícone)──► menu aberto
menu aberto ──(item | toque fora | Esc)──► menu fechado
menu aberto ──(largura ≥ 600)──► desktop (gatilho destruído → overlay fechado)
qualquer ──(troca de rota)──► página nova com header novo, menu fechado
```
