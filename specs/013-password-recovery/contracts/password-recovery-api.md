# Contract: API de Recuperação de Senha

**Consumidor**: `AuthApiService` (`core/auth/auth-api.service.ts`)

Comum às duas chamadas: base `API_BASE_URL` (dev `http://localhost:5170/api/v1`, prod `/api/v1`),
`HttpContext` com `PUBLIC_REQUEST = true` (sem `Authorization`), timeout de 15 s no store, envelope
`ApiResponseDto<null>`. `instance` e `correlationId` nunca são exibidos nem registrados.

## 1. `requestPasswordRecovery(request)`

```http
POST {API_BASE_URL}/client/new-pass-recuvery-request

{ "email": "cliente@exemplo.com" }
```

Aceite (HTTP 200; o `statusCode` do corpo vem 202 e é ignorado):

```json
{
  "statusCode": 202,
  "success": true,
  "message": "Se o e-mail estiver cadastrado, enviaremos um link para redefinir a senha em instantes.",
  "data": null,
  "error": null
}
```

Validação (HTTP 400):

```json
{
  "statusCode": 400,
  "success": false,
  "message": "Um ou mais campos são inválidos.",
  "data": null,
  "error": {
    "title": "Um ou mais campos são inválidos.",
    "status": 400,
    "instance": "/api/v1/client/new-pass-recuvery-request",
    "errors": { "email": ["Informe o e-mail."] },
    "correlationId": "268fba5d-cf78-4d61-953f-edb055976182"
  }
}
```

| Entrada | Resultado |
|---|---|
| 2xx, `success !== false` | `sent`, com `message` ou o texto padrão |
| 400 com `error.errors.email` (chave sem diferenciar maiúsculas) | erro no campo (1ª mensagem) |
| 429 | "Muitas tentativas. Aguarde alguns minutos e tente novamente." |
| Outro 4xx (exceto 408), ou 2xx com `success: false` | aviso com `message` / `error.detail`, senão indisponibilidade |
| 408, 5xx, status 0, timeout, erro não-HTTP | indisponibilidade |

## 2. `resetPassword(link, request)`

```http
PUT {API_BASE_URL}/client/{clientIdentificationHash}/pass-recuvery/{keyHash}

{ "newPassword": "NovaSenha123", "newPasswordConfirmation": "NovaSenha123" }
```

Os dois segmentos são os do link do e-mail, com `encodeURIComponent`.

Respostas informadas pelo cliente em 2026-11-29.

Sucesso (HTTP 200):

```json
{
  "statusCode": 200,
  "success": true,
  "message": "Senha alterada com sucesso. Você já pode fazer login com a nova senha.",
  "data": null,
  "error": null
}
```

Senha recusada (HTTP 400 **com** `error.errors`):

```json
{
  "statusCode": 400,
  "success": false,
  "message": "Um ou mais campos são inválidos.",
  "data": null,
  "error": {
    "title": "Um ou mais campos são inválidos.",
    "status": 400,
    "instance": "/api/v1/client/{selector}/pass-recuvery/{validator}",
    "errors": {
      "newPassword": ["A senha deve ter no mínimo 8 caracteres, com ao menos uma letra e um número."],
      "newPasswordConfirmation": ["A confirmação da senha deve ser igual à nova senha."]
    },
    "correlationId": "<id da requisição>"
  }
}
```

Link inválido (HTTP 400 **sem** `error.errors`):

```json
{
  "statusCode": 400,
  "success": false,
  "message": "Link de redefinição de senha inválido. Use o link do e-mail de recuperação mais recente.",
  "data": null,
  "error": {
    "title": "Requisição inválida",
    "status": 400,
    "detail": "Link de redefinição de senha inválido. Use o link do e-mail de recuperação mais recente.",
    "instance": "/api/v1/client/{selector}/pass-recuvery/{validator}",
    "correlationId": "<id da requisição>"
  }
}
```

Link expirado (HTTP 410):

```json
{
  "statusCode": 410,
  "success": false,
  "message": "O link de redefinição de senha expirou. Solicite uma nova recuperação de senha.",
  "data": null,
  "error": {
    "title": "Link expirado",
    "status": 410,
    "detail": "O link de redefinição de senha expirou. Solicite uma nova recuperação de senha.",
    "instance": "/api/v1/client/{selector}/pass-recuvery/{validator}",
    "correlationId": "<id da requisição>"
  }
}
```

429 e 5xx seguem o mesmo envelope; a tela usa os textos fixos da spec (FR-015, FR-018).

| Entrada | Resultado |
|---|---|
| 2xx, `success !== false` | `succeeded`, com `message` ou o texto padrão |
| 400 com `error.errors.newPassword` ou `.newPasswordConfirmation` | `invalid-fields` |
| 429 | `rate-limited` |
| Outro 4xx (exceto 408), ou 2xx com `success: false` | `link-rejected`, com `message` / `error.detail` ou o texto padrão |
| 408, 5xx, status 0, timeout, erro não-HTTP | `unavailable` |

Corpo de erro como string JSON também é aceito (`parseApiResponseBody`).

## Testes de contrato

Método, URL exata, corpo, `PUBLIC_REQUEST === true` e erro repassado sem tratamento.
