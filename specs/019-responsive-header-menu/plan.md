# Implementation Plan: Menu do cabeçalho responsivo para celulares

**Branch**: `019-responsive-header-menu` | **Date**: 2026-12-12 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/019-responsive-header-menu/spec.md`

## Summary

O `SiteHeader` (`core/layout/site-header`), compartilhado pelas 10 páginas, mostra marca e todos os
links numa linha só, o que sobrepõe textos em telas estreitas. A correção torna o cabeçalho
responsivo com `BreakpointObserver` do CDK (`< 600 px` = celular): no celular ficam marca, links
marcados `alwaysVisible` (só "login" na landing) e um `mat-icon-button` com ícone `menu` que abre um
`MatMenu` com os demais links e as ações (ex.: "Sair"); no desktop nada muda. O `<ng-content />`
usado para "Sair" é trocado por um input tipado `actions` + output `actionSelected`, para que a ação
possa aparecer dentro do menu (research R-01 a R-08).

## Technical Context

**Language/Version**: TypeScript ~6.x (`strict: true`), Angular 22.x (standalone, Signals, control flow)

**Primary Dependencies**: Angular Material (`MatToolbar`, `MatButton`, `MatIconButton`, `MatMenu`, `MatIcon`) e Angular CDK (`BreakpointObserver`) — já instalados; nenhuma dependência nova

**Storage**: N/A

**Testing**: Vitest + jsdom (`npm test`); TestBed, `MatMenuHarness`, fake de `BreakpointObserver`

**Target Platform**: SPA no navegador (desktop, tablet, smartphone), servida por nginx

**Project Type**: Front-end web (Angular SPA)

**Performance Goals**: N/A (só layout; sem impacto perceptível em carregamento)

**Constraints**: ponto de quebra 600 px (padrão do projeto); caber em 320 px; desktop idêntico ao atual (SC-003); destinos/ações inalterados (FR-006); textos em português; cores só via tokens

**Scale/Scope**: 1 componente de layout (`SiteHeader`) + 2 modelos (`NavigationItem` alterado, `HeaderAction` novo) + 1 função pura; ajuste em `landing-content.ts`, `dashboard-content.ts` e nos templates/classes de 3 páginas logadas; 1 ícone SVG novo

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio | Avaliação | Status |
|---|---|---|
| I. Angular moderno / TS estrito | Standalone, `input()`/`output()`, `computed`, `toSignal` (sem `subscribe()` no componente), sem `any` | ✅ |
| II. Responsabilidade única / por feature | Header só apresenta; separação fixo × recolhido em função pura própria; "sair" continua na página via `AuthRedirectService`; modelos em arquivos separados em `core/layout`; template sem lógica complexa (usa `computed`) | ✅ |
| III. HTTP tipado | Sem HTTP | ✅ N/A |
| IV. Segurança | Rotas e guards inalterados; sem DOM direto (overlay do Material); sem armazenamento | ✅ |
| V. UX e identidade visual | Corrige o requisito "funcionar em smartphone"; `MatMenu` em vez de menu próprio; rótulo "abrir menu" em português; cores pelos tokens `--app-color-*` existentes; estilos no SCSS do componente | ✅ |
| VI. Testes | Teste unitário da função de separação; testes do header (desktop, celular, menu, ações, FR-010, troca de largura); specs das páginas logadas ajustadas para "Sair" | ✅ |
| VII. Simplicidade | Nenhuma dependência nova (CDK e Material já instalados); sem serviço de viewport próprio; `HeaderActionId` fechado em `'sign-out'` | ✅ |
| Spec-driven | Spec 019 existe; formato do menu (lista suspensa) e ponto de quebra (600 px) deixados ao plano pela própria spec; sem decisões de negócio novas | ✅ |

**Resultado (pré-pesquisa)**: aprovado, sem violações.
**Resultado (pós-design)**: aprovado, sem violações. A remoção do `<ng-content />` muda a API pública
do `SiteHeader`, mas os únicos consumidores são as 3 páginas logadas, ajustadas nesta feature
(ver [contracts/site-header-ui.md](./contracts/site-header-ui.md)).

## Project Structure

### Documentation (this feature)

```text
specs/019-responsive-header-menu/
├── plan.md              # Este arquivo
├── research.md          # Phase 0
├── data-model.md        # Phase 1
├── quickstart.md        # Phase 1
├── contracts/
│   └── site-header-ui.md
├── checklists/requirements.md
└── tasks.md             # Phase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
public/icons/
└── menu.svg                                   # novo
src/app/core/icons/
└── app-icon-name.ts                           # + 'menu'
src/app/core/layout/
├── navigation-item.ts                         # + alwaysVisible?: boolean
├── header-action.ts                           # novo: HeaderAction, HeaderActionId
├── navigation-item-split.ts                   # novo: splitNavigationItems()
├── navigation-item-split.spec.ts              # novo
└── site-header/
    ├── site-header.ts                         # isCompact, split, hasCollapsedEntries, actions, actionSelected
    ├── site-header.html                       # @if desktop × celular, mat-menu
    ├── site-header.scss                       # ajustes compactos (320 px)
    └── site-header.spec.ts                    # reescrito p/ novo contrato
src/app/features/landing/
└── landing-content.ts                         # login: alwaysVisible: true
src/app/features/dashboard/
├── dashboard-content.ts                       # + SIGN_OUT_HEADER_ACTION
└── dashboard-page.{ts,html,spec.ts}           # [actions] + (actionSelected)
src/app/features/business-registration/
└── business-registration-page.{ts,html,spec.ts}
src/app/features/business-edit/
└── business-edit-page.{ts,html,spec.ts}
```

**Structure Decision**: Angular SPA única, arquitetura por feature já existente. A mudança fica no
layout compartilhado (`src/app/core/layout`) e nos arquivos de conteúdo/páginas que o consomem;
nenhuma pasta nova.

## Complexity Tracking

Sem violações a justificar.
