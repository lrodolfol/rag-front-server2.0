# Research: Saudação com o primeiro nome do cliente (/dashboard)

Nenhum item da Technical Context ficou como NEEDS CLARIFICATION. As decisões abaixo registram as
escolhas de desenho e as alternativas descartadas.

## R-01 — Origem do nome

- **Decision**: ler `data.client.name` da resposta de `GET {API_BASE_URL}/{clientId}/business`, que a
  área do cliente já faz ao abrir (e de novo após uma exclusão, na verificação).
- **Rationale**: o backend (`rag-auth`, `BusinessDashboardResponse(ClientSummaryResponse Client,
  BusinessResponse? Business)`) já devolve o resumo do cliente com `Name`; o front já tipa esse
  objeto (`BusinessOwnerClientDto`), só não o lê. Atende FR-002 (nenhuma consulta nova) sem mudança
  no backend.
- **Alternatives considered**:
  - Incluir o nome na resposta do login e guardá-lo na `AuthSession` → exigiria mudar o backend e
    gravaria dado pessoal no `sessionStorage` (viola FR-009).
  - Ler o nome do JWT → o token não tem claim de nome (só `sub`, `client_id`, `jti`).
  - Endpoint próprio de perfil → requisição extra, viola FR-002.

## R-02 — Onde extrair o primeiro nome (sem mexer em `BusinessLoadResult`)

- **Decision**: criar um mapper puro da feature dashboard,
  `features/dashboard/services/client-greeting.mapper.ts`, com:
  - `toClientFirstName(response): string | null` — valida defensivamente `data.client.name`, divide
    por espaços em branco (`/\s+/`) após `trim()` e devolve a primeira palavra; `null` se o nome
    faltar, não for texto ou ficar vazio.
  - `toGreeting(firstName: string | null): string` — `"Olá, {firstName}!"` ou `"Olá!"`.
- **Rationale**: `toBusinessLoadResult`/`BusinessLoadResult` são compartilhados com
  `business-registration.store.ts`; acrescentar o nome lá afetaria outra feature que não precisa
  dele (Princípio VII). O dashboard já tem um mapper próprio no mesmo padrão
  (`business-deletion-result.mapper.ts`). Funções puras são fáceis de testar (Princípio VI).
- **Alternatives considered**:
  - Estender `BusinessLoadResult` com `clientFirstName` → acopla registro de negócio a um dado que
    ele não usa; muda os testes dele.
  - Calcular o primeiro nome no template/componente → lógica de negócio na apresentação (Princípio II).

## R-03 — Integração com o `DashboardStore`

- **Decision**: o store passa a mapear a resposta para um par interno
  `{ load: BusinessLoadResult; clientFirstName: string | null }` em `fetchBusiness` e expõe um novo
  signal somente leitura `clientFirstName`. Em erro (HTTP, timeout) o nome é `null`. `apply()`
  grava os dois signals juntos; `load()` limpa o nome junto com o negócio ao entrar em `loading`.
- **Rationale**: uma única requisição alimenta negócio e nome, então a saudação aparece no mesmo
  instante do conteúdo (SC-002). Como o store é provido pela página (`providers: [DashboardStore]`),
  o nome morre com ela — troca de conta nunca mostra o nome anterior e nada vai para storage
  (FR-009, edge case "outro cliente").
- **Alternatives considered**: segundo `pipe`/`share` da mesma resposta → mais complexo, sem ganho.

## R-04 — Quando exibir e qual texto

- **Decision**: a página calcula `greeting = computed(...)`:
  - `status` ∈ {`loaded`, `empty`} → `toGreeting(store.clientFirstName())`;
  - `loading` / `failed` → `null` (nada renderizado).
- **Rationale**: atende FR-003/FR-004/FR-005 com uma expressão simples no template (`@if`).
- **Alternatives considered**: placeholder/skeleton durante o carregamento → fora do escopo da spec.

## R-05 — Posição, layout e acessibilidade

- **Decision**: `<p class="greeting">` dentro de `.titles`, **acima** do `<h1>` "Meus negócios"
  (que continua sendo o título da página). Texto puro por interpolação (`{{ }}`, escapado pelo
  Angular — FR-006). Para a primeira palavra de até 150 caracteres: `overflow-wrap: anywhere` (quebra
  de linha em vez de reticências), o que mantém o texto inteiro visível e lido por leitores de tela
  sem atributo extra (FR-007/FR-008). Cor/tipografia via tokens existentes
  (`--app-color-*`), sem hexadecimais (Princípio V).
- **Rationale**: o `<h1>` permanece estável para navegação por leitor de tela; quebra de linha é
  mais simples e acessível que corte com `title`/`aria-label`.
- **Alternatives considered**:
  - Saudação dentro do `<h1>` ("Olá, Maria! Meus negócios") → muda o título da página e o
    `document.title`-like semântico.
  - `text-overflow: ellipsis` + `aria-label` com nome completo → duplicação e mais testes, sem ganho
    real (primeiro nome raramente é longo).
  - Exibir no `SiteHeader` → fora do escopo (spec, Assumptions).

## R-06 — Textos

- **Decision**: `GREETING_FALLBACK = 'Olá!'` e o prefixo/sufixo do formato ficam em
  `dashboard-content.ts`, junto dos demais textos da página (padrão existente).
