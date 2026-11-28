# Research: Redirecionar Cliente Já Logado (/login e /register)

Nenhum item do Technical Context ficou como NEEDS CLARIFICATION. As decisões abaixo registram as
escolhas que a spec deixou ao plano.

## R-01 — Onde fazer a verificação

- **Decision**: um `CanActivateFn` novo, `guestGuard` (`src/app/core/auth/guest.guard.ts`), aplicado
  via `canActivate` às rotas `AppPaths.login` e `AppPaths.register` em `app.routes.ts`.
- **Rationale**: Princípio IV ("Guards MUST ser usados para controlar acesso a rotas"). O guard roda
  antes do `loadComponent`, então o formulário nunca é criado nem o chunk da página baixado
  (FR-003, SC-001). É o mesmo mecanismo do `authGuard`, mantendo o padrão do projeto.
- **Alternatives considered**:
  - Verificar no construtor/`ngOnInit` das páginas `LoginPage`/`RegisterPage` — rejeitado: regra de
    acesso dentro de componente (Princípio II), a página chegaria a ser criada (risco de "piscar" o
    formulário, SC-004) e a lógica ficaria duplicada.
  - Parametrizar o `authGuard` existente (ex.: fábrica `sessionGuard({ requireSession })`) —
    rejeitado: abstração genérica para dois usos opostos e simples (Princípio VII); dois guards de
    uma linha são mais legíveis.

## R-02 — Critério de "sessão ativa" (FR-005, SC-003)

- **Decision**: `inject(AuthSessionService).read() !== null`, exatamente a mesma expressão do
  `authGuard`.
- **Rationale**: `read()` já descarta sessão expirada, malformada ou incompleta (e a apaga do
  `sessionStorage`). Com o mesmo critério nos dois guards, os estados são complementares: com sessão
  `/login` → `/dashboard` (permitido); sem sessão `/dashboard` → `/login` (permitido). Não existe
  estado em que os dois redirecionem, logo não há laço. Os fluxos que mandam a `/login` por 401
  (`AuthRedirectService.redirectToLogin`) e "Sair" (`signOut`) chamam `clear()` antes de navegar,
  então chegam a `/login` sem sessão e a página abre.
- **Alternatives considered**: consultar o serviço de autenticação — rejeitado pela spec (sem
  consulta ao servidor, sem estado de carregamento).

## R-03 — Histórico (FR-006)

- **Decision**: o guard retorna um `UrlTree` simples (`router.createUrlTree(['/dashboard'])`), como o
  `authGuard` — **sem** `replaceUrl`.
- **Rationale** (revisado na implementação): com `urlUpdateStrategy: 'deferred'` (padrão), a URL só
  é gravada no histórico quando a navegação é concluída; como o guard rejeita `/login`/`/register`,
  essas URLs nunca entram no histórico. O redirect herda o modo da navegação original: vindo de um
  link, empilha `/dashboard` (voltar → página anterior); digitando na barra de endereço, a navegação
  inicial do Angular já usa `replaceUrl`. Testado em `app.routes.spec.ts` (FR-006).
- **Alternatives considered**: `RedirectCommand(..., { replaceUrl: true })` (decisão original) —
  rejeitado após teste: como `/login` não está no histórico, `replaceUrl` substitui a entrada da
  página **anterior** (ex.: `/chatbot`), e "voltar" pulava essa página. `router.navigate` + `false`
  no guard — rejeitado: efeito colateral no guard.

## R-04 — Destino e rotas afetadas

- **Decision**: destino fixo `toRouterLink(AppPaths.dashboard)`; guard só em `login` e `register`.
  `/registrar` da descrição = `/register` existente (spec, Assumptions). Nenhum endereço novo.
- **Rationale**: FR-007 — início, chatbot e demais rotas públicas não mudam; spec sem retorno à
  página de origem.

## R-05 — Testes

- **Decision**: `guest.guard.spec.ts` com `RouterTestingHarness` espelhando `auth.guard.spec.ts`
  (sem sessão / expirada / malformada → abre a página; válida → `/dashboard` sem criar a página;
  console limpo). Em `app.routes.spec.ts`: `/login` e `/register` com sessão → `/dashboard`;
  sem sessão → páginas atuais (testes existentes continuam válidos); fluxo de "voltar" após o
  redirect; ausência de laço com sessão expirada.
- **Rationale**: Princípio VI — regra de acesso tem teste unitário; fluxo crítico (login ↔ dashboard)
  coberto em integração de rotas.
