# Quickstart: validar a nova marca "recomenda eu!" (feature 020)

## Pré-requisitos

- Node e dependências instaladas (`npm ci`).
- Para os passos logados: rag-auth-api rodando em `localhost:5170` e uma conta confirmada.

## 1. Testes automatizados

```bash
npm test
```

Esperado: tudo verde, incluindo `brand.spec.ts`, `site-footer.spec.ts`, `app.routes.spec.ts` (10
títulos) e as specs de header, login, cadastro, WhatsApp e chatbot com os textos de
[contracts/brand-copy.md](./contracts/brand-copy.md).

## 2. Nenhuma ocorrência do nome antigo (FR-008, SC-002)

```bash
grep -rniE "acha ?local" src
```

Esperado: **só** `src/app/core/auth/auth-session.service.ts` (`achalocal.auth-session`) — a chave de
sessão fica de propósito (FR-009).

## 3. Build

```bash
npm run build
```

Esperado: build sem erros; `dist/.../index.html` com `<title>recomenda eu!</title>`.

## 4. Verificação manual (`npm start`)

| Passo | Ação | Esperado |
|---|---|---|
| 4.1 | Abrir `/` | Aba: "recomenda eu! — diretório local com IA"; cabeçalho: "recomenda eu!" |
| 4.2 | Rolar até o rodapé | "© 2026 recomenda eu! — um projeto da TI NOS NEGÓCIOS" |
| 4.3 | Clicar "TI NOS NEGÓCIOS" | `https://tinosnegocios.com.br` abre em nova aba; a original continua no site |
| 4.4 | DevTools, 360 px | Rodapé completo, sem rolagem horizontal |
| 4.5 | DevTools, 320 px | Cabeçalho (marca + "login" + menu) sem rolagem horizontal; se houver, aplicar a contingência de [research.md R-06](./research.md) |
| 4.6 | Seção "como funciona" | Simulação com "recomenda eu! · chatbot" |
| 4.7 | Inspecionar o link de WhatsApp | `aria-label`: "Abrir conversa no WhatsApp do recomenda eu! (35) 9174-3986" |
| 4.8 | `/chatbot`, enviar uma pergunta | Boas-vindas "👋 Olá! Eu sou o RecomendaEuBot"; indicador "RecomendaEuBot está digitando" |
| 4.9 | `/login`, `/register`, `/forgot-password` | Títulos de aba conforme contrato; subtítulos sem ponto depois do "!" |
| 4.10 | Logar e abrir `/dashboard`, `/dashboard/new`, `/dashboard/edit` | Títulos "… — recomenda eu!" |

## 5. Sessão preservada (FR-009, SC-004)

1. Na versão **anterior** (ex.: `git stash` ou build da `main`), fazer login.
2. Trocar para esta branch com o servidor de dev no mesmo endereço e recarregar `/dashboard`.
3. Esperado: continua logado (a chave `achalocal.auth-session` no `sessionStorage` é a mesma).
