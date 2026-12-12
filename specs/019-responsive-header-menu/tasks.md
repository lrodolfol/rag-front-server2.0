---

description: "Task list for 019-responsive-header-menu"
---

# Tasks: Menu do cabeçalho responsivo para celulares

**Input**: Design documents from `specs/019-responsive-header-menu/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/site-header-ui.md, quickstart.md

**Tests**: incluídos — exigidos pela constitution (Princípio VI: componentes MUST ter testes dos
principais comportamentos; regras MUST ter testes unitários).

**Organization**: por user story. US1 e US2 são P1; US3 é P2.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: pode rodar em paralelo (arquivos diferentes, sem dependência pendente)
- **[Story]**: US1, US2, US3 (spec.md)

## Notas gerais para quem implementa

- Ponto de quebra: celular = `(max-width: 599.98px)` via `BreakpointObserver` do `@angular/cdk/layout`
  (research R-02). Em jsdom não existe `window.matchMedia`, então o CDK responde `matches: false`
  (= desktop): specs de páginas que não fornecem fake continuam vendo o layout desktop.
- Nos specs do `SiteHeader`, substituir `BreakpointObserver` por fake:
  `{ provide: BreakpointObserver, useValue: { observe: () => state$ } }` com
  `state$ = new BehaviorSubject<BreakpointState>({ matches: false, breakpoints: {} })`.
- Menu: `MatMenu` + `MatMenuTrigger` + `MatMenuItem` (`@angular/material/menu`); testes com
  `MatMenuHarness` (`@angular/material/menu/testing`) via `TestbedHarnessEnvironment`.
- Textos em português; cores só por tokens `--app-color-*`; nomes de código em inglês; sem `any`;
  sem `subscribe()` no componente (usar `toSignal`).

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: ícone novo usado pelo gatilho do menu

- [X] T001 [P] Criar `public/icons/menu.svg` com o ícone Material Symbols "menu" no mesmo formato dos demais (`<svg fill="currentColor" xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960"><path d="M120-240v-80h720v80H120Zm0-200v-80h720v80H120Zm0-200v-80h720v80H120Z"/></svg>`)
- [X] T002 [P] Adicionar `'menu'` ao array `APP_ICON_NAMES` em `src/app/core/icons/app-icon-name.ts` (o spec `provide-app-icons.spec.ts` já itera todos os nomes; nenhuma mudança nele)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: modelos e regra de separação usados por todas as stories

**⚠️ CRITICAL**: concluir antes das user stories

- [X] T003 [P] Em `src/app/core/layout/navigation-item.ts`, adicionar o campo `readonly alwaysVisible?: boolean;` à interface `NavigationItem` com comentário: ausente/`false` = recolhido no menu no celular; `true` = fica na barra no celular; sem efeito no desktop (data-model)
- [X] T004 [P] Criar `src/app/core/layout/header-action.ts` exportando `export type HeaderActionId = 'sign-out';` e `export interface HeaderAction { readonly id: HeaderActionId; readonly label: string; readonly icon: AppIconName; }` (import de `../icons/app-icon-name`)
- [X] T005 [P] Criar teste `src/app/core/layout/navigation-item-split.spec.ts` para `splitNavigationItems`: (a) lista vazia → `pinned` e `collapsed` vazios; (b) itens sem `alwaysVisible` → todos em `collapsed`, ordem preservada; (c) landing (`testar chatbot`, `registrar`, `login` com `alwaysVisible: true`) → `pinned = [login]`, `collapsed = [testar chatbot, registrar]`; (d) invariante: `pinned ∪ collapsed` contém todos os itens, sem duplicar
- [X] T006 Criar `src/app/core/layout/navigation-item-split.ts` com `export interface NavigationItemSplit { readonly pinned: readonly NavigationItem[]; readonly collapsed: readonly NavigationItem[]; }` e `export function splitNavigationItems(items: readonly NavigationItem[]): NavigationItemSplit` — `pinned` = itens com `alwaysVisible === true`, `collapsed` = demais, ambos na ordem original; T005 deve passar (depende de T003)

**Checkpoint**: modelos e regra prontos

---

## Phase 3: User Story 1 - Visitante no celular vê cabeçalho limpo e abre o menu (Priority: P1) 🎯 MVP

**Goal**: em `< 600 px`, cabeçalho = marca + "login" (landing) + ícone de menu; demais links no `MatMenu`

**Independent Test**: landing em 360 px: marca, "login" e ícone numa linha; ícone abre "testar chatbot" e "registrar"; "registrar" → `/register` e menu fecha; Esc/clique fora fecham

### Tests for User Story 1

- [X] T007 [US1] Em `src/app/core/layout/site-header/site-header.spec.ts`, adicionar o fake de `BreakpointObserver` (ver Notas gerais) ao `TestBed` e um `describe('compact layout')` com `state$.next({ matches: true, breakpoints: {} })`, cobrindo: (1) marca continua com `href="/"` e ícone `storefront`; (2) com itens da landing (login `alwaysVisible: true`), a barra mostra só `a[mat-button]` "login" (`href="/login"`) e um `button[mat-icon-button]` com `aria-label="abrir menu"` e `mat-icon` `menu`; "testar chatbot" e "registrar" não estão na barra; (3) via `MatMenuHarness`, abrir o menu lista os itens "testar chatbot" e "registrar" na ordem, cada um com ícone (`chat`, `person_add`) e `href` (`/chatbot`, `/register`); (4) clicar num item fecha o menu (`isOpen()` false); (5) Esc fecha o menu (`MatMenuHarness.close()` / tecla Escape) e o gatilho tem `aria-expanded` refletindo o estado; (6) clicar na marca continua chamando `ViewportScroller.scrollToPosition([0, 0])`

### Implementation for User Story 1

- [X] T008 [US1] Em `src/app/core/layout/site-header/site-header.ts`: injetar `BreakpointObserver`; criar `protected readonly isCompact = toSignal(this.breakpointObserver.observe('(max-width: 599.98px)').pipe(map((state) => state.matches)), { initialValue: false })` (constante `COMPACT_HEADER_QUERY` no topo do arquivo); `protected readonly split = computed(() => splitNavigationItems(this.navigationItems()))`; `protected readonly hasCollapsedEntries = computed(() => this.split().collapsed.length > 0)` (ações entram em T014); constante `protected readonly menuButtonLabel = 'abrir menu'`; adicionar `MatIconButton`, `MatMenu`, `MatMenuItem`, `MatMenuTrigger` aos `imports` (depende de T002, T006)
- [X] T009 [US1] Em `src/app/core/layout/site-header/site-header.html`: manter marca e `.spacer`; envolver os links atuais em `@if (!isCompact()) { ... } @else { ... }`; no ramo compacto renderizar `@for (item of split().pinned; track item.path)` como `a[mat-button]` (igual ao desktop) e, `@if (hasCollapsedEntries())`, um `<button mat-icon-button type="button" [matMenuTriggerFor]="collapsedMenu" [attr.aria-label]="menuButtonLabel"><mat-icon svgIcon="menu" aria-hidden="true" /></button>` seguido de `<mat-menu #collapsedMenu="matMenu" xPosition="before">` com `@for (item of split().collapsed; track item.path)` → `<a mat-menu-item [routerLink]="toRouterLink(item.path)"><mat-icon [svgIcon]="item.icon" aria-hidden="true" /><span>{{ item.label }}</span></a>`; manter `<ng-content />` por enquanto só no ramo desktop (removido em T015)
- [X] T010 [US1] Em `src/app/core/layout/site-header/site-header.scss`: `.brand { flex-shrink: 0; white-space: nowrap; }`; links da barra com `white-space: nowrap`; classe `.container--compact` (aplicada via `[class.container--compact]="isCompact()"` no `.container` em `site-header.html`) com `gap: 4px; padding-inline: 8px;` para caber em 320 px (research R-06); sem hex, só tokens
- [X] T011 [US1] Em `src/app/features/landing/landing-content.ts`, marcar o item login de `LANDING_NAVIGATION_ITEMS` com `alwaysVisible: true` (`{ label: 'login', icon: 'login', path: AppPaths.login, alwaysVisible: true }`); conferir que `src/app/features/landing/landing-page.spec.ts` continua passando (jsdom = desktop)

**Checkpoint**: landing utilizável no celular; `npm test` verde

---

## Phase 4: User Story 2 - Desktop continua igual (Priority: P1)

**Goal**: em `≥ 600 px`, conteúdo e ordem do cabeçalho idênticos aos de antes; sem gatilho; menu aberto fecha ao alargar

**Independent Test**: landing em 1280 px: "testar chatbot", "registrar", "login" lado a lado e nenhum ícone de menu

### Tests for User Story 2

- [X] T012 [US2] Em `src/app/core/layout/site-header/site-header.spec.ts`, `describe('wide layout')` (`matches: false`): (1) itens da landing → 3 `a[mat-button]` na ordem `testar chatbot`, `registrar`, `login` com `href` `/chatbot`, `/register`, `/login` — o `alwaysVisible` não altera o desktop; (2) nenhum `button[mat-icon-button]` nem `mat-menu` gatilho renderizado; (3) manter os testes existentes de itens do chatbot/landing; (4) troca de largura: em `matches: true` abrir o menu via `MatMenuHarness`, emitir `matches: false`, `await fixture.whenStable()` → nenhum painel `.mat-mdc-menu-panel` no `document` e os 3 links voltam à barra

### Implementation for User Story 2

- [X] T013 [US2] Validar em `src/app/core/layout/site-header/site-header.html` que o ramo desktop é exatamente o markup anterior (`@for (item of navigationItems(); ...)` com `a[mat-button]`, ícone e label) e que o gatilho fica só no ramo compacto, de modo que sua destruição feche o overlay (research R-02); ajustar até T012 passar

**Checkpoint**: US1 + US2 verdes; desktop sem regressão (SC-003)

---

## Phase 5: User Story 3 - Demais páginas legíveis no celular, incluindo "Sair" (Priority: P2)

**Goal**: ações (ex.: "Sair") passam a ser input tipado e vão para o menu no celular; páginas de um link têm o link no menu

**Independent Test**: dashboard logado em 360 px: menu com "Testar Chatbot", "Meus negócios", "Sair"; "Sair" encerra a sessão como hoje

### Tests for User Story 3

- [X] T014 [US3] Em `src/app/core/layout/site-header/site-header.spec.ts`: substituir o teste de projeção (`ProjectionHost` / "should project extra content…") por testes de `actions`: (1) desktop: com `actions = [{ id: 'sign-out', label: 'Sair', icon: 'logout' }]`, um `button[mat-button]` "Sair" com ícone `logout` aparece depois do último `a[mat-button]`; clicar emite `actionSelected` com `'sign-out'`; (2) compacto: o menu lista os links recolhidos seguidos do item `button[mat-menu-item]` "Sair"; acioná-lo emite `'sign-out'` e fecha o menu; (3) compacto com só `[início]` (sem `alwaysVisible`) e sem ações → gatilho presente e menu com "início" (`href="/"`); (4) compacto com todos os itens `alwaysVisible` e sem ações → nenhum gatilho (FR-010)

### Implementation for User Story 3

- [X] T015 [US3] Em `src/app/core/layout/site-header/site-header.ts`: adicionar `readonly actions = input<readonly HeaderAction[]>([])` e `readonly actionSelected = output<HeaderActionId>()`; mudar `hasCollapsedEntries` para `this.split().collapsed.length + this.actions().length > 0`; em `site-header.html`: remover `<ng-content />`; no ramo desktop, após os links, `@for (action of actions(); track action.id)` → `<button mat-button type="button" (click)="actionSelected.emit(action.id)"><mat-icon [svgIcon]="action.icon" aria-hidden="true" />{{ action.label }}</button>`; no `mat-menu`, após os links recolhidos, o mesmo `@for` como `<button mat-menu-item type="button" (click)="actionSelected.emit(action.id)">` com ícone e `<span>` do label (depende de T004)
- [X] T016 [US3] Em `src/app/features/dashboard/dashboard-content.ts`, exportar `export const SIGN_OUT_HEADER_ACTION: HeaderAction = { id: 'sign-out', label: SIGN_OUT_LABEL, icon: 'logout' };` (import de `../../core/layout/header-action`)
- [X] T017 [P] [US3] `src/app/features/dashboard/dashboard-page.ts` e `.html`: adicionar `protected readonly headerActions: readonly HeaderAction[] = [SIGN_OUT_HEADER_ACTION];` e trocar o bloco `<app-site-header>…<button>Sair</button></app-site-header>` por `<app-site-header [navigationItems]="navigationItems" [actions]="headerActions" (actionSelected)="signOut()" />`; remover `signOutLabel` e imports de `MatButton`/`MatIcon` se deixarem de ser usados no template; ajustar `dashboard-page.spec.ts` (testes "should show the brand, the client items and \"Sair\"" e "should drop the session and go home on \"Sair\"") se os seletores mudarem — `button[mat-button]` "Sair" continua no layout desktop (depende de T015, T016)
- [X] T018 [P] [US3] Mesma mudança de T017 em `src/app/features/business-registration/business-registration-page.ts` e `.html` (e spec, se houver teste do "Sair") (depende de T015, T016)
- [X] T019 [P] [US3] Mesma mudança de T017 em `src/app/features/business-edit/business-edit-page.ts` e `.html` (e spec, se houver teste do "Sair") (depende de T015, T016)

**Checkpoint**: todas as stories funcionais; nenhum consumidor usa mais `ng-content` no header

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T020 Rodar `npm test` e `npm run build`; corrigir falhas (TS estrito, imports não usados)
- [X] T021 Rodar `npx prettier --write` nos arquivos alterados em `src/app/core/layout/`, `src/app/core/icons/` e `src/app/features/{landing,dashboard,business-registration,business-edit}/`
- [ ] T022 Executar a verificação manual de `specs/019-responsive-header-menu/quickstart.md` (360 px, 320 px, teclado, 1280 px, troca de largura, dashboard logado, páginas de um link); se a linha não couber em 320 px, registrar e perguntar ao usuário antes de esconder o texto de "login" (research R-06)

---

## Dependencies & Execution Order

- **Setup (T001–T002)**: sem dependências
- **Foundational (T003–T006)**: T006 depende de T003 e T005; bloqueia as stories
- **US1 (T007–T011)**: depende de Setup + Foundational. T007 → T008 → T009 → T010; T011 independente
- **US2 (T012–T013)**: depende de T009 (mesmo template); testável isoladamente
- **US3 (T014–T019)**: depende de T004 e T009; T015 → T016 → T017/T018/T019 em paralelo
- **Polish (T020–T022)**: após todas as stories

Arquivos compartilhados: `site-header.{ts,html,spec.ts}` são tocados por US1, US2 e US3 — executar
essas tarefas em sequência, não em paralelo.

## Parallel Examples

```text
# Setup + Foundational
T001 menu.svg  |  T002 app-icon-name.ts  |  T003 navigation-item.ts  |  T004 header-action.ts  |  T005 split spec

# US1
T011 landing-content.ts  (em paralelo com T008–T010)

# US3 (após T015 e T016)
T017 dashboard-page  |  T018 business-registration-page  |  T019 business-edit-page
```

## Implementation Strategy

### MVP (US1)

1. Phases 1 e 2 → 2. Phase 3 (US1) → 3. Validar landing em 360 px (quickstart passos 1–6).

### Incremental

1. + US2 → confirmar desktop idêntico (SC-003).
2. + US3 → "Sair" e páginas logadas no menu.
3. Polish → testes, build, quickstart completo.

## Notes

- Não mudar rotas, textos dos links, nem `AuthRedirectService.signOut()` (spec, Assumptions).
- Commit por fase ou grupo lógico.
