# Contract: UI da Recuperação de Senha

Layout das telas de auth em todas (research R-10). Textos em `password-recovery-content.ts`.

## 1. Login

Em `.actions` do `login-form`, um `<a mat-button>` "Esqueci minha senha" → `/forgot-password`, ao
lado do botão "entrar". A área passa a permitir quebra de linha. O link não envia nem valida o
formulário.

## 2. `/forgot-password` — título "Recuperar senha — AchaLocal"

| Estado | Conteúdo |
|---|---|
| `idle` / `failed` | ícone `mail`, título "Recuperar senha", subtítulo "Informe o e-mail cadastrado para receber o link."; campo "E-mail"; botão "enviar link"; link "voltar ao login" |
| `submitting` | campo e botão bloqueados, spinner |
| `sent` | ícone `check`, mensagem (`role="status"`), "voltar ao login" e "enviar para outro e-mail ou tentar de novo" (reabre o formulário vazio) |

Erro de campo no `mat-error`; demais falhas em aviso `role="alert"`. O e-mail digitado é mantido.

## 3. `/reset-password` — título "Redefinir senha — AchaLocal"

| Estado | Conteúdo |
|---|---|
| `idle` / `failed` | título "Redefinir senha"; "nova senha" (com a dica das regras) e "confirmar nova senha", cada um com mostrar/ocultar, `autocomplete="new-password"`; botão "redefinir senha" |
| `submitting` | campos e botão bloqueados, spinner |
| `succeeded` | ícone `check`, "Senha redefinida", mensagem, aviso de redirecionamento e botão "ir para o login" |
| `invalid-link` | ícone `mail` em cor de erro, "Link inválido", mensagem e "pedir um novo link" → `/forgot-password` |

Mensagens:

| Caso | Texto padrão |
|---|---|
| Sucesso | "Senha redefinida com sucesso! Entre com a nova senha." |
| Link ausente ou página recarregada | "Link de redefinição inválido. Abra novamente o link do e-mail ou peça um novo." |
| Link recusado | "Este link de redefinição é inválido ou expirou." |
| Indisponível (troca) | "Não foi possível redefinir sua senha agora. Tente novamente em instantes." |
| Indisponível (pedido) | "Não foi possível enviar o pedido agora. Tente novamente em instantes." |

Cliente logado que clica em "pedir um novo link" é desviado ao dashboard pelo `guestGuard`
(regra da feature 011).
