# Contrato: `SiteHeader` (`app-site-header`)

## API do componente

| Membro | Tipo | Mudança |
|---|---|---|
| `navigationItems` | `input.required<readonly NavigationItem[]>()` | inalterado (itens podem ter `alwaysVisible`) |
| `actions` | `input<readonly HeaderAction[]>([])` | **novo** |
| `actionSelected` | `output<HeaderActionId>()` | **novo** — emitido ao acionar uma ação (barra ou menu) |
| `<ng-content />` | — | **removido** (substituído por `actions`) |

Uso nas páginas logadas:

```html
<app-site-header
  [navigationItems]="navigationItems"
  [actions]="headerActions"
  (actionSelected)="signOut()"
/>
```

## Comportamento observável

| Largura | Barra do cabeçalho | Menu | Requisito |
|---|---|---|---|
| ≥ 600 px | marca + todos os `navigationItems` (`a[mat-button]`, ordem atual) + `actions` (`button[mat-button]`) | sem gatilho | FR-007, SC-003 |
| < 600 px | marca + itens `alwaysVisible` + gatilho `button[mat-icon-button]` (ícone `menu`) | itens não fixos (`a[mat-menu-item]`) seguidos das ações (`button[mat-menu-item]`), cada um com ícone + texto | FR-001–FR-003 |
| < 600 px, nada a recolher | marca + itens fixos | sem gatilho | FR-010 |

Gatilho: `aria-label="abrir menu"`; `aria-expanded`/`aria-haspopup` geridos pelo `MatMenuTrigger`.
Menu fecha ao escolher item, tocar fora ou Esc; o foco volta ao gatilho (FR-005, FR-009, SC-005).
Ao alargar para ≥ 600 px com o menu aberto, o menu fecha e a barra desktop aparece (US2-2).

## Conteúdo por página (celular)

| Página | Na barra | No menu |
|---|---|---|
| Landing | `login` | `testar chatbot`, `registrar` |
| Chatbot | — | `início`, `cadastrar` |
| Login, Cadastro, Esqueci senha, Redefinir senha, Confirmação de e-mail | — | `início` |
| Dashboard, Cadastrar negócio, Editar negócio | — | `Testar Chatbot`, `Meus negócios`, `Sair` |

Destinos e ações iguais aos de hoje (FR-006, SC-004); marca continua levando a `/` e rolando ao topo.
