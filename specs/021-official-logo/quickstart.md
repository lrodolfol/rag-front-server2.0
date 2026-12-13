# Quickstart: validar o logo oficial

## Pré-requisitos

- Node + dependências instaladas (`npm ci`).
- Assets gerados: `public/images/brand-logo.png` e `public/favicon.ico` (ver [research.md](research.md) R3).

## 1. Assets

```powershell
# Tamanhos (SC-005: logo ≤ 30 KB; favicon ≤ 15 KB)
Get-Item public/images/brand-logo.png, public/favicon.ico | Select-Object Name, Length
```

Conferir o cabeçalho do ICO: os 6 primeiros bytes são `00 00 01 00 03 00` e as entradas declaram 16, 32 e 48 px
([data-model.md](data-model.md)).

## 2. Testes automatizados

```powershell
npm test
```

Esperado: specs do `SiteHeader` passam, cobrindo o contrato [header-brand.md](contracts/header-brand.md)
(logo decorativo nos layouts largo e compacto, sem `storefront` na marca) e o spec de `brand.ts`.

## 3. Validação manual (dev)

```powershell
npm start   # http://localhost:4200
```

| Passo | Esperado |
|---|---|
| Abrir `/` em desktop | Logo (pino + pontos) à esquerda de "recomenda eu!", nítido, sem distorção (US1-1, US1-2) |
| DevTools → modo responsivo 360 px e 768 px | Logo inteiro e alinhado ao nome (US1-2) |
| Clicar na marca | Vai/rola para o topo (US1-3) |
| Navegar por `/chatbot`, `/login`, `/register`, `/dashboard` | Mesmo logo no cabeçalho (US1-5, FR-002) |
| Leitor de tela (NVDA/Narrador) no link da marca | Anuncia só "recomenda eu!, link" (US1-4) |
| Aba do navegador | Logo novo; nenhum "TNN" (US2-1) |
| `http://localhost:4200/favicon.ico` e `/images/brand-logo.png` | Arquivos entregues, não o HTML da SPA (US2-3) |
| Bloquear `images/brand-logo.png` (DevTools → Network request blocking) e recarregar | Nome continua visível e clicável; cabeçalho não salta |

## 4. Produção / cache

- Após o deploy, abrir o site num navegador que já tinha o "TNN" e recarregar: o ícone novo aparece (US2-2).
- Conferir nos 4 navegadores (Chrome, Edge, Firefox, Safari) — SC-003.
- Adicionar aos favoritos e conferir o ícone (US2-4).
