# Implementation Plan: Nova marca "recomenda eu!" com crédito à TI NOS NEGÓCIOS no rodapé

**Branch**: `020-rebrand-recomenda-eu` | **Date**: 2026-12-12 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/020-rebrand-recomenda-eu/spec.md`

## Summary

O nome "AchaLocal"/"Acha Local" aparece em ~20 pontos do front (títulos de aba, marca do cabeçalho,
rodapé, textos de apoio, simulação de conversa, rótulo do WhatsApp, nome do bot). A troca para
**"recomenda eu!"** é feita centralizando a marca numa fonte única em `core/branding/brand.ts`
(`BRAND_NAME`, `OWNER_COMPANY`), no mesmo molde de `core/contact/whatsapp-contact.ts`, e fazendo os
textos/títulos derivarem dela. O rodapé da landing passa a "© <ano> recomenda eu! — um projeto da
TI NOS NEGÓCIOS", com "TI NOS NEGÓCIOS" como link externo seguro (`target="_blank"`,
`rel="noopener noreferrer"`, rótulo acessível "abre em nova aba"). O bot passa a "RecomendaEuBot".
A chave `achalocal.auth-session` do `sessionStorage` **não muda** (FR-009). Detalhes em
[research.md](./research.md) (R-01 a R-08).

## Technical Context

**Language/Version**: TypeScript ~6.x (`strict: true`), Angular 22.x (standalone, Signals, control flow)

**Primary Dependencies**: Angular Material (`MatDivider`, `MatToolbar`, `MatIcon`) — já instalado; nenhuma dependência nova

**Storage**: N/A (a chave `sessionStorage` `achalocal.auth-session` permanece inalterada)

**Testing**: Vitest + jsdom (`npm test`); TestBed; specs existentes ajustadas para a nova grafia

**Target Platform**: SPA no navegador (desktop, tablet, smartphone), servida por nginx

**Project Type**: Front-end web (Angular SPA)

**Performance Goals**: N/A (só textos; sem impacto em carregamento)

**Constraints**: grafia exata "recomenda eu!" (minúsculas, espaço, "!"); "!" substitui o ponto final quando o nome fecha a frase; rodapé legível de 360 px a desktop sem rolagem horizontal; cabeçalho continua cabendo em 320 px (feature 019); sessão ativa preservada; cores só via tokens

**Scale/Scope**: 1 arquivo novo (`core/branding/brand.ts` + spec); ~13 arquivos de conteúdo/template alterados; 1 componente com markup novo (`SiteFooter`); `src/index.html`; ~12 specs ajustadas

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio | Avaliação | Status |
|---|---|---|
| I. Angular moderno / TS estrito | Só constantes tipadas e bindings; sem `any`; componentes standalone existentes | ✅ |
| II. Responsabilidade única / por feature | Marca e empresa dona numa fonte única em `core/branding` (como `core/contact`); textos de cada feature continuam no `*-content.ts` da feature; template do rodapé só faz binding | ✅ |
| III. HTTP tipado | Sem HTTP | ✅ N/A |
| IV. Segurança | Link externo com `rel="noopener noreferrer"` (FR-006a); sem DOM direto; chave da sessão intacta (nenhum token movido) | ✅ |
| V. UX e identidade visual | Textos em português; rodapé quebra linha em 360 px; link com cor de token (`--app-color-primary`); estilo no SCSS do componente; ícone/favicon/paleta inalterados | ✅ |
| VI. Testes | `brand.spec.ts` fixa a grafia exata; specs de rotas (títulos), header, rodapé (texto + link + `rel`/`target`/`aria-label`), login, cadastro, WhatsApp e chatbot passam a afirmar a nova marca | ✅ |
| VII. Simplicidade | Nenhuma dependência nova; nenhum helper de título (template literal com `BRAND_NAME` basta); nenhum componente novo | ✅ |
| Spec-driven | Spec 020 com 4 clarificações; a única escolha de redação não coberta (rótulo do WhatsApp) segue a regra de pontuação já definida na spec (R-05) | ✅ |

**Resultado (pré-pesquisa)**: aprovado, sem violações.
**Resultado (pós-design)**: aprovado, sem violações. A nova pasta `core/branding` é compartilhamento
real (marca usada por `core/layout`, `core/contact` e 8 features), não abstração especulativa.

## Project Structure

### Documentation (this feature)

```text
specs/020-rebrand-recomenda-eu/
├── plan.md              # Este arquivo
├── research.md          # Fase 0 (R-01 a R-08)
├── data-model.md        # Fase 1 (constantes de marca e tabela de textos)
├── quickstart.md        # Fase 1 (validação)
├── contracts/
│   ├── brand-copy.md    # Texto exato por ponto de exibição (antes → depois)
│   └── site-footer-ui.md# Contrato de UI do rodapé
├── checklists/requirements.md
└── tasks.md             # Fase 2 (/speckit-tasks — não criado aqui)
```

### Source Code (repository root)

```text
src/
├── index.html                                   # <title> padrão → "recomenda eu!"
└── app/
    ├── app.routes.ts                            # títulos literais → `... — ${BRAND_NAME}`
    ├── app.routes.spec.ts                       # 10 títulos esperados (literais novos)
    ├── core/
    │   ├── branding/                            # NOVO
    │   │   ├── brand.ts                         # BRAND_NAME, OWNER_COMPANY
    │   │   └── brand.spec.ts
    │   ├── auth/auth-session.service.ts         # SEM ALTERAÇÃO (chave achalocal.auth-session)
    │   ├── contact/whatsapp-contact.spec.ts     # descrição do teste
    │   ├── contact/whatsapp-link/whatsapp-link.ts (+ spec)   # rótulo acessível
    │   └── layout/site-header/site-header.html (+ .ts, spec) # marca via BRAND_NAME
    └── features/
        ├── business-edit/business-edit-content.ts
        ├── business-registration/business-registration-content.ts
        ├── chatbot/chatbot-content.ts           # RecomendaEuBot
        ├── dashboard/dashboard-content.ts (+ dashboard-page.spec.ts)
        ├── email-confirmation/email-confirmation-content.ts
        ├── landing/
        │   ├── how-it-works-section/chat-simulation/chat-simulation.html (+ .ts)
        │   └── site-footer/site-footer.{html,ts,scss,spec.ts}   # novo texto + link
        ├── login/login-content.ts (+ login-form.spec.ts, login-page.spec.ts)
        ├── password-recovery/password-recovery-content.ts
        └── register/register-content.ts (+ register-form.spec.ts, register-page.spec.ts)
```

**Structure Decision**: SPA Angular única já existente. A marca vira uma fonte única em
`src/app/core/branding/brand.ts`, consumida pelos `*-content.ts` de cada feature, pelo cabeçalho,
pela simulação de conversa, pelo link de WhatsApp e pelo rodapé. Nenhum componente novo.

## Complexity Tracking

Sem violações a justificar.
