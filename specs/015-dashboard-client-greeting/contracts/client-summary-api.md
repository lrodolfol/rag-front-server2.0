# Contract: resumo do cliente na consulta da área do cliente (consumo)

**Consumidor**: `DashboardStore` via `BusinessApiService.getClientBusiness(clientId)` (sem mudança no
serviço). Nenhum endpoint novo; nenhuma mudança no backend.

## Requisição (inalterada)

```http
GET {API_BASE_URL}/{clientId}/business
Authorization: Bearer <accessToken>        ← authTokenInterceptor
```

## Resposta 200 relevante

```json
{
  "statusCode": 200,
  "success": true,
  "message": "…",
  "data": {
    "client": {
      "id": 42,
      "name": "Maria Silva",
      "email": "…",
      "emailConfirmed": true,
      "createdAt": "2026-11-01T14:32:10+00:00",
      "updatedAt": "2026-11-20T09:15:44+00:00"
    },
    "business": null
  },
  "error": null
}
```

Origem no backend: `rag-auth` → `BusinessDashboardResponse(ClientSummaryResponse Client,
BusinessResponse? Business)`.

## Mapeamento adicional (`client-greeting.mapper.ts`)

| Entrada | `clientFirstName` |
|---------|-------------------|
| `success !== false`, `data.client.name` texto com conteúdo | primeira palavra após `trim` |
| `success: false`, `data`/`client` não-objeto, `name` ausente/vazio/não-texto | `null` |
| Erro (HTTP, timeout, 401 tratado pelo interceptor) | `null` |

O mapeamento de `business` (`toBusinessLoadResult`) não muda. Um nome inválido **não** torna a
resposta inválida: a página continua `loaded`/`empty` e mostra "Olá!".
