---

description: "Tasks: nova marca 'recomenda eu!' com crédito à TI NOS NEGÓCIOS no rodapé"
---

# Tasks: Nova marca "recomenda eu!" com crédito à TI NOS NEGÓCIOS no rodapé

**Input**: Design documents from `specs/020-rebrand-recomenda-eu/`

**Prerequisites**: plan.md, spec.md, research.md (R-01 a R-08), data-model.md, contracts/brand-copy.md, contracts/site-footer-ui.md, quickstart.md

**Tests**: incluídos. O plano (Constitution Check, Princípio VI) exige `brand.spec.ts` e specs ajustadas
que afirmem os textos **literais** de [contracts/brand-copy.md](./contracts/brand-copy.md) (nunca a
constante `BRAND_NAME`, para que um erro de grafia seja pego). Testes com Vitest + TestBed (`npm test`).

**Organization**: tarefas agrupadas por user story; todos os caminhos são relativos à raiz do repositório
`rag-front-server2.0/`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: pode rodar em paralelo (arquivos diferentes, sem dependência de tarefa incompleta)
- **[Story]**: user story da tarefa (US1, US2, US3)

## Regras gerais (valem para todas as tarefas)

- Grafia exata da marca: `recomenda eu!` (minúsculas, um espaço, `!` final). Nunca `recomenda eu!.`:
  quando o nome fecha a frase, o `!` substitui o ponto final.
- Separador dos títulos: ` — ` (travessão U+2014 com espaços), padrão `<Página> — recomenda eu!`.
- **NÃO** alterar `AUTH_SESSION_STORAGE_KEY = 'achalocal.auth-session'` em
  `src/app/core/auth/auth-session.service.ts` nem a menção a ela no `README.md` (FR-009, SC-004).
- Não alterar ícone `storefront`, favicon, paleta, e-mail de contato nem número de WhatsApp.
- Cores só via tokens CSS (`--app-color-*`); nenhuma dependência nova.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: confirmar o ponto de partida antes de editar.

- [X] T001 Rodar `npm test` na raiz do repositório e registrar que a suíte está verde antes da mudança; rodar `grep -rniE "acha ?local" src` e confirmar o inventário de research.md (22 ocorrências em produção + specs), incluindo `src/index.html`, `src/app/app.routes.ts` e `src/app/core/auth/auth-session.service.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: fonte única da marca (R-01), consumida por todas as stories.

**⚠️ CRITICAL**: US1 e US2 importam `BRAND_NAME`/`OWNER_COMPANY`; nada delas começa antes disto.

- [X] T002 Criar `src/app/core/branding/brand.ts` exportando `export const BRAND_NAME = 'recomenda eu!';` (JSDoc: "Fonte única do nome do produto: grafia exata — minúsculas, um espaço, `!` final"), a interface `OwnerCompany { readonly name: string; readonly websiteUrl: string; }` e `export const OWNER_COMPANY: OwnerCompany = { name: 'TI NOS NEGÓCIOS', websiteUrl: 'https://tinosnegocios.com.br' };` (maiúsculas, acento em "NEGÓCIOS"; `https`, sem barra final), seguindo o estilo de `src/app/core/contact/whatsapp-contact.ts`
- [X] T003 [P] Criar `src/app/core/branding/brand.spec.ts` afirmando os literais: `BRAND_NAME` `toBe('recomenda eu!')`, `OWNER_COMPANY.name` `toBe('TI NOS NEGÓCIOS')`, `OWNER_COMPANY.websiteUrl` `toBe('https://tinosnegocios.com.br')`

**Checkpoint**: `npm test -- brand` verde; constantes disponíveis para as stories.

---

## Phase 3: User Story 1 - Visitante reconhece o site pelo novo nome (Priority: P1) 🎯 MVP

**Goal**: títulos de aba, marca do cabeçalho, subtítulos de login/cadastro, simulação "como funciona" e
rótulo do WhatsApp passam a "recomenda eu!" (FR-001 a FR-005, FR-008).

**Independent Test**: percorrer `/`, `/chatbot`, `/register`, `/login`, `/forgot-password`,
`/reset-password`, confirmação de e-mail, `/dashboard`, `/dashboard/new`, `/dashboard/edit` e conferir
título da aba, cabeçalho e textos conforme a tabela de [contracts/brand-copy.md](./contracts/brand-copy.md);
nenhum "AchaLocal"/"Acha Local" visível ou em `aria-label`.

### Tests for User Story 1 ⚠️

> Atualizar primeiro e confirmar que falham antes da implementação.

- [X] T004 [P] [US1] Em `src/app/app.routes.spec.ts`, trocar os 10 títulos esperados pelos literais novos: `'recomenda eu! — diretório local com IA'` (home), `'Chatbot — recomenda eu!'`, `'Cadastro — recomenda eu!'`, `'Login — recomenda eu!'`, `'Recuperar senha — recomenda eu!'`, `'Redefinir senha — recomenda eu!'`, `'Confirmar e-mail — recomenda eu!'`, `'Meus negócios — recomenda eu!'`, `'Novo negócio — recomenda eu!'`, `'Editar negócio — recomenda eu!'` (literais, não `BRAND_NAME`)
- [X] T005 [P] [US1] Em `src/app/core/layout/site-header/site-header.spec.ts`, trocar `findLink('AchaLocal')` (3 ocorrências) por `findLink('recomenda eu!')`, mantendo as asserções de link para `/` e rolagem ao topo
- [X] T006 [P] [US1] Em `src/app/features/dashboard/dashboard-page.spec.ts`, trocar `toContain('AchaLocal')` da marca por `toContain('recomenda eu!')`
- [X] T007 [P] [US1] Em `src/app/features/login/login-page.spec.ts` (marca → `'recomenda eu!'`; subtítulo → `'Gerencie seus negócios no recomenda eu!'`) e `src/app/features/login/login-form/login-form.spec.ts` (subtítulo → `'Gerencie seus negócios no recomenda eu!'`); acrescentar em uma delas `expect(text).not.toContain('recomenda eu!.')`
- [X] T008 [P] [US1] Em `src/app/features/register/register-page.spec.ts` (marca → `'recomenda eu!'`) e `src/app/features/register/register-form/register-form.spec.ts` (subtítulo → `'Cadastre e gerencie seus negócios no recomenda eu!'`); acrescentar `not.toContain('recomenda eu!.')`
- [X] T009 [P] [US1] Em `src/app/core/contact/whatsapp-link/whatsapp-link.spec.ts`, o `aria-label` esperado passa a `'Abrir conversa no WhatsApp do recomenda eu! (35) 9174-3986'` (sem dois-pontos, R-05)
- [X] T010 [P] [US1] Em `src/app/features/landing/how-it-works-section/chat-simulation/chat-simulation.spec.ts`, adicionar teste que o cabeçalho da simulação contém `'recomenda eu! · chatbot'` e não contém `'AchaLocal'`

### Implementation for User Story 1

- [X] T011 [P] [US1] Em `src/index.html`, trocar `<title>AchaLocal</title>` por `<title>recomenda eu!</title>` (literal; HTML estático não importa TS)
- [X] T012 [P] [US1] Em `src/app/app.routes.ts`, importar `BRAND_NAME` de `./core/branding/brand` e trocar os títulos literais: home → `` `${BRAND_NAME} — diretório local com IA` ``; chatbot → `` `Chatbot — ${BRAND_NAME}` ``; register → `` `Cadastro — ${BRAND_NAME}` ``; login → `` `Login — ${BRAND_NAME}` ``; dashboard → `` `Meus negócios — ${BRAND_NAME}` ``
- [X] T013 [P] [US1] Em `src/app/features/login/login-content.ts`, importar `BRAND_NAME` e definir `LOGIN_PAGE_TITLE = \`Login — ${BRAND_NAME}\`` e `LOGIN_SUBHEADING = \`Gerencie seus negócios no ${BRAND_NAME}\`` (sem ponto final)
- [X] T014 [P] [US1] Em `src/app/features/register/register-content.ts`, importar `BRAND_NAME` e definir `REGISTER_SUBTITLE_TEXT = \`Cadastre e gerencie seus negócios no ${BRAND_NAME}\`` (sem ponto final)
- [X] T015 [P] [US1] Em `src/app/features/password-recovery/password-recovery-content.ts`, importar `BRAND_NAME` e definir `PASSWORD_RECOVERY_PAGE_TITLE = \`Recuperar senha — ${BRAND_NAME}\`` e `PASSWORD_RESET_PAGE_TITLE = \`Redefinir senha — ${BRAND_NAME}\``
- [X] T016 [P] [US1] Em `src/app/features/email-confirmation/email-confirmation-content.ts`, importar `BRAND_NAME` e definir `EMAIL_CONFIRMATION_PAGE_TITLE = \`Confirmar e-mail — ${BRAND_NAME}\``
- [X] T017 [P] [US1] Em `src/app/features/dashboard/dashboard-content.ts`, importar `BRAND_NAME` e definir `DASHBOARD_PAGE_TITLE = \`Meus negócios — ${BRAND_NAME}\``
- [X] T018 [P] [US1] Em `src/app/features/business-registration/business-registration-content.ts`, importar `BRAND_NAME` e definir `BUSINESS_REGISTRATION_PAGE_TITLE = \`Novo negócio — ${BRAND_NAME}\``
- [X] T019 [P] [US1] Em `src/app/features/business-edit/business-edit-content.ts`, importar `BRAND_NAME` e definir `BUSINESS_EDIT_PAGE_TITLE = \`Editar negócio — ${BRAND_NAME}\``
- [X] T020 [P] [US1] Em `src/app/core/layout/site-header/site-header.ts` expor `protected readonly brandName = BRAND_NAME;` e em `src/app/core/layout/site-header/site-header.html` trocar o texto `AchaLocal` do link `.brand` por `{{ brandName }}`, mantendo `mat-icon svgIcon="storefront"`, `[routerLink]="homeLink"` e `(click)="scrollToTop()"` (FR-004)
- [X] T021 [P] [US1] Em `src/app/features/landing/how-it-works-section/chat-simulation/chat-simulation.ts` expor `protected readonly brandName = BRAND_NAME;` e em `chat-simulation.html` (mesma pasta) trocar `AchaLocal · chatbot` por `{{ brandName }} · chatbot`
- [X] T022 [P] [US1] Em `src/app/core/contact/whatsapp-link/whatsapp-link.ts`, importar `BRAND_NAME` e definir `accessibleLabel = \`Abrir conversa no WhatsApp do ${BRAND_NAME} ${WHATSAPP_CONTACT.displayNumber}\`` (sem `:`, R-05); atualizar o JSDoc da classe para "Link para conversar com o recomenda eu! no WhatsApp (abre em nova aba)."
- [X] T023 [US1] Validar o cabeçalho em 320 px (quickstart passo 4.5, `npm start` + DevTools) na landing em modo compacto (marca + "login" + menu); **somente se** houver rolagem horizontal, adicionar em `src/app/core/layout/site-header/site-header.scss` a regra `.container--compact .brand { font-size: 1.125rem; }` (R-06), sem alterar o layout desktop
- [X] T024 [US1] Rodar `npm test` e confirmar T004–T010 verdes

**Checkpoint**: todas as páginas mostram "recomenda eu!" na aba e no cabeçalho; US1 entregável sozinha (MVP).

---

## Phase 4: User Story 2 - Rodapé deixa claro que o produto é da TI NOS NEGÓCIOS (Priority: P1)

**Goal**: rodapé da landing = `© <ano> recomenda eu! — um projeto da TI NOS NEGÓCIOS`, com "TI NOS NEGÓCIOS"
como link externo seguro (FR-006, FR-006a, SC-003, SC-005). Contrato:
[contracts/site-footer-ui.md](./contracts/site-footer-ui.md) (regras F-1 a F-7).

**Independent Test**: abrir `/`, rolar até o rodapé, ler o texto com o ano corrente, clicar em
"TI NOS NEGÓCIOS" (abre `https://tinosnegocios.com.br` em nova aba, a original permanece) e conferir em
360 px sem rolagem horizontal.

### Tests for User Story 2 ⚠️

- [X] T025 [US2] Reescrever `src/app/features/landing/site-footer/site-footer.spec.ts` mantendo o relógio falso em `2027-01-01T12:00:00`: (a) `footer p` `textContent` com espaços colapsados (`.replace(/\s+/g, ' ').trim()`) `toBe('© 2027 recomenda eu! — um projeto da TI NOS NEGÓCIOS')` (F-1/F-2); (b) o `footer p a` tem `textContent.trim()` `'TI NOS NEGÓCIOS'`, `getAttribute('href')` `'https://tinosnegocios.com.br'`, `target` `'_blank'`, `rel` contendo `noopener` e `noreferrer`, `aria-label` `'TI NOS NEGÓCIOS (abre em nova aba)'` (F-3/F-4); (c) o texto do rodapé não contém `'AchaLocal'` nem `'diretório local com IA'` (F-5)

### Implementation for User Story 2

- [X] T026 [US2] Em `src/app/features/landing/site-footer/site-footer.ts`, importar `BRAND_NAME` e `OWNER_COMPANY` de `../../../core/branding/brand` e expor `protected readonly brandName = BRAND_NAME;` e `protected readonly ownerCompany = OWNER_COMPANY;` (manter `currentYear = new Date().getFullYear()`, `OnPush`, sem inputs/outputs)
- [X] T027 [US2] Em `src/app/features/landing/site-footer/site-footer.html`, substituir o `<p>` por: `© {{ currentYear }} {{ brandName }} — um projeto da` seguido de `<a [href]="ownerCompany.websiteUrl" target="_blank" rel="noopener noreferrer" [attr.aria-label]="ownerCompany.name + ' (abre em nova aba)'">{{ ownerCompany.name }}</a>` dentro do mesmo `<p>`, mantendo `<mat-divider />` (depende de T026)
- [X] T028 [US2] Em `src/app/features/landing/site-footer/site-footer.scss`, adicionar estilo do link: `p a { color: var(--app-color-primary); font-weight: 600; text-decoration: none; }` e `p a:hover, p a:focus-visible { text-decoration: underline; }`; **não** usar `white-space: nowrap` no `p` (F-6/F-7, R-04)
- [X] T029 [US2] Rodar `npm test -- site-footer` e validar manualmente os passos 4.2, 4.3 e 4.4 do quickstart (texto, nova aba com a original preservada, 360 px sem rolagem horizontal)

**Checkpoint**: rodapé com crédito explícito à TI NOS NEGÓCIOS, funcionando independente de US1.

---

## Phase 5: User Story 3 - Assistente do chatbot com nome alinhado à nova marca (Priority: P2)

**Goal**: o bot se chama "RecomendaEuBot" na boas-vindas, no indicador de digitação e no rótulo da
conversa (FR-007, R-07).

**Independent Test**: abrir `/chatbot`, ver "👋 Olá! Eu sou o RecomendaEuBot", enviar pergunta e ver
"RecomendaEuBot está digitando"; `aria-label` da conversa "Conversa com o RecomendaEuBot".

### Tests for User Story 3 ⚠️

- [X] T030 [P] [US3] Criar `src/app/features/chatbot/chatbot-content.spec.ts` afirmando os literais: `ASSISTANT_NAME` `'RecomendaEuBot'`, `WELCOME_TITLE` `'👋 Olá! Eu sou o RecomendaEuBot'`, `TYPING_INDICATOR_LABEL` `'RecomendaEuBot está digitando'`, `CONVERSATION_LABEL` `'Conversa com o RecomendaEuBot'`; conferir em `src/app/features/chatbot/chatbot-page.spec.ts` e em `src/app/features/chatbot/chat-window/` se alguma spec usa literal do nome antigo e ajustar

### Implementation for User Story 3

- [X] T031 [US3] Em `src/app/features/chatbot/chatbot-content.ts`, definir `ASSISTANT_NAME = 'RecomendaEuBot'` (literal; não derivar de `BRAND_NAME`, grafia diferente) e derivar dele `WELCOME_TITLE = \`👋 Olá! Eu sou o ${ASSISTANT_NAME}\``, `TYPING_INDICATOR_LABEL = \`${ASSISTANT_NAME} está digitando\`` e `CONVERSATION_LABEL = \`Conversa com o ${ASSISTANT_NAME}\``
- [X] T032 [US3] Rodar `npm test -- chatbot` e validar o passo 4.8 do quickstart

**Checkpoint**: chatbot com nome consistente nos três pontos.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: limpeza, verificação global e preservação da sessão.

- [X] T033 [P] Em `src/app/core/contact/whatsapp-contact.spec.ts`, trocar a descrição `'should expose the Acha Local number and its derived values'` por `'should expose the recomenda eu! number and its derived values'` (R-08, limpeza para o grep)
- [X] T034 Rodar `grep -rniE "acha ?local" src` e confirmar que a **única** ocorrência restante é `src/app/core/auth/auth-session.service.ts` (`achalocal.auth-session`) (FR-008, SC-002); rodar também `grep -rn "eu!\." src` e confirmar zero ocorrências
- [X] T035 Rodar `npm test` (suíte completa verde) e `npm run build`; conferir que o `index.html` gerado em `dist/` contém `<title>recomenda eu!</title>`
- [ ] T036 Executar a verificação manual do [quickstart.md](./quickstart.md) passos 4.1–4.10 (deslogado e logado) e o passo 5 (sessão preservada: logar na `main`, trocar para esta branch, recarregar `/dashboard` e continuar logado — FR-009, SC-004)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: sem dependências.
- **Foundational (Phase 2)**: depende do Setup; **bloqueia US1 e US2** (importam `brand.ts`).
- **US1 (Phase 3)** e **US2 (Phase 4)**: dependem só da Phase 2; independentes entre si.
- **US3 (Phase 5)**: não usa `brand.ts`; pode começar logo após o Setup.
- **Polish (Phase 6)**: depende de US1, US2 e US3 concluídas (o grep de T034 só passa com tudo trocado).

### Within Each User Story

- Specs atualizadas primeiro (devem falhar), depois implementação, depois `npm test`.
- US1: T004–T010 → T011–T022 (todos [P], arquivos distintos) → T023 → T024.
- US2: T025 → T026 → T027 → T028 → T029 (mesmo componente, sequencial).
- US3: T030 → T031 → T032.

### Parallel Opportunities

- T003 em paralelo com T002 (arquivos distintos; o spec só passa após T002).
- US1: T004–T010 todos em paralelo; T011–T022 todos em paralelo (cada um em arquivo próprio).
- US1, US2 e US3 podem ser tocadas em paralelo por pessoas diferentes após a Phase 2.
- T033 em paralelo com qualquer tarefa de story.

---

## Parallel Example: User Story 1

```text
# Specs (todas juntas):
Task: "T004 títulos literais em src/app/app.routes.spec.ts"
Task: "T005 marca em src/app/core/layout/site-header/site-header.spec.ts"
Task: "T009 aria-label em src/app/core/contact/whatsapp-link/whatsapp-link.spec.ts"

# Implementação (todas juntas):
Task: "T012 títulos em src/app/app.routes.ts"
Task: "T013 src/app/features/login/login-content.ts"
Task: "T020 marca em src/app/core/layout/site-header/site-header.{ts,html}"
Task: "T022 rótulo em src/app/core/contact/whatsapp-link/whatsapp-link.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1)

1. Phase 1 (T001) → Phase 2 (T002–T003).
2. Phase 3 (US1) → **validar**: títulos e cabeçalho com a nova marca em todas as páginas.
3. Publicável já: o domínio novo passa a exibir o nome certo.

### Incremental Delivery

1. Setup + Foundational → marca centralizada.
2. US1 → títulos/cabeçalho/textos (MVP).
3. US2 → rodapé com TI NOS NEGÓCIOS (também P1; idealmente no mesmo deploy que US1).
4. US3 → RecomendaEuBot.
5. Polish → grep limpo, build, quickstart e sessão preservada.

---

## Notes

- Fora de escopo (não criar tarefas aqui): DNS/TLS/`SITE_ADDRESS`, e-mails da rag-auth, respostas da
  rag-api e o `CLAUDE.md` do stack na pasta pai (follow-up em outro repositório, R-08).
- Commit após cada fase ou grupo lógico.
