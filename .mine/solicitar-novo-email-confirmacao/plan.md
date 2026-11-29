# Plano novo e-mail de confirmação 

POST api/v1/client/new-confirmation-register
```json
{
  "Email": "rodolfo0ti@gmail.com"
}
```

- A aplicação já possui o e-mail do cliente

Response de sucesso:
```json
{
  "statusCode": 202,
  "success": true,
  "message": "Se o e-mail estiver cadastrado e aguardando confirmação, enviaremos um novo link em instantes.",
  "data": null,
  "error": null
}
```

Response com falha:
```json
{
  "statusCode": 400,
  "success": false,
  "message": "Um ou mais campos são inválidos.",
  "data": null,
  "error": {
    "title": "Um ou mais campos são inválidos.",
    "status": 400,
    "instance": "/api/v1/client/new-confirmation-register",
    "errors": {
      "email": [
        "Informe o e-mail."
      ]
    },
    "correlationId": "0e54cc85-4e9b-477e-aef2-1adf0b9ed348"
  }
}
```


