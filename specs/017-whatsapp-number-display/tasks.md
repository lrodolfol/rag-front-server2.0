---

description: "Task list for feature 017 — Exibir o número de WhatsApp que recebe as perguntas"
---

# Tasks: Exibir o número de WhatsApp que recebe as perguntas

**Input**: Design documents from `/specs/017-whatsapp-number-display/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/whatsapp-contact-ui.md, quickstart.md

**Tests**: INCLUÍDOS — o plano (Technical Context, R-07) e a constitution (Princípio VI) exigem testes
Vitest + jsdom para a regra de derivação do número e para os comportamentos dos componentes.

**Organization**: tarefas agrupadas por user story para implementação e teste independentes.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: pode rodar em paralelo (arquivos diferentes, sem dependências pendentes)
- **[Story]**: user story a que a tarefa pertence (US1, US2)
- Todos os caminhos são relativos à raiz do repositório `rag-front-server2.0/`

## Valores de referência (fonte: data-model.md / contracts)

- `countryCode = '55'`, `nationalNumber = '3591743986'`
- `displayNumber = '(35) 9174-3986'` (via `formatPhone` de `src/app/core/forms/phone-mask.ts`)
- `chatLink = 'https://wa.me/553591743986'` (sem `+`, espaços ou mensagem pré-preenchida)
- `aria-label = 'Abrir conversa no WhatsApp do Acha Local: (35) 9174-3986'`
- Ícone: `chat` já registrado em `src/app/core/icons/app-icon-name.ts`, decorativo (`aria-hidden="true"`)
- Nenhuma dependência nova, nenhum asset novo, nenhuma alteração em rotas, serviços HTTP, store, nginx ou back-end.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: nenhuma inicialização de projeto é necessária (SPA Angular existente, sem dependências novas).

- [X] T001 Confirmar que a suíte atual está verde antes de alterar código, rodando `npm test` na raiz `rag-front-server2.0/` (baseline; registrar falhas pré-existentes, se houver)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: fonte única do número (FR-004) e link compartilhado (FR-003, FR-006), usados pelas duas user stories.

**⚠️ CRITICAL**: US1 e US2 dependem desta fase.

### Tests (escrever primeiro e ver falhar)

- [X] T002 [P] Criar `src/app/core/contact/whatsapp-contact.spec.ts` testando `toWhatsAppContact(countryCode, nationalNumber)`: (a) `('55','3591743986')` → `displayNumber '(35) 9174-3986'` e `chatLink 'https://wa.me/553591743986'`; (b) 11 dígitos `('55','35991743986')` → `displayNumber '(35) 99174-3986'` e `chatLink 'https://wa.me/5535991743986'`; (c) `WHATSAPP_CONTACT` exportado tem `countryCode '55'`, `nationalNumber '3591743986'` e os derivados acima
- [X] T003 [P] Criar `src/app/core/contact/whatsapp-link/whatsapp-link.spec.ts` (padrão TestBed dos specs existentes, ex.: `src/app/features/chatbot/chat-window/chat-window.spec.ts`, incluindo o registro de ícones se os outros specs com `mat-icon svgIcon` o fizerem) verificando no `<a class="whatsapp-link">`: `href="https://wa.me/553591743986"`, `target="_blank"`, `rel="noopener noreferrer"`, `aria-label="Abrir conversa no WhatsApp do Acha Local: (35) 9174-3986"`, texto visível `(35) 9174-3986` dentro de `<span>` e `mat-icon` com `aria-hidden="true"`

### Implementation

- [X] T004 Criar `src/app/core/contact/whatsapp-contact.ts` com: interface `WhatsAppContact` (`readonly countryCode: string; readonly nationalNumber: string; readonly displayNumber: string; readonly chatLink: string`); função pura `toWhatsAppContact(countryCode: string, nationalNumber: string): WhatsAppContact` onde `displayNumber = formatPhone(nationalNumber)` (import de `src/app/core/forms/phone-mask.ts`) e `chatLink = 'https://wa.me/' + countryCode + nationalNumber`; constante `WHATSAPP_CONTACT = toWhatsAppContact('55', '3591743986')` — regras: "só dígitos"; "DDD (2) + número (8 ou 9) → 10 ou 11 dígitos"; link "sem `+`, espaços ou mensagem pré-preenchida". Comentário curto indicando que trocar o número = editar só esta constante (depende de T002 escrito)
- [X] T005 Criar componente standalone `WhatsAppLink` (selector `app-whatsapp-link`, `ChangeDetectionStrategy.OnPush`, sem inputs, imports `MatIcon`) em `src/app/core/contact/whatsapp-link/whatsapp-link.ts`, expondo `WHATSAPP_CONTACT` como propriedade `protected readonly contact` e um `protected readonly accessibleLabel = 'Abrir conversa no WhatsApp do Acha Local: ' + contact.displayNumber` (depende de T004)
- [X] T006 Criar template `src/app/core/contact/whatsapp-link/whatsapp-link.html` exatamente conforme contracts §1: `<a class="whatsapp-link" [href]="contact.chatLink" target="_blank" rel="noopener noreferrer" [attr.aria-label]="accessibleLabel"><mat-icon svgIcon="chat" aria-hidden="true" /><span>{{ contact.displayNumber }}</span></a>` (depende de T005)
- [X] T007 [P] Criar `src/app/core/contact/whatsapp-link/whatsapp-link.scss` com escopo do componente: `.whatsapp-link` como `inline-flex` alinhado ao centro com `gap`, cor `var(--app-color-primary)`, peso de fonte destacado, sem remover o outline de foco padrão (foco visível), `mat-icon` dimensionado ao texto; **nenhum hex** — apenas tokens `--app-color-*` (depende de T005)
- [X] T008 Rodar `npm test` e confirmar T002 e T003 verdes

**Checkpoint**: `WHATSAPP_CONTACT` e `app-whatsapp-link` prontos e testados — US1 e US2 podem começar em paralelo.

---

## Phase 3: User Story 1 - Visitante descobre que pode perguntar pelo WhatsApp (Priority: P1) 🎯 MVP

**Goal**: bloco "Prefere o WhatsApp?" no fim da seção "Como funciona" da landing, com texto e link para o número (FR-001, FR-003, FR-007).

**Independent Test**: abrir `/`, rolar até "Como funciona": os 3 passos e "Funciona com linguagem natural." continuam iguais; abaixo aparece "Prefere o WhatsApp?" com `(35) 9174-3986`; clicar abre `https://wa.me/553591743986` em nova aba (quickstart §2).

### Tests for User Story 1

- [X] T009 [US1] Acrescentar casos em `src/app/features/landing/how-it-works-section/how-it-works-section.spec.ts`: (a) existe `.whatsapp-channel` como **último filho** do `.container`, depois de `.natural-language`; (b) contém `h3` com `Prefere o WhatsApp?` e `p` com `Mande sua pergunta para o nosso número e receba as indicações direto no seu celular.`; (c) contém `app-whatsapp-link` renderizando `a.whatsapp-link` com `href` `https://wa.me/553591743986`; (d) os testes existentes de passos/linguagem natural continuam passando sem alteração

### Implementation for User Story 1

- [X] T010 [P] [US1] Adicionar em `src/app/features/landing/landing-content.ts` as constantes `WHATSAPP_CHANNEL_TITLE = 'Prefere o WhatsApp?'` e `WHATSAPP_CHANNEL_TEXT = 'Mande sua pergunta para o nosso número e receba as indicações direto no seu celular.'` (sem alterar as constantes existentes)
- [X] T011 [US1] Em `src/app/features/landing/how-it-works-section/how-it-works-section.ts`: importar `WhatsAppLink` de `src/app/core/contact/whatsapp-link/whatsapp-link.ts` no array `imports` e expor `WHATSAPP_CHANNEL_TITLE`/`WHATSAPP_CHANNEL_TEXT` como propriedades `protected readonly` (depende de T005, T010)
- [X] T012 [US1] Em `src/app/features/landing/how-it-works-section/how-it-works-section.html`: inserir como último filho do `.container`, depois de `.natural-language`, o bloco `<div class="whatsapp-channel"><h3>{{ título }}</h3><p>{{ texto }}</p><app-whatsapp-link /></div>` conforme contracts §2; não reordenar nem alterar cards, bloco de linguagem natural ou link "testar agora" (depende de T011)
- [X] T013 [P] [US1] Em `src/app/features/landing/how-it-works-section/how-it-works-section.scss`: estilizar `.whatsapp-channel` centralizado (texto e link), espaçamento superior coerente com `.natural-language`, legível de 320 px até desktop (sem overflow horizontal; permitir quebra do texto), cores só por tokens `--app-color-*` (depende de T012)
- [ ] T014 [US1] Rodar `npm test` e confirmar T009 verde; validar manualmente quickstart §2 (360 px, 768 px, 1280 px)

**Checkpoint**: US1 funcional e testável de forma independente (MVP).

---

## Phase 4: User Story 2 - Usuário bloqueado no chat continua pelo WhatsApp (Priority: P2)

**Goal**: convite "Continue suas perguntas pelo WhatsApp:" com o link, no rodapé do chat, **somente** quando `store.isBlocked()` (429) (FR-002, FR-003, FR-005).

**Independent Test**: em `/chatbot`, simular `POST /chat` → 429: aparece o convite acima do campo com `(35) 9174-3986`; simular 500/rede: aparece erro genérico e **não** aparece o número (quickstart §4).

### Tests for User Story 2

- [X] T015 [P] [US2] Criar `src/app/features/chatbot/chat-window/chat-whatsapp-invite/chat-whatsapp-invite.spec.ts` verificando: `p.whatsapp-invite` contém o texto `Continue suas perguntas pelo WhatsApp:` e um `app-whatsapp-link` com `a.whatsapp-link` `href="https://wa.me/553591743986"` e um único link (sem duplicar)
- [X] T016 [P] [US2] Acrescentar casos em `src/app/features/chatbot/chat-window/chat-window.spec.ts` (reaproveitando o mecanismo já usado no spec para levar o store a cada estado): `app-chat-whatsapp-invite` **ausente** em `idle` inicial, em `waiting`, após resposta com sucesso e após erro genérico/servidor/sem resultado; **presente** (uma única vez) dentro de `.footer`, antes de `app-chat-composer`, após falha `rate-limited` (429) com e sem texto do servidor; o aviso no histórico, a `blockedHint` do composer e o campo desabilitado continuam como antes

### Implementation for User Story 2

- [X] T017 [P] [US2] Adicionar em `src/app/features/chatbot/chatbot-content.ts` a constante `WHATSAPP_INVITE_TEXT = 'Continue suas perguntas pelo WhatsApp:'` (sem alterar `BLOCKED_HINT_TEXT`, `RATE_LIMIT_FALLBACK_TEXT` nem as demais)
- [X] T018 [US2] Criar componente standalone `ChatWhatsAppInvite` (selector `app-chat-whatsapp-invite`, OnPush, sem inputs, imports `WhatsAppLink`) em `src/app/features/chatbot/chat-window/chat-whatsapp-invite/chat-whatsapp-invite.ts`, expondo `WHATSAPP_INVITE_TEXT` como `protected readonly inviteText` (depende de T005, T017)
- [X] T019 [US2] Criar `src/app/features/chatbot/chat-window/chat-whatsapp-invite/chat-whatsapp-invite.html` conforme contracts §3: `<p class="whatsapp-invite">{{ inviteText }} <app-whatsapp-link /></p>` (depende de T018)
- [X] T020 [P] [US2] Criar `src/app/features/chatbot/chat-window/chat-whatsapp-invite/chat-whatsapp-invite.scss` com visual de aviso igual à `.blocked-hint` do composer (consultar `src/app/features/chatbot/chat-window/chat-composer/` para padding/raio/tamanho de fonte): fundo `var(--app-color-warning-bg)`, texto `var(--app-color-warning-text)`, quebra de linha permitida em telas estreitas; sem hex (depende de T018)
- [X] T021 [US2] Em `src/app/features/chatbot/chat-window/chat-window.ts`: adicionar `ChatWhatsAppInvite` ao array `imports` (depende de T018)
- [X] T022 [US2] Em `src/app/features/chatbot/chat-window/chat-window.html`: dentro de `.footer`, imediatamente **antes** de `<app-chat-composer ...>`, inserir `@if (store.isBlocked()) { <app-chat-whatsapp-invite /> }`; não alterar suggestions, composer nem lista de mensagens (depende de T021)
- [X] T023 [US2] Se necessário, ajustar `src/app/features/chatbot/chat-window/chat-window.scss` para espaçamento entre o convite e o composer no `.footer` (só tokens; pular se o layout já ficar correto)
- [ ] T024 [US2] Rodar `npm test` e confirmar T015 e T016 verdes; validar manualmente quickstart §4 (Opção B: DevTools override de `POST /chat` → 429 e → 500)

**Checkpoint**: US1 e US2 funcionam de forma independente.

---

## Phase 5: Polish & Cross-Cutting Concerns

- [X] T025 [P] Conferir que `(35) 9174-3986` e `wa.me/553591743986` aparecem literalmente **apenas** em `src/app/core/contact/whatsapp-contact.ts` e nos specs (busca no `src/app`), garantindo a fonte única (FR-004, SC-004)
- [X] T026 [P] Conferir que nenhum hex foi adicionado nos `.scss` novos/alterados (`src/app/core/contact/whatsapp-link/whatsapp-link.scss`, `src/app/features/landing/how-it-works-section/how-it-works-section.scss`, `src/app/features/chatbot/chat-window/chat-whatsapp-invite/chat-whatsapp-invite.scss`, `src/app/features/chatbot/chat-window/chat-window.scss`)
- [X] T027 Rodar Prettier nos arquivos novos/alterados e `npm run build` na raiz para garantir build de produção sem erros/warnings
- [X] T028 Rodar `npm test` completo (suíte inteira verde)
- [ ] T029 Validar quickstart.md completo; **antes do deploy**, executar quickstart §3 (abrir `https://wa.me/553591743986` num celular e confirmar que é a instância do Acha Local — número tem 8 dígitos após o DDD, research R-01). Se não for, corrigir só `nationalNumber` em `src/app/core/contact/whatsapp-contact.ts` e atualizar os valores esperados nos specs

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: sem dependências.
- **Foundational (Phase 2)**: depende do Setup — BLOQUEIA US1 e US2.
- **US1 (Phase 3)** e **US2 (Phase 4)**: dependem só da Phase 2; independentes entre si.
- **Polish (Phase 5)**: depois das stories desejadas.

### Task Dependencies

- T002, T003 → T004 → T005 → T006, T007 → T008
- US1: T009, T010 (paralelos) → T011 → T012 → T013 → T014
- US2: T015, T016, T017 (paralelos) → T018 → T019, T020, T021 → T022 → T023 → T024

### User Story Dependencies

- **US1 (P1)**: só Foundational. Não depende da US2.
- **US2 (P2)**: só Foundational. Não depende da US1 (reusa `app-whatsapp-link`, não o bloco da landing).

### Within Each User Story

- Testes escritos primeiro e vistos falhando → conteúdo (constantes) → componente → template → estilos → validação.

### Parallel Opportunities

- T002 ∥ T003 (specs de arquivos diferentes).
- T006 ∥ T007 após T005.
- Após a Phase 2, US1 e US2 inteiras em paralelo (arquivos disjuntos: `features/landing/**` × `features/chatbot/**`).
- Dentro da US1: T009 ∥ T010. Dentro da US2: T015 ∥ T016 ∥ T017; depois T019 ∥ T020 ∥ T021.
- Polish: T025 ∥ T026.

---

## Parallel Example: User Story 2

```bash
# Testes e conteúdo juntos:
Task: "Criar chat-whatsapp-invite.spec.ts em src/app/features/chatbot/chat-window/chat-whatsapp-invite/"
Task: "Acrescentar casos de visibilidade por estado em src/app/features/chatbot/chat-window/chat-window.spec.ts"
Task: "Adicionar WHATSAPP_INVITE_TEXT em src/app/features/chatbot/chatbot-content.ts"

# Depois do componente (T018):
Task: "Template chat-whatsapp-invite.html"
Task: "Estilos chat-whatsapp-invite.scss"
Task: "Registrar ChatWhatsAppInvite em chat-window.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1 (baseline de testes).
2. Phase 2 (fonte única + `app-whatsapp-link`).
3. Phase 3 (bloco na landing).
4. **PARAR e VALIDAR**: quickstart §2 e §3.
5. Deploy/demo se estiver pronto.

### Incremental Delivery

1. Setup + Foundational → base pronta.
2. US1 → testar → deploy (MVP: número divulgado na landing).
3. US2 → testar → deploy (convite no chat bloqueado).

---

## Notes

- [P] = arquivos diferentes, sem dependências pendentes.
- Textos exibidos em português; nomes de código em inglês (constitution II/V).
- Não exibir HTML vindo do servidor nos balões; o link fica fora do balão (R-06).
- Commit após cada fase ou grupo lógico.
