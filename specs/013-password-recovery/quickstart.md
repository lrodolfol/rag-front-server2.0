# Quickstart: validar a Recuperação de Senha

## Pré-requisitos

- `npm install`
- Back-end em `http://localhost:5170`, com envio de e-mail e CORS liberando `POST` e `PUT` de
  `http://localhost:4200` (a porta dos links em dev)
- Uma conta de cliente cadastrada

## Comandos

```bash
npm test -- --watch=false
npm run build
npm run lint:colors
npm run lint:contrast
npm start
```

Esperado: testes e build sem erros ou avisos de orçamento; lints sem violações.

## Cenários

Textos e estados em [contracts/password-recovery-ui.md](./contracts/password-recovery-ui.md);
chamadas em [contracts/password-recovery-api.md](./contracts/password-recovery-api.md).

| # | Passos | Esperado |
|---|---|---|
| 1 | `/login` → "Esqueci minha senha" | `/forgot-password`, sem validação do login |
| 2 | Enviar vazio ou `abc` | erro no campo; nenhuma requisição |
| 3 | Enviar o e-mail cadastrado | um `POST` sem `Authorization`; confirmação no lugar do formulário |
| 4 | "enviar para outro e-mail" e usar um não cadastrado | mesma confirmação |
| 5 | Abrir o link do e-mail | endereço vira `/reset-password`; "voltar" não mostra o link |
| 6 | Senhas diferentes, depois uma fraca | mensagens no campo; nenhuma requisição |
| 7 | Duas senhas válidas iguais | um `PUT`; sucesso; `/login` em 3 s; login com a nova senha funciona |
| 8 | Reabrir o mesmo link e enviar | "Link inválido" com "pedir um novo link" |
| 9 | Recarregar `/reset-password`; abrir `/x/pass-recuvery` | "Link inválido" sem requisição |
| 10 | Back-end parado, nas duas telas | indisponibilidade; dados mantidos; reenvio possível |
| 11 | Repetir 7 estando logado, colando o link na mesma aba | sessão desta aba encerrada só após o sucesso |
| 12 | Logado, abrir `/forgot-password` | vai para `/dashboard` |
| 13 | Larguras de 320 px, 768 px e desktop | sem rolagem horizontal; link e botão acionáveis |
