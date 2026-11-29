# Contract: API de Confirmação de E-mail

**Consumidor**: `AuthApiService.confirmEmail(link)` (`core/auth/auth-api.service.ts`)

## Requisição

```http
GET {API_BASE_URL}/client/{clientIdentificationHash}/confirmation-register/{keyHash}
Accept: application/json
```

| Parte | Valor |
|---|---|
| `API_BASE_URL` | token existente; dev `http://localhost:5170/api/v1`, prod `/api/v1` |
| `clientIdentificationHash` | 1º segmento do link (aleatório por link), com `encodeURIComponent` |
| `confirmation-register` | segmento fixo |
| `keyHash` | 3º segmento do link (segredo), com `encodeURIComponent` |
| Corpo | nenhum |
| `Authorization` | **nunca**: `HttpContext` com `PUBLIC_REQUEST = true` (research R-03) |
| Timeout no cliente | 15 s (`timeout` do RxJS no store) |

## Respostas

### 200 — confirmado

```json
{
  "statusCode": 200,
  "success": true,
  "message": "E-mail confirmado com sucesso. Sua conta está ativa e você já pode fazer login.",
  "data": { "status": "confirmed" },
  "error": null
}
```
→ `{ kind: 'confirmed', message }`: tela de sucesso + redirecionamento em 3 s.

### 200 — já confirmado

```json
{
  "statusCode": 200,
  "success": true,
  "message": "Este e-mail já foi confirmado. Você já pode fazer login.",
  "data": { "status": "alreadyConfirmed" },
  "error": null
}
```
→ `{ kind: 'already-confirmed', message }`: botão "ir para o login", sem redirecionamento automático.

### 400 — link inválido

```json
{
  "statusCode": 400,
  "success": false,
  "message": "Link de confirmação inválido. Use o link do e-mail de confirmação mais recente.",
  "data": null,
  "error": {
    "title": "Requisição inválida",
    "status": 400,
    "detail": "Link de confirmação inválido. Use o link do e-mail de confirmação mais recente.",
    "instance": "/api/v1/client/{clientIdentificationHash}/confirmation-register/{keyHash}",
    "correlationId": "814d54ac-da2b-4af1-94fc-4cc02b6da59d"
  }
}
```
→ `{ kind: 'invalid-link', message }`: sem "tentar novamente". `instance` e `correlationId` nunca
são exibidos nem registrados.

### Demais casos (research R-04)

| Situação | Resultado | Mensagem |
|---|---|---|
| 2xx, `success: true`, `data.status` desconhecido ou ausente | `confirmed` | `message` ou padrão |
| 2xx, `success: false` | `invalid-link` | `message` / `error.detail` ou padrão |
| Qualquer outro 4xx (404, 410, 422, 401…) | `invalid-link` | `message` / `error.detail` ou padrão |
| 5xx, status 0 (rede/CORS), timeout 15 s, erro não-HTTP, corpo não-JSON | `unavailable` | texto fixo |

Corpo de erro como string JSON também é aceito (`parseApiResponseBody`, já existente).

## Testes de contrato (`auth-api.service.spec.ts`, `HttpTestingController`)

- método `GET`, URL exata com os segmentos codificados, sem corpo;
- `request.context.get(PUBLIC_REQUEST) === true`;
- resposta repassada sem tratamento (erros propagados ao store).
