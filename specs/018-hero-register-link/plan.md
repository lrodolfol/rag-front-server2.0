# Implementation Plan: Botão "cadastrar meu negócio" leva ao cadastro de conta

**Branch**: `018-hero-register-link` | **Date**: 2026-12-12 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/018-hero-register-link/spec.md`

## Summary

O botão principal da seção hero da landing ("cadastrar meu negócio") aponta para
`AppPaths.registerBusiness` (`/cadastrar-negocio`), que redireciona para `/dashboard/new`
(protegida por `authGuard`); sem sessão, o visitante cai em `/login`. A correção é trocar o destino
do botão para `AppPaths.register` (`/register`), rota já existente e protegida por `guestGuard`
(com sessão → `/dashboard`). Nenhuma rota, guard ou outro link muda. Ajusta-se o teste do
componente hero para esperar `/register` (research R-01, R-02).

## Technical Context

**Language/Version**: TypeScript ~6.x (`strict: true`), Angular 22.x (standalone, Signals)

**Primary Dependencies**: Angular Router (`RouterLink`), Angular Material (`mat-flat-button`, `mat-icon`) — já instalados

**Storage**: N/A

**Testing**: Vitest + jsdom (`npm test`); TestBed com `provideRouter([])`

**Target Platform**: SPA no navegador (desktop, tablet, smartphone), servida por nginx

**Project Type**: Front-end web (Angular SPA)

**Performance Goals**: N/A (troca de destino de link; sem impacto em carregamento)

**Constraints**: não alterar texto/ícone/estilo do botão; não alterar `/cadastrar-negocio` nem o link "cadastrar" do chatbot (FR-004, FR-005)

**Scale/Scope**: 1 componente (`HeroSection`), 1 linha de código de produção + 1 teste ajustado

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio | Avaliação | Status |
|---|---|---|
| I. Angular moderno / TS estrito | Mantém componente standalone, `RouterLink`, sem `any` | ✅ |
| II. Responsabilidade única / por feature | Mudança fica no componente de apresentação `HeroSection`; caminho vem de `AppPaths` (fonte única), sem string solta | ✅ |
| III. HTTP tipado | Sem HTTP | ✅ N/A |
| IV. Segurança e controle de acesso | Destino `/register` já protegido por `guestGuard`; `/dashboard/new` continua com `authGuard`; nenhum guard alterado | ✅ |
| V. UX e identidade visual | Texto em português inalterado; visual inalterado; fluxo melhora para o visitante novo | ✅ |
| VI. Testes | Teste do hero atualizado para `/register`; comportamento de `guestGuard` em `/register` já coberto em `app.routes.spec.ts` | ✅ |
| VII. Simplicidade | Nenhuma dependência, abstração ou rota nova | ✅ |
| Spec-driven | Spec 018 existe; sem decisões de negócio em aberto | ✅ |

**Resultado (pré-pesquisa)**: aprovado, sem violações.
**Resultado (pós-design)**: aprovado, sem violações — o design não introduziu artefatos novos além do previsto.

## Project Structure

### Documentation (this feature)

```text
specs/018-hero-register-link/
├── plan.md              # Este arquivo
├── research.md          # Fase 0
├── data-model.md        # Fase 1 (sem entidades)
├── quickstart.md        # Fase 1
├── contracts/
│   └── hero-navigation.md  # Contrato de navegação do botão
└── tasks.md             # Fase 2 (/speckit-tasks — não criado aqui)
```

### Source Code (repository root)

```text
src/app/
├── core/routing/app-paths.ts                         # lido (AppPaths.register) — sem mudança
├── app.routes.ts                                     # sem mudança
├── app.routes.spec.ts                                # sem mudança (já cobre /register e /cadastrar-negocio)
└── features/landing/hero-section/
    ├── hero-section.ts                               # ALTERAR: destino do link primário
    ├── hero-section.html                             # sem mudança (binding [routerLink] mantido)
    └── hero-section.spec.ts                          # ALTERAR: espera '/register'
```

**Structure Decision**: Angular SPA com arquitetura por feature. A mudança fica restrita a
`src/app/features/landing/hero-section/`. Recomenda-se renomear a propriedade
`registerBusinessLink` para `registerLink` (o nome passa a refletir o destino, Princípio II —
nomes autoexplicativos), atualizando o binding no template na mesma alteração.

## Complexity Tracking

Sem violações; nada a justificar.
