# Plano confirmação de e-mail


- Link que o back-end criará para o usuário clicar:
  [httt....](http://localhost:1010/Uk3zq5g0UsLHl7rhilhDbw/confirmation-register/CH-TY4Xpckx0xu_7__zOzSt4y-uAcAPyxrx7-MUbu7s)
- Requisição que deverá ser feita para API back-end:
GET 
api/v1/client/Uk3zq5g0UsLHl7rhilhDbw/confirmation-register/CH-TY4Xpckx0xu_7__zOzSt4y-uAcAPyxrx7-MUbu7s

| nome | o que é |
| --- | --- |
| tDORR48kujdqksRsbBzB0w | clientIdentificationHash. valor aleatorio gerado a cada link |
| confirmation-register | segmento fixo |
| _5w6bmltntJvmsJjsolocTOgj5FMgVdj_A2URFTSr8Q | segredo que prova que quem chamou recebeu o e-mail |

Exemplo de sucesso:
```json
{
  "statusCode": 200,
  "success": true,
  "message": "E-mail confirmado com sucesso. Sua conta está ativa e você já pode fazer login.",
  "data": { "status": "confirmed" },
  "error": null
}
```

Exemplo de falha com link inválido:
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


## Decisoes de design
- Mantenha o design equivalente o padrão atual do sistema. 
- Não fuja das cores padrões da aplicação

