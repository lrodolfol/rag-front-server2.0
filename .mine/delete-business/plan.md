# Plano delete negócio

Endereço
DEL 
http://{env-api-auth}/api/v1/{clientId}/business


Response 200
```json
{
  "statusCode": 200,
  "success": true,
  "message": "Negócio removido com sucesso.",
  "data": null,
  "error": null
}
```
Response 404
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
