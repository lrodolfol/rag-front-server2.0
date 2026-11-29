# Quickstart: Validar a Confirmação de E-mail

**Feature**: `012-email-confirmation` | Contratos: [API](./contracts/email-confirmation-api.md) ·
[Rota/UI](./contracts/email-confirmation-ui.md) | Estados: [data-model §4](./data-model.md)

## Pré-requisitos

- `npm install` executado; back-end de auth/cliente em `http://localhost:5170` (CORS liberado para a
  origem do front).
- Um cliente recém-cadastrado (feature 004) com o e-mail de confirmação recebido.

## Testes automatizados

```powershell
npm test -- --watch=false
```

Esperado: toda a suíte verde, incluindo os specs novos:

| Spec | Cobre |
|---|---|
| `email-confirmation-result.mapper.spec.ts` | todas as linhas da tabela de research R-04; mensagens padrão; nada técnico exposto |
| `confirmation-link.mapper.spec.ts` | link completo, sem `keyHash`, vazio, com espaço/caracteres inválidos |
| `auth-api.service.spec.ts` | GET, URL codificada, `PUBLIC_REQUEST = true` |
| `auth-token.interceptor.spec.ts` | requisição `PUBLIC_REQUEST` passa sem `Authorization` e sem redirecionar, com ou sem sessão; 401 nela não limpa a sessão |
| `email-confirmation.store.spec.ts` | transições; duplicidade bloqueada; timeout 15 s; timer de 3 s com `replaceUrl`; timer cancelado ao destruir |
| `email-confirmation-page.spec.ts` | cada estado renderizado; botões; ausência dos hashes no DOM; console limpo |
| `app.routes.spec.ts` | as duas rotas, sem guard; "voltar" após o redirecionamento não volta à confirmação |

## Validação manual

Subir o front na porta usada pelo link do back-end (research R-10):

```powershell
npm start -- --port 1010
```

| # | Cenário | Como | Esperado |
|---|---|---|---|
| 1 | Sucesso (US1) | abrir o link do e-mail, sem estar logado | spinner "Confirmando seu e-mail…" → mensagem do serviço → `/login` em ~3 s |
| 2 | Botão imediato | repetir 1 com novo cadastro e clicar "Ir para o login" antes de 3 s | `/login` na hora; nenhuma navegação extra depois |
| 3 | Histórico (FR-007) | após 1, usar "voltar" do navegador | volta à página anterior ao link, **sem** nova chamada na aba Network |
| 4 | Já confirmado | reabrir o mesmo link (ou F5 na tela de sucesso) | "Este e-mail já foi confirmado…" + "Ir para o login", sem redirecionamento automático |
| 5 | Link inválido | alterar um caractere do `keyHash` | mensagem 400 do serviço; sem "tentar novamente"; login e início disponíveis |
| 6 | Link cortado | abrir `/{hash}/confirmation-register` | "Link de confirmação inválido. Verifique…"; **nenhuma** requisição na Network |
| 7 | Indisponível | parar o back-end e abrir um link válido | texto fixo de indisponibilidade + "Tentar novamente"; religar o back-end e clicar → sucesso |
| 8 | Duplicidade | em 7, clicar várias vezes em "Tentar novamente" | uma requisição por vez (botão desabilitado) |
| 9 | Logado | logar, depois abrir um link válido | confirma; ao final cai em `/dashboard`; "voltar" não repete a confirmação |
| 10 | Sem token | em 1 e 9, inspecionar a requisição | sem cabeçalho `Authorization` |
| 11 | Sigilo | em todos | hashes ausentes do texto da página, do título da aba e do console |
| 12 | Mobile | DevTools 360 px | conteúdo legível, botões acessíveis, sem rolagem horizontal |
