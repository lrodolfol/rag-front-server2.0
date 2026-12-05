# Contract: Ícone do site

Interface exposta ao navegador. Não há API nova.

## 1. Declaração no documento

Todas as páginas são servidas pelo mesmo `src/index.html`; seu `<head>` MUST conter exatamente uma declaração de ícone:

```html
<link rel="icon" type="image/x-icon" href="favicon.ico?v=2" />
```

- `href` relativo, resolvido por `<base href="/">` → `/favicon.ico?v=2` em qualquer rota.
- Ao trocar o ícone no futuro, incrementar `v` (ex.: `?v=3`).

## 2. Recurso HTTP

| Requisição | Resposta esperada |
|---|---|
| `GET /favicon.ico` | `200`, corpo = asset descrito em [data-model.md](../data-model.md) (740 bytes) |
| `GET /favicon.ico?v=2` | `200`, mesmo corpo |

- `Content-Type`: `image/x-icon` (ou `image/vnd.microsoft.icon`, conforme `mime.types` do nginx).
- **Não** pode cair no fallback da SPA (corpo HTML do `index.html`).
