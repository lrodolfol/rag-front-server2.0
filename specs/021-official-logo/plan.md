# Implementation Plan: Logo oficial na página principal e no ícone da aba

**Branch**: `020-rebrand-recomenda-eu` (branch atual; feature dir `021-official-logo`) | **Date**: 2026-12-13 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/021-official-logo/spec.md`

## Summary

Trocar a identidade visual do site pelo logo oficial do "recomenda eu!" (pino de localização + rede de
pontos, fundo transparente):

1. **Cabeçalho** (`SiteHeader`, compartilhado por todas as páginas): o `<mat-icon svgIcon="storefront">`
   da marca vira um `<img>` decorativo (`alt=""`) com o logo otimizado, ao lado do nome. O caminho do
   logo fica centralizado em `core/branding/brand.ts`, junto do `BRAND_NAME`.
2. **Aba do navegador**: `public/favicon.ico` é substituído por um ICO com 3 imagens PNG (16, 32, 48 px)
   geradas a partir do logo; o `<link rel="icon">` passa para `?v=3` para furar o cache.

Os dois assets são gerados **uma vez** a partir de `.mine/logo/2250x2250-s-fundo.png` por um script
PowerShell + `System.Drawing` (já presente no Windows), executado fora do repositório. Só os arquivos
resultantes são versionados. Nenhuma dependência nova.

## Technical Context

**Language/Version**: TypeScript ~6.x (`strict: true`), Angular 22.x standalone

**Primary Dependencies**: Angular Material (toolbar, icon) — já instalados; nenhuma nova

**Storage**: N/A (assets estáticos em `public/`)

**Testing**: Vitest + jsdom (`npm test`); validação manual do favicon em navegadores

**Target Platform**: navegadores atuais (Chrome, Edge, Firefox, Safari), desktop/tablet/smartphone; servido por nginx 1.29

**Project Type**: web-app (SPA Angular, front only)

**Performance Goals**: logo do cabeçalho ≤ 30 KB (SC-005; alvo real < 10 KB); favicon ≤ 15 KB

**Constraints**: sem dependência nova (Princípio VII); sem hex em estilos de componente (Princípio V);
sem manipulação direta do DOM (Princípio IV); textos em português

**Scale/Scope**: 1 componente (`SiteHeader`) + 1 constante de marca + 2 assets + 1 linha do `index.html` + testes do cabeçalho

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio | Avaliação | Status |
|---|---|---|
| I. Angular moderno / TS estrito | Só template e constante tipada; componente standalone já existente; sem `any` | ✅ |
| II. Responsabilidade única / por feature | Logo é dado de marca → `core/branding/brand.ts` (fonte única já existente); `SiteHeader` só apresenta | ✅ |
| III. HTTP tipado | Não há chamadas HTTP | ✅ N/A |
| IV. Segurança / sem DOM direto | `<img>` declarativo com `[src]` vindo de constante; nenhum `ElementRef`/`innerHTML`; sem dados sensíveis | ✅ |
| V. UX e identidade visual | Responsivo (altura fixa em rem/px, `object-fit: contain`); `alt=""` (nome acessível = texto da marca); nenhum hex novo — cores vêm do próprio PNG; Angular Material continua no toolbar | ✅ |
| VI. Testes | Specs do `SiteHeader` atualizados (logo presente, decorativo, layouts largo e compacto); teste da constante de marca | ✅ |
| VII. Simplicidade | Script de conversão único, fora do repo, usando `System.Drawing` do Windows; nenhum pacote npm/Python | ✅ |
| Desenvolvimento orientado a spec | Spec + 2 clarificações registradas; nada fora do escopo (sem PWA/manifest, sem logo no hero) | ✅ |

Sem violações → Complexity Tracking vazio.

**Re-check pós-design**: ✅ — o design (data-model, contrato) não introduziu abstração, serviço ou dependência.

## Project Structure

### Documentation (this feature)

```text
specs/021-official-logo/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── header-brand.md
│   └── favicon-asset.md
├── checklists/requirements.md
└── tasks.md             # (/speckit-tasks)
```

### Source Code (repository root)

```text
public/
├── favicon.ico                      # SUBSTITUÍDO: ICO 16/32/48 px (PNG embutido) do logo oficial
└── images/
    └── brand-logo.png               # NOVO: logo 96×96 px, transparente, otimizado

src/
├── index.html                       # <link rel="icon" ... href="favicon.ico?v=3">
└── app/core/
    ├── branding/
    │   ├── brand.ts                 # + BRAND_LOGO_PATH
    │   └── brand.spec.ts            # + teste da constante
    └── layout/site-header/
        ├── site-header.html         # mat-icon storefront → <img class="brand-logo">
        ├── site-header.ts           # expõe brandLogoPath
        ├── site-header.scss         # .brand-logo (tamanho/proporção); remove regra de mat-icon na marca
        └── site-header.spec.ts      # asserts do logo (largo e compacto)
```

Não mudam: `src/app/core/icons/*` (o ícone `storefront` continua usado no chatbot e no painel),
templates nginx (`.png`/`.ico` já caem no `location /`), `angular.json` (já copia `public/**`).

**Structure Decision**: SPA única existente; mudanças restritas a `core/branding`, `core/layout/site-header`,
`public/` e `src/index.html`.

## Complexity Tracking

Nenhuma violação a justificar.
