# Quickstart: Validar o redirecionamento de cliente já logado

## Pré-requisitos

- Dependências instaladas (`npm install`) e backend de autenticação disponível para o login manual.
- Contratos: [contracts/routes.md](./contracts/routes.md); estados: [data-model.md](./data-model.md).

## Testes automatizados

```bash
npm test
```

Esperado: verdes, sem saída no console, incluindo `guest.guard.spec.ts` e os novos casos de
`app.routes.spec.ts` (sessão válida → `/dashboard`; sem sessão/expirada/malformada → página abre).

## Validação manual (`npm start`, http://localhost:4200)

1. **Sem sessão** (aba nova): abrir `/login` e `/register` → formulários exibidos (US2, SC-002).
2. Fazer login → chega a `/dashboard`.
3. Digitar `/login` na barra de endereço → termina em `/dashboard`, sem o formulário aparecer
   (US1-1, SC-001, SC-004). Repetir com `/register` (US1-2).
4. Na `/dashboard` após o redirect, clicar em "voltar" → não volta ao formulário de login/cadastro
   (US1-3, FR-006).
5. Clicar em "Sair" e abrir `/login` → página abre normalmente.
6. **Sessão expirada**: com sessão ativa, no DevTools editar `achalocal.auth-session` em
   *Session Storage* trocando `expiresAt` para uma data passada; abrir `/login` → página abre, chave
   removida e nenhum laço entre `/login` e `/dashboard` (US2-2, SC-003).
7. Abrir `/` e `/chatbot` logado e deslogado → comportamento inalterado (FR-007).
