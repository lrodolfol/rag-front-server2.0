---

description: "Task list for 016-free-plan-highlight"
---

# Tasks: Destaque "Grátis" na seção de planos da página inicial

**Input**: Design documents from `/specs/016-free-plan-highlight/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/pricing-section-ui.md, quickstart.md

**Tests**: Incluídos. A Constituição (princípio VI) e o plan.md exigem atualizar os specs de componente
(`landing-page`, `pricing-section`, `plan-card`). Escreva os testes primeiro e confirme que falham.

**Organization**: Tarefas agrupadas por user story. Todos os caminhos são relativos à raiz do repositório
(`rag-front-server2.0/`). Toda a mudança fica em `src/app/features/landing/`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Pode rodar em paralelo (arquivos diferentes, sem dependência de tarefa incompleta)
- **[Story]**: US1 = destaque "Grátis" (P1) · US2 = remoção de "Por que é melhor que o Google?" (P2)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Linha de base antes das mudanças

- [X] T001 Rodar `npm test` na raiz do repositório e anotar que todos os specs de `src/app/features/landing/` passam antes de qualquer alteração (linha de base para detectar regressões)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Nenhuma. A feature não tem infraestrutura compartilhada: não há modelo, serviço, rota nem dependência nova. As duas user stories podem começar logo após o Setup.

**Checkpoint**: Pode seguir direto para as user stories.

---

## Phase 3: User Story 1 - Visitante percebe que o uso é gratuito (Priority: P1) 🎯 MVP

**Goal**: Na seção de planos, "Planos mensais" aparece riscado, o cartão "Essencial" mostra o preço riscado (nome, benefícios e nota continuam) e um quadro estático "Grátis", na cor primária, aparece logo abaixo do cartão. O estado "cancelado" é transmitido em texto para leitores de tela.

**Independent Test**: `npm test` com os specs de `pricing-section` e `plan-card` passando (garantias C1–C8 de `contracts/pricing-section-ui.md`); em `npm start`, a seção de planos mostra título riscado → cartão "Essencial" com preço riscado → quadro "Grátis", sem nada se mover.

### Tests for User Story 1 ⚠️

> **NOTE: Escreva estes testes PRIMEIRO e confirme que FALHAM antes da implementação**

- [X] T002 [P] [US1] Em `src/app/features/landing/pricing-section/pricing-section.spec.ts`, adicionar/atualizar testes: (C1) `h2 s` tem `textContent.trim()` exatamente `'Planos mensais'`; (C2) `h2 .visually-hidden` contém `'cancelados'`; (C5) `.free-offer` existe, seu texto é `'Grátis'` e vem depois de `app-plan-card` (comparar posição com `compareDocumentPosition` ou com o índice entre os filhos de `section.pricing`); a ordem dos filhos de `section.pricing` é `h2` → `app-plan-card` → `mat-card.free-offer`. Ajustar qualquer teste existente que espere o `h2` com texto exato `'Planos mensais'` sem o texto oculto
- [X] T003 [P] [US1] Em `src/app/features/landing/pricing-section/plan-card/plan-card.spec.ts`, adicionar testes: (C3) `.price s` tem texto `'R$ 9,99/mês'` (normalizar espaços com `replace(/\s/g, ' ')`, porque o pipe `currency` usa espaço não separável); (C4) `.price .visually-hidden` contém `'preço anterior:'`; (C6) `h3` = `'Essencial'`, há um `li` para cada item de `ESSENTIAL_PLAN.benefits` e `.note` = `ESSENTIAL_PLAN.cancellationNote`. Ajustar testes existentes que comparem o texto inteiro de `.price` (agora inclui o prefixo oculto)

### Implementation for User Story 1

- [X] T004 [US1] Em `src/app/features/landing/landing-content.ts`, exportar a nova constante `export const FREE_OFFER_LABEL = 'Grátis';` (tipo `string`, texto em português, exibida uma única vez no quadro "Grátis" — data-model.md)
- [X] T005 [P] [US1] Em `src/app/features/landing/pricing-section/plan-card/plan-card.html`, trocar o conteúdo de `<p class="price">` por `<span class="visually-hidden">preço anterior: </span><s>{{ price() | currency: 'BRL' : 'symbol' : '1.2-2' }}/mês</s>` (sem input novo no `PlanCard` — research R4). Manter `h3`, `ul/li` e `.note` inalterados
- [X] T006 [P] [US1] Em `src/app/features/landing/pricing-section/plan-card/plan-card.scss`, adicionar a classe local `.visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }` (mesmo padrão de `src/app/features/business-edit/business-edit-page.scss`); não adicionar `animation` nem `transition`
- [X] T007 [US1] Em `src/app/features/landing/pricing-section/pricing-section.ts`, importar `MatCard` de `@angular/material/card` e `FREE_OFFER_LABEL` de `../landing-content`; incluir `MatCard` em `imports` e expor `protected readonly freeOfferLabel = FREE_OFFER_LABEL;` (depende de T004)
- [X] T008 [US1] Em `src/app/features/landing/pricing-section/pricing-section.html`, trocar o título por `<h2 id="pricing-title"><s>Planos mensais</s><span class="visually-hidden"> (cancelados)</span></h2>` e, depois de `<app-plan-card [plan]="plan" />`, adicionar `<mat-card appearance="outlined" class="free-offer"><p class="free-offer-label">{{ freeOfferLabel }}</p></mat-card>` — estrutura exata de `contracts/pricing-section-ui.md` (depende de T007)
- [X] T009 [US1] Em `src/app/features/landing/pricing-section/pricing-section.scss`, adicionar: `.visually-hidden` (mesmo bloco de T006); `.free-offer` com `width: 100%; max-width: 320px; padding: 24px; text-align: center; border: 2px solid var(--app-color-primary);` e `.free-offer-label` com `margin: 0; font-size: 2.5rem; font-weight: 700; color: var(--app-color-primary);`. Só tokens `var(--app-color-*)`, sem hexadecimal (C8), sem `animation`/`transition`/`@keyframes` (C7, FR-004)
- [X] T010 [US1] Rodar `npm test` e confirmar que T002 e T003 passam; verificar com busca que `pricing-section.scss` e `plan-card.scss` não contêm `animation`, `transition`, `@keyframes` nem cores hexadecimais (C7, C8)

**Checkpoint**: US1 completa e testável sozinha (a seção "Por que é melhor que o Google?" ainda pode estar na página).

---

## Phase 4: User Story 2 - Página inicial sem a seção "Por que é melhor que o Google?" (Priority: P2)

**Goal**: A seção "Por que é melhor que o Google?" deixa de existir; em `main` a ordem passa a ser hero → como funciona → planos → chamada final.

**Independent Test**: `landing-page.spec.ts` passando com a nova ordem; em `npm start`, o título "Por que é melhor que o Google?" não aparece em nenhum tamanho de tela e "Como funciona" é seguido direto pela seção de planos.

### Tests for User Story 2 ⚠️

- [X] T011 [US2] Em `src/app/features/landing/landing-page.spec.ts`, renomear o teste "should render the five content sections..." para "four content sections" e trocar a lista esperada por `['app-hero-section', 'app-how-it-works-section', 'app-pricing-section', 'app-closing-call-section']`; adicionar teste afirmando que `element.querySelector('app-why-better-section')` é `null` e que o texto da página não contém `'Por que é melhor que o Google?'` (FR-001)

### Implementation for User Story 2

- [X] T012 [US2] Em `src/app/features/landing/landing-page.html`, remover a linha `<app-why-better-section />`
- [X] T013 [US2] Em `src/app/features/landing/landing-page.ts`, remover o import de `WhyBetterSection` e a entrada `WhyBetterSection` do array `imports` (depende de T012)
- [X] T014 [US2] Apagar a pasta `src/app/features/landing/why-better-section/` inteira (`why-better-section.ts`, `.html`, `.scss`, `.spec.ts`) (depende de T013)
- [X] T015 [US2] Buscar `why-better` e `WhyBetter` em `src/` e confirmar zero ocorrências (nenhuma âncora/link aponta para a seção removida — edge case da spec); rodar `npm test` e confirmar que T011 passa

**Checkpoint**: US1 e US2 funcionam juntas e cada uma é verificável separadamente.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Validação final

- [X] T016 Rodar `npm run build` e confirmar build sem erros nem avisos novos
- [ ] T017 Executar a verificação manual de `specs/016-free-plan-highlight/quickstart.md` (seção 3): ausência da seção removida, ordem visual, nada animado, 360/768/1280 px sem rolagem horizontal (FR-008), leitura por leitor de tela "Planos mensais (cancelados)", "preço anterior: R$ 9,99 por mês", "Grátis" (FR-006)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: sem dependências
- **Foundational (Phase 2)**: vazia
- **US1 (Phase 3)** e **US2 (Phase 4)**: dependem só do Setup; são independentes entre si (arquivos distintos)
- **Polish (Phase 5)**: depois das duas stories

### User Story Dependencies

- **US1 (P1)**: nenhuma dependência de outra story
- **US2 (P2)**: nenhuma dependência de outra story (mexe só em `landing-page.*` e `why-better-section/`)

### Within Each User Story

- US1: T002, T003 (testes, falham) → T004 → T005/T006 (paralelos) e T007 → T008 → T009 → T010
- US2: T011 (teste, falha) → T012 → T013 → T014 → T015

### Parallel Opportunities

- T002 e T003 (specs diferentes)
- T005 e T006 entre si e com T004/T007 (arquivos do `plan-card` vs. `landing-content`/`pricing-section`)
- A Phase 4 inteira pode rodar em paralelo com a Phase 3 (nenhum arquivo em comum)

---

## Parallel Example: User Story 1

```bash
# Testes primeiro, juntos:
Task: "T002 testes C1, C2, C5 em src/app/features/landing/pricing-section/pricing-section.spec.ts"
Task: "T003 testes C3, C4, C6 em src/app/features/landing/pricing-section/plan-card/plan-card.spec.ts"

# Depois, o PlanCard em paralelo com a constante:
Task: "T004 FREE_OFFER_LABEL em src/app/features/landing/landing-content.ts"
Task: "T005 preço riscado em src/app/features/landing/pricing-section/plan-card/plan-card.html"
Task: "T006 .visually-hidden em src/app/features/landing/pricing-section/plan-card/plan-card.scss"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1 (linha de base)
2. Phase 3 (US1) → **PARAR e VALIDAR**: título riscado, preço riscado, quadro "Grátis"
3. Entregável: a mensagem de gratuidade já está no ar, mesmo com a seção "Por que é melhor que o Google?" ainda presente

### Incremental Delivery

1. Setup → US1 → validar (MVP)
2. US2 → validar a ordem das seções
3. Polish (build + quickstart)

---

## Notes

- Não criar componente `FreeOfferCard` nem input no `PlanCard` (research R3/R4, Constituição VII)
- Não criar `.visually-hidden` global; declarar no SCSS de cada componente (research R2)
- Nenhuma mudança em rotas, serviços, nginx ou dependências
