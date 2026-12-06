# Implementation Plan: Saudação com o primeiro nome do cliente (/dashboard)

**Branch**: `main` (feature dir `015-dashboard-client-greeting`; nenhuma branch nova criada) | **Date**: 2026-12-05 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/015-dashboard-client-greeting/spec.md`

## Summary

Exibir "Olá, {primeiro nome}!" (ou "Olá!" sem nome) acima do título "Meus negócios" em `/dashboard`,
somente depois que os dados da página carregam com sucesso (com ou sem negócio).

Abordagem (ver [research.md](./research.md)):

1. **Fonte do nome**: a resposta de `GET /api/v1/{clientId}/business`, que o dashboard já faz, traz
   `data.client.name` (backend `ClientSummaryResponse`). Nenhuma requisição nova, nenhuma mudança no
   backend, nada gravado na sessão.
2. **Mapper puro** `features/dashboard/services/client-greeting.mapper.ts`:
   `toClientFirstName(response)` (primeira palavra após `trim`, ou `null`) e `toGreeting(firstName)`.
   `BusinessLoadResult`/`toBusinessLoadResult` (compartilhados com o cadastro de negócio) não mudam.
3. **`DashboardStore`**: `fetchBusiness` devolve `{ load, clientFirstName }`; novo signal readonly
   `clientFirstName` gravado em `apply()` e limpo em `load()`.
4. **`DashboardPage`**: `greeting = computed(...)` (só em `loaded`/`empty`); `<p class="greeting">`
   acima do `<h1>`, com `overflow-wrap: anywhere` e tokens de cor do tema.

## Technical Context

**Language/Version**: TypeScript ~6.0 (`strict: true`), Angular 22 (standalone, signals, OnPush).

**Primary Dependencies**: Angular, Angular Material (já usados), RxJS 7. **Nenhuma dependência nova.**

**Storage**: N/A. Nome mantido só em memória (signal do store provido pela página).

**Testing**: Vitest + jsdom (`npm test`): mapper (unitário), `DashboardStore` (com
`HttpTestingController`/fakes já usados no spec atual) e `DashboardPage` (componente).

**Target Platform**: Navegadores atuais, desktop/tablet/smartphone.

**Project Type**: Web frontend (SPA Angular).

**Performance Goals**: zero requisições adicionais; saudação renderizada no mesmo ciclo do conteúdo.

**Constraints**: não alterar `BusinessLoadResult` nem o fluxo de registro/edição de negócio; não
gravar nome em storage/log; textos em português; sem hexadecimais nos estilos.

**Scale/Scope**: 1 arquivo novo de produção (+ spec), 5 arquivos alterados
(`business-response-data.dto.ts` só comentário, `dashboard-content.ts`, `dashboard.store.ts`,
`dashboard-page.{ts,html,scss}`) e seus specs.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio | Avaliação | Status |
|-----------|-----------|--------|
| I. Angular moderno / TS estrito | Signals (`signal`, `computed`), standalone, sem `any`; sem `subscribe` novo no componente. | ✅ |
| II. Responsabilidade única / por feature | Extração do primeiro nome e formato da saudação num mapper puro da feature; store só guarda estado; template com `@if` simples. Nomes em inglês. | ✅ |
| III. HTTP tipado | Reusa `BusinessApiService` e `BusinessOwnerClientDto`; validação defensiva no mapper; sem HTTP no componente. | ✅ |
| IV. Segurança (não negociável) | Rota já protegida por guard; nome não vai para `sessionStorage`/`localStorage`/logs; interpolação (sem `innerHTML`). | ✅ |
| V. UX / identidade visual | Textos em PT; estados carregando/erro/vazio preservados; responsivo com quebra de palavra longa; tokens do tema. | ✅ |
| VI. Testes | Testes unitários do mapper, do store e do componente para os comportamentos novos. | ✅ |
| VII. Simplicidade | Sem dependência, sem endpoint, sem abstração compartilhada nova; não estende tipo usado por outra feature. | ✅ |
| Spec-driven | Spec clarificada (primeiro nome); nada fora do escopo (sem header, sem saudação por horário). | ✅ |

**Pós-design (Phase 1)**: reavaliado após data-model e contratos — sem violações. Complexity
Tracking vazio.

## Project Structure

### Documentation (this feature)

```text
specs/015-dashboard-client-greeting/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── client-summary-api.md
│   └── dashboard-greeting-ui.md
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks (ainda não criado)
```

### Source Code (repository root)

```text
src/app/
├── core/business/
│   └── business-response-data.dto.ts          # só comentário: `client.name` agora é lido
└── features/dashboard/
    ├── dashboard-content.ts                   # + textos da saudação ("Olá!", formato)
    ├── dashboard-page.ts                      # + computed `greeting`
    ├── dashboard-page.html                    # + <p class="greeting"> acima do <h1>
    ├── dashboard-page.scss                    # + estilo .greeting
    ├── dashboard-page.spec.ts                 # + casos da saudação
    ├── services/
    │   ├── client-greeting.mapper.ts          # NOVO: toClientFirstName, toGreeting
    │   └── client-greeting.mapper.spec.ts     # NOVO
    └── state/
        ├── dashboard.store.ts                 # + signal clientFirstName
        └── dashboard.store.spec.ts            # + casos do nome
```

**Structure Decision**: tudo dentro da feature `dashboard` (arquitetura por feature); o único toque
em `core/` é a atualização do comentário do DTO que já descreve o campo.

## Complexity Tracking

Sem violações a justificar.
