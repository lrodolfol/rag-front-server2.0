# Research: Botão "cadastrar meu negócio" leva ao cadastro de conta

Sem itens "NEEDS CLARIFICATION" no Technical Context. As decisões abaixo registram a análise da
arquitetura existente.

## R-01 — Causa do redirecionamento para `/login`

- **Decision**: a causa é o destino do link, não um guard com defeito.
- **Rationale**: `HeroSection.registerBusinessLink = toRouterLink(AppPaths.registerBusiness)` →
  `/cadastrar-negocio`; em `app.routes.ts` essa rota faz `redirectTo: AppPaths.newBusiness`
  (`/dashboard/new`), que tem `authGuard`. Sem sessão, o `authGuard` manda para `/login`
  (comportamento já testado em `app.routes.spec.ts`: "should send /cadastrar-negocio to /login
  without a session").
- **Alternatives considered**: alterar o `authGuard` ou a rota `/cadastrar-negocio` — rejeitado:
  afetaria o link "cadastrar" do chatbot e o fluxo de quem já tem conta (FR-005).

## R-02 — Como apontar o botão para `/register`

- **Decision**: usar `toRouterLink(AppPaths.register)` no `HeroSection` (mesmo padrão já usado
  pelo link "registrar" do menu da landing em `landing-content.ts`).
- **Rationale**: `AppPaths` é a fonte única dos caminhos; reaproveita a rota `/register` existente
  com `guestGuard`, que já cobre o usuário logado (→ `/dashboard`, FR-003) sem código novo.
- **Alternatives considered**:
  - String literal `'/register'` no template — rejeitado (fora do padrão, duplica caminho).
  - Lógica condicional no componente (logado → `/dashboard/new`; senão → `/register`) — rejeitado
    pela spec (Assumptions: regra existente de `/register` é suficiente) e por YAGNI (Princípio VII).
  - Mudar `AppPaths.registerBusiness` para `register` — rejeitado: mudaria também o chatbot.

## R-03 — Nome da propriedade no componente

- **Decision**: renomear `registerBusinessLink` → `registerLink`.
- **Rationale**: nomes autoexplicativos (Princípio II); evita sugerir que o link ainda leva ao
  cadastro de negócio. Mudança restrita a `hero-section.ts` e `hero-section.html`.
- **Alternatives considered**: manter o nome — funciona, mas engana quem ler o código.

## R-04 — Cobertura de testes

- **Decision**: atualizar apenas o teste "should link the primary action to business registration"
  em `hero-section.spec.ts` (nome e `href` esperado `/register`), mantendo as asserções de
  `mat-flat-button` e ícone `add_business` (FR-004, FR-006).
- **Rationale**: o comportamento de `/register` com e sem sessão e o de `/cadastrar-negocio` já
  estão cobertos em `app.routes.spec.ts`; duplicar seria teste artificial (Princípio VI).
- **Alternatives considered**: teste de integração clicando no botão na landing — opcional;
  não necessário porque o `href` + os testes de rota cobrem os dois lados.
