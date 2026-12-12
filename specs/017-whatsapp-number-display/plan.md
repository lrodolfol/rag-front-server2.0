# Implementation Plan: Exibir o número de WhatsApp que recebe as perguntas

**Branch**: `main` (feature dir `017-whatsapp-number-display`; nenhuma branch nova criada) | **Date**: 2026-12-12 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/017-whatsapp-number-display/spec.md`

## Summary

Mudança só de front-end. O número informado é **`+55 35 91743986`**, exibido como `(35) 9174-3986` e
com link `https://wa.me/553591743986`.

1. **Fonte única** em `src/app/core/contact/whatsapp-contact.ts`: código do país + número nacional e os
   valores derivados (número exibido via `formatPhone` já existente, link `wa.me`).
2. **Componente compartilhado** `app-whatsapp-link` (`core/contact/whatsapp-link/`): `<a>` com o número
   formatado, nova aba, `rel="noopener noreferrer"`, `aria-label` e ícone `chat` decorativo.
3. **Landing**: bloco "Prefere o WhatsApp?" no fim da seção "Como funciona", com texto e link.
4. **Chatbot**: componente `app-chat-whatsapp-invite` no rodapé do `ChatWindow`, exibido só quando
   `store.isBlocked()`, que hoje só ocorre após o 429.

Nenhuma alteração em rotas, serviços HTTP, store, nginx, back-end ou dependências. Decisões em
[research.md](./research.md); DOM e textos em [contracts/whatsapp-contact-ui.md](./contracts/whatsapp-contact-ui.md).

> ⚠️ O número tem 8 dígitos após o DDD. Celulares brasileiros têm 9. Confirme abrindo o link antes do
> deploy ([quickstart.md](./quickstart.md) §3, research R-01).

## Technical Context

**Language/Version**: TypeScript ~6.0 (`strict: true`), Angular 22 (standalone, Signals, OnPush).

**Primary Dependencies**: Angular Material (`MatIcon`, já usado). **Nenhuma dependência nova.**

**Storage**: N/A (constante no código).

**Testing**: Vitest + jsdom (`npm test`). Specs novos: `whatsapp-contact`, `whatsapp-link`,
`chat-whatsapp-invite`. Specs alterados: `how-it-works-section` e `chat-window`.

**Target Platform**: Navegadores atuais, desktop/tablet/smartphone.

**Project Type**: Web frontend (SPA Angular).

**Performance Goals**: N/A (conteúdo estático, poucos bytes a mais).

**Constraints**: Textos em PT. Cores só via tokens `--app-color-*`. Link externo com
`noopener noreferrer`. Sem HTML vindo do servidor nos balões.

**Scale/Scope**: 1 constante compartilhada, 2 componentes novos, 2 componentes alterados, 2 arquivos de
conteúdo com textos novos, 5 specs.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio | Avaliação | Status |
|---|---|---|
| I. Angular moderno / TS estrito | Standalone + OnPush, `@if`, Signals já existentes (`isBlocked`); sem `any`, sem NgModule. | ✅ |
| II. Responsabilidade única / por feature | Número e link em `core/contact`, porque são usados por 2 features. Cada feature guarda os próprios textos (`landing-content.ts`, `chatbot-content.ts`). Componentes só de apresentação; derivação do número em função pura. Template sem lógica além de `@if (store.isBlocked())`. | ✅ |
| III. HTTP tipado | Sem HTTP novo. | N/A |
| IV. Segurança | Sem rotas, tokens ou manipulação de DOM. Link externo com `rel="noopener noreferrer"`. Nenhum HTML dinâmico (link fora do balão de mensagem, R-06). Número público, não sensível. | ✅ |
| V. UX e identidade visual | Textos em PT; Material (`MatIcon`); cores por tokens (`--app-color-primary`, `--app-color-warning-*`); estilos com escopo; responsivo; `aria-label` no link (FR-006). | ✅ |
| VI. Testes | Regra de derivação com teste unitário; comportamentos dos componentes (presença, `href`/`target`/`rel`/`aria`, visibilidade por estado) testados. | ✅ |
| VII. Simplicidade | Sem dependência ou asset novo (ícone `chat` reaproveitado, `formatPhone` reaproveitado). Componente compartilhado justificado por uso real em 2 features (R-03). | ✅ |
| SDD | Spec sem marcadores pendentes; número informado pelo usuário; nada fora da spec. | ✅ |

**Resultado**: aprovado, sem violações. Reavaliado após a Fase 1: continua aprovado.

## Project Structure

### Documentation (this feature)

```text
specs/017-whatsapp-number-display/
├── plan.md              # Este arquivo
├── research.md          # Fase 0
├── data-model.md        # Fase 1
├── quickstart.md        # Fase 1
├── contracts/
│   └── whatsapp-contact-ui.md   # Fase 1 — contrato de UI
├── checklists/
│   └── requirements.md
└── tasks.md             # Fase 2 (/speckit-tasks — ainda não criado)
```

### Source Code (repository root)

```text
src/app/
├── core/
│   └── contact/                                   # NOVO
│       ├── whatsapp-contact.ts                    # constante + toWhatsAppContact()
│       ├── whatsapp-contact.spec.ts
│       └── whatsapp-link/
│           ├── whatsapp-link.ts|html|scss         # <a> compartilhado
│           └── whatsapp-link.spec.ts
└── features/
    ├── landing/
    │   ├── landing-content.ts                     # + WHATSAPP_CHANNEL_TITLE / _TEXT
    │   └── how-it-works-section/
    │       ├── how-it-works-section.ts|html|scss  # + bloco .whatsapp-channel
    │       └── how-it-works-section.spec.ts       # + testes do bloco
    └── chatbot/
        ├── chatbot-content.ts                     # + WHATSAPP_INVITE_TEXT
        └── chat-window/
            ├── chat-window.ts|html                # + @if (store.isBlocked()) convite
            ├── chat-window.spec.ts                # + visibilidade por estado
            └── chat-whatsapp-invite/              # NOVO
                ├── chat-whatsapp-invite.ts|html|scss
                └── chat-whatsapp-invite.spec.ts
```

**Structure Decision**: SPA Angular única, arquitetura por feature. O que é compartilhado entre
`landing` e `chatbot` vai para `core/contact`, como `core/forms/phone-mask.ts`. O resto fica dentro de
cada feature.

## Complexity Tracking

Nenhuma violação a justificar.
