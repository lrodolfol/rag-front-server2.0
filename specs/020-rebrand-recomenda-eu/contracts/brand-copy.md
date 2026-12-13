# Contrato de textos: marca "recomenda eu!"

Texto exato que o usuário vê ou que o leitor de tela anuncia, por ponto de exibição. Os testes
afirmam a coluna **Depois** como literal.

## Títulos de aba (FR-002, FR-003)

| Rota / origem | Antes | Depois |
|---|---|---|
| `src/index.html` (padrão) | `AchaLocal` | `recomenda eu!` |
| `/` | `AchaLocal — diretório local com IA` | `recomenda eu! — diretório local com IA` |
| `/chatbot` | `Chatbot — AchaLocal` | `Chatbot — recomenda eu!` |
| `/register` | `Cadastro — AchaLocal` | `Cadastro — recomenda eu!` |
| `/login` | `Login — AchaLocal` | `Login — recomenda eu!` |
| `/forgot-password` | `Recuperar senha — AchaLocal` | `Recuperar senha — recomenda eu!` |
| `/reset-password` | `Redefinir senha — AchaLocal` | `Redefinir senha — recomenda eu!` |
| `:hash/confirmation-register/:key` | `Confirmar e-mail — AchaLocal` | `Confirmar e-mail — recomenda eu!` |
| `/dashboard` | `Meus negócios — AchaLocal` | `Meus negócios — recomenda eu!` |
| `/dashboard/new` | `Novo negócio — AchaLocal` | `Novo negócio — recomenda eu!` |
| `/dashboard/edit` | `Editar negócio — AchaLocal` | `Editar negócio — recomenda eu!` |

## Textos visíveis e rótulos acessíveis

| Ponto | Antes | Depois |
|---|---|---|
| Marca do cabeçalho (todas as páginas) | `AchaLocal` | `recomenda eu!` |
| Rodapé da landing | `© <ano> AchaLocal — diretório local com IA` | `© <ano> recomenda eu! — um projeto da TI NOS NEGÓCIOS` (ver [site-footer-ui.md](./site-footer-ui.md)) |
| Subtítulo do login | `Gerencie seus negócios no AchaLocal.` | `Gerencie seus negócios no recomenda eu!` |
| Subtítulo do cadastro | `Cadastre e gerencie seus negócios no AchaLocal.` | `Cadastre e gerencie seus negócios no recomenda eu!` |
| Simulação "como funciona" | `AchaLocal · chatbot` | `recomenda eu! · chatbot` |
| `aria-label` do link de WhatsApp | `Abrir conversa no WhatsApp do Acha Local: (35) 9174-3986` | `Abrir conversa no WhatsApp do recomenda eu! (35) 9174-3986` |
| Nome no cabeçalho do chat | `AchaLocalBot` | `RecomendaEuBot` |
| Boas-vindas do chat | `👋 Olá! Eu sou o AchaLocalBot` | `👋 Olá! Eu sou o RecomendaEuBot` |
| Indicador de digitação | `AchaLocalBot está digitando` | `RecomendaEuBot está digitando` |
| `aria-label` da conversa | `Conversa com o AchaLocalBot` | `Conversa com o RecomendaEuBot` |

## Não muda

| Item | Valor |
|---|---|
| Chave do `sessionStorage` | `achalocal.auth-session` |
| Ícone da marca / favicon | `storefront` / `favicon.ico` atuais |
| Comportamento da marca no cabeçalho | link para `/` com rolagem ao topo |
