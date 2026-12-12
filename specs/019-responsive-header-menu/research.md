# Research: Menu do cabeçalho responsivo para celulares

**Feature**: `019-responsive-header-menu` | **Date**: 2026-12-12

Estado atual analisado: `src/app/core/layout/site-header/` (`SiteHeader`, standalone, `mat-toolbar`
com marca + `@for` de `NavigationItem` em `a[mat-button]` + `<ng-content />`), usado por 10 páginas.
Três páginas (dashboard, cadastro e edição do negócio) projetam um `<button mat-button>` "Sair" via
`ng-content`. Não há nenhum media query no cabeçalho; o projeto já usa `600px` como ponto de quebra
(`@media (min-width: 600px)` em vários componentes).

## R-01 — Componente do menu recolhido

- **Decision**: usar **`MatMenu`** (`mat-menu` + `[matMenuTriggerFor]` em `button mat-icon-button`
  e itens `a mat-menu-item` / `button mat-menu-item`), apresentado como lista suspensa sob o ícone.
- **Rationale**: Angular Material é a biblioteca oficial (Princípio V) e já está instalada. `MatMenu`
  entrega de graça FR-005 (fecha ao escolher item, ao tocar no backdrop e com Esc), FR-009
  (`aria-haspopup`, `aria-expanded` no gatilho, navegação por setas/Tab, foco volta ao gatilho) e
  área de toque de 48 px por item (FR-003). Usa overlay sem bloqueio de rolagem (edge case "Rolagem").
- **Alternatives considered**: `MatSidenav` (painel lateral) — exige envolver o conteúdo de cada página
  em `mat-sidenav-container`, mexendo nas 10 páginas; desproporcional. Menu próprio com `@if` +
  CSS — reimplementa foco, Esc e clique fora (viola "usar Material antes de criar equivalente").

## R-02 — Detecção de tela de smartphone

- **Decision**: `BreakpointObserver` do **Angular CDK** observando `(max-width: 599.98px)`, exposto no
  `SiteHeader` como signal `isCompact` via `toSignal(... map(state => state.matches))`. O template usa
  `@if (isCompact())` para renderizar **ou** a barra de links (desktop) **ou** gatilho + menu (celular).
- **Rationale**: (a) mantém o limite de 600 px já usado no projeto (spec: "abaixo de 600 px");
  (b) ao alargar a janela com o menu aberto, o gatilho sai do DOM e o `MatMenuTrigger` destruído fecha
  o overlay — atende US2 cenário 2 e rotação do aparelho; com CSS puro o overlay ficaria aberto;
  (c) só um conjunto de links existe no DOM por vez (sem links duplicados para leitores de tela);
  (d) `toSignal` evita `subscribe()` no componente (Princípio I). CDK já é dependência — nada novo.
- **Alternatives considered**: só media queries CSS (`display: none`) — não fecha o menu ao alargar e
  duplica os links na árvore de acessibilidade. Serviço próprio de viewport — abstração sem segundo
  consumidor (YAGNI); se surgir outro uso, extrai-se depois.

## R-03 — Link sempre visível ("login" na página inicial)

- **Decision**: adicionar a `NavigationItem` o campo opcional **`alwaysVisible?: boolean`** (ausente =
  `false`). Só `LANDING_NAVIGATION_ITEMS` marca `login` com `alwaysVisible: true`. A separação entre
  links fixos e recolhidos é uma função pura `splitNavigationItems(items)` em
  `core/layout/navigation-item-split.ts`, consumida por `computed` no `SiteHeader`.
- **Rationale**: a regra fica declarada no conteúdo da página (FR-004 "a não ser que a página defina
  explicitamente"), sem `if` por rota no cabeçalho. Campo opcional não quebra as outras 9 listas.
  Função pura = regra testável isoladamente (Princípios II e VI).
- **Alternatives considered**: input separado `pinnedItems` no header — duplicaria a ordem dos links
  no desktop (FR-007 exige a mesma ordem de hoje). Fixar por nome/rota ("login") no header — acopla o
  componente de layout a uma página.

## R-04 — Ação "Sair" dentro do menu

- **Decision**: substituir o `<ng-content />` do `SiteHeader` por um contrato tipado:
  `actions = input<readonly HeaderAction[]>([])` + `actionSelected = output<HeaderActionId>()`, com
  `HeaderAction { id: HeaderActionId; label: string; icon: AppIconName }` e
  `HeaderActionId = 'sign-out'`. As 3 páginas logadas passam `[actions]="headerActions"` e
  `(actionSelected)="signOut()"`; a constante `SIGN_OUT_HEADER_ACTION` fica em `dashboard-content.ts`
  (onde já está `SIGN_OUT_LABEL`). No desktop a ação vira `button mat-button` após os links (posição
  atual); no celular vira `button mat-menu-item` no fim do menu.
- **Rationale**: conteúdo projetado não pode ser renderizado ora na toolbar ora dentro de um
  `mat-menu` (o Angular projeta cada nó em um único slot, e o item precisa da diretiva
  `mat-menu-item` para foco/teclado). Um input tipado resolve com uma única fonte de verdade e mantém
  a regra "sair" na página (`AuthRedirectService.signOut()` inalterado — FR-006).
- **Alternatives considered**: dois slots `ng-content` (desktop/menu) — a página teria que repetir o
  botão duas vezes. Input `signOutLabel` + output `signOut` — acopla o layout a uma ação específica;
  o union `HeaderActionId` mantém o tipo fechado sem perder generalidade.

## R-05 — Ícone de menu

- **Decision**: adicionar `'menu'` a `APP_ICON_NAMES` e o arquivo `public/icons/menu.svg` (Material
  Symbols "menu", mesmo formato `viewBox="0 -960 960 960"` e `fill="currentColor"` dos demais).
- **Rationale**: segue o registro local de ícones SVG existente (`provideAppIcons`); sem fonte de
  ícones externa.
- **Alternatives considered**: ligatura de fonte Material Icons — o projeto não carrega a fonte.

## R-06 — Caber em 320 px

- **Decision**: no modo compacto, reduzir `padding-inline` do container para 8 px e `gap` para 4 px;
  marca, link fixo e gatilho (48 px, alvo de toque) permanecem. Itens com `white-space: nowrap`; a
  marca não encolhe (`flex-shrink: 0`).
- **Rationale**: estimativa ≈ 132 px (marca) + ≈ 88 px ("login" com ícone) + 48 px (gatilho) +
  gaps/padding ≈ 290 px < 320 px. Verificação manual no quickstart (SC-001).
- **Alternatives considered**: esconder o texto do "login" deixando só o ícone — muda o conteúdo
  pedido pelo usuário ("link de login visível"); só se a verificação em 320 px falhar.

## R-07 — Menu sem itens e páginas de um link só

- **Decision**: `hasCollapsedEntries = computed(collapsed.length + actions.length > 0)`; o gatilho só
  é renderizado quando verdadeiro (FR-010). Páginas com só "início" (login, cadastro, recuperação,
  confirmação, chatbot tem 2) seguem a regra geral do FR-004: o link vai para o menu.
- **Rationale**: aplicação literal do FR-004 e do US3 cenário 3 ("visível ou pelo menu"); nenhuma
  decisão de negócio nova.

## R-08 — Testes

- **Decision**: Vitest + TestBed. `BreakpointObserver` substituído por fake com `BehaviorSubject`
  (`{ matches }`) para alternar compacto/desktop no mesmo teste; `MatMenuHarness` /
  `MatMenuItemHarness` (`@angular/material/menu/testing`, já disponível) para abrir, listar e
  acionar itens; teste unitário puro de `splitNavigationItems`.
- **Rationale**: jsdom não implementa `matchMedia` de forma útil; o fake torna os testes
  determinísticos. Harnesses já são usados no projeto (`business-edit-form.spec.ts`).
