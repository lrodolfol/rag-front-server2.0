---
description: "Task list for feature 014 - Ícone do Site (Favicon)"
---

# Tasks: Ícone do Site (Favicon)

**Input**: Design documents from `/specs/014-site-favicon/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/favicon-asset.md, quickstart.md

**Tests**: Não solicitados na spec e sem regra de negócio (plan.md, Princípio VI) — validação pelo [quickstart.md](./quickstart.md).

**Organization**: Tasks agrupadas por user story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Pode rodar em paralelo (arquivos diferentes, sem dependência pendente)
- **[Story]**: User story da task (US1, US2)

---

## Phase 1: Setup

**Purpose**: Confirmar o arquivo de origem antes de convertê-lo.

- [X] T001 Confirmar que `logoIco.ico` (raiz do repo) é um PNG 32×32 RGBA de 718 bytes (assinatura `89 50 4E 47`), via `file logoIco.ico` e `wc -c logoIco.ico`; se divergir, parar e avisar o usuário

---

## Phase 2: Foundational

Nenhuma — não há infraestrutura compartilhada a preparar. US1 e US2 usam o mesmo asset, entregue na US1.

---

## Phase 3: User Story 1 - Reconhecer o site pela aba do navegador (Priority: P1) 🎯 MVP

**Goal**: Todas as páginas exibem o logo "TNN" na aba, no lugar do ícone genérico do Angular.

**Independent Test**: Abrir `/` e rotas profundas (ex.: `/abc/pass-recuvery/xyz`) e ver o logo na aba; `GET /favicon.ico` retorna 200 com 740 bytes (quickstart §1–§4).

### Implementation for User Story 1

- [X] T002 [US1] Escrever script Node descartável **no scratchpad da sessão (fora do repo)** que lê `logoIco.ico` e grava `public/favicon.ico` como contêiner ICO: cabeçalho de 6 bytes (`reserved=0`, `type=1`, `count=1`, UInt16 little-endian) + entrada de 16 bytes (`width=32`, `height=32`, `colorCount=0`, `reserved=0`, `planes=1`, `bitCount=32`, `bytesInRes=718` UInt32 LE, `imageOffset=22` UInt32 LE) + bytes do PNG intactos; executar o script, substituindo o `public/favicon.ico` atual (research.md R1/R2). Não instalar pacote nenhum
- [X] T003 [US1] Validar `public/favicon.ico` contra as regras do data-model.md: "Os 4 primeiros bytes são `00 00 01 00` (ICO) e o campo `count` vale `1`"; "A partir do byte 22, o conteúdo é idêntico, byte a byte, ao `logoIco.ico` original"; tamanho total **740 bytes**; `file public/favicon.ico` → `MS Windows icon resource - 1 icon, 32x32`
- [X] T004 [P] [US1] Em `src/index.html`, trocar `<link rel="icon" type="image/x-icon" href="favicon.ico" />` por `<link rel="icon" type="image/x-icon" href="favicon.ico?v=2" />` (contracts/favicon-asset.md §1; manter `href` relativo e uma única declaração de ícone; não alterar `<title>` nem demais tags)
- [X] T005 [US1] Remover o arquivo de origem da raiz com `git rm -f logoIco.ico` (ele está staged; conteúdo já migrado para `public/favicon.ico`) — só depois de T003 aprovado
- [X] T006 [US1] Rodar `npm run build` e confirmar `dist/ragFront/browser/favicon.ico` (740 bytes) e `favicon.ico?v=2` em `dist/ragFront/browser/index.html` (quickstart §2)

**Checkpoint**: US1 entregue — ícone da marca em todas as páginas.

---

## Phase 4: User Story 2 - Reconhecer o site nos favoritos e no histórico (Priority: P2)

**Goal**: Favoritos e histórico mostram o mesmo logo.

**Independent Test**: Adicionar a página aos favoritos e ver o logo na lista (quickstart §4, passo 3).

**Dependência**: Usa o asset e a tag entregues na US1; nenhum arquivo adicional.

- [ ] T007 [US2] Validação manual: com `npm start`, adicionar `http://localhost:4200/` aos favoritos em Chrome/Edge/Firefox/Safari (os disponíveis) e confirmar o logo; registrar o resultado na resposta ao usuário (nenhum arquivo de código alterado) — **PENDENTE: validação manual do usuário**

---

## Phase 5: Polish & Cross-Cutting Concerns

- [ ] T008 [P] Validar o contrato HTTP no container (quickstart §3): `docker build`, `curl -sI /favicon.ico` → 200 e `Content-Type: image/x-icon` (ou `image/vnd.microsoft.icon`), corpo com 740 bytes (não o HTML da SPA); remover container/imagem de teste ao final. Se Docker indisponível, registrar como pulado — **PULADO: Docker indisponível na máquina de dev (2026-12-05)**
- [X] T009 Conferir com `git status` que só mudaram `public/favicon.ico`, `src/index.html`, `logoIco.ico` (removido) e `specs/014-site-favicon/`; **não** tocar em `docker/nginx/default.conf.template` (alterações locais do usuário, fora do escopo)

---

## Dependencies & Execution Order

- T001 → T002 → T003 → T005
- T004 independe de T002/T003 (arquivo diferente) — [P]
- T006 depende de T003 e T004
- US2 (T007) depende de US1 completa
- T008 depende de T006; T009 é a última

## Parallel Example: User Story 1

```text
# Após T001:
Task: "T002 gerar public/favicon.ico"        (depois T003)
Task: "T004 atualizar href em src/index.html"
```

## Implementation Strategy

- **MVP**: Phase 1 + Phase 3 (T001–T006) — já cumpre FR-001 a FR-006.
- **Incremento**: T007 (validação US2) e Phase 5 (contrato HTTP + revisão do diff).
- Commit só quando o usuário pedir.
