# Plano recuperação de senha

## Decisões de design
- Mantenha as novas telas com design equivalente ao design das telas de login e registro.
- Não fuja das cores principais do sistema.


## Comunicação com o backend

### Backend enviar link para recuperar senha:

Request para API de Auth: POST api/v1/client/new-pass-recuvery-request
```json
{
  "email": "rodolfo0ti@gmail.com"
}
```
Response: 200 OK
```json
{
  "statusCode": 202,
  "success": true,
  "message": "Se o e-mail estiver cadastrado, enviaremos um link para redefinir a senha em instantes.",
  "data": null,
  "error": null
}
```
Response: 400 Bad Request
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
    "errors": {
      "email": [
        "Informe o e-mail."
      ]
    },
    "correlationId": "268fba5d-cf78-4d61-953f-edb055976182"
  }
}
```

- Link enviado no e-mail para redefinir a senha: (exemplo em dev)
http://localhost:4200/3bU2jIKliLp0F8XzmphBsA/pass-recuvery/xxPaN_ky_Eag9ugwv5zU_JXcbtvDSGX7lI_Rd_f3730
> Frontend deve guardar os hashes aleatórios do link para enviar ao backend na tela de redefinição de senha.


### Tela para confirmar nova senha

Request para enviar ao backend para trocar senha:
Request para API de Auth: PUT api/v1/client/xIjs_ubkS7RieMLUf_OTVA/pass-recuvery/tVM0kaDA9KOxUYi7CqAQgO1a471Gx0DU-RqSkLTN0pw
```json
{
  "newPassword": "NovaSenha123",
  "newPasswordConfirmation": "NovaSenha123"
}
```

> é usado os mesmos dados do link enviado no e-mail para redefinir a senha, que contém hashes aleatórios para validação do backend.
