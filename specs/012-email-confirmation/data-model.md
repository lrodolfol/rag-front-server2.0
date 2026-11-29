# Data Model: Confirmação de E-mail do Cliente

**Feature**: `012-email-confirmation` | **Date**: 2026-11-28 | **Plan**: [plan.md](./plan.md)

Todos os tipos são `readonly` e não usam `any`. DTOs (formato da API) e modelos de apresentação
ficam separados, com mapper entre eles (Princípio III).

---

## 1. `ConfirmationLink` — dados do link (modelo)

`features/email-confirmation/models/confirmation-link.ts`

| Campo | Tipo | Regra |
|---|---|---|
| `clientIdentificationHash` | `string` | obrigatório; `^[A-Za-z0-9_-]+$`; valor aleatório por link |
| `keyHash` | `string` | obrigatório; `^[A-Za-z0-9_-]+$`; segredo que prova o recebimento do e-mail |

- Origem: `ActivatedRoute.snapshot.paramMap` (research R-01).
- `toConfirmationLink(paramMap): ConfirmationLink | null`: devolve `null` se qualquer campo faltar
  ou falhar no padrão (R-07).
- **Sigilo (FR-013)**: nunca exibido, registrado em log ou armazenado. Só existe em memória, no store da
  página, enquanto a visita durar (para o "tentar novamente").

## 2. DTO de resposta

`features/email-confirmation/models/email-confirmation-response-data.dto.ts`

```ts
export type EmailConfirmationStatusDto = 'confirmed' | 'alreadyConfirmed';

export interface EmailConfirmationResponseDataDto {
  readonly status: EmailConfirmationStatusDto | string;
}
```

Envelope: `ApiResponseDto<EmailConfirmationResponseDataDto>` (`core/api/api-response.dto.ts`, sem
alteração). Exemplos completos em [contracts/email-confirmation-api.md](./contracts/email-confirmation-api.md).

## 3. `EmailConfirmationResult` — resultado (modelo de apresentação)

`features/email-confirmation/models/email-confirmation-result.ts`

```ts
export type EmailConfirmationResult =
  | { readonly kind: 'confirmed'; readonly message: string }
  | { readonly kind: 'already-confirmed'; readonly message: string }
  | { readonly kind: 'invalid-link'; readonly message: string }
  | { readonly kind: 'unavailable'; readonly message: string };
```

`message` já vem resolvida (texto do serviço com `trim`, ou o texto padrão). A tabela de mapeamento
está em research R-04:

- `toEmailConfirmationResult(response: unknown)`: lê respostas 2xx.
- `errorToEmailConfirmationResult(error: unknown)`: lê `HttpErrorResponse`, `TimeoutError` e outros
  erros.

Textos padrão (`email-confirmation-content.ts`):

| Kind | Texto padrão |
|---|---|
| `confirmed` | "E-mail confirmado com sucesso! Você já pode entrar na sua conta." |
| `already-confirmed` | "Seu e-mail já foi confirmado. Você já pode entrar na sua conta." |
| `invalid-link` (recusa do serviço) | "Este link de confirmação é inválido ou expirou." |
| `invalid-link` (dados ausentes no link, sem chamada) | "Link de confirmação inválido. Verifique se você copiou o link completo do e-mail." |
| `unavailable` (sempre fixo) | "Não foi possível confirmar seu e-mail agora. Tente novamente em instantes." |

Mensagens nunca incluem `statusCode`, `error.title`, `instance` ou `correlationId`.

## 4. `EmailConfirmationStatus` — estado da página

`features/email-confirmation/models/email-confirmation-status.ts`

```ts
export type EmailConfirmationStatus =
  | 'confirming'
  | 'confirmed'
  | 'already-confirmed'
  | 'invalid-link'
  | 'unavailable';
```

### Transições

```text
            (link ausente/malformado)
  [início] ───────────────────────────────► invalid-link   (sem chamada; final)
     │
     │ (link válido) confirm()
     ▼
  confirming ──2xx confirmed──────────────► confirmed ──3 s ou botão──► /login (replaceUrl)
     │      ──2xx alreadyConfirmed────────► already-confirmed ──botão──► /login (replaceUrl)
     │      ──4xx / success:false─────────► invalid-link   (final; login ou início)
     │      ──0 / 5xx / 15 s / outro──────► unavailable
     │                                            │
     └───────────── confirm() ◄── "tentar novamente" (só em unavailable)
```

Regras:
- `confirm()` é ignorado em `confirming` (FR-011).
- Estado inicial `confirming` quando o link é válido. A chamada parte do construtor da página
  (FR-002).
- Só `confirmed` agenda o redirecionamento automático (FR-005). O timer é cancelado ao destruir a
  página.
- Nenhum estado é persistido. Cada visita (F5, reabrir o link) começa do zero.

## 5. `EmailConfirmationStore` — estado e regras

`features/email-confirmation/state/email-confirmation.store.ts`, `@Injectable()` provido pela
página.

| Membro | Tipo | Descrição |
|---|---|---|
| `status` | `Signal<EmailConfirmationStatus>` | estado atual |
| `message` | `Signal<string \| null>` | texto do resultado; `null` em `confirming` |
| `isConfirming` | `Signal<boolean>` (`computed`) | desabilita "tentar novamente" |
| `canRetry` | `Signal<boolean>` (`computed`) | `status === 'unavailable'` |
| `start(link: ConfirmationLink \| null)` | `void` | `null` → `invalid-link` com texto de link incompleto; senão guarda o link e chama `confirm()` |
| `confirm()` | `void` | guarda de duplicidade; `api.confirmEmail(link)` + `timeout(15_000)` + `takeUntilDestroyed` + `catchError` |
| `goToLogin()` | `void` | `navigateByUrl('/login', { replaceUrl: true })`; rejeição engolida |

Nenhum erro chega ao console: o store captura todos.
