# Contract: API de exclusão do negócio

Fonte: `.mine/delete-business/plan.md` (input do usuário).

## DELETE `{API_BASE_URL}/{clientId}/business`

- Dev: `http://localhost:5170/api/v1/{clientId}/business`; prod: `/api/v1/{clientId}/business`.
- `{clientId}`: `AuthSession.clientId` da sessão atual.
- Cabeçalhos: `Authorization: {tokenType} {accessToken}` (incluído pelo `authTokenInterceptor`).
- Corpo: nenhum.
- Método: `BusinessApiService.deleteClientBusiness(clientId: number): Observable<ApiResponseDto<null>>`.

### 200 — removido

```json
{
  "statusCode": 200,
  "success": true,
  "message": "Negócio removido com sucesso.",
  "data": null,
  "error": null
}
```

### 404 — não há negócio para o cliente

```json
{
  "statusCode": 404,
  "success": false,
  "message": "Não há negócio cadastrado para este cliente.",
  "data": null,
  "error": {
    "title": "Recurso não encontrado",
    "status": 404,
    "detail": "Não há negócio cadastrado para este cliente.",
    "instance": "/api/v1/1/business",
    "correlationId": "2ca7afb8-50c1-4bd4-a9f3-41bc3c23fbb6"
  }
}
```

### Mapeamento → `BusinessDeletionResult`

| Resposta | Resultado | Observação |
|----------|-----------|------------|
| 2xx, `success !== false` | `deleted` | |
| 2xx, `success === false` ou corpo não-objeto | `failed` | defensivo |
| 404 | `deleted` | FR-009 (já excluído em outra aba/dispositivo) |
| 401 | — | interceptor: `redirectToLogin()` + `EMPTY` |
| demais status, erro de rede, CORS, `TimeoutError` (30 s) | `failed` | FR-010 |

Nenhum texto do servidor (`message`, `detail`, `correlationId`) é exibido ao cliente.

## GET `{API_BASE_URL}/{clientId}/business` (verificação — existente, feature 006)

Mesmo contrato de `specs/006-client-dashboard/contracts/business-api.md`, mapeado por
`toBusinessLoadResult` / `errorToBusinessLoadResult`:

| `BusinessLoadResult` | Interpretação após a exclusão |
|----------------------|-------------------------------|
| `not-found` (`data.business: null` ou 404) | exclusão confirmada |
| `found` | negócio ainda existe → falha na remoção |
| `invalid` (erro, timeout 30 s, dados inválidos) | falha na consulta → estado de erro da página |

## Requisitos do backend (ambiente)

- CORS: o preflight de `DELETE` com cabeçalho `Authorization` a partir de `http://localhost:4200`
  deve ser aceito (`Access-Control-Allow-Methods` incluindo `DELETE`).
