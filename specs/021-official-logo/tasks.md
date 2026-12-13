---

description: "Task list — Logo oficial na página principal e no ícone da aba"
---

# Tasks: Logo oficial na página principal e no ícone da aba

**Input**: Design documents from `specs/021-official-logo/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/header-brand.md, contracts/favicon-asset.md, quickstart.md

**Tests**: Incluídos — o plano (Princípio VI) pede specs do `SiteHeader` atualizados e teste da constante de marca. Testes antes da implementação (devem falhar primeiro).

**Organization**: Tarefas agrupadas por user story; US1 (logo no cabeçalho) e US2 (favicon) são independentes entre si.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Pode rodar em paralelo (arquivos diferentes, sem dependência pendente)
- **[Story]**: US1, US2 (spec.md)
- Caminhos relativos à raiz `rag-front-server2.0/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Gerar, uma única vez, os dois assets publicados a partir do logo oficial (research R1–R4).

- [X] T001 Escrever o script de conversão `convert-logo.ps1` no scratchpad da sessão (FORA do repositório; não versionar) usando `System.Drawing` no PowerShell 7: (a) carregar `.mine/logo/2250x2250-s-fundo.png`; (b) recortar para a caixa delimitadora dos pixels com alfa > 0, centralizar num quadrado e deixar ~4 % de respiro transparente em cada lado (research R2); (c) redimensionar com `InterpolationMode.HighQualityBicubic`, `PixelOffsetMode.HighQuality`, `CompositingMode.SourceCopy` e bitmap `Format32bppArgb` preservando o canal alfa; (d) salvar `public/images/brand-logo.png` em **96×96 px**; (e) gerar PNGs 16, 32 e 48 px em memória e montar `public/favicon.ico` manualmente: cabeçalho `00 00 01 00 03 00` (`reserved=0`, `type=1`, `count=3`), 3 entradas de 16 bytes na ordem 16→32→48 com `width`/`height` = tamanho, `colorCount=0`, `reserved=0`, `planes=1`, `bitCount=32`, `bytesInRes` = tamanho do PNG e `imageOffset` = 6 + 3×16 + soma dos PNGs anteriores, seguidas dos PNGs embutidos. NÃO usar `.mine/logo/2250x2250-s-fundo.ico` (35×35) nem `.mine/logo/2250x2250.png` como fonte (FR-005)
- [X] T002 Executar o script de T001 para criar `public/images/brand-logo.png` e substituir `public/favicon.ico` (o ícone "TNN" antigo é sobrescrito)
- [X] T003 Validar os assets gerados conforme data-model.md com um comando PowerShell: `public/images/brand-logo.png` começa com `\x89PNG`, largura = altura = 96, tem alfa e cantos transparentes, peso **≤ 30 KB** (alvo < 10 KB, SC-005); `public/favicon.ico` começa com `00 00 01 00 03 00`, cada entrada aponta para bytes que começam com `\x89PNG` com as dimensões declaradas (16, 32, 48), offsets + tamanhos não ultrapassam o arquivo, peso **≤ 15 KB**. Abrir os dois arquivos visualmente e conferir que o símbolo (pino + pontos) está reconhecível a 16 px e semelhante à referência `.mine/logo/2250x2250-s-fundo.ico`

**Checkpoint**: Assets prontos em `public/` — US1 e US2 podem começar.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Nenhuma. Os assets (Phase 1) são o único pré-requisito comum; cada story tem seus próprios arquivos de código.

---

## Phase 3: User Story 1 - Reconhecer a marca na página principal (Priority: P1) 🎯 MVP

**Goal**: A marca do cabeçalho (todas as páginas) mostra o logo oficial ao lado de "recomenda eu!", decorativo, 32×32, no lugar do ícone `storefront`.

**Independent Test**: `npm test` passa nos specs de `brand.ts` e `SiteHeader`; em `npm start`, `/` (desktop, 768 px e 360 px) mostra o logo nítido e proporcional ao lado do nome, e `/chatbot`, `/login`, `/register`, `/dashboard` mostram o mesmo logo.

### Tests for User Story 1 ⚠️

> Escrever primeiro e confirmar que FALHAM antes de T006–T009.

- [X] T004 [P] [US1] Em `src/app/core/branding/brand.spec.ts`, adicionar teste: `BRAND_LOGO_PATH` é exatamente `'images/brand-logo.png'` (caminho relativo, sem `/` inicial, resolvido por `<base href="/">` — data-model.md)
- [X] T005 [P] [US1] Em `src/app/core/layout/site-header/site-header.spec.ts`, atualizar os testes da marca nos dois layouts conforme contracts/header-brand.md: no `describe('wide layout')` teste "should render the brand linking to the home page" (linha ~102) e no `describe('compact layout')` teste "should keep the brand linking to the home page and scrolling to the top" (linha ~191), trocar a asserção de `mat-icon[svgIcon="storefront"]` por: existe **exatamente um** `img.brand-logo` dentro de `.brand`; `getAttribute('src')` = `BRAND_LOGO_PATH` (importar de `../../branding/brand`); `alt` = `''` (atributo presente e vazio); `width` = `'32'` e `height` = `'32'`; `brand.querySelector('mat-icon[svgIcon="storefront"]')` é `null`; `brand.textContent.trim()` = `BRAND_NAME`. Manter as asserções existentes de link para `/` e de rolagem ao topo

### Implementation for User Story 1

- [X] T006 [US1] Em `src/app/core/branding/brand.ts`, exportar `export const BRAND_LOGO_PATH = 'images/brand-logo.png';` com comentário JSDoc em português ("Fonte única do logo da marca: …"), logo abaixo de `BRAND_NAME` (research R7) — faz T004 passar
- [X] T007 [US1] Em `src/app/core/layout/site-header/site-header.ts`, importar `BRAND_LOGO_PATH` junto de `BRAND_NAME` e expor `protected readonly brandLogoPath = BRAND_LOGO_PATH;` ao lado de `brandName` (depende de T006)
- [X] T008 [US1] Em `src/app/core/layout/site-header/site-header.html`, dentro de `<a class="brand">`, substituir `<mat-icon svgIcon="storefront" aria-hidden="true" />` por `<img class="brand-logo" [src]="brandLogoPath" alt="" width="32" height="32" />`, mantendo `{{ brandName }}`, `[routerLink]="homeLink"` e `(click)="scrollToTop()"` intactos (depende de T007). NÃO remover `storefront` de `src/app/core/icons/*` — continua usado em `chat-window-header` e `business-empty-state` (research R8)
- [X] T009 [P] [US1] Em `src/app/core/layout/site-header/site-header.scss`, dentro de `.brand`, remover a regra aninhada `mat-icon { color: var(--app-color-primary); }` e adicionar `.brand-logo { width: 32px; height: 32px; object-fit: contain; flex-shrink: 0; }` (contracts/header-brand.md §Estilo). Manter `display: inline-flex; align-items: center; gap: 8px;` de `.brand`. Sem cor nova nem valor hexadecimal (Princípio V)
- [X] T010 [US1] Rodar `npm test` e confirmar que T004 e T005 passam e que nenhum outro spec quebrou (depende de T006–T009)

**Checkpoint**: US1 completa e testável sozinha (mesmo com o favicon antigo).

---

## Phase 4: User Story 2 - Reconhecer o site pela aba do navegador (Priority: P1)

**Goal**: A aba de todas as páginas mostra o logo oficial; quem tinha o "TNN" em cache recebe o novo ícone.

**Independent Test**: Em `npm start`, `/favicon.ico` e `/favicon.ico?v=3` entregam o ICO novo (não o HTML da SPA) e a aba mostra o logo oficial num navegador sem cache.

### Implementation for User Story 2

- [X] T011 [US2] Em `src/index.html`, trocar `<link rel="icon" type="image/x-icon" href="favicon.ico?v=2" />` por `<link rel="icon" type="image/x-icon" href="favicon.ico?v=3" />` — deve existir exatamente uma declaração de ícone (contracts/favicon-asset.md §1; research R6). Não alterar `<title>` nem outras tags (FR-009). Depende de T002
- [X] T012 [US2] Confirmar que nenhum outro arquivo referencia o favicon antigo: buscar `favicon.ico?v=2` e `v=2` em `src/` e `public/`; confirmar que `angular.json` já copia `public/**` e que nenhum template nginx (`docker/nginx/default.conf.template`) precisa mudar (`.ico`/`.png` caem no `location /`)

**Checkpoint**: US2 completa e testável sozinha.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Validação final pelo quickstart e garantia de que nada fora do escopo mudou.

- [X] T013 Rodar `npm run build` e conferir que `dist/` contém `favicon.ico` e `images/brand-logo.png` com os mesmos bytes de `public/`
- [ ] T014 Executar a validação manual de specs/021-official-logo/quickstart.md §3 (dev, `npm start`): logo nítido em `/` em desktop, 768 px e 360 px; clique na marca rola/vai ao topo; mesmo logo em `/chatbot`, `/login`, `/register`, `/dashboard`; leitor de tela anuncia só "recomenda eu!, link"; aba mostra o logo novo e nenhum "TNN"; `http://localhost:4200/favicon.ico` e `/images/brand-logo.png` entregam os arquivos (não o HTML); com `images/brand-logo.png` bloqueado em DevTools o nome continua visível/clicável e o cabeçalho não salta
- [X] T015 Revisar `git status`/`git diff`: só mudaram `public/favicon.ico`, `public/images/brand-logo.png` (novo), `src/index.html`, `src/app/core/branding/brand.ts`, `src/app/core/branding/brand.spec.ts` e `src/app/core/layout/site-header/site-header.{html,ts,scss,spec.ts}`; o script de conversão NÃO está no repositório; `src/app/core/icons/*` intocado
- [X] T017 [US1] (pedido do usuário após a revisão) Na página `/chatbot`, trocar o avatar `mat-icon storefront` de `src/app/features/chatbot/chat-window/chat-window-header/chat-window-header.{html,ts,scss,spec.ts}` pelo logo oficial (`BRAND_LOGO_PATH`, `<img class="avatar-logo" alt="" width="28" height="28">` dentro do círculo `.avatar` de 40 px); `MatIcon` removido dos imports do componente
- [ ] T016 Pós-deploy (produção), conforme quickstart.md §4: recarregar num navegador que tinha o "TNN" em cache e ver o ícone novo (US2-2); conferir em Chrome, Edge, Firefox e Safari (SC-003); adicionar aos favoritos e conferir o ícone (US2-4)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: sem dependências — T001 → T002 → T003 sequenciais
- **Foundational (Phase 2)**: vazia
- **US1 (Phase 3)**: testes (T004, T005) podem começar já; T008 só fica visualmente correto após T002, mas os specs não dependem do arquivo existir
- **US2 (Phase 4)**: depende de T002 (o ICO novo precisa existir)
- **Polish (Phase 5)**: depende de US1 e US2; T016 só após o deploy

### User Story Dependencies

- **US1 (P1)**: independente de US2
- **US2 (P1)**: independente de US1

### Within Each User Story

- US1: T004, T005 (falhando) → T006 → T007 → T008; T009 em paralelo com T007/T008 → T010
- US2: T011 → T012

### Parallel Opportunities

- T004 e T005 (arquivos de spec diferentes)
- T009 (scss) em paralelo com T006–T008
- Phase 3 (US1) e Phase 4 (US2) em paralelo após Phase 1

---

## Parallel Example: User Story 1

```text
# Testes primeiro, juntos:
Task: "T004 Teste de BRAND_LOGO_PATH em src/app/core/branding/brand.spec.ts"
Task: "T005 Asserções do logo nos layouts largo e compacto em src/app/core/layout/site-header/site-header.spec.ts"

# Estilo em paralelo com a cadeia brand.ts → site-header.ts → site-header.html:
Task: "T009 .brand-logo em src/app/core/layout/site-header/site-header.scss"
```

---

## Implementation Strategy

### MVP First (User Story 1)

1. Phase 1: gerar e validar os assets (T001–T003)
2. Phase 3: US1 (T004–T010)
3. **STOP and VALIDATE**: logo no cabeçalho em todas as páginas

### Incremental Delivery

1. Setup → assets prontos
2. US1 → logo no cabeçalho → validar
3. US2 → favicon `?v=3` → validar
4. Polish → build, quickstart, diff, pós-deploy

---

## Notes

- Script de conversão é descartável e fica fora do repo (research R3, Princípio VII); nenhuma dependência npm/Python nova
- Grafias: nome da marca é sempre `BRAND_NAME` ("recomenda eu!"); não repetir o caminho do logo em templates
- Não mexer em PWA/manifest, hero da landing nem no ícone `storefront` fora do cabeçalho (fora de escopo)
