# Implementation Plan: Destaque "Grátis" na seção de planos da página inicial

**Branch**: `main` (feature dir `016-free-plan-highlight`; nenhuma branch nova criada) | **Date**: 2026-12-05 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/016-free-plan-highlight/spec.md`

## Summary

Mudança só de apresentação na landing page (`src/app/features/landing/`):

1. **Remover** a seção "Por que é melhor que o Google?": apagar a pasta `why-better-section/` (4 arquivos) e
   tirar `WhyBetterSection` de `landing-page.ts`, `landing-page.html` e do teste de ordem das seções.
2. **Riscar o título** "Planos mensais" da `PricingSection` com `<s>`, mais um texto só para leitores de tela
   ("cancelados"), porque a maioria deles não anuncia o tachado.
3. **Riscar o preço** do `PlanCard` ("R$ 9,99/mês") da mesma forma, com o prefixo oculto "preço anterior:".
   Nome, benefícios e nota continuam.
4. **Adicionar o quadro "Grátis"** logo abaixo do cartão "Essencial": um `mat-card` estático com borda e texto na
   cor primária, sem animação nem transição.

Nenhuma alteração em rotas, serviços, APIs, nginx ou dependências. Detalhes e alternativas em
[research.md](./research.md); estrutura do DOM esperada em
[contracts/pricing-section-ui.md](./contracts/pricing-section-ui.md).

## Technical Context

**Language/Version**: TypeScript ~6.0 (`strict: true`), Angular 22 (standalone, Signals, OnPush).

**Primary Dependencies**: Angular Material (`MatCard`, já usado no `PlanCard`). **Nenhuma dependência nova.**

**Storage**: N/A.

**Testing**: Vitest + jsdom (`npm test`). Atualizar os specs de `landing-page`, `pricing-section` e `plan-card`;
o spec de `why-better-section` é apagado junto com o componente.

**Target Platform**: Navegadores atuais, desktop/tablet/smartphone (layout em coluna já existente, `max-width: 320px`
por cartão).

**Project Type**: Web frontend (SPA Angular).

**Performance Goals**: N/A (conteúdo estático; o bundle diminui ao remover um componente).

**Constraints**: Sem animações ou transições na seção (FR-004). Cores apenas via tokens `--app-color-*`
(Constituição V). Textos em português.

**Scale/Scope**: 1 componente removido, 2 componentes alterados, 1 constante de conteúdo nova, 4 specs afetados.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio | Avaliação | Status |
|---|---|---|
| I. Angular moderno / TS estrito | Componentes standalone e OnPush existentes; nada de `any`; sem NgModule. | ✅ |
| II. Responsabilidade única / por feature | Mudanças ficam dentro de `features/landing`; o texto "Grátis" vai para `landing-content.ts`, como os demais textos. O quadro "Grátis" fica inline na `PricingSection` (é só um cartão com uma palavra; criar um componente seria abstração sem necessidade, ver VII). | ✅ |
| III. HTTP tipado | Não há HTTP. | N/A |
| IV. Segurança | Sem rotas, tokens ou manipulação direta do DOM. | ✅ |
| V. UX e identidade visual | Textos em PT; cor primária via `--app-color-primary`; `MatCard` do Material; estilos com escopo por componente; responsivo pelo layout em coluna já existente. Acessibilidade: o tachado vem acompanhado de texto para leitores de tela (FR-006). | ✅ |
| VI. Testes | Specs de componente atualizados para os comportamentos novos (título riscado + texto acessível, preço riscado, quadro "Grátis", ordem, ausência da seção removida). | ✅ |
| VII. Simplicidade | Sem dependência nova; sem input/flag novo no `PlanCard` (ele só é usado aqui, então o preço passa a ser sempre riscado); `.visually-hidden` local, seguindo o padrão já repetido em outros componentes. | ✅ |
| SDD | Spec clarificada (2 respostas) antes do plano; nenhuma funcionalidade fora da spec. | ✅ |

**Resultado**: aprovado, sem violações. Reavaliado após a Fase 1: continua aprovado (o design não adicionou
abstrações nem dependências).

## Project Structure

### Documentation (this feature)

```text
specs/016-free-plan-highlight/
├── plan.md              # Este arquivo
├── research.md          # Fase 0
├── data-model.md        # Fase 1
├── quickstart.md        # Fase 1
├── contracts/
│   └── pricing-section-ui.md   # Fase 1 — contrato de UI (DOM/texto/acessibilidade)
├── checklists/
│   └── requirements.md
└── tasks.md             # Fase 2 (/speckit-tasks — ainda não criado)
```

### Source Code (repository root)

```text
src/app/features/landing/
├── landing-content.ts                      # + FREE_OFFER_LABEL = 'Grátis'
├── landing-page.ts                         # − import/uso de WhyBetterSection
├── landing-page.html                       # − <app-why-better-section />
├── landing-page.spec.ts                    # ordem das seções sem app-why-better-section
├── why-better-section/                     # REMOVIDA (ts, html, scss, spec)
└── pricing-section/
    ├── pricing-section.ts                  # + MatCard, FREE_OFFER_LABEL
    ├── pricing-section.html                # título <s> + texto oculto; quadro "Grátis" após o cartão
    ├── pricing-section.scss                # estilo do quadro "Grátis" e .visually-hidden
    ├── pricing-section.spec.ts             # testes atualizados/novos
    └── plan-card/
        ├── plan-card.html                  # preço dentro de <s> + prefixo oculto
        ├── plan-card.scss                  # .visually-hidden
        └── plan-card.spec.ts               # teste do preço riscado
```

**Structure Decision**: SPA Angular única, arquitetura por feature. Toda a mudança fica em
`src/app/features/landing/`, reaproveitando `PricingSection`, `PlanCard` e `landing-content.ts`.

## Complexity Tracking

Sem violações da constituição; nada a justificar.
