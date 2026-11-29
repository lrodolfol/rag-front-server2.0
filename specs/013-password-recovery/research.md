# Research: Recuperação de Senha do Cliente

**Feature**: `013-password-recovery` | **Date**: 2026-11-29 | **Plan**: [plan.md](./plan.md)

Fontes: `.mine/recuperacao-de-senha/plan.md`, código atual e features 004, 005, 011 e 012.

## R-01 — Rotas

- **Decision**:

  | Rota | Papel | Guard |
  |---|---|---|
  | `forgot-password` | pedir o link | `guestGuard` |
  | `:clientIdentificationHash/pass-recuvery/:keyHash` | link do e-mail | `passwordResetLinkGuard` |
  | `:clientIdentificationHash/pass-recuvery` | link cortado | `passwordResetLinkGuard` |
  | `reset-password` | tela de nova senha | nenhum |

- **Rationale**: o formato do link é do back-end, inclusive a grafia `recuvery`, que deve ser
  mantida. As rotas próprias seguem o inglês de `login`/`register`. A spec pede que o cliente
  logado seja desviado da tela de pedido, mas não do link de redefinição.
- **Alternatives considered**: rotas em português, rejeitado por destoar das existentes.

## R-02 — Endereços da API

- **Decision**: `POST {API_BASE_URL}/client/new-pass-recuvery-request` e
  `PUT {API_BASE_URL}/client/{clientIdentificationHash}/pass-recuvery/{keyHash}`.
- **Rationale**: o texto de entrada citava `POST /api/v1/recuperar-senha`, mas o `instance` do
  exemplo 400 apontava outro caminho. O cliente confirmou em 2026-11-29 que o correto é
  `/client/new-pass-recuvery-request`.
- **Alternatives considered**: `/recuperar-senha` e `/auth/recuperar-senha`, descartados pelo cliente.

## R-03 — Retirar os dados do link do endereço (FR-008)

- **Decision**: `passwordResetLinkGuard` lê os parâmetros, grava o resultado (`SecretLink` ou
  `null`) em `PasswordResetLinkHolder` (memória, `providedIn: 'root'`) e devolve a `UrlTree` de
  `/reset-password`. A página chama `take()`, que devolve e apaga o valor, e o entrega ao store.
- **Rationale**: usa só o router. Na navegação inicial o router já substitui a entrada do
  histórico, e o redirecionamento de guard herda esse `replaceUrl` (verificado na feature 012,
  research R-05); em navegação interna a atualização adiada nem chega a gravar o endereço do link.
  Ao recarregar `/reset-password` o holder está vazio e aparece "link inválido". O teste de rotas
  deve confirmar que o endereço final e o histórico não contêm os dados.
- **Alternatives considered**: `Location.replaceState` no componente, rejeitado porque deixa o
  router fora de sincronia e mexe no histórico por fora dele. Passar os dados em `history.state`,
  rejeitado porque o navegador persiste esse estado (FR-016).

## R-04 — Interceptor

- **Decision**: as duas chamadas ligam `PUBLIC_REQUEST` (já existe, feature 012). O interceptor não
  muda.
- **Rationale**: ambas ficam sob `API_BASE_URL` e fora de `AUTH_API_URL`. Sem a marca, o visitante
  sem sessão teria a requisição trocada por `EMPTY` e seria mandado ao login; o cliente logado
  enviaria o token e um 401 apagaria a sessão, contrariando FR-012.

## R-05 — Classificação das respostas

- **Decision**: ver tabelas em [contracts/password-recovery-api.md](./contracts/password-recovery-api.md).
  O sucesso é qualquer 2xx com `success !== false`; o `statusCode` do corpo é ignorado (o exemplo
  traz HTTP 200 com `statusCode: 202`). Excesso de tentativas é o HTTP 429.
- **Rationale**: o cliente forneceu os exemplos do `PUT` em 2026-11-29. O HTTP 400 serve a dois
  casos, distinguidos por `error.errors`: com `newPassword`/`newPasswordConfirmation` é erro de
  campo; sem eles é link inválido. O 410 é link expirado e, como qualquer outro 4xx (exceto 429),
  cai em link recusado, com a mensagem do serviço. A outra exceção é o 408 (tempo esgotado), tratado
  como indisponibilidade para não descartar o link. 429 e 5xx usam o mesmo envelope.
- **Alternatives considered**: um estado próprio para o 410, rejeitado porque a mensagem do serviço
  já explica a expiração e a próxima ação é a mesma.

## R-06 — Sessão e redirecionamento após a troca (FR-012)

- **Decision**: no sucesso o store chama `AuthSessionService.clear()` imediatamente e agenda
  `timer(3000)`; o timer e o botão navegam para `/login` com `replaceUrl`.
- **Rationale**: sem sessão, o `guestGuard` deixa o login aparecer. `AuthRedirectService` não serve
  porque navega na hora, sem mostrar o sucesso. Falhas não tocam na sessão.
- **Alcance**: a sessão fica em `sessionStorage`, que é por aba. `clear()` encerra só a sessão da
  aba em que a senha foi redefinida.
- **Alternatives considered**: propagar o encerramento entre abas (`BroadcastChannel`), rejeitado
  por ampliar o escopo.

## R-07 — Regras de senha compartilhadas

- **Decision**: mover `passwordStrengthValidator`, os limites (8 e 64) e os textos das regras para
  `core/forms/`.
- **Rationale**: cadastro e redefinição passam a usar as mesmas regras (FR-010), então o
  compartilhamento é real.
- **Alternatives considered**: importar de `features/register`, rejeitado por acoplar features.

## R-08 — Dados do link compartilhados

- **Decision**: `ConfirmationLink` e `toConfirmationLink` viram `SecretLink` e `toSecretLink` em
  `core/routing/`, com o mesmo padrão `^[A-Za-z0-9_-]+$`.
- **Rationale**: mesmos parâmetros e mesma validação nas duas features.
- **Alternatives considered**: copiar o mapper, rejeitado por duplicar uma regra de segurança.

## R-09 — "As senhas não são iguais"

- **Decision**: validador no `FormGroup` e um `ErrorStateMatcher` no campo de confirmação, para o
  `mat-error` refletir o erro do grupo.
- **Rationale**: reage a mudanças em qualquer um dos dois campos sem `subscribe` no componente.
- **Alternatives considered**: validador no campo de confirmação com `updateValueAndValidity`
  disparado pelo outro campo, rejeitado por exigir sincronização manual.

## R-10 — Visual

- **Decision**: mesmo layout de login e cadastro (`SiteHeader` com "início", bloco de até 420 px,
  cabeçalho com ícone, campos `outline`). Estados de resultado como em `email-confirmation-page`.
  Ícones já registrados; cores só por tokens. Estilos dos formulários novos em
  `styles/_auth-form.scss`; login e cadastro não são reescritos.

---

Nenhum `NEEDS CLARIFICATION` em aberto.
