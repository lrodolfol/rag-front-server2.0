# Plano update negócio

Endereço
PUT
http://{env-api-auth}/api/v1/{clientId}/business
```json
{
    "name": "pet_amigo",
    "descricao": "pet do shop e cuidados para petizinhos",
    "email": "atendimento@petamigo.com.br",
    "address": "avenida das acacias - 310",
    "telephone": "35 9 95678901",
    "detalhes": "O Pet Amigo oferece banho e tosa, produtos para cães e gatos, rações, brinquedos, acessórios e itens de higiene animal. Também realizamos agendamentos para cuidados estéticos e orientamos os clientes sobre os produtos disponíveis. Atendimento via WhatsApp."
}
```

Response 200
```json
{
  "statusCode": 200,
  "success": true,
  "message": "Negócio atualizado com sucesso.",
  "data": {
    "name": "pet_amigo",
    "description": "pet do shop e cuidados para petizinhos",
    "email": "atendimento@petamigo.com.br",
    "telephone": "35995678901",
    "address": "avenida das acacias - 310",
    "details": "O Pet Amigo oferece banho e tosa, produtos para cães e gatos, rações, brinquedos, acessórios e itens de higiene animal. Também realizamos agendamentos para cuidados estéticos e orientamos os clientes sobre os produtos disponíveis. Atendimento via WhatsApp.",
    "createdAt": "2026-11-28T12:30:30.707496+00:00",
    "updatedAt": "2026-11-28T12:38:58.5843176+00:00"
  },
  "error": null
}
```
Response 400
```json
{
  "statusCode": 400,
  "success": false,
  "message": "Um ou mais campos são inválidos.",
  "data": null,
  "error": {
    "title": "Um ou mais campos são inválidos.",
    "status": 400,
    "instance": "/api/v1/1/business",
    "errors": {
      "descricao": [
        "Informe a descrição do negócio."
      ]
    },
    "correlationId": "55743811-c68b-45b2-8db6-8f51011c5a69"
  }
}
```

A API está aberta em PUT `http://localhost:5170/api/v1/1/business` para testes locais
