# Contract: API de edição do negócio

Base: `API_BASE_URL` (`environment.apiBaseUrl`; dev `http://localhost:5170/api/v1`). Todas as
requisições passam pelo `authTokenInterceptor` (`Authorization: {tokenType} {accessToken}`; 401 →
sessão descartada + `/login`, sem emissão). `clientId` = `AuthSession.clientId`.
Timeout de 30 s por requisição (no store).

## 1. Pré-preenchimento — `GET {API_BASE_URL}/{clientId}/business`

Mesmo endpoint e envelope da feature 006 (`specs/006-client-dashboard/contracts/business-api.md`).
Lido por `toBusinessEditLoadResult` ([data-model.md §5](../data-model.md)):

| Resposta | Resultado | Tela |
|----------|-----------|------|
| 200, `data.business` com `name` legível | `found` | formulário pré-preenchido |
| 200, `data.business: null` | `not-found` | `/dashboard` (sem snackbar) |
| 404 | `not-found` | `/dashboard` (sem snackbar) |
| 200 com `success: false`, envelope/`data`/`name` inválido | `invalid` | erro de carregamento + "Tentar novamente" |
| rede, 5xx, outro status, timeout | `invalid` | idem |
| 401 | — (interceptor) | `/login` |

## 2. Atualização — `PUT {API_BASE_URL}/{clientId}/business`

Método do serviço:

```ts
updateClientBusiness(clientId: number, request: BusinessRequestDto):
  Observable<ApiResponseDto<BusinessResponseDataDto>>
```

### Request

`Content-Type: application/json`. Corpo completo (todas as chaves sempre presentes):

```json
{
  "name": "pet_amigo",
  "descricao": "pet do shop e cuidados para petizinhos",
  "email": "atendimento@petamigo.com.br",
  "address": "avenida das acacias - 310",
  "telephone": "35995678901",
  "detalhes": "O Pet Amigo oferece banho e tosa, ..."
}
```

- `descricao`, `email`, `telephone`: `string | null` (vazio → `null`).
- `telephone`: só dígitos (10 ou 11).
- Todos os textos com `trim`.

### Responses

| Status | Exemplo / corpo | Resultado no front |
|--------|-----------------|--------------------|
| 200 | `{ "statusCode": 200, "success": true, "message": "Negócio atualizado com sucesso.", "data": { "name", "description", "email", "telephone", "address", "details", "createdAt", "updatedAt" }, "error": null }` | sucesso → `/dashboard` (`replaceUrl`) + snackbar `success` "Negócio atualizado com sucesso." (texto do front; `message` do servidor não é exibido) |
| 2xx com `success: false` | — | `generic` |
| 400 | `{ "statusCode": 400, "success": false, "message": "Um ou mais campos são inválidos.", "error": { "errors": { "descricao": ["Informe a descrição do negócio."] }, "correlationId": "…" } }` | `invalid-data` (corpo não lido; nenhum campo destacado) |
| 422 | — | `invalid-data` |
| 404 | assumido como no DELETE: "Não há negócio cadastrado para este cliente." (**pendente de confirmação do backend**) | `not-found` → `/dashboard` + snackbar `warning` "Seu negócio não foi encontrado." |
| 401 | — | interceptor → `/login` |
| rede, 5xx, outros, timeout 30 s | — | `generic` |

O corpo de sucesso (`data`) não é usado: o dashboard recarrega o negócio ao abrir.

## 3. Requisitos de ambiente (backend)

- CORS a partir de `http://localhost:4200` liberando `PUT` com os cabeçalhos `Authorization` e
  `Content-Type` (preflight `OPTIONS`).
- Endpoint de testes locais: `PUT http://localhost:5170/api/v1/{clientId}/business`.
