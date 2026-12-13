# Contract: Ícone da aba

Interface exposta ao navegador. Atualiza o contrato da feature 014 (`specs/014-site-favicon/contracts/favicon-asset.md`).

## 1. Declaração no documento

`src/index.html` MUST conter exatamente uma declaração de ícone:

```html
<link rel="icon" type="image/x-icon" href="favicon.ico?v=3" />
```

- `href` relativo, resolvido por `<base href="/">` → `/favicon.ico?v=3` em qualquer rota.
- `v` incrementado de 2 para 3 (troca de ícone).

## 2. Recursos HTTP

| Requisição | Resposta esperada |
|---|---|
| `GET /favicon.ico` | `200`, corpo = ICO 16/32/48 descrito em [data-model.md](../data-model.md) |
| `GET /favicon.ico?v=3` | `200`, mesmo corpo |
| `GET /images/brand-logo.png` | `200`, `Content-Type: image/png`, PNG 96×96 |

- `Content-Type` do ícone: `image/x-icon` ou `image/vnd.microsoft.icon` (conforme `mime.types` do nginx).
- Nenhum dos recursos pode cair no fallback da SPA (corpo HTML do `index.html`).
- O ícone "TNN" anterior MUST NOT ser entregue em nenhum caminho.
