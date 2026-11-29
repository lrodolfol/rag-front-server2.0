# Research: Confirmação de E-mail do Cliente

**Feature**: `012-email-confirmation` | **Date**: 2026-11-28 | **Plan**: [plan.md](./plan.md)

Fonte dos dados da API: `.mine/pagina-confirmacao-email/plan.md` (entrada do `/speckit-plan`) e
resposta "já confirmado" informada pelo cliente na sessão de planejamento de 2026-11-28.

---

## R-01 — Endereço da página e formato do link

- **Decision**: rota pública `:clientIdentificationHash/confirmation-register/:keyHash`
  (ex.: `/Uk3zq5g0UsLHl7rhilhDbw/confirmation-register/CH-TY4Xpckx0xu_7__zOzSt4y-uAcAPyxrx7-MUbu7s`),
  registrada em `AppPaths.emailConfirmation`. Uma segunda rota,
  `:clientIdentificationHash/confirmation-register` (link cortado sem o segredo), carrega a mesma
  página, que detecta a ausência do `keyHash` e mostra "link inválido" sem chamar a API (FR-003).
- **Rationale**: o formato do link é definido pelo back-end, que monta o endereço. Os dois segmentos
  dinâmicos ficam em parâmetros de rota (`ActivatedRoute.paramMap`), nunca em query string. O
  segmento literal `confirmation-register` impede conflito com as rotas existentes
  (`dashboard/new`, `dashboard/edit`). Um link cortado antes de `confirmation-register` não casa com
  nenhuma rota e cai no comportamento atual de rota desconhecida (fora do escopo).
- **Alternatives considered**: rota em português (`/confirmar-email?...`), rejeitada porque o
  back-end já gera o link; uma rota coringa `**` para links cortados, rejeitada porque muda o
  comportamento global do app (fora do escopo).

## R-02 — Contrato da API de confirmação

- **Decision**: `GET {API_BASE_URL}/client/{clientIdentificationHash}/confirmation-register/{keyHash}`
  (dev: `http://localhost:5170/api/v1/client/...`), sem corpo e sem `Authorization`. Envelope
  `ApiResponseDto<EmailConfirmationResponseDataDto>` já existente. Detalhes em
  [contracts/email-confirmation-api.md](./contracts/email-confirmation-api.md).
- **Rationale**: a entrada do plano define o caminho `api/v1/client/...`, que fica sob `API_BASE_URL`
  (`/api/v1`) e não sob `AUTH_API_URL` (`/api/v1/auth`). Os segmentos são enviados com
  `encodeURIComponent` para que um valor adulterado não altere o caminho.
- **Alternatives considered**: usar `AUTH_API_URL` + `../client`, rejeitado por ser frágil. Criar
  um token `CLIENT_API_URL`, rejeitado por YAGNI, já que `API_BASE_URL` cobre o caminho.

## R-03 — Interceptor de token na requisição pública (achado crítico)

- **Decision**: criar `PUBLIC_REQUEST` (`HttpContextToken<boolean>`, padrão `false`) em
  `core/auth/public-request.context.ts`. O `authTokenInterceptor` passa a ignorar requisições com
  `PUBLIC_REQUEST = true`. A chamada de confirmação liga essa marca.
- **Rationale**: o interceptor considera "em escopo" toda URL que começa com `API_BASE_URL + '/'` e
  não começa com `AUTH_API_URL + '/'`. A URL de confirmação satisfaz isso, então **sem a mudança**:
  1. o visitante sem sessão (caso normal) teria a requisição trocada por `EMPTY` e seria levado ao
     login sem confirmar nada;
  2. o cliente logado enviaria o token sem necessidade, e um 401 descartaria a sessão dele.
  Uma marca explícita por requisição é o mecanismo nativo do Angular, fica visível no ponto da
  chamada e não depende de padrões de URL.
- **Alternatives considered**: lista de exclusão por prefixo de URL no interceptor, rejeitada por
  ser acoplada ao formato do caminho e fácil de quebrar. `HttpBackend` direto no serviço,
  rejeitado porque pula todos os interceptors, inclusive os que vierem no futuro.

## R-04 — Distinção dos resultados

- **Decision**: o mapper converte resposta/erro em `EmailConfirmationResult` (data-model §2):

  | Entrada | Resultado |
  |---|---|
  | 2xx, `data.status === "alreadyConfirmed"` | `already-confirmed` |
  | 2xx, `success !== false` e qualquer outro `data.status` (incl. `"confirmed"`) | `confirmed` |
  | 2xx com `success === false` | `invalid-link` |
  | `HttpErrorResponse` com status 0 ou ≥ 500, `TimeoutError` (15 s) ou qualquer erro não-HTTP | `unavailable` |
  | `HttpErrorResponse` 4xx (400, 404, 410, 422, 401…) | `invalid-link` |

  Mensagem: `message` do envelope ou, se ausente, `error.detail`, com `trim`. Se nenhum dos dois
  for legível, usa o texto padrão da spec. Em `unavailable` o texto é sempre o fixo da spec.
- **Rationale**: segue a clarificação 2 da spec (servidor/rede/timeout → indisponível, com "tentar
  novamente"; qualquer outra recusa → link inválido). O valor `"alreadyConfirmed"` foi informado
  pelo cliente. Um `success: true` com status desconhecido continua sendo sucesso: o serviço
  aceitou a confirmação e tratar isso como falha induziria o cliente ao erro. Respostas 200 com
  corpo não-JSON chegam como `HttpErrorResponse` de status 200, que cai na linha "erro não-HTTP ou
  inesperado" → `unavailable`, e o cliente pode tentar de novo sem risco.
- **Alternatives considered**: exigir `data.status === "confirmed"` para sucesso, rejeitado porque
  um campo novo do back-end viraria falha visível. Repassar `error.title`/`correlationId`, rejeitado
  porque a regra do projeto (mapper do cadastro) é nunca exibir campos técnicos.

## R-05 — Redirecionamento ao login e histórico (FR-005..FR-007)

- **Decision**: no sucesso, o store agenda `timer(3000)` com `takeUntilDestroyed`. O botão
  "ir para o login" e o timer chamam `router.navigateByUrl('/login', { replaceUrl: true })`.
  "Já confirmado" **não** redireciona sozinho, só pelo botão (spec US2-3).
- **Rationale**: com `replaceUrl`, a página de confirmação sai do histórico e "voltar" não repete a
  chamada (FR-007). Cliente logado: o `guestGuard` (feature 011) redireciona `/login` →
  `/dashboard`. Pelo código do `@angular/router` 22.2.6 (`_router-chunk.mjs`, redirecionamento de
  guard), o redirecionamento herda `currentTransition.extras.replaceUrl`, então a substituição no
  histórico vale também nesse caso. Destruir a página (navegar pelo botão) cancela o timer, evitando
  navegação dupla.
- **Alternatives considered**: `setTimeout` no componente, rejeitado porque escapa ao `DestroyRef` e
  põe regra no componente. Navegar direto para `/dashboard` quando há sessão, rejeitado porque
  duplicaria a regra do `guestGuard`.

## R-06 — Prevenção de duplicidade (FR-011, SC-004)

- **Decision**: `confirm()` sai sem fazer nada se o status for `confirming`. O botão
  "tentar novamente" fica `disabled` enquanto `isConfirming()`. A chamada automática acontece uma
  vez no construtor da página (store provido pela página = uma instância por visita).
- **Rationale**: é o mesmo padrão de `RegistrationStore.submit` e `BusinessEditPage.load`. Recarregar
  (F5) cria uma nova visita e reenvia a chamada, como prevê a clarificação 1. Nada é guardado no
  navegador (FR-013).
- **Alternatives considered**: `exhaustMap` sobre um `Subject` de tentativas, rejeitado por
  complexidade desnecessária para um único gatilho.

## R-07 — Validação dos dados do link antes da chamada

- **Decision**: `toConfirmationLink(paramMap)` devolve `{ clientIdentificationHash, keyHash }` só se
  os dois existirem, sem espaços, e casarem com `^[A-Za-z0-9_-]+$` (base64url, formato dos
  exemplos). Caso contrário devolve `null`, a página mostra "link inválido" (texto da US2-1) e a API
  não é chamada.
- **Rationale**: atende FR-003 e evita requisições com lixo (ex.: link com `%20` ou caracteres
  colados do e-mail). Não substitui a validação do back-end.
- **Alternatives considered**: só checar presença, rejeitado porque deixa passar links corrompidos
  que gerariam uma chamada inútil. Validar tamanho exato, rejeitado porque o back-end pode mudar o
  tamanho.

## R-08 — Sigilo dos dados do link (FR-013, Princípio IV)

- **Decision**: os parâmetros nunca vão para template, título, `console`, mensagens ou storage, e
  vivem apenas no escopo da chamada. Os testes verificam que o texto renderizado não contém os
  valores e que o `console` fica limpo. `<title>` fixo: `Confirmar e-mail — AchaLocal`.
- **Rationale**: o segredo vem no **caminho** da URL por decisão do back-end. O front não pode
  removê-lo, mas também não o espalha. A página não carrega recursos de terceiros (ícones locais),
  então não há vazamento via `Referer` para fora da origem.
- **Alternatives considered**: reescrever a URL (`replaceState`) para esconder o segredo logo após
  ler, rejeitado porque quebraria o "recarregar = nova visita" da clarificação 1 e violaria a regra
  de não manipular o histórico fora do router.

## R-09 — Visual (entrada: "manter o design do sistema; não fugir das cores")

- **Decision**: a página reproduz o layout de `register-page`/`login-page`: `SiteHeader` com item
  "início", fundo `--app-color-surface` e bloco central de até 420 px. Os estados usam o mesmo
  padrão de `business-edit-page`: `mat-progress-spinner` para carregamento e bloco centralizado com
  `<p>` + botões Material (`mat-flat-button` para a ação principal, `mat-stroked-button`/link para a
  secundária). Ícones já registrados: `check` (sucesso), `mail` (já confirmado / falhas), `login`,
  `home`. Cores só por tokens existentes, sem nenhum token ou ícone novo.
- **Rationale**: Princípio V e a instrução de design da entrada do plano.
- **Alternatives considered**: `mat-card` com ilustração, rejeitado porque as telas de auth atuais
  não usam moldura de cartão (decisão R-10 da feature 004).

## R-10 — Porta do link em desenvolvimento

- **Decision**: o link de exemplo do back-end aponta para `http://localhost:1010`. A validação
  local usa `npm start -- --port 1010`, sem alterar `angular.json`.
- **Rationale**: a porta do link é configuração do back-end, e mudar a porta padrão do projeto está
  fora do escopo.
- **Alternatives considered**: fixar `port: 1010` em `angular.json`, rejeitado porque altera o fluxo
  de todos os desenvolvedores sem pedido explícito.

---

Nenhum `NEEDS CLARIFICATION` em aberto.
